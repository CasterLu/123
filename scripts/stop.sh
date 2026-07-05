#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$ROOT/logs/comfyui.pid"

if [[ -f "$PID_FILE" ]]; then
  PID="$(cat "$PID_FILE")"
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID"
    echo "已停止 ComfyUI (pid $PID)"
  fi
  rm -f "$PID_FILE"
else
  echo "沒有找到 ComfyUI pid 檔"
fi
