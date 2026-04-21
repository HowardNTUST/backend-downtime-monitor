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

專案內容：
- 後台當機時數監控匯總
- 每日當機分鐘數分佈
- 當機日期快速點選
- 事件詳細時間軸
- 事件總覽表
