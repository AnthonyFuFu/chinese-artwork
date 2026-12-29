# 墨山河 chinese-artwork（Angular 網站）

書畫網站前台：書法字典、集字格、春聯、藝術家與訊息。Angular 21（standalone、Signals）、SSR 預渲染，部署在 GitHub Pages。功能見 `README.md`，後端是 `ChineseArtwork` 專案。

## 指令

- 安裝：`npm ci`
- 啟動：`npm start`，網址 http://localhost:4200
- 單元測試：`npm test -- --watch=false`；單一檔案：`npx ng test --watch=false --include=src/app/pages/feedback/feedback.spec.ts`
- 版面檢查：`npm run test:layout`，第一次先 `npx playwright install chromium`
- 完成前必跑：單元測試、版面檢查、`npm run build`。前兩項沒過，CI 不會部署

## 必須遵守

- **三個前端一起改**：網站的功能或規則有變動，iOS（`chinese_artwork`）與 Android（`ChineseArtworkApp`）也要同步，並回報三邊各自的狀態。
- `src/app/content/site_pages.json` 在三個專案各有一份，內容必須完全相同。
- **先問再做**：push 到 `master` 就會直接上線，每次都要使用者同意。
- `npm start` 的 API 會轉送到**正式站**（`proxy.conf.json`）。本機測試註冊、訊息、意見回報會寫進正式資料；要測寫入，先把 `target` 換成本機後端。
- 前端程式碼全部公開，不能放密碼或金鑰。

## 版面

- 頁面寬度只在 `src/styles/glass.css` 決定：展示頁的框用 `ui-frame`、展示頁內容用 `ui-container`、工作區用 `ui-page`。元件不自行設定頁面的 `max-width` 與置中。
- 標題列與內容曾經因為捲軸寬度沒有對齊，不能再發生。檢查時要顯示捲軸；一般的無頭瀏覽器會隱藏捲軸，截圖看不出來。
- 新增頁面時，把網址加進 `e2e/layout.spec.ts`。
- 顏色只用 `src/styles/tokens.css` 的變數，網站有七種色調。介面不使用 emoji。

## 程式慣例

- 新增頁面要同時改 `common/routes-url.ts`、`app.routes.ts` 與 `app.routes.server.ts` 的渲染模式。
- 預渲染時沒有 `window` 與 `localStorage`，使用前先用 `isPlatformBrowser` 判斷。
- 讀取後端用 `ApiService.load`（只在瀏覽器查詢），建置不能依賴後端；登入後的請求用 `AccountService.request`。
- 圖片路徑用 `imageUrl()` 補上網域。
- 集字格、落款、春聯的計算是純函式，放在 `common/`，規則要與兩個 App 一致。
- 測試的 API 回應集中在 `src/testing/responses.ts`，單元測試與版面檢查共用。
