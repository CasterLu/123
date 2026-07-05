# Windows stop script (closes ComfyUI python on port 8188)
$ComfyPort = if ($env:COMFYUI_PORT) { $env:COMFYUI_PORT } else { "8188" }

$connections = Get-NetTCPConnection -LocalPort $ComfyPort -State Listen -ErrorAction SilentlyContinue
if (-not $connections) {
    Write-Host "port $ComfyPort 沒有服務在跑"
    exit 0
}

foreach ($conn in $connections) {
    $pid = $conn.OwningProcess
    if ($pid) {
        Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        Write-Host "已停止 process $pid (port $ComfyPort)"
    }
}
