#!/usr/bin/env bash
set -euo pipefail
: "${RCLONE_CONFIG_PORTFOLIOS_TOKEN:?Configure o secret DRIVE_RCLONE_TOKEN}"
export RCLONE_CONFIG_PORTFOLIOS_TYPE=drive
export RCLONE_CONFIG_PORTFOLIOS_SCOPE=drive.readonly
export RCLONE_CONFIG_PORTFOLIOS_ROOT_FOLDER_ID=1rm-Dn2dVzeKVjf1koos7VZFFVhTjvtZ5
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
snapshot="$work/snapshot"
mkdir -p "$snapshot" drive-mirror
rsync -a -- drive-mirror/ "$snapshot/"
flags=(--drive-export-formats docx,xlsx,pptx,svg,pdf --drive-skip-shortcuts --fast-list --retries 3)
filters=(--exclude '**/.git/**' --exclude '**/.git')
rclone lsjson portfolios: --recursive --files-only --hash --hash-type MD5 "${flags[@]}" "${filters[@]}" > "$work/index.json"
python3 - "$work/index.json" > "$work/no-hash.txt" <<'PY'
import json
import sys
from pathlib import Path

seen = set()
for item in json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')):
    path = item['Path']
    if path in seen or any(character in path for character in '\r\n'):
        raise SystemExit('A origem tem caminhos duplicados ou incompatíveis com o espelho.')
    seen.add(path)
    if not item.get('Hashes', {}).get('MD5'):
        print(path)
PY
rclone sync portfolios: "$snapshot" --checksum --checkers 16 --transfers 8 --stats 30s "${flags[@]}" "${filters[@]}"
if [[ -s "$work/no-hash.txt" ]]; then
  rclone copy portfolios: "$snapshot" --ignore-times --files-from-raw "$work/no-hash.txt" "${flags[@]}"
fi
if find "$snapshot" -type f -size +100M -print -quit | grep -q .; then
  echo 'O espelho contém um arquivo acima de 100 MiB.' >&2
  exit 1
fi
rsync -a --delete -- "$snapshot/" drive-mirror/
git -c core.autocrlf=false add -A -f -- drive-mirror
if git diff --cached --quiet; then
  exit 0
fi
summary=$(git diff --cached --shortstat)
git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -m "Drive: sincronizar arquivos em $(date -u +%FT%TZ)" -m "$summary"
git push origin HEAD:main
