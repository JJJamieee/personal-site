export interface PostCardItem {
  id: string;
  data: {
    title: string;
    date: Date;
    category: string;
    description?: string;
  };
}

/**
 * 將文章 collection id（slug）正規化為路由可用的 slug。
 * 會去除前後空白、多餘斜線與尾端 `/index`；若無有效內容則回傳空字串。
 */
export function normalizePostSlug(slug: string): string {
  return slug
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/index$/, '')
    .replace(/\/+$/g, '');
}

/**
 * 將文章 collection id（slug）正規化為文章內頁路徑 `/posts/<slug>`。
 * 若正規化後為空則回退至 `/posts`。
 */
export function getPostHref(slug: string): string {
  const normalized = normalizePostSlug(slug);

  if (!normalized) {
    return '/posts';
  }

  return `/posts/${normalized}`;
}

/**
 * 將發佈日期格式化為 UTC `YYYY-MM-DD`，供 `<time datetime>` 使用。
 * 若為無效 `Date` 則回傳空字串。
 */
export function formatPostIsoDate(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toISOString().slice(0, 10);
}

/**
 * 格式化顯示用發佈日期（UTC `YYYY-MM-DD`，避免跨時區偏移）。
 * 若為無效 `Date` 則回傳空字串。
 */
export function formatPostDate(date: Date): string {
  return formatPostIsoDate(date);
}
