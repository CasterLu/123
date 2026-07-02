# Windows start script
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Venv = Join-Path $Root ".venv"
$ComfyDir = Join-Path $Root "third_party\ComfyUI"
$LogDir = Join-Path $Root "logs"
$ComfyPort = if ($env:COMFYUI_PORT) { $env:COMFYUI_PORT } else { "8188" }
$StudioPort = if ($env:STUDIO_PORT) { $env:STUDIO_PORT } else { "5050" }

if (-not (Test-Path $Venv)) {
    Write-Host "請先執行: .\scripts\setup.ps1"
    exit 1
}

& "$Venv\Scripts\Activate.ps1"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

$env:COMFYUI_URL = "http://127.0.0.1:$ComfyPort"

function Test-ComfyReady {
    try {
        Invoke-WebRequest -Uri "http://127.0.0.1:$ComfyPort/system_stats" -UseBasicParsing -TimeoutSec 2 | Out-Null
        return $true
    } catch { return $false }
}

$PythonExe = Join-Path $Venv "Scripts\python.exe"

if (-not (Test-ComfyReady)) {
    Write-Host "啟動 ComfyUI..."
    Start-Process -FilePath $PythonExe -ArgumentList "main.py", "--listen", "127.0.0.1", "--port", $ComfyPort -WorkingDirectory $ComfyDir -WindowStyle Minimized
    for ($i = 0; $i -lt 90; $i++) {
        if (Test-ComfyReady) { break }
        Start-Sleep -Seconds 2
    }
    if (-not (Test-ComfyReady)) {
        Write-Host "ComfyUI 啟動逾時，請確認 third_party\ComfyUI 存在且已執行過 setup.ps1"
        exit 1
    }
}

Write-Host "啟動 Comedy Studio: http://localhost:$StudioPort"
Set-Location (Join-Path $Root "comedy-studio")
& $PythonExe -c "from app import app; app.run(host='0.0.0.0', port=$StudioPort, debug=False)"
