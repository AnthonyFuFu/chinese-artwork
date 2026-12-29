---
paths:
  - "src/app/**/*.ts"
  - "src/app/**/*.html"
  - "angular.json"
  - "src/index.html"
---

# 程式碼分割、懶載入與效能

- 每個頁面都用 `loadComponent` 或 `loadChildren` 載入；`app.routes.ts` 只能直接 import 兩個版型。
- 不在第一個畫面、又比較大的區塊用 `@defer (on viewport)`，並用 `@placeholder` 保留高度，避免畫面跳動。
- 首次載入超過 `angular.json` 的 budgets（警告 500 kB、錯誤 1 MB）時，先找出原因，不能直接調高上限。
- 新增套件前先看能不能用幾行程式或瀏覽器內建功能完成；加了之後比較 `npm run build` 的大小。
- 清單圖片加 `loading="lazy"` 並預留尺寸或比例；第一個畫面的主圖不要懶載入。
- 搜尋輸入要延遲查詢，條件改變時取消前一次；同一份資料不重複查詢。
- 目標（手機，Lighthouse）：LCP 2.5 秒內、CLS 0.1 以下、INP 200 毫秒內。沒有量過就不要說「變快了」。
