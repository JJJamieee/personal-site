import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import FilterBar from '../../src/components/FilterBar.astro';
import PostsListSection, { type PostListItem } from '../../src/components/PostsListSection.astro';
import { zhTw } from '../../src/i18n/zh-tw';
import {
  buildPostFilterQuery,
  matchesPostFilter,
  normalizePostTags,
  parsePostFilterQuery,
  parsePostTagsDataset,
} from '../../src/lib/post-filter';

function makePost(index: number, overrides?: Partial<PostListItem['data']>): PostListItem {
  const day = String(index).padStart(2, '0');
  return {
    id: `post-${day}`,
    data: {
      title: `測試文章 ${day}`,
      date: new Date(`2026-12-${day}T00:00:00.000Z`),
      category: index % 2 === 0 ? '技術' : '隨筆',
      description: `這是第 ${day} 篇測試文章摘要。`,
      tags: index % 2 === 0 ? ['Astro', 'TypeScript'] : ['寫作', '職涯'],
      ...overrides,
    },
  };
}

describe('post-filter helpers', () => {
  it('normalizePostTags 會去除前後空白並過濾空字串', () => {
    expect(normalizePostTags(undefined)).toEqual([]);
    expect(normalizePostTags([' Astro ', '', '   ', '寫作'])).toEqual(['Astro', '寫作']);
  });

  it('parsePostTagsDataset 會安全解析 JSON 字串陣列並防禦異常輸入', () => {
    expect(parsePostTagsDataset(undefined)).toEqual([]);
    expect(parsePostTagsDataset('')).toEqual([]);
    expect(parsePostTagsDataset('not-json')).toEqual([]);
    expect(parsePostTagsDataset('{"tag":"Astro"}')).toEqual([]);
    expect(parsePostTagsDataset('[" Astro ", 123, null, "", "寫作"]')).toEqual(['Astro', '寫作']);
  });

  it('parsePostFilterQuery 會解析空字串、空白值與中文編碼參數', () => {
    expect(parsePostFilterQuery('')).toEqual({ category: '', tag: '' });
    expect(parsePostFilterQuery('?category=%20%20&tag=')).toEqual({ category: '', tag: '' });
    expect(parsePostFilterQuery('?category=%E6%8A%80%E8%A1%93&tag=%E5%AF%AB%E4%BD%9C')).toEqual({
      category: '技術',
      tag: '寫作',
    });
    expect(
      parsePostFilterQuery(new URLSearchParams({ category: ' 技術 ', tag: ' Astro ' })),
    ).toEqual({
      category: '技術',
      tag: 'Astro',
    });
  });

  it('buildPostFilterQuery 與 parsePostFilterQuery 可往返轉換（含中文）', () => {
    expect(buildPostFilterQuery({ category: '', tag: '' })).toBe('');
    expect(buildPostFilterQuery({ category: '  ', tag: ' ' })).toBe('');

    const categoryOnly = buildPostFilterQuery({ category: '技術', tag: '' });
    expect(categoryOnly.startsWith('?category=')).toBe(true);
    expect(parsePostFilterQuery(categoryOnly)).toEqual({ category: '技術', tag: '' });

    const both = buildPostFilterQuery({ category: '技術', tag: '寫作' });
    expect(both.indexOf('category=')).toBeLessThan(both.indexOf('tag='));
    expect(parsePostFilterQuery(both)).toEqual({ category: '技術', tag: '寫作' });
  });

  it('matchesPostFilter 支援全部、單分類、單標籤與交集篩選', () => {
    const post = { category: '技術', tags: ['Astro', ' TypeScript '] };

    expect(matchesPostFilter(post, { category: '', tag: '' })).toBe(true);
    expect(matchesPostFilter(post, { category: '技術', tag: '' })).toBe(true);
    expect(matchesPostFilter(post, { category: '隨筆', tag: '' })).toBe(false);
    expect(matchesPostFilter(post, { category: '', tag: 'TypeScript' })).toBe(true);
    expect(matchesPostFilter(post, { category: '', tag: '寫作' })).toBe(false);
    expect(matchesPostFilter(post, { category: '技術', tag: 'Astro' })).toBe(true);
    expect(matchesPostFilter(post, { category: '隨筆', tag: 'Astro' })).toBe(false);
  });
});

describe('posts list components', () => {
  it('FilterBar 會渲染全部（預設選中）、主分類、標籤與預設隱藏的清除篩選按鈕', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(FilterBar, {
      props: {
        categories: ['技術', '隨筆'],
        tags: ['Astro', '寫作'],
      },
    });

    expect(html).toContain('data-filter-bar');
    expect(html).toContain(zhTw.posts.filter.allCategories);
    expect(html).toContain('data-filter-category=""');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-filter-category="技術"');
    expect(html).toContain('data-filter-category="隨筆"');
    expect(html).toContain('data-filter-tag="Astro"');
    expect(html).toContain('data-filter-tag="寫作"');
    expect(html).toContain('data-filter-reset');
    expect(html).toContain('hidden');

    const noTagsHtml = await container.renderToString(FilterBar, {
      props: {
        categories: ['技術'],
        tags: [],
      },
    });
    expect(noTagsHtml).not.toContain('id="filter-tag-label"');
  });

  it('PostsListSection 在無文章時顯示 EmptyState，有文章時渲染 FilterBar、文章項目與隱藏的篩選空狀態', async () => {
    const container = await AstroContainer.create();

    const emptyHtml = await container.renderToString(PostsListSection, {
      props: {
        posts: [],
        categories: [],
        tags: [],
      },
    });
    expect(emptyHtml).toContain(zhTw.posts.emptyAll.title);
    expect(emptyHtml).toContain(zhTw.posts.emptyAll.description);
    expect(emptyHtml).not.toContain('data-filter-bar');
    expect(emptyHtml).not.toContain('<article');

    const populatedHtml = await container.renderToString(PostsListSection, {
      props: {
        posts: [makePost(10), makePost(5)],
        categories: ['技術', '隨筆'],
        tags: ['Astro', 'TypeScript', '寫作', '職涯'],
      },
    });
    expect(populatedHtml).toContain('data-filter-bar');
    expect(populatedHtml).toContain('data-posts-list');
    expect(populatedHtml).toContain('data-category="技術"');
    expect(populatedHtml).toContain('data-tags="[&quot;Astro&quot;,&quot;TypeScript&quot;]"');
    expect(populatedHtml).toContain('data-posts-empty');
    expect(populatedHtml).toContain(zhTw.posts.emptyFiltered.title);
    expect(populatedHtml).toContain('href="/posts"');
    expect((populatedHtml.match(/<article\b/g) ?? []).length).toBe(2);
  });
});
