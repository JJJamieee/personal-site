export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
}

export interface FilterTocOptions {
  minDepth?: number;
  maxDepth?: number;
}

/**
 * 篩選並清理文章目錄（TOC）標題項目。
 * 預設僅保留 H2 與 H3，並去除前後空白與空標題／空 slug。
 */
export function filterTocHeadings(
  headings: readonly TocHeading[],
  options?: FilterTocOptions,
): TocHeading[] {
  const minDepth = options?.minDepth ?? 2;
  const maxDepth = options?.maxDepth ?? 3;

  const result: TocHeading[] = [];
  for (const heading of headings) {
    if (heading.depth < minDepth || heading.depth > maxDepth) {
      continue;
    }

    const slug = heading.slug.trim();
    const text = heading.text.trim();
    if (!slug || !text) {
      continue;
    }

    result.push({
      depth: heading.depth,
      slug,
      text,
    });
  }

  return result;
}
