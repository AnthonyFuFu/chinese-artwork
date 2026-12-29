---
paths:
  - "src/app/**/*.ts"
---

# 狀態管理

| 狀態 | 放在哪裡 |
| --- | --- |
| 只有一個元件使用 | 元件內的 `signal` |
| 篩選、搜尋、目前項目 | 網址，用 `withComponentInputBinding` 接成 `input()` |
| 後端資料 | `ApiService.load`，回傳 `value`、`loading`、`failed`、`reload` |
| 登入、對話、色調、集字內容 | `services/` 的單例服務 |
| 使用者偏好 | `localStorage`，經由對應的服務讀寫 |

- 不引入 NgRx 等狀態套件；Signals 已經足夠。
- 服務對外只給唯讀的 signal，修改經由方法。
- 能算出來的值用 `computed()`，不另外存一份。`effect()` 只用來同步到外部（儲存、DOM），不用來更新另一個 signal。
- 更新物件與陣列時產生新的值，不直接修改。
- 換帳號或登出時，要清掉前一個人的資料。
