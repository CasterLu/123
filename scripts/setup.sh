#!/usr/bin/env bash
# One-time setup: venv, ComfyUI, default model, Comedy Studio deps
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VENV="$ROOT/.venv"
COMFY_DIR="$ROOT/third_party/ComfyUI"
COMFY_REPO="https://github.com/comfyanonymous/ComfyUI.git"
MODEL_NAME="v1-5-pruned-emaonly.safetensors"
MODEL_DIR="$COMFY_DIR/models/checkpoints"
MODEL_FILE="$MODEL_DIR/$MODEL_NAME"
MODEL_URL="https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/$MODEL_NAME"
SKIP_MODEL="${SKIP_MODEL_DOWNLOAD:-0}"

log() { printf '\n==> %s\n' "$*"; }

need_cmd() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "缺少指令: $1"
    exit 1
  }
}

need_cmd git
need_cmd python3
need_cmd curl

log "建立 Python 虛擬環境"
if [[ ! -d "$VENV" ]]; then
  if ! python3 -m venv "$VENV" 2>/dev/null; then
    echo "無法建立 venv。Ubuntu/Debian 請先執行: sudo apt install python3-venv"
    exit 1
  fi
fi
if [[ ! -f "$VENV/bin/activate" ]]; then
  echo "虛擬環境建立失敗，請安裝 python3-venv 後重試"
  exit 1
fi
# shellcheck disable=SC1091
source "$VENV/bin/activate"
python -m pip install --upgrade pip wheel

log "下載 ComfyUI"
mkdir -p "$ROOT/third_party"
if [[ ! -d "$COMFY_DIR/.git" ]]; then
  git clone --depth 1 "$COMFY_REPO" "$COMFY_DIR"
else
  echo "ComfyUI 已存在，跳過 clone"
fi

log "安裝 PyTorch（依環境自動選 CPU / CUDA）"
if command -v nvidia-smi >/dev/null 2>&1; then
  echo "偵測到 NVIDIA GPU，安裝 CUDA 版 PyTorch"
  pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124 || \
    pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121 || \
    pip install torch torchvision torchaudio
else
  echo "未偵測到 GPU，安裝 CPU 版 PyTorch（生圖會很慢）"
  pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
fi

log "安裝 ComfyUI 依賴"
pip install -r "$COMFY_DIR/requirements.txt"

log "安裝 Comedy Studio 依賴"
pip install -r "$ROOT/comedy-studio/requirements.txt"

mkdir -p "$MODEL_DIR" "$ROOT/logs"

if [[ "$SKIP_MODEL" == "1" ]]; then
  log "SKIP_MODEL_DOWNLOAD=1，跳過模型下載"
else
  if [[ -f "$MODEL_FILE" ]]; then
    log "模型已存在: $MODEL_NAME"
  else
    log "下載預設模型 $MODEL_NAME（約 4GB，只需一次）"
    if python -c "import huggingface_hub" 2>/dev/null; then
      python - <<PY
from huggingface_hub import hf_hub_download
import shutil, os
path = hf_hub_download(
    repo_id="runwayml/stable-diffusion-v1-5",
    filename="$MODEL_NAME",
    local_dir="$MODEL_DIR",
)
print("saved", path)
PY
    else
      pip install huggingface_hub
      python - <<PY
from huggingface_hub import hf_hub_download
hf_hub_download(
    repo_id="runwayml/stable-diffusion-v1-5",
    filename="$MODEL_NAME",
    local_dir="$MODEL_DIR",
)
PY
    fi
  fi
fi

ENV_FILE="$ROOT/comedy-studio/.env"
if [[ ! -f "$ENV_FILE" ]]; then
  cat > "$ENV_FILE" <<EOF
COMFYUI_URL=http://127.0.0.1:8188
COMFYUI_MODEL=$MODEL_NAME
COMFYUI_TIMEOUT=300
EOF
  log "已建立 comedy-studio/.env"
fi

log "完成！接下來執行: ./scripts/start.sh"
