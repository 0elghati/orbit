[CmdletBinding()]
param(
    [string]$ApiUrl
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js is not installed or is not on PATH."
}

if (-not (Get-Command yarn -ErrorAction SilentlyContinue)) {
    throw "Yarn is not installed. Install Yarn 1.x and try again."
}

if ([string]::IsNullOrWhiteSpace($ApiUrl)) {
    $defaultRoute = Get-NetRoute -AddressFamily IPv4 -DestinationPrefix "0.0.0.0/0" |
        Where-Object { $_.State -eq "Alive" } |
        Sort-Object RouteMetric, InterfaceMetric |
        Select-Object -First 1

    if (-not $defaultRoute) {
        throw "Could not determine the active network interface. Pass -ApiUrl explicitly."
    }

    $lanAddress = Get-NetIPAddress -AddressFamily IPv4 -InterfaceIndex $defaultRoute.InterfaceIndex |
        Where-Object { $_.IPAddress -notmatch "^(127\.|169\.254\.)" } |
        Select-Object -First 1 -ExpandProperty IPAddress

    if ([string]::IsNullOrWhiteSpace($lanAddress)) {
        throw "Could not determine this computer's LAN address. Pass -ApiUrl explicitly."
    }

    $ApiUrl = "http://${lanAddress}:44328"
}

$ApiUrl = $ApiUrl.TrimEnd("/")

try {
    $health = Invoke-WebRequest -Uri "$ApiUrl/health-status" -TimeoutSec 5
    if ($health.StatusCode -ne 200) {
        throw "Unexpected health status: $($health.StatusCode)"
    }
}
catch {
    throw "The Orbit API is not reachable at $ApiUrl. Start it first with .\etc\docker\run-docker.ps1 and check Windows Firewall."
}

$env:EXPO_PUBLIC_API_URL = $ApiUrl
$env:EXPO_PUBLIC_APP_URL = "orbit://auth/callback"

Write-Host "Starting Orbit Mobile against $ApiUrl" -ForegroundColor Green
Write-Host "Open the installed Orbit development build on a phone connected to the same network and scan the QR code."

Set-Location $PSScriptRoot
yarn start:lan --clear
exit $LASTEXITCODE
