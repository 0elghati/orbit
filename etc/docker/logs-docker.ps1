$ErrorActionPreference = "Stop"
$dockerFolder = $PSScriptRoot

docker compose --project-directory $dockerFolder --file (Join-Path $dockerFolder "compose.yml") logs --follow --tail 200
exit $LASTEXITCODE
