# Comedy Studio 🎭

喜劇圖片 Web App：**迷因 / 濾鏡 / 笑話卡片** + **本機 ComfyUI AI 生圖**。

## 一鍵安裝（git clone 後）

### macOS / Linux

```bash
git clone https://github.com/CasterLu/123.git
cd 123
chmod +x scripts/*.sh
./scripts/setup.sh    # 第一次：裝環境、下載 ComfyUI、下載模型（約 4GB）
./scripts/start.sh    # 啟動 ComfyUI + 網頁
```

瀏覽器開：**http://localhost:5050**

### Windows（PowerShell 或 CMD）

```powershell
git clone https://github.com/CasterLu/123.git
cd 123
.\scripts\setup.ps1
.\scripts\start.ps1
```

或用 CMD 雙擊 / 執行：

```bat
scripts\setup.bat
scripts\start.bat
```

> Windows **不要**用 `.sh`（那是 Linux/macOS 用）。  
> 若已裝 Git Bash / WSL，`.sh` 也能跑，但建議直接用 `.ps1` / `.bat`。

---

## 這包會自動幫你裝什麼？

| 項目 | setup 腳本 |
|------|-----------|
| Python 虛擬環境 `.venv` | ✅ 自動 |
| ComfyUI 本體 → `third_party/ComfyUI` | ✅ 自動 git clone |
| 預設模型 SD 1.5（~4GB） | ✅ 自動下載 |
| Comedy Studio 依賴 | ✅ 自動 |
| NVIDIA GPU / CUDA PyTorch | ✅ 有 GPU 會嘗試裝 CUDA 版 |

> ComfyUI 和模型**不會**直接 commit 進 git（太大），但 `setup` 跑完就齊了。

### 跳過模型下載（已有自己的模型）

```bash
SKIP_MODEL_DOWNLOAD=1 ./scripts/setup.sh
```

把模型放到 `third_party/ComfyUI/models/checkpoints/`，並在 `comedy-studio/.env` 設定 `COMFYUI_MODEL`。

### 停止 ComfyUI

```bash
./scripts/stop.sh
```

---

## 手動啟動（不用腳本）

```bash
cd comedy-studio
pip install -r requirements.txt
python3 app.py
```

僅 Pillow 功能可用；ComfyUI 需另開。

---

## 功能

| 類別 | 功能 |
|------|------|
| **產生** | 笑話卡片、Prompt 海報、ComfyUI txt2img |
| **改圖** | 迷因、濾鏡、對話框、表情雨、ComfyUI img2img |

## API

- `GET /health` — 健康檢查
- `GET /api/comfyui/status` — ComfyUI 連線狀態
- `POST /api/generate/comfyui/txt2img` — AI 生圖
- `POST /api/generate/comfyui/img2img` — AI 改圖
- 其餘見 `comedy-studio/app.py`

## 需求

- Python 3.10+
- 磁碟空間建議 **10GB+**（含模型）
- **NVIDIA GPU 建議**（沒 GPU 也能跑，但 AI 生圖很慢）

## 專案結構

```
123/
  scripts/setup.sh      # 一鍵安裝
  scripts/start.sh      # 一鍵啟動
  comedy-studio/        # Web App
  third_party/ComfyUI/  # setup 後出現
  .venv/                # setup 後出現
```
