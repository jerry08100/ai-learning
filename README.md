# 知識世界

免費的知識學習網站，用像素地圖把知識拆成一則一則的短課，不用註冊就能學。

- **地球永續國**：氣候治理、碳盤查、碳足跡、節能、綠電與碳權。
- **華夏史國**：中國歷史通識，從先秦到清，八個時代分成八區。
- **AI 智能國**：AI 基礎觀念、機器學習、資料、治理、生成式 AI 與導入，另有 Claude 工具和網路協定兩座小島。
- **演武島**：永續國與 AI 國各有一座，依據 iPAS 歷屆考題建置，用題目檢查自己學會了沒。

學習方式：選一區，讀完每一則、做小檢查，整層讀完再挑戰試煉，通過就開放後面的內容。進度存在瀏覽器，用同步碼可以跨裝置接著學。

**線上版：https://jerry08100.github.io/ai-learning/**

> **來源。** 演武島（題庫練習）fork 自 [`yazelin/ipas-ai-quiz`](https://github.com/yazelin/ipas-ai-quiz)（原作者 林亞澤，程式碼 MIT）。題庫、解析、資料維護與考生社群都留在上游，本 fork 只做兩處客製：
>
> - **預設初級**：第一次進站時「練習範圍」預設只勾初級（科目 1、2）；要練中級自己勾就好，之後會記住你的選擇。
> - **部署網址**：部署在 <https://jerry08100.github.io/ai-learning/>（`canonical` / `og:url` 指到這裡；AI 國與地圖進度有雲端同步，後端在 `04_同步後端/`；淨零碳演武島只存本機）。
>
> 上游原站：<https://yazelin.github.io/ipas-ai-quiz/> ｜ 上游 repo：<https://github.com/yazelin/ipas-ai-quiz>

## 演武島（題庫練習）

以下說明 AI 演武島，內容依據 iPAS「AI 應用規劃師（初級・中級）」考題建置。**790 題官方試題**（歷屆公告 611 + 學習指引範例 179），皆官方答案，可依來源分開練。

純靜態前端（vanilla JS，無框架、無 build），進度存在瀏覽器 localStorage;**免帳號、可離線、可裝成手機 App**。雲端同步與每日推播提醒由一個選用的 Cloudflare Worker 提供。

## 功能

- **練習模式**：多選「官方章節」範圍 + 關鍵字過濾 + 三種出題（智慧複習/隨機）；答完即時看正解、詳解、對應教材連結，可寫筆記、加星標。
  - 智慧複習：優先出「答錯的 → 沒做過的 → 還沒掌握的」，讓間隔重複真正生效。
- **模擬考模式**：整份試卷計時作答，交卷前不給答案，結束給分並可逐題檢討。
- **錯題本（Leitner 間隔重複）**：答錯會留著，同一題之後**連續答對 2 次**算掌握、自動移出；一鍵只練錯題。
- **學習統計**：涵蓋率、近期正確率（最近 50 題）、各範圍正確率/掌握度、成就徽章、最近 14 天題數趨勢。
- **每日**：今日挑戰（每天固定 3 題）、每日 AI 觀念卡（**會優先挑你還沒掌握的章節**）、每日目標 / 連續打卡 / 考前倒數（可在設定調）。
- **雲端同步**：一組「同步碼」跨裝置同步進度（含錯題本），免帳號免密碼。
- **每日推播提醒**：到設定時間若當天還沒練，推播提醒（需安裝 PWA;iPhone 需 iOS 16.4+）。
- **可安裝 + 離線**：加到手機主畫面當 App，沒網路也能刷題（題庫已快取）。
- **社群**：每題可「回報」開 GitHub issue;footer 連到考生討論區(GitHub Discussions)；筆記可匯出 Markdown。

## 題庫

官方 **790 題**分兩個來源（練習頁可用「來源」下拉分開練）;另收**本站自製的非官方練習題**（見下）:

**歷屆公告試題 611 題**(`source` 缺省 = 歷屆)
- 初級：114 年第四次 / 115 年第一次 / 115 年第二次 — 科目 1、2
- 中級：114 年第二次 / 115 年第一次 — 科目 1、2、3
- 含中級 35 題「帶圖題」(圖在 `assets/`,題卡會顯示)。
- 每題依官方學習指引分到章節，供「範圍」選擇與弱點統計。
- 正解取自官方公告答案；解析為本站自寫。

**學習指引範例題 179 題**(`source: "學習指引"`,id 以 `lg-` 開頭)
- 取自 5 份官方學習指引(初級科目1/2、中級科目1/2/3)末的範例題。
- **正解與解析皆官方**(學習指引內附)。題卡會標「學習指引範例」。
- **題庫已對齊官方學習指引勘誤表**(初級 11404 版、中級 1150410 版):勘誤中的答案/題目修正已入庫,其餘勘誤項經全庫比對確認無殘留。

**本站自製題 1110 題**(`source: "自製題"`,id 以 `own-` 開頭,**非 iPAS 官方**)
- 依本站「知識」頁的知識點重新出題,初級、中級都有;題卡標「**本站自製・非官方**」,模擬考試卷清單不含這批,題庫下拉選「官方題」即可排除。
- 另有延伸練習題(`source: "延伸題"`,id 以 `ext-` 開頭),同樣是本站自製、非官方。

> 有一個 GitHub Actions(`.github/workflows/watch-resources.yml`)每天監看[官方學習資源頁](https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources),官方一出新試題或學習指引就開 issue 通知,再由人工決定何時更新題庫。

## 資料串接(自製前端)

題庫、觀念卡、考試日期、圖片都是放在 GitHub Pages 上的靜態檔,**已開 CORS(`Access-Control-Allow-Origin: *`)**,任何網域的前端都能直接 `fetch`,**免後端、免金鑰**。想自己做一套前端、或拿題庫做別的用途,直接抓這幾個檔:

| 資源 | 網址 |
|---|---|
| 題庫 | `https://yazelin.github.io/ipas-ai-quiz/questions.json` |
| 每日觀念卡 | `https://yazelin.github.io/ipas-ai-quiz/concepts.json` |
| 考試日期 | `https://yazelin.github.io/ipas-ai-quiz/exam-dates.json` |
| 帶圖題的圖 | `https://yazelin.github.io/ipas-ai-quiz/assets/<題目 id>.webp` |

```js
const data = await (await fetch('https://yazelin.github.io/ipas-ai-quiz/questions.json')).json();
for (const q of data.questions) {
  q.question;            // 題幹
  q.options;             // ["A","B","C","D"](剛好 4 個)
  q.answer;              // 正解 0-based(0=A、1=B、2=C、3=D)
  q.explanation;         // 解析
  q.level; q.subject; q.chapter;
  q.source;              // 缺省 = 歷屆;"學習指引" = 官方範例;"自製題"/"延伸題" = 本站自製非官方題(id 前綴 own-/ext-)
  q.image;               // 選填,例如 "assets/114-2-m-s3-f1.webp",接在站台網址後即可
}
```

完整欄位 schema 見 [AGENTS.md](AGENTS.md)。

**版權**:程式碼 MIT(林亞澤)。題幹為 iPAS 官方公告試題與學習指引(著作權屬官方);歷屆題解析為本站原創、學習指引題之解析屬官方。**串接或散布前請自行確認官方重製條款**。

## 在本機跑

```bash
python3 -m http.server 8000   # fetch 需要 http,不能直接 file:// 開
# 開 http://localhost:8000
node core.test.mjs            # 核心邏輯測試(Leitner/計分/統計/出題優先序/匯出)
```

## 部署

### GitHub Pages(前端)
推到 GitHub、開 Pages(branch=master、path=/)即可。`SYNC_URL` 留空時,同步/推播自動停用,站台仍可純本機使用。

### Cloudflare Worker(選用：雲端同步 + 推播，免費方案即可)

```bash
cd worker && npm install
npx wrangler d1 create ipas-quiz-sync          # 把 database_id 填進 wrangler.toml
npx wrangler d1 execute ipas-quiz-sync --remote --file schema.sql   # 建表
npx web-push generate-vapid-keys               # VAPID 金鑰
#   公鑰 → wrangler.toml [vars] VAPID_PUBLIC + app.js 的 VAPID_PUBLIC
#   私鑰 → npx wrangler secret put VAPID_PRIVATE
npx wrangler deploy                            # 取得 https://<name>.<帳號>.workers.dev
```

再把 worker 網址填進 `app.js` 最上面的 `SYNC_URL`,push。fork 自架的人把 `wrangler.toml` 裡的 `[[kv_namespaces]]` 區塊整個刪掉（那是本站從 KV 遷移到 D1 的過渡 fallback）。

- 同步：背景自動（debounce 5 秒、切走 App、開設定頁時上傳）；換裝置在「設定」輸入同步碼一次即可。
- 推播:Worker 用 `[triggers] crons = ["0 * * * *"]` 每小時檢查,到點且當天沒練就發。
- 免費額度很夠；存放走 D1（免費層寫入 10 萬列/天）。早期用 KV 時 1,000 次寫入/天被真實流量吃滿過，2026-07 遷來 D1。

## 擴充題庫 / 貢獻（給人 & AI 代理）

完整修改 SOP 在 **[AGENTS.md](AGENTS.md)**(資料 schema、加題/加梯次/加觀念卡、改學習邏輯、自架後端、驗證與禁區);Claude Code 透過 `CLAUDE.md` 自動讀到,並可用 `/add-questions`、`/add-exam` skill。

常用內建工具：

```bash
node tools/add-questions.mjs new.json [--dry-run]   # 批次加題(驗證+配id+去重)
node tools/add-concepts.mjs  new.json [--dry-run]   # 批次加觀念卡
tools/extract.sh '<官方PDF網址>' out.txt            # 抽試題文字(答案在最左欄)
```

題目 schema(`questions.json`):

```jsonc
{
  "id": "115-1-b-s1-q3",   // 唯一;<梯次>-<b初級/m中級>-s<科>-q<N>(帶圖題用 -f<N>)
  "level": "初級", "round": "115年第一次", "subject": "科目1:人工智慧基礎概論",
  "chapter": "機器學習",    // 練習範圍依此分組;沒填用 subject
  "topic": "監督式學習",
  "question": "題幹…",
  "options": ["A","B","C","D"],   // 剛好 4 個
  "answer": 2,                    // 正解 0-based:A=0 B=1 C=2 D=3
  "explanation": "詳解…",
  "image": "assets/<id>.webp"     // 選填:帶圖題(WebP,檔名=題目 id)
}
```

改動後請跑 `node core.test.mjs`,並把 `sw.js` 的 `CACHE` 版號 +1(否則使用者拿到舊快取)。

## 授權與版權

- **程式碼**:MIT(見 `LICENSE`),作者 林亞澤。
- **題庫內容**：題幹為 iPAS 官方公告試題與學習指引（著作權屬官方）；歷屆題解析為本站原創、學習指引題之解析屬官方。公開散布前請自行確認官方重製條款。
- **ipasAI 中級模擬題**（`questions.json` 裡 `source="ipasAI"`、id `ipa-` 的 219 題）：改作自 [zero2005x/ipasAI](https://github.com/zero2005x/ipasAI) v0.3.0 開放教材（社群編寫、非經濟部官方），授權 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hant)。本站變更：重排選項順序（平衡正解位置）、數學式與 Markdown 記號改純文字、程式碼移到 `code` 欄。這部分依同一授權提供，**不得商業使用**，改作須以相同授權分享。

## 檔案結構

| 路徑 | 作用 |
|---|---|
| `index.html` | 版面 + CSS + PWA head |
| `app.js` | 前端邏輯(練習/模擬考/統計/同步/推播/安裝…) |
| `core.js` / `core.test.mjs` | 純邏輯 + 測試 |
| `questions.json` | 題庫 |
| `concepts.json` | 每日 AI 觀念卡池 |
| `sw.js` `pwa.js` `manifest.json` | PWA（離線快取＋安裝＋推播顯示）。首次只存首頁，打開過的國家與練習頁才存下來離線用 |
| `assets/` | 帶圖題圖片 |
| `worker/` | Cloudflare Worker:同步 + 推播 + cron |
| `tools/` | 加題/加觀念卡 CLI、抽 PDF 腳本、來源清單 |
| `AGENTS.md` `CLAUDE.md` `.claude/skills/` | 給 AI 代理的擴充指南與 skill |
