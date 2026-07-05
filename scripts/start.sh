#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VENV="$ROOT/.venv"
COMFY_DIR="$ROOT/third_party/ComfyUI"
LOG_DIR="$ROOT/logs"
COMFY_PORT="${COMFYUI_PORT:-8188}"
STUDIO_PORT="${STUDIO_PORT:-5050}"

if [[ ! -d "$VENV" ]]; then
  echo "請先執行: ./scripts/setup.sh"
  exit 1
fi

# shellcheck disable=SC1091
source "$VENV/bin/activate"

mkdir -p "$LOG_DIR"

export COMFYUI_URL="${COMFYUI_URL:-http://127.0.0.1:$COMFY_PORT}"
if [[ -f "$ROOT/comedy-studio/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT/comedy-studio/.env"
  set +a
fi

comfy_ready() {
  curl -sf "http://127.0.0.1:$COMFY_PORT/system_stats" >/dev/null 2>&1
}

start_comfyui() {
  if comfy_ready; then
    echo "ComfyUI 已在 port $COMFY_PORT 運行"
    return
  fi
  if [[ ! -d "$COMFY_DIR" ]]; then
    echo "找不到 ComfyUI，請先執行 ./scripts/setup.sh"
    exit 1
  fi
  echo "啟動 ComfyUI (port $COMFY_PORT)..."
  cd "$COMFY_DIR"
  nohup python main.py --listen 127.0.0.1 --port "$COMFY_PORT" > "$LOG_DIR/comfyui.log" 2>&1 &
  echo $! > "$LOG_DIR/comfyui.pid"
  cd "$ROOT"

  for _ in $(seq 1 90); do
    if comfy_ready; then
      echo "ComfyUI 就緒"
      return
    fi
    sleep 2
  done
  echo "ComfyUI 啟動逾時，請查看 $LOG_DIR/comfyui.log"
  exit 1
}

start_comfyui

echo "啟動 Comedy Studio (port $STUDIO_PORT)..."
echo "瀏覽器開啟: http://localhost:$STUDIO_PORT"
cd "$ROOT/comedy-studio"
exec python -c "from app import app; app.run(host='0.0.0.0', port=$STUDIO_PORT, debug=False)"
