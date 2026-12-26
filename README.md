<div align="center">

# 🅰️ 墨山河 chinese-artwork（前台）

**以 Angular 21 打造的書畫藝術網站前台：書法集字、最新消息、深淺色主題，支援 SSR 預渲染**

[![CI](https://github.com/AnthonyFuFu/chinese-artwork/actions/workflows/CI.yml/badge.svg)](https://github.com/AnthonyFuFu/chinese-artwork/actions/workflows/CI.yml)
[![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Angular Material](https://img.shields.io/badge/Angular_Material-21-757575?logo=materialdesign&logoColor=white)](https://material.angular.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![RxJS](https://img.shields.io/badge/RxJS-7-B7178C?logo=reactivex&logoColor=white)](https://rxjs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-測試-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

🌐 線上預覽：[anthonyfufu.github.io/chinese-artwork](https://anthonyfufu.github.io/chinese-artwork/) ・
🔗 後端專案：[ChineseArtwork](https://github.com/AnthonyFuFu/ChineseArtwork)

[功能特色](#-功能特色) ・
[技術亮點](#-技術亮點) ・
[專案結構](#-專案結構) ・
[快速開始](#-快速開始) ・
[部署](#-部署github-pages)

</div>

---

## ✨ 功能特色

| | 功能 | 說明 |
|:---:|---|---|
| 🏠 | **首頁** | Owl Carousel 輪播橫幅、最新消息與精選專題（活動 / 消息 / 展覽 / 更新分類），每篇都有詳細頁（`/news/:id`、`/featured/:id`），圖片載入失敗自動替換預設圖 |
| ✍️ | **書法集字** | 在搜尋框輸入文字，每個字依序往下列出；為每列挑選書體（甲骨、金文、小篆…），第幾列就填入集字格或春聯的第幾個位置，重複的字也能各自選擇 |
| 🔍 | **部首檢字** | 依筆畫瀏覽 214 部首或輸入一個字反查，收集要寫的字後一次帶到字典 |
| 📜 | **詩詞選字** | 依朝代 → 作者瀏覽從《詩經》到清代的名詩（`/dictionary/poetry`），點一首就把整首的字帶到字典 |
| 🏮 | **春聯選字** | 用關鍵字或類別查春聯、橫批與四字吉語（`/dictionary/couplet`），可另選橫批；點一副就換成合適的春聯紙，每個字再自己挑字形 |
| 📅 | **月份雅稱** | 農曆各月、節氣、每一天與季節的別稱（`/dictionary/month-alias`），依月份瀏覽或輸入文字查全部，點一個就帶到字典，適合寫落款 |
| 🔲 | **集字格** | 自訂列數、行數與空白行，可選十字格 / 九宮格 / 無框（可開關中心虛線）與 1:1、1:1.5、1:2 寬高比；寬螢幕停靠在右側（可拖曳調整寬度），窄螢幕平時只佔底部一條、不遮住字形，點開才看整張 |
| 🖋️ | **落款** | 集字格的設定，開啟後在空白行寫一行或二行小字（第二行低半個字，第一行早一個字結束），二行時各有一個輸入框，自己決定從哪個字換行，沒有格子、可開關中心虛線；字典上方以「正文／落款」切換，文字放在網址的 `?sign=`（以 `/` 分行），從月份雅稱點選時會接在後面 |
| 🧧 | **春聯** | 三聯式（七言上下聯＋4 或 7 字橫批）、二聯式（七言）、四字多幅；紅紙灑金、每個字有淡金圓光，天地各留半個字 |
| 🖼️ | **藝術家 / 作品** | 與首頁同風格的展示頁，可依時期（`?period=`）或類別（`?category=`）篩選 |
| 🔎 | **站內搜尋** | 頁首搜尋框可用姓名、作品、朝代、典藏地等關鍵字找藝術家與作品（`/search?q=`），以空白分隔多個關鍵字 |
| 💬 | **駐站藝術家與訊息** | 會員可以看駐站藝術家展示的作品與價格，傳訊息詢問或購買；雙方在訊息頁對話，每 4 秒更新，選單顯示未讀數 |
| 📮 | **意見回報** | 不用登入就能寄給管理員，在後台處理 |
| 🎨 | **七種色調** | 橘、白、藍、紫、粉、石青石綠、暗色，於帳號設定點選即套用全站，記在 `localStorage` 且首次繪製前就套用 |
| 📑 | **可收合側邊選單** | 依螢幕寬度自動收合，收合狀態一併保存；麵包屑隨路由自動更新 |
| 📄 | **說明頁** | 關於、聯繫、隱私與條款（`/about`、`/contact`、`/privacy`、`/terms`），文字在 `src/app/content/site_pages.json`；iOS 與 Android 各放一份相同的檔案，修改時要一起更新 |
| 🧑 | **帳號** | 會員與藝術家都能登入（`/login`），會員可以用信箱（驗證後開通）或 Google 註冊（`/register`）、忘記密碼時用信箱重設（`/forgot-password`），編輯個人資料、頭像與印章（`/profile`）；色調與集字格預設值（`/settings`）存在瀏覽器 |
| 🔴 | **印章** | 登入後把自己的印章蓋在集字格上：引首章、壓角章在最右邊的格線，落款章、姓名章接在落款的字後面；線遇到印章會斷開，四周約 0.3 公分不畫線 |

> 字形圖片、部首、詩詞、春聯、月份雅稱、藝術家、作品、最新消息與橫幅都來自 [ChineseArtwork](https://github.com/AnthonyFuFu/ChineseArtwork) 的 Web API；個人資料、印章、駐站藝術家、訊息與意見回報也存在後端，偏好設定存在瀏覽器。

## 🧠 技術亮點

| 主題 | 做法 |
|------|------|
| **Standalone Components** | 不使用 NgModule，元件各自宣告相依 |
| **路由懶載入** | `loadComponent` / `loadChildren` 依頁面拆分程式碼；`Show`（展示頁：首頁、藝術家、作品）與 `Main`（工作區：字典）兩種版面 |
| **混合渲染（SSR）** | `app.routes.server.ts` 逐頁設定：首頁、藝術家、字典用 **Prerender**，作品畫廊用 **Client** 渲染 |
| **SSR 相容** | 存取 `localStorage`、`window` 前以 `isPlatformBrowser` 判斷，避免伺服器端渲染時出錯 |
| **狀態管理** | `MenuService` 以 RxJS `BehaviorSubject` 推送麵包屑，元件訂閱並在銷毀時取消 |
| **元件通訊** | `input` / `output`：字形選擇元件發出事件，字典頁以 Signals 保存每列選擇，再傳入集字格顯示 |
| **API 封裝** | `ApiService` 統一管理 `baseUrl` 與載入 / 失敗狀態（`httpResource`），`CharacterService`、`ContentService` 繼承使用；只在瀏覽器查詢，建置不依賴後端 |

## 🛠 技術棧

| 分類 | 技術 |
|------|------|
| 框架 | Angular 21（Standalone、Signals、新版控制流程 `@for` / `@if`） |
| 渲染 | Angular SSR（`@angular/ssr`）、Express 伺服器 |
| UI | Angular Material + CDK、Tailwind CSS 4、ngx-owl-carousel-o |
| 非同步 | RxJS 7、HttpClient |
| 測試 | Vitest + jsdom、Playwright（版面檢查） |
| CI / 部署 | GitHub Actions → GitHub Pages |

## 📂 專案結構

```text
src/
├── app/
│   ├── app.routes.ts            # 前端路由（懶載入）
│   ├── app.routes.server.ts     # 每個路由的渲染模式（Prerender / Client）
│   ├── common/                  # 路由常數、型別定義
│   ├── content/                 # 說明頁文字（三個專案共用）
│   ├── layout/                  # 版面：show（展示頁）、main（工作區）、header、footer、left-side-bar
│   ├── pages/                   # 頁面：index、artist、artwork、search-results、dictionary、radical、poetry、couplet、month-alias
│   ├── components/              # banner、card、news、character-row、poem-grid（面板）、paper（畫紙）、grid-options、resident-card、search、user、breadcrumb
│   └── services/                # api、character、content、poetry、couplet、month-alias、account、menu、theme
├── environments/                # 後端 API 位址
├── main.ts / main.server.ts     # 瀏覽器 / 伺服器進入點
├── server.ts                    # SSR Express 伺服器
└── material-theme.scss          # Angular Material 主題
e2e/                             # 版面檢查（Playwright）
```

## 🚀 快速開始

### 環境需求

- Node.js 22 以上
- npm 11

### 安裝與啟動

```bash
npm install
npm start            # 開發伺服器 http://localhost:4200
```

Windows PowerShell 若無法執行 `ng` 指令，先調整執行原則：

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### 常用指令

| 指令 | 說明 |
|------|------|
| `npm start` | 啟動開發伺服器（熱重載） |
| `npm run build` | 正式建置，輸出到 `dist/chinese-artwork/` |
| `npm run serve:ssr:chinese-artwork` | 以 Node 啟動 SSR 伺服器 |
| `npm test` | 以 Vitest 執行單元測試 |
| `npm run test:layout` | 以 Playwright 在七種螢幕寬度檢查每一頁的對齊與溢出（第一次先執行 `npx playwright install chromium`） |
| `npx ng generate component <name>` | 產生新元件 |

### 版面規則

頁面寬度只在 `src/styles/glass.css` 決定：展示頁的 header、橫幅與頁尾用 `ui-frame`，工作區頁面用 `ui-page`，元件不自行設定 `max-width` 與置中。`e2e/layout.spec.ts` 會檢查，新增頁面時把網址加進清單。

### AI 協作（MCP）

`.mcp.json`（Claude Code）與 `.vscode/mcp.json`（VS Code）設定了兩個 MCP server，`npm install` 後即可使用：

| Server | 用途 |
|------|------|
| `angular-cli` | 查 Angular 官方文件、範例與建議寫法 |
| `playwright` | 開瀏覽器操作網站、截圖、看錯誤訊息（需要已安裝 Chrome） |

### 設定後端位址

- **正式建置**：`src/environments/environment.ts` 的 `baseUrl`，預設為正式站。
- **本機開發**（`npm start`）：`proxy.conf.json` 把 `/api` 與 `/upload` 轉送到正式站；要改接本機後端時，把 `target` 換成本機網址。

## 🚢 部署（GitHub Pages）

push 到 `master` 時，[`.github/workflows/CI.yml`](.github/workflows/CI.yml) 會自動：

1. `npm ci` 安裝套件
2. 執行單元測試與版面檢查，沒過就不部署
3. 以 `--output-mode=static --base-href=/chinese-artwork/` 建置成純靜態網站
4. 複製 `index.csr.html` 為 `404.html`，讓重新整理內頁時仍能回到 Angular 路由
5. 上傳並部署到 GitHub Pages
