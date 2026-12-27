# ph-post-size 接手紀錄

## 專案定位與地區標記
- **產品名稱**：PH Parcel Vol Weight Calc（菲律賓國內包裹體積重試算）
- **Slug / Repo**：`ph-post-size` / `peterkuo/ph-post-size`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`PH`**（`data-region="PH"`，Philippines）
- **語系政策（R127）**：Beta 期採單語 `en`，強制隱藏 `#language`（`<header>` 與「？」彈窗內皆不顯示語言選單），維持手機頂列單行 `46px`（≤ `56px`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標註菲律賓地區。轉正式版（摘 `Beta`）前依 `webapp-kit/languages.md` 補齊 18 語系 UI 與 `PERSONA-QA`。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 核心功能與合規設計
- **體積重與寄件袋／箱型試算（`calc.js`）**：
  - 採整數 `0.1 mm`（`mm10`）與整數克（`grams`）運算消除浮點飄移；支援 `cm` / `in` 即時換算。
  - 同時計算並對照 **PHLPost**（`÷5000`、`L + Girth ≤ 300 cm`、`≤ 20 kg`）、**LBC Express**（`÷3500`、N-Pack Sakto/S/M/L 與 Kilobox Mini/Slim/S/M/L/XL）、**J&T Express PH**（`÷3500`、Pouch A1/A4/A3 與 Own Box Express L/XL、`L ≤ 150 cm`、`L+W+H ≤ 300 cm`、`≤ 50 kg`）。
  - 軟袋採實際包覆幾何檢核（`L+H`、`W+H` 與鼓脹厚度上限 `maxBulgeCm`），並支援「硬箱／防折（Skip flat mailers）」開關與「尺寸超限同時封鎖推薦級距」防矛盾機制。
- **法規元資料 `LAW_META` 與免責三要素（R130）**：
  - `calc.js` 導出 `LAW_META = { region: 'PH', taxYear: '2025-2026', effectiveFrom: '2025-01-01', reviewDue: '2027-01-01', authority: 'PHLPost / LBC Express / J&T Express Philippines', officialUrl: 'https://phlpost.gov.ph/' }`，並以 `Date.UTC()` 比對 `reviewDue`，逾期顯示低調黃色警示條 `#lawReviewBanner` 且維持開放試算。
  - 主畫面結果區旁與「？」說明彈窗內皆具備免責三要素。
- **雙導流與列印（R110 / R053 / R161）**：
  - `#moreApps` 僅置於「？」彈窗底部（`#feedback` 旁），指向 `https://peterkuo.github.io/webApps/`。
  - `#share` 置於「？」彈窗頂端，守住主頁極簡。
  - `@media screen { [hidden] { display: none !important; } }` 搭配 `@media print` 強制展開雙欄輸出正式 A4 對帳單。

## 已測項目與硬防線／評審結果
- `node tools/icons.mjs`：PASS（產出幾何紙箱線條 PNG 180/192/512）
- `node tools/prepare-preview.mjs`：PASS（`v001`，建置零 CDN `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（含 `LAW_META`、`Date.UTC` 過期邊界、`÷3500` vs `÷5000`、英吋整數轉換、軟袋包覆幾何、PHLPost Girth／J&T 總長超限阻斷推薦、18 語 `directory-names.json`、雙導流白名單、SW 資產一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ph-post-size --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ph-post-size`：PASS（8/8 gates）
- **獨立唯讀「評審團 2.1」實機截圖閉環**：
  - Round 1：87/100（發現超限護欄與 `checkTierFit` 推薦不同步之 P1 及手機首屏除數裁切等 P2）。
  - Round 2（修繕複驗）：**93 / 100**（零 P0／P1 缺陷，R105/R110/R099/R053/R127/R130/R170 全數 PASS；`1280×800` `shRatio: 1`、`390×844` `shRatio: 1.16`、頂列 `46px`）。

## 公開清單 18 語系一句話自然簡介草稿（R040）
- `en`: Compare actual vs volumetric weight (÷3500 vs ÷5000) and check PHLPost, LBC, and J&T Express PH pouch tiers offline.
- `zh-TW`: 離線試算菲律賓 PHLPost、LBC 與 J&T Express 國內包裹實際重量與體積重（÷3500／÷5000）並檢核寄件袋與箱型規格。
- `zh-CN`: 离线计算菲律宾 PHLPost、LBC 与 J&T Express 国内包裹实重与体积重（÷3500／÷5000），并核对快递袋与箱型规格。
- `ja`: フィリピン国内宅配（PHLPost・LBC・J&T）の実重量と容積重量（÷3500・÷5000）、対応パウチ・箱サイズをオフラインで試算します。
- `ko`: 필리핀 국내 택배(PHLPost·LBC·J&T) 실중량 대 부피무게(÷3500 vs ÷5000)와 파우치·박스 규격을 오프라인으로 확인하세요.
- `es`: Calcula peso real y volumétrico (÷3500 vs ÷5000) y verifica tamaños de sobres y cajas para PHLPost, LBC y J&T en Filipinas sin conexión.
- `pt`: Compare peso real e volumétrico (÷3500 vs ÷5000) e confira tamanhos de envelopes e caixas para PHLPost, LBC e J&T nas Filipinas offline.
- `fr`: Calculez le poids réel vs volumétrique (÷3500 vs ÷5000) et vérifiez les formats de pochettes et colis PHLPost, LBC et J&T aux Philippines hors ligne.
- `de`: Vergleichen Sie Ist- und Volumengewicht (÷3500 vs. ÷5000) sowie Versandbeutel- und Paketstufen für PHLPost, LBC und J&T (Philippinen) offline.
- `it`: Confronta peso reale e volumetrico (÷3500 vs ÷5000) e verifica buste e scatole per PHLPost, LBC e J&T nelle Filippine offline.
- `ru`: Сравнивайте фактический и объёмный вес (÷3500 и ÷5000) и проверяйте размеры пакетов и коробок PHLPost, LBC и J&T на Филиппинах офлайн.
- `tr`: Filipinler’de PHLPost, LBC ve J&T için gerçek ve hacimsel ağırlığı (÷3500 ve ÷5000) karşılaştırıp poşet/kutu boyutlarını çevrimdışı kontrol edin.
- `ar`: احسب الوزن الفعلي مقابل الحجمي (÷3500 و÷5000) وتحقق من أحجام الأظرف والصناديق لدى PHLPost وLBC وJ&T في الفلبين دون اتصال.
- `hi`: फ़िलीपींस में PHLPost, LBC और J&T के लिए वास्तविक बनाम वॉल्यूमेट्रिक वज़न (÷3500 vs ÷5000) और पाउच आकार ऑफ़लाइन जांचें।
- `bn`: ফিলিপাইনে PHLPost, LBC এবং J&T-এর জন্য প্রকৃত বনাম ভলিউমেট্রিক ওজন (÷3500 বনাম ÷5000) এবং পাউচ মাপ অফলাইনে যাচাই করুন।
- `id`: Bandingkan berat aktual vs volume (÷3500 vs ÷5000) dan cek ukuran pouch serta boks PHLPost, LBC, dan J&T di Filipina secara luring.
- `vi`: So sánh cân nặng thực và trọng lượng quy đổi (÷3500 vs ÷5000) cùng kích cỡ túi/hộp PHLPost, LBC, J&T tại Philippines ngoại tuyến.
- `th`: คำนวณน้ำหนักจริงเทียบน้ำหนักปริมาตร (÷3500 กับ ÷5000) และตรวจสอบขนาดซองและกล่องของ PHLPost, LBC และ J&T ในฟิลิปปินส์แบบออฟไลน์

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已初始化 `main` 分支並完成乾淨本機提交（`v001 · Beta`）。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/ph-post-size`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="PH"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/ph-post-size/`
- **Local 測試清單**：已透過 `catalog.mjs --add ph-post-size "PH Parcel Vol Weight Calc"` 登記。

## 已知限制與下一步
- 轉正式版（移除 `Beta`）前需補齊全 18 語系 UI（抽離 `app.js` / `calc.js` 狀態標籤至 `locales.js`）與 5 角色黑盒假人驗貨（Persona QA），並可一併微調 `#toast` 改頂部錨定、尺寸為 `0` 時的提示語氣。
- 待 GH 發布員排隊建倉、推送、啟用 Pages 並投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:04:53.766Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ph-post-size（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ph-post-size/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ph-post-size --sync --queue` 投遞至 `webApps` 待合批收錄。
