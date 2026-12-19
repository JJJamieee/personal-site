export interface PostFilterState {
  category: string;
  tag: string;
}

export interface FilterablePostMeta {
  category: string;
  tags: readonly string[];
}

/**
 * 正規化文章標籤陣列：去除前後空白並排除空字串。
 */
export function normalizePostTags(tags?: readonly string[]): string[] {
  if (!tags) {
    return [];
  }

  const normalized: string[] = [];
  for (const tag of tags) {
    const trimmed = tag.trim();
    if (trimmed.length > 0) {
      normalized.push(trimmed);
    }
  }
  return normalized;
}

/**
 * 安全解析 DOM `data-tags` JSON 字串；格式異常或非字串陣列時回傳空陣列。
 */
export function parsePostTagsDataset(raw: string | undefined): string[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const tags: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (trimmed.length > 0) {
          tags.push(trimmed);
        }
      }
    }
    return tags;
  } catch {
    return [];
  }
}

/**
 * 使用標準 URLSearchParams 解析 `?category=...&tag=...` 篩選條件。
 */
export function parsePostFilterQuery(search: string | URLSearchParams): PostFilterState {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  return {
    category: params.get('category')?.trim() ?? '',
    tag: params.get('tag')?.trim() ?? '',
  };
}

/**
 * 將篩選條件序列化為 URL query string（`category` 在前、`tag` 在後）；皆為空時回傳空字串。
 */
export function buildPostFilterQuery(state: PostFilterState): string {
  const params = new URLSearchParams();
  const category = state.category.trim();
  const tag = state.tag.trim();

  if (category) {
    params.set('category', category);
  }
  if (tag) {
    params.set('tag', tag);
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

/**
 * 判斷單篇文章是否符合主分類與標籤交集篩選條件。
 */
export function matchesPostFilter(post: FilterablePostMeta, state: PostFilterState): boolean {
  const categoryFilter = state.category.trim();
  const tagFilter = state.tag.trim();

  if (categoryFilter && post.category.trim() !== categoryFilter) {
    return false;
  }

  if (tagFilter) {
    const normalizedTags = normalizePostTags(post.tags);
    if (!normalizedTags.includes(tagFilter)) {
      return false;
    }
  }

  return true;
}
