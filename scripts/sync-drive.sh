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
flags=(--drive-export-formats docx,xlsx,pptx,svg,pdf --drive-skip-shortcuts --retries 3)
echo 'Listando o Drive'
rclone lsjson portfolios: --recursive --files-only --hash --hash-type MD5 --fast-list "${flags[@]}" --exclude '**/.git/**' --exclude '**/.git' > "$work/index.json"
python3 scripts/prepare-drive-snapshot.py prepare "$work/index.json" drive-mirror "$snapshot" > "$work/transfer.txt"
count=$(wc -l < "$work/transfer.txt")
echo "Arquivos para transferir: $count"
if (( count > 0 )); then
  if (( count <= 20 )); then traversal=(--no-traverse); else traversal=(--fast-list); fi
  rclone copy portfolios: "$snapshot" --ignore-times --files-from-raw "$work/transfer.txt" --transfers 8 --stats 30s "${traversal[@]}" "${flags[@]}"
fi
python3 scripts/prepare-drive-snapshot.py verify "$work/index.json" drive-mirror "$snapshot"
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
# A publicação do acervo pode avançar a main durante a transferência.
for attempt in 1 2 3; do
  git fetch origin main
  git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' rebase FETCH_HEAD
  if git push origin HEAD:main; then
    exit 0
  fi
  sleep "$attempt"
done
exit 1
