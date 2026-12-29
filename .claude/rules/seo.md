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
- 新增公開頁面時同步更新 sitemap。

## 尚未達到

- 每一頁的標題都是「墨山河」，description 與 og 也共用同一份。
- 沒有 canonical、`noindex` 與 `sitemap.xml`。
