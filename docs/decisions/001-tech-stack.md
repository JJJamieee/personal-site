# ADR 001: 技術選型與高階架構決策（v1 MVP）

> Status: Accepted（已定案 — 2026-12-12）
> Spec Reference: [v1-mvp.md](../specs/v1-mvp.md)

## 1. 背景與核心約束（Context）
本文件確立個人品牌與部落格網站 v1 的技術選型與高階架構，回應 [v1-mvp.md](../specs/v1-mvp.md) 的核心需求與品質門檻：
- **純靜態優先（SSG）**：無後端與資料庫，維護成本最低，並可穩定達成桌面與行動版 Lighthouse 四項指標 ≥ 90。
- **Obsidian 本機發文與嚴格驗證**：標準 Markdown（GFM）＋ YAML Frontmatter，缺漏或格式錯誤時於建置期中止報錯；草稿（`draft: true`）於正式產物全面排除。
- **預留三語擴充彈性**：v1 專注繁體中文（`zh-TW`），但內容目錄與文案層需保留未來擴充中／英／日三語的結構彈性。
- **個人品牌與接案商用合規**：網站包含開放合作／接案聯絡入口，託管方案須允許個人商用且具備自動化 CI/CD 品質把關。

---

## 2. 技術選型總覽（Tech Stack Summary）

| 面向 | 定案選擇 | 核心職責 |
| --- | --- | --- |
| **前端框架與 SSG** | **Astro**（TypeScript `strict` 模式） | 靜態網站生成、Content Collections（Zod 驗證）、Shiki 語法高亮、TOC 解析、`@astrojs/rss`、`@astrojs/sitemap` |
| **客戶端互動策略** | **純 Astro 元件 ＋ 少量原生 JS** | v1 僅用於文章分類／標籤篩選與手機版 TOC 收合，預設零框架 bundle；未來按需以 Islands 引入互動框架 |
| **樣式與閱讀排版** | **Tailwind CSS v4** ＋ **`@tailwindcss/typography`** ＋ **CSS Variables** | RWD 排版、Markdown 長文樣式（`prose`）、鍵盤 `focus-visible` 樣式與語意化色票管理 |
| **內容與 i18n 分層** | **Astro Content Collections** ＋ **`src/content/posts/zh-tw/`** ＋ **`src/i18n/zh-tw.ts`** | 強型別 Frontmatter 驗證、Obsidian 相容相對路徑配圖與自動圖片最佳化、語系與文案解耦 |
| **部署與託管** | **Cloudflare Pages** | 靜態託管、全球邊緣節點、強制 HTTPS、主分支自動部署與 PR 預覽環境（免費且允許個人商用） |
| **自動化 CI** | **GitHub Actions** | Push／PR 自動執行型別與 Schema 驗證、Lint、格式化檢查與正式建置，失敗即阻擋合併 |
| **套件與品質工具** | **`pnpm`** ＋ **ESLint（含 `eslint-plugin-astro` & a11y）** ＋ **Prettier** | 依賴管理、程式品質與無障礙靜態檢查、程式碼格式化與 Tailwind class 排序 |
| **環境版本鎖定** | **`.node-version`** ＋ **`package.json` (`packageManager`)** | 單一真相來源鎖定 Node LTS 與 `pnpm` 版本，原生相容 `mise`／`fnm`／`nvm`、GitHub Actions 與 Cloudflare Pages |

---

## 3. 關鍵決策與取捨（Decisions & Trade-offs）

### 3.1 前端框架與 SSG 核心：Astro（TypeScript）
- **決策**：採用 **Astro**（TypeScript `strict` 模式），v1 維持純 Astro 元件搭配極少量原生 JS，不預先引入 React / Vue 等前端框架。
- **理由**：
  - 原生 SSG 預設輸出 **0 KB 前端 JS**，加上內建圖片最佳化（WebP/AVIF），對行動版 Lighthouse 4×90+ 具先天優勢。
  - 規格核心功能（Zod Frontmatter 驗證、Shiki 編譯期語法高亮、TOC 標題萃取、官方 RSS／Sitemap 與 i18n 路由）皆為原生一線支援，不需自行拼裝多套套件。
  - **未來擴充路徑**：若後續加入複雜互動功能（如站內搜尋、詢價表單、互動 Demo），可透過 Astro Islands 島嶼架構按需引入 React / Vue / Preact，並使用 `client:visible` / `client:load` 局部水合，不影響靜態文章頁效能。
- **捨棄選項與取捨**：
  - *Astro + React / Preact*：v1 互動需求單純，提早引入屬過度設計。
  - *Next.js (Static Export)*：對純內容部落格偏重，Markdown 與 Frontmatter 驗證管線須額外整合。
  - *Hugo*：建置極快，但 Go Template 與現代 TypeScript／Tailwind／無障礙 Lint 工具鏈整合度不如 Astro。

### 3.2 樣式方案：Tailwind CSS v4 ＋ `@tailwindcss/typography` ＋ CSS Variables
- **決策**：採用 **Tailwind CSS v4** 搭配官方 **`@tailwindcss/typography`** 處理文章正文排版，並以 **CSS Variables** 定義語意化色票。
- **理由**：
  - `@tailwindcss/typography` 可快速建立一致且易讀的長文排版（標題層級、清單、引言、表格、程式碼區塊），同時容易針對 375px 行動寬度實作容器內橫向捲動而不破版。
  - Tailwind 的 `focus-visible` 工具類便於全站落實一致的鍵盤操作焦點樣式。
  - 語意化色票抽離至 CSS Variables 後，未來若從 Parking Lot 啟用深淺色手動切換，改動範圍極小。
- **捨棄選項與取捨**：
  - *純原生 CSS ＋ Astro Scoped `<style>`*：零依賴但須手寫維護大量 Markdown 排版與 RWD 細節，v1 開發效率較低。

### 3.3 內容管理、Obsidian 協作與 i18n 預留結構
- **決策**：
  - 使用 **Astro Content Collections ＋ Zod Schema** 驗證所有文章 Frontmatter（`title`、`date`、`category` 為必填；`tags`、`description`、`draft` 為選填）。任何必填欄位缺失或型別不合法時，建置階段立即失敗中止。
  - 統一透過共用資料查詢層過濾草稿：本地開發（`import.meta.env.DEV`）可見 `draft: true` 供校對；正式建置（Production）於首頁、文章列表、文章內頁路由、`/rss.xml` 與 `/sitemap.xml` 全面排除。
  - **目錄與配圖規範**：文章存放於 `src/content/posts/zh-tw/<slug>/index.md`（無圖片的短文亦允許直接放 `src/content/posts/zh-tw/<slug>.md`）。文章圖片就近放在同資料夾並使用標準相對路徑（如 `![說明](./diagram.png)`）。
  - **i18n 預留分層**：介面文案統一收斂至 `src/i18n/zh-tw.ts`，元件不硬編碼中文文案；v1 路由維持簡潔（`/`、`/posts`、`/about`），不提前加入 `translationKey` 等未使用的欄位。
- **理由**：
  - 相對路徑配圖在 Obsidian 預覽與 Astro 建置皆能正確顯示，且圖片位於 `src/content/` 內可由 Astro 自動壓縮轉 WebP/AVIF 並補上寬高防 CLS。
  - 依語系切分 `zh-tw/` 資料夾同時相容未來「同文多譯」或「各語系獨立發文」兩種策略，保留最大彈性且零提前設計成本。
- **捨棄選項與取捨**：
  - *圖片集中存放於 `public/images/`*：`public/` 內資產不經 Astro 圖片最佳化，且在 Obsidian 預覽絕對路徑較易破圖、難以隨文章同步搬移。

### 3.4 文章分類與標籤篩選架構
- **決策**：採用 **單一 `/posts` 靜態頁面 ＋ URL Query 同步（`?category=...&tag=...`）＋ 輕量原生 JS 即時篩選**。
- **理由**：
  - 切換主分類或標籤零整頁重載，並天然支援「主分類＋標籤」交集篩選與一鍵重置回全部。
  - 篩選條件同步至 URL Query，可支援從文章內頁點擊標籤直接導向 `/posts?tag=<tag>`，且重新整理或分享連結可保留篩選狀態。
  - 使用語意化按鈕與連結搭配數十行原生 JS，完整支援鍵盤（`Tab` / `Enter`）操作與 0 筆結果空狀態顯示。
- **捨棄選項與取捨**：
  - *全靜態分類／標籤路由（`/posts/category/[cat]`、`/posts/tag/[tag]`）*：每次點擊皆須整頁跳轉且無法組合篩選，文章初期數量不多時亦會產生過多薄內容頁面。

### 3.5 部署平台與 CI/CD 流程
- **決策**：**Cloudflare Pages** 作為正式靜態託管平台，搭配 **GitHub Actions** 執行自動化品質把關（CI）。
- **理由**：
  - **Cloudflare Pages**：免費方案即提供無限頻寬、全球邊緣節點（台灣／亞洲連線快）、強制 HTTPS、主分支自動部署與 PR Preview 預覽網址，且**條款允許個人品牌與接案商用網站使用**。
  - **GitHub Actions CI**：每次 `push` 與 `pull_request` 自動執行 `pnpm run check`（`astro check`＋ESLint＋Prettier 檢查）與 `pnpm run build`（含 Frontmatter 驗證），搭配分支保護阻擋檢查失敗的 PR 合併。
- **捨棄選項與取捨**：
  - *Vercel*：DX 極佳，但免費 Hobby 方案條款限制僅供非商業用途，與個人品牌接案導流長期目標存在條款風險（Pro 版為 \$20/月）。
  - *GitHub Pages*：免費但缺乏原生 PR Preview 網址，且自訂 HTTP 快取與安全標頭彈性較低。

### 3.6 套件管理、程式碼品質與環境版本鎖定
- **決策**：
  - **套件管理**：`pnpm`。
  - **三層靜態檢查鏈**：
    1. `astro check`：TypeScript 型別檢查與 Content Collections Frontmatter Schema 驗證。
    2. **ESLint**（含 `eslint-plugin-astro` 與無障礙 a11y 規則）：靜態偵測潛在邏輯錯誤、缺 `alt` 圖片與鍵盤無障礙問題，提早守住 Lighthouse Accessibility ≥ 90。
    3. **Prettier**（含 `prettier-plugin-astro` 與 `prettier-plugin-tailwindcss`）：統一 `.astro` / `.ts` / `.css` 格式並自動排序 Tailwind class。
  - **環境版本鎖定**：使用 `.node-version` 鎖定 Node LTS 版本，搭配 `package.json` 的 `packageManager` 欄位（Corepack）鎖定 `pnpm` 版本；暫不引入 `devcontainer`。
- **理由**：
  - Cloudflare Pages 原生讀取 `.node-version` 與 `packageManager`，GitHub Actions 與本機常見版本工具（包含 `mise`、`fnm`、`nvm`）亦全部原生相容，能維持「單一真相來源（Single Source of Truth）」，避免維護兩份版本設定。
  - 純靜態前端無資料庫或系統原生依賴，引入 `devcontainer` 增加啟動與維護重量，對個人專案屬過度配置。
- **捨棄選項與取捨**：
  - *Biome*：速度極快，但目前對 `.astro` 樣板區塊的格式化與無障礙 Lint 規則覆蓋度仍不如 ESLint＋Prettier 完整。
  - *`mise.toml`*：對多語言工具鏈管理極佳，但 Cloudflare Pages 不原生讀取 `mise.toml`，若同時補放 `.node-version` 會造成設定重複；列入 Parking Lot 待未來有非 Node 工具需求時再升級。

---

## 4. 高階架構與專案目錄藍圖（Architecture & Directory Layout）

### 建置與資料流
```mermaid
flowchart LR
    A["Obsidian / Markdown (src/content/posts/zh-tw/)"] --> B["Content Collections (Zod 驗證 + 過濾 draft)"]
    B --> C["Astro SSG Build (Shiki / 圖片最佳化 / TOC)"]
    C --> D["靜態產物 dist/ (HTML, CSS, RSS, Sitemap, 404)"]
    D --> E["GitHub Actions CI (check / lint / format / build)"]
    E --> F["Cloudflare Pages (HTTPS 正式站 + PR Preview)"]
```

### 預期專案目錄結構
```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                 # PR / Push 自動化檢查（check, lint, format, build）
├── .node-version                  # 鎖定 Node LTS 版本（本機 / CI / Cloudflare Pages 共用）
├── astro.config.mjs               # Astro 設定（site, Tailwind v4, Shiki, Sitemap）
├── package.json                   # 含 packageManager 鎖定 pnpm 版本與標準腳本
├── docs/
│   ├── specs/v1-mvp.md
│   └── decisions/001-tech-stack.md
├── public/                        # 不需處理的靜態檔案（favicon, robots.txt, 預設 OG 圖）
└── src/
    ├── content.config.ts          # Content Collections 與 Zod Frontmatter Schema 定義
    ├── content/
    │   └── posts/
    │       └── zh-tw/             # 繁體中文文章（<slug>/index.md + 相對路徑圖片，或 <slug>.md）
    ├── i18n/
    │   └── zh-tw.ts               # 全站介面文案字典（預留未來 en.ts / ja.ts）
    ├── lib/
    │   └── posts.ts               # 共用文章查詢、排序、草稿過濾與分類／標籤彙整
    ├── styles/
    │   └── global.css             # Tailwind v4 入口、CSS Variables 色票與排版覆寫
    ├── layouts/
    │   ├── BaseLayout.astro       # 全站骨架（<html lang="zh-Hant">、SEO/OG meta、Nav、Footer）
    │   └── PostLayout.astro       # 文章內頁骨架（TOC、文章 meta、prose 排版容器）
    ├── components/                # Header, PostCard, FilterBar, TableOfContents, EmptyState 等
    └── pages/
        ├── index.astro            # 首頁（定位文案 + 最新 5 篇文章）
        ├── posts/
        │   ├── index.astro        # 文章列表頁（含主分類／標籤 URL Query 篩選）
        │   └── [...slug].astro    # 文章內頁靜態路由
        ├── about.astro            # 關於與輕量合作／接案聯絡頁
        ├── rss.xml.ts             # RSS Feed 生成（自動排除草稿）
        └── 404.astro              # 友善 404 頁面
```

---

## 5. 影響與注意事項（Consequences & Mitigations）
- **正面影響**：架構極簡零維運成本、原生貼合 Lighthouse 4×90+ 與無障礙門檻、Obsidian 寫作體驗流暢且具備建置期防呆，並為未來三語與互動元件保留低成本擴充路徑。
- **注意事項**：
  - **草稿過濾集中化**：所有取得文章的頁面與端點（首頁、列表、內頁、`rss.xml`）必須統一呼叫 `src/lib/posts.ts` 的過濾函式，避免個別頁面遺漏 `draft: true` 判斷。
  - **Astro `site` 設定**：`astro.config.mjs` 必須設定正式站點 `site` URL，以確保 `@astrojs/sitemap`、`@astrojs/rss` 與 `og:url` 產生正確絕對網址。

---

## 6. 暫時擱置（Parking Lot）
- **升級 TypeScript 至 7.1+**：目前因 `astro check` 尚未支援 TypeScript 7.0 而暫時鎖定 `typescript@^6`；待 Astro 官方穩定支援 TypeScript 7.1+ 後再進行升級。
- **工具鏈升級至 `mise.toml`**：若未來此 repo 需要統一鎖定多種非 Node 工具（例如 Python、Go、特定 CLI）時，再升級改用 `mise.toml` 管理。
- **Devcontainer 容器化開發環境**：待專案演進為多服務架構或多人跨 OS 協作時再評估引入。
- **多語系實作策略**：英文／日文切換 UI，以及未來文章採「同文多譯」或「各語系獨立發文」的最終營運模式。
- **承接規格書 Parking Lot**：獨立 Projects 頁、Obsidian 自動化同步外掛與 `[[wikilink]]` 轉換、進階接案轉換功能（報價／詢價表單／預約日曆）、深淺色手動切換。
