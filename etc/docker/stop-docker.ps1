$ErrorActionPreference = "Stop"
$dockerFolder = $PSScriptRoot

docker compose --project-directory $dockerFolder --file (Join-Path $dockerFolder "compose.yml") down --remove-orphans
exit $LASTEXITCODE
