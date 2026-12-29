# 墨山河 chinese-artwork（Angular 網站）

書畫網站前台：書法字典、集字格、春聯、藝術家與訊息。Angular 21（standalone、Signals）、SSR 預渲染，部署在 GitHub Pages。功能見 `README.md`，後端是 `ChineseArtwork` 專案。

## 開發憲法

- 版型決定位置，頁面組合內容，元件負責呈現，服務負責資料，`common/` 負責計算。一個檔案只做其中一件事。
- 預設預渲染（SSG）；只有內容取決於網址參數或登入者時，才改在瀏覽器產生（CSR）。
- 每個會讀取資料的畫面都要處理四種狀態：載入中、沒有資料、失敗、成功。四種都要實際看過。
- 規範互相衝突時的順序：安全與資料正確、使用者能不能用（含無障礙）、效能、寫法一致。
- 先用最簡單的做法。同樣的東西出現第二次才抽共用，真的有多種做法才用設計模式。
- 新寫的程式必須符合規範。各份規範最後的「尚未達到」是舊程式的落差：改到那裡時提出來，由使用者決定要不要一起改；補好後刪掉那一行。

各主題的規範，改到相關檔案時會自動載入；設計新功能前，先讀相關的幾份：

- `.claude/rules/architecture.md`：系統設計：分層與資料流
- `.claude/rules/components.md`：元件化與版型分離
- `.claude/rules/rendering.md`：SPA 與 SSR、SSG、CSR
- `.claude/rules/performance.md`：程式碼分割、懶載入與效能
- `.claude/rules/state.md`：狀態管理
- `.claude/rules/errors.md`：錯誤邊界與錯誤處理
- `.claude/rules/responsive.md`：響應式設計與版面
- `.claude/rules/accessibility.md`：無障礙設計
- `.claude/rules/seo.md`：SEO 與 Meta 管理
- `.claude/rules/testing.md`：測試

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
