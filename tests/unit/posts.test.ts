import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postFrontmatterSchema } from '../../src/lib/post-schema';
import {
  extractCategories,
  extractTags,
  filterVisiblePosts,
  getAllCategories,
  getAllTags,
  getLatestPosts,
  getPostBySlug,
  getPosts,
  sliceLatestPosts,
  sortPostsByDateDesc,
  type PostEntry,
} from '../../src/lib/posts';

const { mockGetCollection } = vi.hoisted(() => ({
  mockGetCollection: vi.fn<() => Promise<PostEntry[]>>(),
}));

vi.mock('astro:content', () => ({
  getCollection: mockGetCollection,
}));

function makePost(
  id: string,
  overrides: Partial<PostEntry['data']> & { date: Date; title?: string; category?: string },
): PostEntry {
  return {
    id,
    collection: 'posts',
    data: {
      title: overrides.title ?? `文章 ${id}`,
      date: overrides.date,
      category: overrides.category ?? '技術',
      tags: overrides.tags ?? [],
      description: overrides.description ?? '',
      draft: overrides.draft ?? false,
    },
  } as PostEntry;
}

describe('posts pure helpers', () => {
  it('filterVisiblePosts 會依 includeDrafts 過濾草稿且不修改原陣列', () => {
    const entries = [
      { id: 'published', data: { draft: false } },
      { id: 'implicit-published', data: {} },
      { id: 'draft-post', data: { draft: true } },
    ];

    const prod = filterVisiblePosts(entries, false);
    const dev = filterVisiblePosts(entries, true);

    expect(prod.map((p) => p.id)).toEqual(['published', 'implicit-published']);
    expect(dev.map((p) => p.id)).toEqual(['published', 'implicit-published', 'draft-post']);
    expect(dev).not.toBe(entries);
    expect(entries).toHaveLength(3);
  });

  it('sortPostsByDateDesc 會依日期由新到舊排序，同日期依 id 穩定排序，且不 mutate 原陣列', () => {
    const entries = [
      { id: 'b-same-day', data: { date: new Date('2026-12-10T00:00:00Z') } },
      { id: 'oldest', data: { date: new Date('2026-12-01T00:00:00Z') } },
      { id: 'a-same-day', data: { date: new Date('2026-12-10T00:00:00Z') } },
      { id: 'newest', data: { date: new Date('2026-12-15T00:00:00Z') } },
    ];

    const sorted = sortPostsByDateDesc(entries);

    expect(sorted.map((p) => p.id)).toEqual(['newest', 'a-same-day', 'b-same-day', 'oldest']);
    expect(entries.map((p) => p.id)).toEqual(['b-same-day', 'oldest', 'a-same-day', 'newest']);
  });

  it('sliceLatestPosts 會正確處理正常值、0、負數與超過總篇數的 limit', () => {
    const items = ['a', 'b', 'c'];

    expect(sliceLatestPosts(items, 2)).toEqual(['a', 'b']);
    expect(sliceLatestPosts(items, 0)).toEqual([]);
    expect(sliceLatestPosts(items, -3)).toEqual([]);
    expect(sliceLatestPosts(items, 10)).toEqual(['a', 'b', 'c']);
  });

  it('extractCategories 會去重、排除空白並穩定排序', () => {
    const entries = [
      { data: { category: '隨筆' } },
      { data: { category: '技術' } },
      { data: { category: ' 技術 ' } },
      { data: { category: '   ' } },
    ];

    const result = extractCategories(entries);
    expect(result).toHaveLength(2);
    expect(result).toEqual(['技術', '隨筆'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));
  });

  it('extractTags 會去重、排除空白並穩定排序', () => {
    const entries = [
      { data: { tags: ['Astro', 'Markdown', ''] } },
      { data: { tags: [' Astro ', 'TypeScript', '   '] } },
      { data: {} },
    ];

    const result = extractTags(entries);
    expect(result).toEqual(
      ['Astro', 'Markdown', 'TypeScript'].sort((a, b) => a.localeCompare(b, 'zh-Hant')),
    );
  });
});

describe('posts async query API', () => {
  const fixtures: PostEntry[] = [
    makePost('essay-old', {
      date: new Date('2026-12-05T00:00:00Z'),
      category: '隨筆',
      tags: ['寫作', '職涯'],
      draft: false,
    }),
    makePost('tech-mid', {
      date: new Date('2026-12-10T00:00:00Z'),
      category: '技術',
      tags: ['Astro', 'TypeScript'],
      draft: false,
    }),
    makePost('tech-new', {
      date: new Date('2026-12-15T00:00:00Z'),
      category: '技術',
      tags: ['Astro', 'Markdown'],
      draft: false,
    }),
    makePost('draft-latest', {
      date: new Date('2026-12-18T00:00:00Z'),
      category: '實驗',
      tags: ['草稿測試'],
      draft: true,
    }),
  ];

  beforeEach(() => {
    mockGetCollection.mockReset();
    mockGetCollection.mockResolvedValue(fixtures);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('PROD（includeDrafts: false）會排除草稿並依日期由新到舊排序', async () => {
    const posts = await getPosts({ includeDrafts: false });
    expect(posts.map((p) => p.id)).toEqual(['tech-new', 'tech-mid', 'essay-old']);
  });

  it('DEV（includeDrafts: true）會保留草稿並排在最新位置', async () => {
    const posts = await getPosts({ includeDrafts: true });
    expect(posts.map((p) => p.id)).toEqual(['draft-latest', 'tech-new', 'tech-mid', 'essay-old']);
  });

  it('未傳 options 且 import.meta.env.DEV 為 false 時會排除草稿', async () => {
    vi.stubEnv('DEV', false);
    const defaultPosts = await getPosts();
    expect(defaultPosts.map((p) => p.id)).toEqual(['tech-new', 'tech-mid', 'essay-old']);
  });

  it('未傳 options 且 import.meta.env.DEV 為 true 時會保留草稿', async () => {
    vi.stubEnv('DEV', true);
    const defaultPosts = await getPosts();
    expect(defaultPosts.map((p) => p.id)).toEqual([
      'draft-latest',
      'tech-new',
      'tech-mid',
      'essay-old',
    ]);
  });

  it('getLatestPosts 會遵守草稿過濾並依 N 截斷', async () => {
    const prodLatest = await getLatestPosts(2, { includeDrafts: false });
    const devLatest = await getLatestPosts(2, { includeDrafts: true });
    const zeroLatest = await getLatestPosts(0, { includeDrafts: false });

    expect(prodLatest.map((p) => p.id)).toEqual(['tech-new', 'tech-mid']);
    expect(devLatest.map((p) => p.id)).toEqual(['draft-latest', 'tech-new']);
    expect(zeroLatest).toEqual([]);
  });

  it('getAllCategories 與 getAllTags 在 PROD 下不洩漏草稿專屬分類與標籤', async () => {
    const prodCategories = await getAllCategories({ includeDrafts: false });
    const devCategories = await getAllCategories({ includeDrafts: true });
    const prodTags = await getAllTags({ includeDrafts: false });
    const devTags = await getAllTags({ includeDrafts: true });

    expect(prodCategories).not.toContain('實驗');
    expect(prodCategories).toEqual(['技術', '隨筆'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));
    expect(devCategories).toContain('實驗');

    expect(prodTags).not.toContain('草稿測試');
    expect(prodTags).toEqual(
      ['Astro', 'Markdown', 'TypeScript', '寫作', '職涯'].sort((a, b) =>
        a.localeCompare(b, 'zh-Hant'),
      ),
    );
    expect(devTags).toContain('草稿測試');
  });

  it('getPostBySlug 會遵守草稿過濾', async () => {
    const prodDraft = await getPostBySlug('draft-latest', { includeDrafts: false });
    const devDraft = await getPostBySlug('draft-latest', { includeDrafts: true });
    const published = await getPostBySlug('tech-new', { includeDrafts: false });
    const missing = await getPostBySlug('non-existent', { includeDrafts: true });

    expect(prodDraft).toBeUndefined();
    expect(devDraft?.id).toBe('draft-latest');
    expect(published?.id).toBe('tech-new');
    expect(missing).toBeUndefined();
  });
});

describe('postFrontmatterSchema', () => {
  it('完整合法欄位可通過驗證並保留值', () => {
    const parsed = postFrontmatterSchema.parse({
      title: '  測試標題  ',
      date: '2026-12-15',
      category: ' 技術 ',
      tags: [' Astro ', 'TypeScript'],
      description: '簡短摘要',
      draft: true,
    });

    expect(parsed.title).toBe('測試標題');
    expect(parsed.date).toBeInstanceOf(Date);
    expect(parsed.date.toISOString()).toBe('2026-12-15T00:00:00.000Z');
    expect(parsed.category).toBe('技術');
    expect(parsed.tags).toEqual(['Astro', 'TypeScript']);
    expect(parsed.description).toBe('簡短摘要');
    expect(parsed.draft).toBe(true);
  });

  it('僅提供必填欄位時會自動套用選填欄位預設值', () => {
    const parsed = postFrontmatterSchema.parse({
      title: '最小可用文章',
      date: new Date('2026-12-10T00:00:00Z'),
      category: '隨筆',
    });

    expect(parsed.tags).toEqual([]);
    expect(parsed.description).toBe('');
    expect(parsed.draft).toBe(false);
  });

  it('含前後空白的 ISO 日期字串會 trim 並轉為 UTC 午夜', () => {
    const parsed = postFrontmatterSchema.parse({
      title: '含空白日期',
      date: ' 2026-12-15 ',
      category: '技術',
    });

    expect(parsed.date).toBeInstanceOf(Date);
    expect(parsed.date.toISOString()).toBe('2026-12-15T00:00:00.000Z');
  });

  it.each(['title', 'date', 'category'] as const)('缺少必填欄位 %s 時應報錯', (field) => {
    const valid: Record<string, unknown> = {
      title: '合法標題',
      date: '2026-12-15',
      category: '技術',
    };
    delete valid[field];

    const result = postFrontmatterSchema.safeParse(valid);
    expect(result.success).toBe(false);
  });

  it.each([
    ['空標題', { title: '', date: '2026-12-15', category: '技術' }],
    ['純空白標題', { title: '   ', date: '2026-12-15', category: '技術' }],
    ['空分類', { title: '標題', date: '2026-12-15', category: '' }],
    ['純空白分類', { title: '標題', date: '2026-12-15', category: '   ' }],
    ['無效日期字串', { title: '標題', date: 'not-a-date', category: '技術' }],
    ['寬鬆非標準日期字串', { title: '標題', date: 'abc 1', category: '技術' }],
    ['不存在的日期', { title: '標題', date: '2026-02-30', category: '技術' }],
    ['斜線日期格式', { title: '標題', date: '2026/12/15', category: '技術' }],
    ['Invalid Date 物件', { title: '標題', date: new Date('invalid'), category: '技術' }],
    ['空日期字串', { title: '標題', date: '', category: '技術' }],
    ['純空白日期字串', { title: '標題', date: '   ', category: '技術' }],
    ['null 日期', { title: '標題', date: null, category: '技術' }],
    ['錯誤 draft 型別', { title: '標題', date: '2026-12-15', category: '技術', draft: 'yes' }],
    ['錯誤 tags 型別', { title: '標題', date: '2026-12-15', category: '技術', tags: 'Astro' }],
    ['tags 含純空白字串', { title: '標題', date: '2026-12-15', category: '技術', tags: ['  '] }],
  ])('非法輸入「%s」應驗證失敗', (_label, input) => {
    const result = postFrontmatterSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});
