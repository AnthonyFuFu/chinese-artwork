---
paths:
  - "src/**/*.html"
  - "src/**/*.css"
  - "src/app/components/**"
  - "src/app/pages/**"
---

# 無障礙設計

- 用正確的 HTML：換頁用連結，動作用 `<button type="button">`，不要在 `div` 上綁點擊。
- 每頁只有一個 `h1`，標題層級不跳級；主要內容放在唯一的 `<main>`。
- 每個輸入欄位都有 `<label>` 或 `aria-label`，不能只靠 placeholder。只有圖示的按鈕要有 `aria-label`，裝飾圖示加 `aria-hidden="true"`。
- 有意義的圖片寫 `alt`，裝飾圖片用 `alt=""`。
- 只用鍵盤要能完成所有操作：Tab 順序合理、看得到焦點、Esc 能關閉選單與對話框，關閉後焦點回到原本的按鈕。
- 開關與選取狀態用 `aria-expanded`、`aria-pressed`、`aria-current` 表示；狀態更新用 `role="status"`，錯誤用 `role="alert"`。
- 文字與背景對比至少 4.5:1（大字 3:1）；不能只用顏色表達意思。
- 尊重 `prefers-reduced-motion`；會自動播放的內容要能暫停。
- 點擊範圍用 `--tap-target`；焦點樣式已在 `base.css`，不要用 `outline: none` 蓋掉。
- 玻璃效果要在 `prefers-reduced-transparency` 時退回實色。
- 單一漢字的按鈕要有完整的說明，例如「選擇王羲之的『永』」。

## 尚未達到

- 沒有「跳到主要內容」的連結。
- 換頁後焦點不會移到新頁面的標題，螢幕閱讀器不知道已經換頁。
- 首頁輪播的每一張都用 `h1`，應該只有一個。
