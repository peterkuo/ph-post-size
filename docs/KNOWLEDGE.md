# ph-post-size 知識庫

## 🎯 願景、憲法與真人原話
- **最高原則（真人原話，2026-12-27）**：「真人比評審團更貴。減少真人的介入」——新 App 出廠前必先在 AI 內部完成「硬防線全綠 ⇄ 獨立唯讀評審團 2.1 雙端截圖打分（≥ 90 分且零 P0/P1）」閉環。
- **地區限定定位**：屬於 **(A) 類硬法規／硬格式地區限定 App**（`data-region="PH"`），專注解決菲律賓國內寄件常見的 `÷3500` 與 `÷5000` 體積重計費差異、LBC N-Pack / Kilobox、J&T A1/A4/A3 袋型與 PHLPost `L + Girth ≤ 300 cm` 規格檢核痛點。
- **Beta 單語政策（R127）**：產品內文先採單語 `en` 並強制隱藏 `#language`，守住手機頂列單行 ≤ 56px；公開清單 `tools/directory-names.json` 仍提供完整 18 語系名稱並標註菲律賓地區。

## 💡 給人看的技術真相與決策依據
- **為什麼同時並排顯示 `÷3500` 與 `÷5000`？** 菲律賓國內電商件（如 J&T Express PH 與部分 LBC 國內箱件路線）常採 `L×W×H ÷ 3500`，而 PHLPost 郵政與一般空運貨件標準多採 `÷5000`；兩者對輕泡貨（如鞋盒、枕頭）的計費重差距可達 40% 以上，並排顯示讓寄件人一眼看懂門市可能套用的高標與低標。
- **為什麼軟袋不用單純長×寬比對，而採包覆幾何 `L+H` 與 `W+H`？** 實體快遞塑膠袋（Pouch）平量長寬雖大，但放入有厚度的盒裝或蓬鬆物時，高度會吃掉袋面寬度與長度；改用 `d1 + d3 <= pouchL`、`d2 + d3 <= pouchW` 且限制鼓脹厚度 `maxBulgeCm`，可避免「表面量起來塞得進、門市卻因撐破封口拒收」的誤判。
- **為什麼採 `mm10`（0.1 mm）與整數克計算？** 避免 `in` ↔ `cm` 換算（`1 in = 25.4 mm = 254 mm10`）與除數運算產生浮點誤差，確保 `billableGrams === Math.max(actualGrams, selectedVolGrams)` 絕對精準。

## ⭐ 核心決策與踩坑解法
- **超限護欄與級距推薦必須連動（Round 1 P1 解法）**：曾出現 `L+Girth > 300 cm` 或 `L+W+H > 300 cm` 護欄亮紅燈 `Exceeds Limit`，但外箱級距仍顯示 `Recommended` 的矛盾。已於 `jnt-box-xl` 補 `maxSumCm: 300`、`phl-ems` 補 `maxGirthCm: 300`，並在 `evaluateParcel()` 規定 `!withinCourierLimits` 時強制 `recommendedTier = null`。
- **失敗膠囊語意區分**：軟袋在勾選「硬箱／防折」時顯示 `Skipped`、僅超重時顯示 `Overweight`、超總長顯示 `Over limit`、尺寸不足才顯示 `Too small`，避免「小東西選硬箱卻被標 Too small」的誤導。
- **R161 與 R105 共存**：使用 `@media screen { [hidden] { display: none !important; } }`，確保螢幕端遵循 `hidden` 不被 flex/grid 蓋掉，同時 `@media print` 可不受 `!important` 阻礙完整展開雙欄輸出 A4 對帳單。
- **R195 手機 `--top-gap`**：桌面維持 `28px` 呼吸感，`@media (max-width: 600px)` 收斂為 `10px`，避免與 `env(safe-area-inset-top)` 疊加造成過寬頂部留白。

## 📥 近期收件區
- **2026-12-27（`v001 · Beta` 首發完成）**：通過 `verify.mjs`（20/20）、`stability-lint --strict`（0 error / 0 warn）、`stability-smoke`（8/8）與評審團 2.1 Round 2 實機複驗（**93 / 100**）。日後轉正式版（摘 `Beta`）待辦：抽離狀態標籤至 `locales.js` 補齊 18 語系 UI、`#toast` 改頂部安全區錨定、處理尺寸為 `0` 暫態提示語、並執行 5 角色 `PERSONA-QA`。
