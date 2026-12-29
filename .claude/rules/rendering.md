---
paths:
  - "src/app/app.routes*.ts"
  - "src/app/app.config*.ts"
  - "src/app/pages/**"
  - "src/app/layout/**"
  - "src/app/services/**"
---

# SPA 與 SSR、SSG、CSR

## 選擇渲染方式

| 情況 | 方式 |
| --- | --- |
| 內容對所有人相同，或外框固定、資料稍後載入 | `RenderMode.Prerender`（預設） |
| 有網址參數、建置時就知道有哪些 | `Prerender` 加 `getPrerenderParams`，例如文章 |
| 畫面取決於查詢參數或瀏覽器狀態，例如作品展示 | `RenderMode.Client` |
| `RenderMode.Server` | **不能使用**：正式站是 GitHub Pages，沒有 Node 伺服器 |

- 建置不能因為後端連不上而失敗。查詢要有逾時，失敗時回傳空清單，由 `404.html` 在瀏覽器顯示。
- 第一次在瀏覽器產生的畫面要與預渲染的 HTML 相同，否則 hydration 會出錯。時間、亂數、`localStorage`、視窗寬度等到 `afterNextRender` 之後才使用。

## 單頁網站的行為

- 站內換頁一律用 `routerLink` 或 `Router`，不用 `href` 或 `location`，避免整頁重載。
- 使用者會想分享或按上一頁回來的狀態（篩選、搜尋字、選到的項目）放在網址；暫時的開關不用。
- 每個網址都要能直接打開與重新整理，不能只在站內點選時正常。
- 計時器、事件監聽、訂閱在元件銷毀時清除：用 `DestroyRef`、`takeUntilDestroyed` 或 `effect` 的清除函式。
- 換頁不能丟失使用者正在編輯的文字與集字格調整。
