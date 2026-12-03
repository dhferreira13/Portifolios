#!/usr/bin/env bash
set -euo pipefail
: "${RCLONE_CONFIG_PORTFOLIOS_TOKEN:?Configure o secret DRIVE_RCLONE_TOKEN}"
export RCLONE_CONFIG_PORTFOLIOS_TYPE=drive
export RCLONE_CONFIG_PORTFOLIOS_SCOPE=drive.readonly
export RCLONE_CONFIG_PORTFOLIOS_ROOT_FOLDER_ID=1rm-Dn2dVzeKVjf1koos7VZFFVhTjvtZ5
snapshot=$(mktemp -d)
trap 'rm -rf -- "$snapshot"' EXIT
rclone copy portfolios: "$snapshot" --drive-export-formats docx,xlsx,pptx,svg,pdf --drive-skip-shortcuts --create-empty-src-dirs --exclude '**/.git/**' --exclude '**/.git' --retries 3
if find "$snapshot" -type f -size +100M -print -quit | grep -q .; then
  echo 'O espelho contém um arquivo acima de 100 MiB.' >&2
  exit 1
fi
mkdir -p drive-mirror
rsync -a --delete -- "$snapshot/" drive-mirror/
git -c core.autocrlf=false add -A -f -- drive-mirror
if git diff --cached --quiet; then
  exit 0
fi
summary=$(git diff --cached --shortstat)
git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -m "Drive: sincronizar arquivos em $(date -u +%FT%TZ)" -m "$summary"
git push origin HEAD:main