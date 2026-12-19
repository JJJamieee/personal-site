---
title: 用 Astro Content Collections 建立可驗證的寫作流程
date: 2026-12-10
category: 技術
tags:
  - Astro
  - TypeScript
description: 分享如何將 Frontmatter Schema 抽離為單一真相來源，並在建置期擋下缺漏欄位與格式錯誤的筆記。
---

本機 Markdown 搭配 Git 發布的寫作流程雖然輕量，但只要文章數量一多，就很容易發生忘記填寫日期、打錯欄位名稱，或是不小心把草稿推出去的失誤。

## 為什麼需要集中式查詢層

與其在每個頁面分別呼叫 `getCollection('posts')` 並各自寫一次過濾條件，不如統一收斂到 `src/lib/posts.ts`：

- 所有頁面共用同一套 `filterVisiblePosts` 邏輯，避免草稿意外出現在 RSS 或列表頁。
- 主分類與標籤的彙整同樣從可見文章衍生，正式環境不會洩漏草稿專屬標籤。
- 純函式與資料存取分離後，單元測試可以直接驗證排序與截斷邊界。

## 無配圖短文結構

沒有圖片的筆記直接存成 `src/content/posts/zh-tw/<slug>.md` 即可，與 `<slug>/index.md` 資料夾格式可以同時共存，對 Obsidian 來說完全無痛。
