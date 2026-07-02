# Comedy Studio 🎭

一個可**產生**與**改圖**的喜劇圖片 Web 應用，設計給 Cloud Agent 環境運行與管理。

## 功能

| 類別 | 功能 |
|------|------|
| **產生** | 隨機/自訂笑話卡片、Prompt 喜劇海報 |
| **改圖** | 迷因上下文字、喜劇濾鏡、對話框、表情雨 |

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

## 專案結構

```
comedy-studio/
  app.py              # Flask 主程式
  comedy/
    effects.py        # 改圖效果
    generator.py      # 產圖邏輯
  templates/          # 前端頁面
  static/             # CSS / JS
  uploads/            # 上傳暫存
  output/             # 輸出圖片
```

## Cloud Agent

`.cursor/environment.json` 已設定安裝與啟動指令，雲端 Agent 可自動帶起服務。
