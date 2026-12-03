param([string]$Rclone = 'rclone')
$ErrorActionPreference = 'Stop'
& $Rclone config create portfolios drive scope drive.readonly root_folder_id 1rm-Dn2dVzeKVjf1koos7VZFFVhTjvtZ5 | Out-Null
if ($LASTEXITCODE) { throw 'Falha na autorização do Drive.' }
& $Rclone lsf portfolios: --max-depth 1 | Out-Null
if ($LASTEXITCODE) { throw 'Falha ao ler a pasta de origem.' }
$token = (& $Rclone config dump | Out-String | ConvertFrom-Json).portfolios.token
if (-not $token) { throw 'Token do rclone ausente.' }
$token | gh secret set DRIVE_RCLONE_TOKEN --repo dhferreira13/Portifolios
if ($LASTEXITCODE) { throw 'Falha ao gravar o secret.' }
gh workflow run sync-drive.yml --repo dhferreira13/Portifolios --ref main
if ($LASTEXITCODE) { throw 'Falha ao iniciar a execução.' }
