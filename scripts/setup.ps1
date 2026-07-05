# Windows one-time setup
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Venv = Join-Path $Root ".venv"
$ComfyDir = Join-Path $Root "third_party\ComfyUI"
$ModelName = "v1-5-pruned-emaonly.safetensors"
$ModelDir = Join-Path $ComfyDir "models\checkpoints"
$ModelFile = Join-Path $ModelDir $ModelName

Write-Host "`n==> 建立虛擬環境" -ForegroundColor Cyan
if (-not (Test-Path $Venv)) {
    python -m venv $Venv
}
& "$Venv\Scripts\Activate.ps1"
python -m pip install --upgrade pip wheel

Write-Host "`n==> 下載 ComfyUI" -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path (Join-Path $Root "third_party") | Out-Null
if (-not (Test-Path (Join-Path $ComfyDir ".git"))) {
    git clone --depth 1 https://github.com/comfyanonymous/ComfyUI.git $ComfyDir
}

Write-Host "`n==> 安裝 PyTorch" -ForegroundColor Cyan
pip install torch torchvision torchaudio

Write-Host "`n==> 安裝依賴" -ForegroundColor Cyan
pip install -r (Join-Path $ComfyDir "requirements.txt")
pip install -r (Join-Path $Root "comedy-studio\requirements.txt")
pip install huggingface_hub

New-Item -ItemType Directory -Force -Path $ModelDir | Out-Null
if (-not (Test-Path $ModelFile)) {
    Write-Host "`n==> 下載模型 (~4GB)" -ForegroundColor Cyan
    python -c "from huggingface_hub import hf_hub_download; hf_hub_download(repo_id='runwayml/stable-diffusion-v1-5', filename='$ModelName', local_dir=r'$ModelDir')"
}

$EnvFile = Join-Path $Root "comedy-studio\.env"
if (-not (Test-Path $EnvFile)) {
    @"
COMFYUI_URL=http://127.0.0.1:8188
COMFYUI_MODEL=$ModelName
COMFYUI_TIMEOUT=300
"@ | Set-Content -Encoding UTF8 $EnvFile
}

Write-Host "`n完成！執行 .\scripts\start.ps1" -ForegroundColor Green
