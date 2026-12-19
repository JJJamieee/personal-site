import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import TableOfContents from '../../src/components/TableOfContents.astro';
import { zhTw } from '../../src/i18n/zh-tw';
import PostLayout from '../../src/layouts/PostLayout.astro';
import { normalizePostSlug } from '../../src/lib/post-presentation';
import { filterTocHeadings, type TocHeading } from '../../src/lib/toc';

describe('post-detail helpers', () => {
  it('normalizePostSlug 會去除前後空白、多餘斜線與尾端 /index', () => {
    expect(normalizePostSlug('hello-world')).toBe('hello-world');
    expect(normalizePostSlug(' /hello-world/ ')).toBe('hello-world');
    expect(normalizePostSlug('markdown-showcase/index')).toBe('markdown-showcase');
    expect(normalizePostSlug('/nested/post/index/')).toBe('nested/post');
    expect(normalizePostSlug('///')).toBe('');
    expect(normalizePostSlug('   ')).toBe('');
  });

  it('filterTocHeadings 預設僅保留 H2 與 H3 並排除空白項目', () => {
    const headings: TocHeading[] = [
      { depth: 1, slug: 'title', text: '文章標題' },
      { depth: 2, slug: ' section-1 ', text: ' 第一節 ' },
      { depth: 3, slug: 'sub-1', text: '子章節' },
      { depth: 4, slug: 'detail', text: '細項' },
      { depth: 2, slug: '   ', text: '空 slug' },
      { depth: 3, slug: 'empty-text', text: '   ' },
    ];

    expect(filterTocHeadings(headings)).toEqual([
      { depth: 2, slug: 'section-1', text: '第一節' },
      { depth: 3, slug: 'sub-1', text: '子章節' },
    ]);

    expect(filterTocHeadings(headings, { minDepth: 2, maxDepth: 4 })).toEqual([
      { depth: 2, slug: 'section-1', text: '第一節' },
      { depth: 3, slug: 'sub-1', text: '子章節' },
      { depth: 4, slug: 'detail', text: '細項' },
    ]);
  });
});

describe('post-detail components', () => {
  it('TableOfContents 會渲染可收合目錄與 H3 縮排，無有效標題時不輸出', async () => {
    const container = await AstroContainer.create();

    const emptyHtml = await container.renderToString(TableOfContents, {
      props: {
        headings: [{ depth: 1, slug: 'only-h1', text: 'H1' }],
      },
    });
    expect(emptyHtml).not.toContain('data-toc');

    const html = await container.renderToString(TableOfContents, {
      props: {
        headings: [
          { depth: 2, slug: 'overview', text: '總覽' },
          { depth: 3, slug: 'details', text: '細節說明' },
        ],
      },
    });
    expect(html).toContain('data-toc');
    expect(html).toContain('<nav');
    expect(html).toContain(`aria-label="${zhTw.postDetail.toc.ariaLabel}"`);
    expect(html).toContain('<details');
    expect(html).toContain('<summary');
    expect(html).toContain(zhTw.postDetail.toc.title);
    expect(html).toContain('href="#overview"');
    expect(html).toContain('href="#details"');
    expect(html).toContain('pl-4');
  });

  it('PostLayout 會渲染單一 h1、文章中繼資料、分類與標籤連結、TOC 及 article OG 標籤', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(PostLayout, {
      request: new Request('https://example.com/posts/sample-post'),
      props: {
        post: {
          id: 'sample-post/index',
          data: {
            title: '測試文章標題',
            date: new Date('2026-12-15T00:00:00.000Z'),
            category: '技術',
            tags: ['Astro', '靜態網站'],
            description: '這是文章摘要。',
            draft: false,
          },
        },
        headings: [{ depth: 2, slug: 'intro', text: '前言' }],
      },
      slots: {
        default: '<h2 id="intro">前言</h2><p>正文內容。</p>',
      },
    });

    expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
    expect(html).toContain('<article');
    expect(html).toContain('測試文章標題');
    expect(html).toContain('datetime="2026-12-15"');
    expect(html).not.toMatch(/<time[^>]*aria-label=/);
    expect(html).toContain(`<span class="sr-only">${zhTw.postDetail.publishedAtLabel}：</span>`);
    expect(html).toContain('2026-12-15');
    expect(html).toContain(`data-post-category="技術"`);
    expect(html).toContain('href="/posts?category=%E6%8A%80%E8%A1%93"');
    expect(html).toContain('data-post-tag="Astro"');
    expect(html).toContain('href="/posts?tag=Astro"');
    expect(html).toContain('data-post-tag="靜態網站"');
    expect(html).toContain('href="/posts?tag=%E9%9D%9C%E6%85%8B%E7%B6%B2%E7%AB%99"');
    expect(html).toContain('data-toc');
    expect(html).toContain('<title>測試文章標題 | Personal Site</title>');
    expect(html).toContain('<meta name="description" content="這是文章摘要。">');
    expect(html).toContain('<meta property="og:title" content="測試文章標題 | Personal Site">');
    expect(html).toContain('<meta property="og:description" content="這是文章摘要。">');
    expect(html).toContain('<meta property="og:type" content="article">');
    expect(html).toContain(
      '<meta property="og:url" content="https://example.com/posts/sample-post">',
    );
    expect(html).not.toContain(zhTw.postDetail.draftBadge);
  });
});
