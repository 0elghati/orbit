[CmdletBinding()]
param(
    [string]$ApiUrl,
    [string]$Device,
    [switch]$RebuildNative
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js is not installed or is not on PATH."
}

if (-not (Get-Command yarn -ErrorAction SilentlyContinue)) {
    throw "Yarn is not installed. Install Yarn 1.x and try again."
}

$sdkCandidates = @(
    $env:ANDROID_HOME,
    $env:ANDROID_SDK_ROOT,
    (Join-Path $env:LOCALAPPDATA "Android\Sdk")
) | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }

$androidSdk = $sdkCandidates |
    Where-Object { Test-Path -LiteralPath (Join-Path $_ "platform-tools\adb.exe") } |
    Select-Object -First 1

if ([string]::IsNullOrWhiteSpace($androidSdk)) {
    throw "Android SDK platform-tools were not found. Install Android SDK Platform-Tools or set ANDROID_HOME."
}

$adb = Join-Path $androidSdk "platform-tools\adb.exe"
$env:ANDROID_HOME = $androidSdk
$env:ANDROID_SDK_ROOT = $androidSdk

if (-not (($env:Path -split ";") -contains (Split-Path $adb))) {
    $env:Path = "$(Split-Path $adb);$env:Path"
}

$deviceDetailRows = @(& $adb devices -l)
$deviceRows = $deviceDetailRows |
    Select-Object -Skip 1 |
    ForEach-Object { $_.Trim() } |
    Where-Object { $_ -match "^\S+\s+device(?:\s|$)" }

$connectedDevices = @($deviceRows | ForEach-Object { ($_ -split "\s+")[0] })

if ($connectedDevices.Count -eq 0) {
    throw "No authorized ADB device is connected. Pair and connect the phone, then run this command again."
}

if (-not [string]::IsNullOrWhiteSpace($Device)) {
    $deviceSerial = $connectedDevices | Where-Object { $_ -eq $Device } | Select-Object -First 1

    if ([string]::IsNullOrWhiteSpace($deviceSerial)) {
        foreach ($serial in $connectedDevices) {
            $androidModel = (& $adb -s $serial shell getprop ro.product.model).Trim()
            $detailRow = $deviceDetailRows | Where-Object { $_ -match "^$([Regex]::Escape($serial))\s" } | Select-Object -First 1
            $adbModel = if ($detailRow -match "\smodel:([^\s]+)") { $Matches[1] } else { $null }

            if ($Device -in @($androidModel, $adbModel)) {
                $deviceSerial = $serial
                break
            }
        }
    }

    if ([string]::IsNullOrWhiteSpace($deviceSerial)) {
        throw "ADB device '$Device' is not connected."
    }
}
else {
    # Prefer the explicit wireless endpoint over the duplicate mDNS alias Android may expose.
    $deviceSerial = $connectedDevices |
        Sort-Object { if ($_ -match "^\d{1,3}(\.\d{1,3}){3}:\d+$") { 0 } else { 1 } } |
        Select-Object -First 1
}

$deviceModel = (& $adb -s $deviceSerial shell getprop ro.product.model).Trim()
$selectedDetailRow = $deviceDetailRows | Where-Object { $_ -match "^$([Regex]::Escape($deviceSerial))\s" } | Select-Object -First 1
$expoDeviceName = if ($selectedDetailRow -match "\smodel:([^\s]+)") { $Matches[1] } else { $deviceModel }

if ([string]::IsNullOrWhiteSpace($ApiUrl)) {
    $routeProbe = [System.Net.Sockets.UdpClient]::new()
    try {
        # No packet is sent; connecting a UDP socket asks Windows which local route it would use.
        $routeProbe.Connect("1.1.1.1", 65530)
        $lanAddress = ([System.Net.IPEndPoint]$routeProbe.Client.LocalEndPoint).Address.IPAddressToString
    }
    finally {
        $routeProbe.Dispose()
    }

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

if ($RebuildNative) {
    Write-Host "Rebuilding and installing the Orbit development client on $deviceModel..." -ForegroundColor Cyan
    $expo = Join-Path $PSScriptRoot "node_modules\.bin\expo.cmd"
    if (-not (Test-Path -LiteralPath $expo)) {
        throw "Expo dependencies are missing. Run 'yarn --cwd react-native install' first."
    }

    & $expo run:android --device $expoDeviceName --no-bundler

    if ($LASTEXITCODE -ne 0) {
        throw "The Android development build failed."
    }
}

& $adb -s $deviceSerial reverse tcp:19000 tcp:19000 | Out-Null
$developmentUrl = [Uri]::EscapeDataString("http://127.0.0.1:19000")
$launchUrl = "orbit://expo-development-client/?url=$developmentUrl"

function Open-OrbitDevelopmentClient {
    & $adb -s $deviceSerial shell am force-stop com.orbit.app | Out-Null
    & $adb -s $deviceSerial shell am start -a android.intent.action.VIEW -d $launchUrl com.orbit.app | Out-Null

    if ($LASTEXITCODE -ne 0) {
        throw "Orbit could not be opened. Run this script once with -RebuildNative."
    }
}

$metroIsRunning = $false

try {
    $metroStatus = Invoke-WebRequest -Uri "http://127.0.0.1:19000/status" -TimeoutSec 2
    $metroIsRunning = $metroStatus.StatusCode -eq 200
}
catch {
    $metroIsRunning = $false
}

if ($metroIsRunning) {
    Open-OrbitDevelopmentClient
    Write-Host "Orbit is open on $deviceModel and connected to the existing Metro server." -ForegroundColor Green
    return
}

$launcher = Start-Job -ScriptBlock {
    param($AdbPath, $Serial, $Uri)

    $deadline = (Get-Date).AddSeconds(45)
    do {
        try {
            $status = Invoke-WebRequest -Uri "http://127.0.0.1:19000/status" -TimeoutSec 2
            if ($status.StatusCode -eq 200) {
                & $AdbPath -s $Serial shell am force-stop com.orbit.app | Out-Null
                & $AdbPath -s $Serial shell am start -a android.intent.action.VIEW -d $Uri com.orbit.app | Out-Null
                return
            }
        }
        catch {
            Start-Sleep -Milliseconds 750
        }
    } while ((Get-Date) -lt $deadline)
} -ArgumentList $adb, $deviceSerial, $launchUrl

Write-Host "Starting Orbit on $deviceModel against $ApiUrl" -ForegroundColor Green
Write-Host "Keep this terminal open while developing. JavaScript changes reload through Metro; use -RebuildNative only after native dependency or Expo plugin changes."

try {
    yarn --cwd $PSScriptRoot start:lan --clear
    if ($LASTEXITCODE -ne 0) {
        throw "Metro exited with an error."
    }
}
finally {
    Stop-Job $launcher -ErrorAction SilentlyContinue
    Remove-Job $launcher -Force -ErrorAction SilentlyContinue
}
