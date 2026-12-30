---
paths:
  - "src/index.html"
  - "src/app/app.routes*.ts"
  - "src/app/pages/**"
  - "public/**"
---

# SEO 與 Meta 管理

- 每個公開頁面都有自己的 `<title>`（「頁面名稱｜墨山河」）與 description；文章與藝術家用實際的標題與摘要。
- 標題寫在路由的 `title`，其他 meta 用 Angular 的 `Meta` 服務更新，要在預渲染時就寫進 HTML；搜尋與分享服務不一定會執行 JavaScript。
- 每個公開頁面都有 canonical 與 `og:title`、`og:description`、`og:image`、`og:url`。圖片與網址用完整網址，並包含 GitHub Pages 的子路徑。
- 登入、個人資料、訊息、設定、搜尋結果加上 `noindex`。
- 內容真的存在才加結構化資料（JSON-LD），不能寫不實的評分或價格。
- 標題、說明、主要網址與 `noindex` 由 `PageMeta` 統一更新：預設值寫在路由的 `title` 與 `data`，讀到資料後再呼叫 `update`。
- `sitemap.xml` 由 `npm run sitemap` 依建置結果產生，不用手動維護。

## 尚未達到

- 文章與藝術家的標題、說明要等瀏覽器讀到資料才更新，預渲染的 HTML 仍是「最新消息」等固定文字；改善前要先決定是否在建置時讀取後端資料。
