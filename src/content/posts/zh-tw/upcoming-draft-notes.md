---
title: 草稿測試：尚未完成的實驗性筆記
date: 2026-12-18
category: 實驗
tags:
  - 草稿測試
description: 此文章標記為 draft true，僅於本地開發模式可見，正式建置必須完全排除。
draft: true
---

這是一篇尚未定稿的草稿文章，用來驗證以下兩項行為：

1. 在本地開發模式（`import.meta.env.DEV === true`）可以正常讀取並校對。
2. 在正式建置（`import.meta.env.DEV === false`）會被 `src/lib/posts.ts` 完全排除，包含它專屬的「實驗」分類與「草稿測試」標籤也不會出現在查詢結果中。
