---
title: Markdown 排版元素與長內容測試指南
date: 2026-12-15
category: 技術
tags:
  - Astro
  - Markdown
  - 靜態網站
description: 用來驗證標題層級、清單、引言、寬表格、長程式碼區塊與同資料夾相對路徑配圖的完整範例文章。
draft: false
---

這篇文章集中呈現部落格在日常寫作中會用到的標準 Markdown（GFM）元素，並同時作為版面排版、語法高亮與行動版寬度測試的基準內容。

## 標題層級與段落節奏

合理的標題層級能讓讀者快速掃視文章結構，也方便後續自動萃取文章目錄（TOC）。

### 次標題：條列重點與巢狀清單

在整理技術決策時，通常會混用無序清單與有序清單：

- 靜態網站生成（SSG）
  - 建置期完成 Markdown 解析與語法高亮
  - 預設不運送多餘的客戶端 JavaScript
- 內容驗證與安全防護
  - 透過 Zod Schema 驗證所有必填 Frontmatter
  - 正式建置階段自動排除 `draft: true` 草稿

#### 細項標題：實作步驟

1. 在 `src/content/posts/zh-tw/<slug>/index.md` 建立文章。
2. 將配圖直接放在同資料夾並使用相對路徑引用。
3. 執行 `pnpm run verify` 確認格式、型別與建置全數通過。

## 引言區塊

> 好的技術文件不是把所有細節堆上去，而是讓下一位維護者（包括三個月後的自己）能用最短時間建立正確的心智模型。

## 同資料夾相對路徑配圖

以下示意圖存放於與本篇文章相同的資料夾中，以標準相對路徑 `./architecture-flow.png` 引入，同時相容 Obsidian 預覽與 Astro 圖片最佳化管線。

![個人網站靜態建置與內容驗證流程圖](./architecture-flow.png)

## 寬表格（橫向捲動驗證）

在 375px 行動版視窗下，多欄位的技術比較表應支援容器內橫向捲動，而不導致整個頁面出現水平捲軸。

| 模組名稱    | 檔案路徑                   | 主要職責                              | 正式建置包含草稿 | 型別檢查工具      | 預設排序方式 | 備註說明                         |
| ----------- | -------------------------- | ------------------------------------- | ---------------- | ----------------- | ------------ | -------------------------------- |
| Schema 定義 | `src/lib/post-schema.ts`   | 驗證 Frontmatter 必填欄位與日期格式   | 不適用           | Zod + TypeScript  | 無           | 供 content config 與單元測試共用 |
| 查詢層      | `src/lib/posts.ts`         | 封裝草稿過濾、排序、分類與標籤彙整    | 否               | TypeScript strict | 日期由新到舊 | 全站唯一文章查詢入口             |
| 內容集合    | `src/content.config.ts`    | 宣告 Astro Content Collections loader | 交由查詢層處理   | Astro Check       | 無           | 讀取 `zh-tw` 語系目錄            |
| 範例文章    | `src/content/posts/zh-tw/` | 存放 Markdown 內容與相對路徑圖片      | 依 `draft` 欄位  | Zod 建置期驗證    | 無           | 相容 Obsidian 本機寫作           |

## 長程式碼區塊（語法高亮與橫向捲動驗證）

以下示範如何在集中式查詢層內組合草稿過濾、穩定排序與最新文章截斷邏輯：

```ts
export interface SortablePostEntry {
  id: string;
  data: {
    title: string;
    date: Date;
    category: string;
    tags?: readonly string[];
    draft?: boolean;
  };
}

export function selectPublishedHighlights<T extends SortablePostEntry>(
  entries: readonly T[],
  options: { includeDrafts: boolean; limit: number; requiredCategory?: string },
): T[] {
  const visible = options.includeDrafts ? [...entries] : entries.filter((item) => !item.data.draft);

  const filtered = options.requiredCategory
    ? visible.filter((item) => item.data.category.trim() === options.requiredCategory?.trim())
    : visible;

  const sorted = filtered.sort((a, b) => {
    const dateDiff = b.data.date.getTime() - a.data.date.getTime();
    if (dateDiff !== 0) {
      return dateDiff;
    }
    return a.id.localeCompare(b.id, 'zh-Hant');
  });

  return options.limit <= 0 ? [] : sorted.slice(0, options.limit);
}
```

以上即為標準 Markdown 排版的完整測試範例。
