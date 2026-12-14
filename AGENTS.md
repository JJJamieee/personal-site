# 專案開發準則（Personal Site）

開始任何任務前，先依需求閱讀 `docs/specs/v1-mvp.md` 與 `docs/decisions/001-tech-stack.md`。

## 常用指令
- `pnpm run dev`：本地開發伺服器
- `pnpm run check`：`astro check` + ESLint + Prettier 格式檢查
- `pnpm run test:unit`：Vitest 單元測試
- `pnpm run test:e2e`：Playwright E2E 測試（針對建置後的 `dist/`）
- `pnpm run build`：正式靜態建置（含 Zod Frontmatter 驗證）
- `pnpm run verify`：**黃金驗證指令**（依序執行 check → test:unit → build → test:e2e）
- `pnpm run audit:lighthouse`：Milestone 收尾 Lighthouse 檢查

## 架構紅線（未經明確同意禁止違反）
1. **草稿過濾集中化**：所有頁面與端點（首頁、列表、內頁、RSS）取得文章一律透過 `src/lib/posts.ts`，禁止繞過直接呼叫 `getCollection` 而遺漏 `draft: true` 過濾。
2. **文案不硬編碼**：介面文案統一放 `src/i18n/zh-tw.ts`，元件內不硬寫中文文案。
3. **v1 零前端框架**：維持純 Astro 元件＋少量原生 JS，禁止引入 React / Vue / Preact。
4. **圖片就近存放**：文章配圖放同文章資料夾用相對路徑，不放 `public/images/`。

## 自主完成標準（Definition of Done）
- 完成任何實作或修改後，必須自行執行 `pnpm run verify` 並確認全綠；失敗請自行修正重跑，直到全數通過才回報。
- 僅在遇到「規格未定義的歧義」或「必須突破上述架構紅線」時才停下來詢問。
