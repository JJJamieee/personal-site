/**
 * 全站唯一文章資料查詢層（Single Source of Truth）。
 *
 * 架構紅線：
 * 所有頁面與端點（首頁、列表頁、文章內頁、RSS 等）取得文章時，
 * 一律透過本模組提供的函式存取，禁止直接呼叫 `getCollection('posts')`，
 * 以確保 `draft: true` 草稿文章在正式建置下被完整排除。
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;

export interface DraftableEntry {
  data: {
    draft?: boolean;
  };
}

export interface SortablePostEntry {
  id: string;
  data: {
    date: Date;
  };
}

export interface CategorizablePostEntry {
  data: {
    category: string;
  };
}

export interface TaggablePostEntry {
  data: {
    tags?: readonly string[];
  };
}

export interface GetPostsOptions {
  /** 是否包含草稿文章；預設跟隨 `import.meta.env.DEV`。 */
  includeDrafts?: boolean;
}

/**
 * 集中式草稿過濾：
 * - 本地開發（includeDrafts = true）保留草稿供校對
 * - 正式建置（includeDrafts = false）全面排除 draft: true
 */
export function filterVisiblePosts<T extends DraftableEntry>(
  entries: readonly T[],
  includeDrafts: boolean,
): T[] {
  if (includeDrafts) {
    return [...entries];
  }
  return entries.filter((entry) => !entry.data.draft);
}

/**
 * 依發佈日期由新到舊排序（不修改原陣列）；同日期以 id 穩定排序。
 */
export function sortPostsByDateDesc<T extends SortablePostEntry>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => {
    const diff = b.data.date.getTime() - a.data.date.getTime();
    if (diff !== 0) {
      return diff;
    }
    return a.id.localeCompare(b.id);
  });
}

/**
 * 取得前 N 篇文章；當 limit <= 0 時回傳空陣列。
 */
export function sliceLatestPosts<T>(entries: readonly T[], limit: number): T[] {
  if (limit <= 0) {
    return [];
  }
  return entries.slice(0, limit);
}

/**
 * 彙整所有不重複的主分類（排除空白），並以 zh-Hant 語系穩定排序。
 */
export function extractCategories<T extends CategorizablePostEntry>(
  entries: readonly T[],
): string[] {
  const categories = new Set<string>();
  for (const entry of entries) {
    const trimmed = entry.data.category.trim();
    if (trimmed.length > 0) {
      categories.add(trimmed);
    }
  }
  return [...categories].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
}

/**
 * 彙整所有不重複的標籤（排除空白），並以 zh-Hant 語系穩定排序。
 */
export function extractTags<T extends TaggablePostEntry>(entries: readonly T[]): string[] {
  const tags = new Set<string>();
  for (const entry of entries) {
    for (const tag of entry.data.tags ?? []) {
      const trimmed = tag.trim();
      if (trimmed.length > 0) {
        tags.add(trimmed);
      }
    }
  }
  return [...tags].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
}

function resolveIncludeDrafts(options?: GetPostsOptions): boolean {
  return options?.includeDrafts ?? import.meta.env.DEV;
}

/**
 * 取得所有可見文章，已套用草稿過濾並依發佈日期由新到舊排序。
 */
export async function getPosts(options?: GetPostsOptions): Promise<PostEntry[]> {
  const allEntries = await getCollection('posts');
  const visibleEntries = filterVisiblePosts(allEntries, resolveIncludeDrafts(options));
  return sortPostsByDateDesc(visibleEntries);
}

/**
 * 取得最新 N 篇可見文章（預設 5 篇）。
 */
export async function getLatestPosts(limit = 5, options?: GetPostsOptions): Promise<PostEntry[]> {
  const posts = await getPosts(options);
  return sliceLatestPosts(posts, limit);
}

/**
 * 取得可見文章的所有不重複主分類（正式建置不洩漏草稿專屬分類）。
 */
export async function getAllCategories(options?: GetPostsOptions): Promise<string[]> {
  const posts = await getPosts(options);
  return extractCategories(posts);
}

/**
 * 取得可見文章的所有不重複標籤（正式建置不洩漏草稿專屬標籤）。
 */
export async function getAllTags(options?: GetPostsOptions): Promise<string[]> {
  const posts = await getPosts(options);
  return extractTags(posts);
}

/**
 * 依 slug（collection entry id）取得單一可見文章（遵守草稿過濾）。
 */
export async function getPostBySlug(
  slug: string,
  options?: GetPostsOptions,
): Promise<PostEntry | undefined> {
  const posts = await getPosts(options);
  return posts.find((post) => post.id === slug);
}
