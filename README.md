# 課表＆結業證書產生器

聯成電腦（臺北市／新北市申請）— 退輔會、二度就業婦女自主訓練用的「課程時間表＋結業證書」產生網站。
純前端（HTML／CSS／JavaScript），不需要伺服器、不需要安裝任何東西，學員資料只留在使用者自己的瀏覽器，不會上傳。

## 資料夾說明

| 路徑 | 用途 | 多久會改 |
|---|---|---|
| `index.html` | 網頁骨架 | 很少 |
| `assets/style.css` | 版面與樣式（含證書橫式 A4） | 偶爾 |
| `js/app.js` | 主程式（排課、產出課表與證書、下載 PDF） | 很少 |
| `js/data/courses.js` | **課程清單與每堂課綱** | 常改 |
| `js/data/campuses.js` | **分校名稱、地址、立案字號與補習班登記全名** | 偶爾 |
| `assets/watermark.jpg` | 結訓證明的淺綠色「聯成電腦」浮水印 | 很少 |
| `js/data/holidays.js` | **休假日（人事行政總處辦公日曆）** | 每年一次 |
| `vendor/` | 產生 PDF 用的程式庫（已內建，不用網路） | 不改 |
| `.github/workflows/pages.yml` | push 之後自動發布到 GitHub Pages | 不改 |
| `push.bat`／`push.sh` | 一鍵 commit ＋ push | 不改 |
| `CHANGELOG.md` | 更新紀錄 | 每次大改 |

## 第一次上傳到 GitHub（只做一次）

1. 在 GitHub 建立一個新的 repository（建議設為 **Private**，名稱例如 `lcc-course-generator`），**不要**勾選「Add a README」。
2. 在這個資料夾開啟終端機（Windows 可在資料夾空白處按右鍵 →「在終端機中開啟」），輸入：

```bash
git remote add origin https://github.com/你的帳號/lcc-course-generator.git
git push -u origin main
```

3. 到 GitHub 的 repository →「Settings」→「Pages」→「Build and deployment」→ Source 選 **GitHub Actions**。
4. 等 1～2 分鐘，網站網址會顯示在 Pages 頁面（形如 `https://你的帳號.github.io/lcc-course-generator/`）。

> 這個資料夾已經初始化好 Git（`git init` 和第一個 commit 都做好了），不需要再 `git init`。

## 日常更新（每次修改後）

1. 修改檔案（例如 `js/data/courses.js` 改課綱）。
2. 直接點兩下 **`push.bat`**（Mac／Linux 用 `./push.sh`），輸入一句修改說明，按 Enter，就會自動 commit 並 push。
3. 約 1～2 分鐘後網站自動更新。

想自己用指令也可以：

```bash
git add -A
git commit -m "修改說明"
git push
```

## 常見修改怎麼做

**修改某堂課的內容**：打開 `js/data/courses.js`，找到課程名稱，改對應那一行（一行＝一堂）。每門課的行數不能增減（退輔會 65 行、二度就業 20 行），否則課表堂數會對不上。

**新增一門課**：
1. 在 `COURSE_LIST`（退輔會）或 `COURSE_LIST2`（二度就業）加上課程名稱。
2. 在檔案下方新增 `SYL["課程名稱"] = [ ... ];`，退輔會放 65 行、二度就業放 20 行。

**新增休假日／新年度**：打開 `js/data/holidays.js`，依格式補上日期（只需要列週一到週五的休假日），並在上方註明資料來源。

**新增分校**：打開 `js/data/campuses.js`，照現有格式加一行（`lic` 是結訓證明右上角的立案字號，`full` 是補習班登記全名，會顯示在課表的「培訓機構」和結訓證明最下方）。

**修改結訓證明版面**：文字內容在 `js/app.js`（搜尋「結 訓 證 明」），字級與位置在 `assets/style.css` 的 `.cert` 區塊。

## 版本控管建議

- 每次修改就 commit 一次，說明寫清楚（例如「更新 AI指揮家 第 12 堂內容」）。
- 發生錯誤想退回上一版：到 GitHub 的 Commits 頁面找到正確版本，或使用 `git revert 版本號`。
- 重要版本（例如每年開班前）可以標記：

```bash
git tag -a v2027-1 -m "2027 年第 1 期開班版本"
git push --tags
```

## 注意事項

- **請勿把學員名單、身分證字號、已產生的 PDF 放進 repository**（`.gitignore` 已排除 `*.pdf`、`*.xlsx`、`*.csv`，但仍請小心）。這個網站本身不儲存任何學員資料。
- 建議 repository 設為 Private。若用 GitHub 免費帳號，Private repository 無法使用 GitHub Pages，需要改成 Public，或改用其他靜態網站空間（見下方）。
- 休假日請每年依人事行政總處公告核對。

## 不用 GitHub Pages 也可以

這是純靜態網站，整個資料夾內容放到任何網站空間都可以執行，例如 Netlify、Cloudflare Pages、公司自己的網頁伺服器（把資料夾上傳即可，不需要資料庫）。

## 本機預覽

直接點兩下 `index.html` 就能在瀏覽器開啟；或在資料夾內執行 `python -m http.server 8000`，再開 `http://localhost:8000`。
