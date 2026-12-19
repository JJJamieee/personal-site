import { z } from 'astro/zod';

/**
 * 嚴格的發佈日期驗證：
 * - 接受有效 Date 物件（如 YAML 轉譯後的日期）或嚴格 ISO 日期字串（`YYYY-MM-DD`，允許前後空白）
 * - 字串統一轉為 UTC 午夜 `Date`，避免非 UTC 時區產生日期偏移
 * - 拒絕缺漏值、null、空字串、純空白字串、Invalid Date、斜線格式與不存在的日期（如 "2026-02-30"）
 */
export const postDateSchema = z.union([
  z.date(),
  z
    .string()
    .trim()
    .pipe(z.iso.date())
    .transform((value) => new Date(`${value}T00:00:00.000Z`)),
]);

/**
 * 文章 Frontmatter 單一真相來源 Schema。
 * 供 `src/content.config.ts` 與單元測試共用，確保必填欄位缺漏或格式錯誤時於建置期中止。
 */
export const postFrontmatterSchema = z.object({
  title: z.string().trim().min(1),
  date: postDateSchema,
  category: z.string().trim().min(1),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  description: z.string().optional().default(''),
  draft: z.boolean().optional().default(false),
});

export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>;
