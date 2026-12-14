export interface DraftableEntry {
  data: {
    draft?: boolean;
  };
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
