# Comedy Studio 🎭

一個可**產生**與**改圖**的喜劇圖片 Web 應用，設計給 Cloud Agent 環境運行與管理。

## 功能

| 類別 | 功能 |
|------|------|
| **產生** | 隨機/自訂笑話卡片、Prompt 喜劇海報、**本機 ComfyUI txt2img** |
| **改圖** | 迷因上下文字、喜劇濾鏡、對話框、表情雨、**本機 ComfyUI img2img** |

## 快速啟動

```bash
cd comedy-studio
pip install -r requirements.txt
python3 app.py
```

瀏覽器開啟：**http://localhost:5050**

健康檢查：`GET /health`

## API 一覽

- `POST /api/generate/card` — 產生笑話卡片（`setup`, `punchline` 可選）
- `POST /api/generate/prompt` — 依 prompt 產生海報
- `POST /api/edit/meme` — 上傳圖 + 上下文字
- `POST /api/edit/filter` — 上傳圖 + `style`（cartoon / vintage / neon / clown）
- `POST /api/edit/bubble` — 上傳圖 + 對話文字
- `POST /api/edit/emoji-rain` — 上傳圖 + 表情雨
- `GET /api/comfyui/status` — 檢查本機 ComfyUI 連線與模型列表
- `POST /api/generate/comfyui/txt2img` — ComfyUI 文字生圖
- `POST /api/generate/comfyui/img2img` — ComfyUI 上傳改圖

## 本機 ComfyUI 設定

ComfyUI 需在你自己的電腦上運行；Comedy Studio 透過 HTTP API 連線。

### 1. 啟動 ComfyUI

```bash
# 進入你的 ComfyUI 目錄後
python main.py --listen 127.0.0.1 --port 8188
```

把 checkpoint 模型放到 `ComfyUI/models/checkpoints/`。

### 2. 設定環境變數（可選）

複製 `comedy-studio/.env.example` 並調整：

```bash
export COMFYUI_URL=http://127.0.0.1:8188
export COMFYUI_MODEL=你的模型.safetensors   # 留空則用第一個 checkpoint
export COMFYUI_TIMEOUT=300
```

### 3. 啟動 Comedy Studio

```bash
cd comedy-studio
pip install -r requirements.txt
python3 app.py
```

打開 http://localhost:5050 ，頁首會顯示 ComfyUI 連線狀態。  
使用 **ComfyUI 生圖 / 改圖** 分頁即可。

> 內容審查與 NSFW 能力完全由你本機安裝的 checkpoint / LoRA 決定，Comedy Studio 不做額外過濾。

## 專案結構

```
comedy-studio/
  app.py              # Flask 主程式
  comedy/
    effects.py        # 改圖效果
    generator.py      # 產圖邏輯
    comfyui_client.py # 本機 ComfyUI API
  templates/          # 前端頁面
  static/             # CSS / JS
  uploads/            # 上傳暫存
  output/             # 輸出圖片
```

## Cloud Agent

`.cursor/environment.json` 已設定安裝與啟動指令，雲端 Agent 可自動帶起服務。
