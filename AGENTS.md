# ph-post-size

- 使用繁體中文（台灣）記錄協作與交接文件；公開網頁預設使用英文（`en`）。
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 代碼 `PH`（Philippines，公開清單標記 `data-region="PH"`）。
- **法規與費率基礎**：PHLPost、LBC Express、J&T Express Philippines 國內包裹體積重（`L×W×H ÷ 3500` 與 `÷ 5000` 對照）與寄件袋／箱型規格試算；純邏輯檔 `calc.js` 導出 `LAW_META`（`reviewDue: '2027-01-01'`）。
- **語系政策（R127）**：Beta 期採單語 `en`，強制隱藏 `#language` 維持手機頂列單行 ≤ 56px；`tools/directory-names.json` 仍補齊全 18 語系名稱與適用地區標註；轉正前依 `webapp-kit/languages.md` 補齊 18 語系 UI。
- **開工與提交**：本專案為獨立 Git 儲存庫（`main` 分支），所有驗證須於本目錄執行 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs . --strict` 與 `node ../webapp-kit/tools/stability-smoke.mjs .`。
