# Backend Downtime Monitor

可直接部署到 Netlify 或 Vercel 的 React + Vite 專案。

## 本機執行
```bash
npm install
npm run dev
```

## 建置
```bash
npm run build
```

## Netlify 設定
- Build command: `npm run build`
- Publish directory: `dist`

## GitHub Pages 部署
此專案已設定 Vite base 為 `/backend-downtime-monitor/`，可直接部署到同名 repo 的 GitHub Pages。

1. 確認 GitHub repo 名稱為 `backend-downtime-monitor`
2. 安裝套件

```bash
npm install
```

3. 一鍵部署

```bash
npm run deploy
```

4. 到 GitHub repo 設定頁啟用 Pages
- Settings -> Pages
- Build and deployment -> Source 選擇 `Deploy from a branch`
- Branch 選擇 `gh-pages`，資料夾選 `/ (root)`

5. 完成後網址會是：
- `https://<你的帳號>.github.io/backend-downtime-monitor/`

之後每次更新只要重新執行：

```bash
npm run deploy
```

專案內容：
- 後台當機時數監控匯總
- 每日當機分鐘數分佈
- 當機日期快速點選
- 事件詳細時間軸
- 事件總覽表
