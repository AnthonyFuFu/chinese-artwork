# 系統設計：分層與資料流

| 層 | 位置 | 負責 | 不可以 |
| --- | --- | --- | --- |
| 版型 | `layout/` | 標題列、側欄、頁尾、`<router-outlet>` | 查詢某一頁的資料 |
| 頁面 | `pages/` | 取得資料、組合元件、對應網址 | 被其他頁面 import |
| 元件 | `components/` | 接收 `input()`、送出 `output()`、呈現畫面 | 自己決定頁面寬度 |
| 服務 | `services/` | 後端查詢、共用狀態、登入 | 操作 DOM |
| 規則 | `common/` | 純函式與型別 | import Angular 服務 |

- 依賴方向固定往下：頁面、元件、服務、規則。下層不能 import 上層。
- 後端回傳的格式在 `services/` 轉成 `common/models` 的型別，元件不處理後端欄位的差異。
- 後端只增加欄位，前端遇到缺少的欄位要能正常顯示。
- 前端的權限判斷只影響顯示，真正的檢查在後端。不使用 `bypassSecurityTrust*` 或直接寫入 `innerHTML`。

## 本專案的做法

- 新增頁面要同時改 `common/routes-url.ts`、`app.routes.ts` 與 `app.routes.server.ts` 的渲染模式。
- 預渲染時沒有 `window` 與 `localStorage`，使用前先用 `isPlatformBrowser` 判斷。
- 讀取後端用 `ApiService.load`（只在瀏覽器查詢），建置不能依賴後端；登入後的請求用 `AccountService.request`。
- 圖片路徑用 `imageUrl()` 補上網域。
- 集字格、落款、春聯的計算是純函式，放在 `common/`，規則要與兩個 App 一致。
- 測試的 API 回應集中在 `src/testing/responses.ts`，單元測試與版面檢查共用。
