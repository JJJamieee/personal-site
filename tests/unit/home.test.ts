import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import EmptyState from '../../src/components/EmptyState.astro';
import LatestPostsSection from '../../src/components/LatestPostsSection.astro';
import PostCard from '../../src/components/PostCard.astro';
import { zhTw } from '../../src/i18n/zh-tw';
import {
  formatPostDate,
  formatPostIsoDate,
  getPostHref,
  type PostCardItem,
} from '../../src/lib/post-presentation';

function makePost(index: number, overrides?: Partial<PostCardItem['data']>): PostCardItem {
  const day = String(index).padStart(2, '0');
  return {
    id: `post-${day}`,
    data: {
      title: `測試文章 ${day}`,
      date: new Date(`2026-12-${day}T00:00:00.000Z`),
      category: index % 2 === 0 ? '技術' : '隨筆',
      description: `這是第 ${day} 篇測試文章摘要。`,
      ...overrides,
    },
  };
}

describe('post-presentation helpers', () => {
  it('getPostHref 會正規化一般 slug、前後斜線與尾端 /index', () => {
    expect(getPostHref('hello-world')).toBe('/posts/hello-world');
    expect(getPostHref(' /hello-world/ ')).toBe('/posts/hello-world');
    expect(getPostHref('nested/my-post/index')).toBe('/posts/nested/my-post');
    expect(getPostHref('/nested/my-post/index/')).toBe('/posts/nested/my-post');
    expect(getPostHref('   ')).toBe('/posts');
    expect(getPostHref('///')).toBe('/posts');
  });

  it('formatPostIsoDate 與 formatPostDate 會以 UTC YYYY-MM-DD 格式化並處理無效日期', () => {
    const validDate = new Date('2026-12-10T00:00:00.000Z');
    const invalidDate = new Date('not-a-date');

    expect(formatPostIsoDate(validDate)).toBe('2026-12-10');
    expect(formatPostDate(validDate)).toBe('2026-12-10');
    expect(formatPostIsoDate(invalidDate)).toBe('');
    expect(formatPostDate(invalidDate)).toBe('');
  });
});

describe('home reusable components', () => {
  it('EmptyState 會渲染預設文案、自訂文案與選用行動連結', async () => {
    const container = await AstroContainer.create();

    const defaultHtml = await container.renderToString(EmptyState);
    expect(defaultHtml).toContain('role="status"');
    expect(defaultHtml).toContain(zhTw.emptyState.defaultTitle);
    expect(defaultHtml).toContain(zhTw.emptyState.defaultDescription);
    expect(defaultHtml).not.toContain('<a ');

    const customHtml = await container.renderToString(EmptyState, {
      props: {
        title: '找不到符合的文章',
        description: '試試看重置篩選條件。',
        actionLabel: '重置篩選',
        actionHref: '/posts',
      },
    });
    expect(customHtml).toContain('找不到符合的文章');
    expect(customHtml).toContain('試試看重置篩選條件。');
    expect(customHtml).toContain('href="/posts"');
    expect(customHtml).toContain('重置篩選');
  });

  it('PostCard 會渲染標題、日期、主分類、摘要與連結，並在無摘要時省略段落', async () => {
    const container = await AstroContainer.create();

    const withSummary = await container.renderToString(PostCard, {
      props: {
        post: makePost(10),
      },
    });
    expect(withSummary).toContain('<article');
    expect(withSummary).toContain('href="/posts/post-10"');
    expect(withSummary).toContain('測試文章 10');
    expect(withSummary).toContain('datetime="2026-12-10"');
    expect(withSummary).toContain('2026-12-10');
    expect(withSummary).toContain('技術');
    expect(withSummary).toContain('這是第 10 篇測試文章摘要。');

    const withoutSummary = await container.renderToString(PostCard, {
      props: {
        post: makePost(5, { description: '   ' }),
      },
    });
    expect(withoutSummary).toContain('href="/posts/post-05"');
    expect(withoutSummary).not.toContain('<p ');
  });

  it('LatestPostsSection 在空陣列時顯示 EmptyState，且在超過 5 篇時僅保留前 5 篇', async () => {
    const container = await AstroContainer.create();

    const emptyHtml = await container.renderToString(LatestPostsSection, {
      props: {
        posts: [],
      },
    });
    expect(emptyHtml).toContain(zhTw.home.latestPostsHeading);
    expect(emptyHtml).toContain('href="/posts"');
    expect(emptyHtml).toContain(zhTw.home.viewAllPosts);
    expect(emptyHtml).toContain(zhTw.home.empty.title);
    expect(emptyHtml).toContain(zhTw.home.empty.description);
    expect(emptyHtml).not.toContain('<article');

    const twoPosts = [makePost(10), makePost(5)];
    const twoHtml = await container.renderToString(LatestPostsSection, {
      props: {
        posts: twoPosts,
      },
    });
    expect((twoHtml.match(/<article\b/g) ?? []).length).toBe(2);
    expect(twoHtml.indexOf('測試文章 10')).toBeLessThan(twoHtml.indexOf('測試文章 05'));
    expect(twoHtml).toContain('href="/posts"');

    const sevenPosts = [
      makePost(7),
      makePost(6),
      makePost(5),
      makePost(4),
      makePost(3),
      makePost(2),
      makePost(1),
    ];
    const cappedHtml = await container.renderToString(LatestPostsSection, {
      props: {
        posts: sevenPosts,
      },
    });
    expect((cappedHtml.match(/<article\b/g) ?? []).length).toBe(5);
    expect(cappedHtml).toContain('測試文章 07');
    expect(cappedHtml).toContain('測試文章 03');
    expect(cappedHtml).not.toContain('測試文章 02');
    expect(cappedHtml).not.toContain('測試文章 01');
  });
});
