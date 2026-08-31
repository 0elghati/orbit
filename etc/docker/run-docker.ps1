[CmdletBinding()]
param(
    [switch]$NoBuild
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$dockerFolder = $PSScriptRoot
$composeFile = Join-Path $dockerFolder "compose.yml"
$certificateFolder = Join-Path $dockerFolder "certs"
$certificateFile = Join-Path $certificateFolder "localhost.pfx"
$certificatePassword = "orbit-local-https"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker CLI was not found. Install or start Docker Desktop and try again."
}

docker info *> $null
if ($LASTEXITCODE -ne 0) {
    throw "Docker Engine is not available. Start Docker Desktop and try again."
}

if (-not (Test-Path -LiteralPath $certificateFile -PathType Leaf)) {
    if (-not (Get-Command dotnet -ErrorAction SilentlyContinue)) {
        throw ".NET SDK is required once to generate the local HTTPS certificate."
    }

    New-Item -ItemType Directory -Force -Path $certificateFolder | Out-Null
    Write-Host "Generating and trusting the local HTTPS certificate..." -ForegroundColor Cyan
    dotnet dev-certs https --export-path $certificateFile --password $certificatePassword --trust
    if ($LASTEXITCODE -ne 0) {
        throw "Could not generate the local HTTPS certificate."
    }
}

$composeArguments = @(
    "compose",
    "--project-directory", $dockerFolder,
    "--file", $composeFile,
    "up",
    "--detach",
    "--remove-orphans"
)

if (-not $NoBuild) {
    $composeArguments += "--build"
}

Write-Host "Starting PostgreSQL, migrating the database, and starting the API and React app..." -ForegroundColor Cyan
docker @composeArguments
if ($LASTEXITCODE -ne 0) {
    throw "Docker Compose failed to start Orbit."
}

$apiReady = $false
$webReady = $false
$deadline = (Get-Date).AddMinutes(3)

while ((Get-Date) -lt $deadline -and (-not $apiReady -or -not $webReady)) {
    if (-not $apiReady) {
        try {
            $response = Invoke-WebRequest -Uri "https://localhost:44329/health-status" -SkipCertificateCheck -TimeoutSec 3
            $apiReady = $response.StatusCode -eq 200
        }
        catch {
            $apiReady = $false
        }
    }

    if (-not $webReady) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:5173" -TimeoutSec 3
            $webReady = $response.StatusCode -eq 200
        }
        catch {
            $webReady = $false
        }
    }

    if (-not $apiReady -or -not $webReady) {
        Start-Sleep -Seconds 2
    }
}

docker compose --project-directory $dockerFolder --file $composeFile ps

if (-not $apiReady -or -not $webReady) {
    Write-Host "Orbit did not become healthy in time. Recent logs:" -ForegroundColor Red
    docker compose --project-directory $dockerFolder --file $composeFile logs --tail 100
    throw "Orbit startup health check failed."
}

Write-Host ""
Write-Host "Orbit is ready." -ForegroundColor Green
Write-Host "React:  http://localhost:5173"
Write-Host "API:    https://localhost:44329"
Write-Host "Swagger: https://localhost:44329/swagger"
Write-Host "Mobile API on your LAN: http://<your-computer-ip>:44328"
Write-Host "Login: admin / 1q2w3E*"
