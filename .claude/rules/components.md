---
paths:
  - "src/app/**/*.html"
  - "src/app/components/**"
  - "src/app/pages/**"
  - "src/app/layout/**"
---

# 元件化與版型分離

- 版型只有兩種：展示頁用 `layout/show`，工作區（字典、帳號）用 `layout/main`。新頁面先選版型，不要在頁面裡重做標題列。
- 出現在兩個以上頁面的區塊才放 `components/`；只有一頁使用的留在該頁資料夾。
- 新增前先找現有元件：`load-state`、`page-hero`、`breadcrumb`、`filter-tabs`、`segmented`、`stepper` 與各種卡片。
- 元件用 standalone，輸入用 `input()`、`input.required()`，輸出用 `output()`，雙向用 `model()`。
- 元件不讀取網址，也不自己查詢資料；由頁面傳入。只有登入、對話、字典這類全站共用的狀態，可以直接取用服務。
- 要加第三個布林參數來改變外觀時，改成拆元件或用 `<ng-content>`。
- 樣式寫在元件自己的 CSS，不用 `::ng-deep` 改自己的其他元件（只有第三方套件例外，例如輪播）；重複出現的樣式放 `src/styles/glass.css`。
- 樣板只放簡單判斷，計算放在 `computed()`；`@for` 的 `track` 用資料的 id。
