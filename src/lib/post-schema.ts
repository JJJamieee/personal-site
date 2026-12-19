import { z } from 'astro/zod';

/**
 * 嚴格的發佈日期驗證：
 * - 接受有效 Date 物件（如 YAML 轉譯後的日期）或非空日期字串（如 "2026-12-15"）
 * - 拒絕缺漏值、null、空字串、純空白字串與無效日期格式（如 "not-a-date"）
 */
export const postDateSchema = z.preprocess((value) => {
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return new Date(value);
  }
  return value;
}, z.date());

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
