import { describe, expect, it } from 'vitest';
import { zhTw } from '../../src/i18n/zh-tw';
import { buildSeoMeta } from '../../src/lib/seo';

describe('about and 404 i18n copy and SEO', () => {
  const siteBase = new URL('https://example.com');

  it('about 與 notFound 具備非空且與其他頁面獨立的 SEO 標題與描述', () => {
    expect(zhTw.about.seo.title.trim().length).toBeGreaterThan(0);
    expect(zhTw.about.seo.description.trim().length).toBeGreaterThan(0);
    expect(zhTw.notFound.seo.title.trim().length).toBeGreaterThan(0);
    expect(zhTw.notFound.seo.description.trim().length).toBeGreaterThan(0);

    const titles = [
      zhTw.home.seo.title,
      zhTw.posts.seo.title,
      zhTw.about.seo.title,
      zhTw.notFound.seo.title,
    ];
    expect(new Set(titles).size).toBe(titles.length);

    const descriptions = [
      zhTw.home.seo.description,
      zhTw.posts.seo.description,
      zhTw.about.seo.description,
      zhTw.notFound.seo.description,
    ];
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('about 聯絡方式至少包含一組有效 mailto 或 https 連結，且 external 旗標一致', () => {
    expect(zhTw.about.contact.items.length).toBeGreaterThanOrEqual(1);

    for (const item of zhTw.about.contact.items) {
      expect(item.label.trim().length).toBeGreaterThan(0);
      expect(item.value.trim().length).toBeGreaterThan(0);
      expect(item.href).toMatch(/^(mailto:|https:\/\/)/);
      expect(item.external).toBe(item.href.startsWith('http'));
    }
  });

  it('buildSeoMeta 會為 /about 與 /404 產出正確的標題、描述與 Open Graph URL', () => {
    const aboutSeo = buildSeoMeta({
      title: zhTw.about.seo.title,
      description: zhTw.about.seo.description,
      siteTitle: zhTw.site.title,
      siteDescription: zhTw.site.description,
      pathname: '/about',
      siteBase,
    });

    expect(aboutSeo.title).toBe(`${zhTw.about.seo.title} | ${zhTw.site.title}`);
    expect(aboutSeo.description).toBe(zhTw.about.seo.description);
    expect(aboutSeo.canonicalUrl).toBe('https://example.com/about');
    expect(aboutSeo.ogTitle).toBe(aboutSeo.title);
    expect(aboutSeo.ogDescription).toBe(aboutSeo.description);
    expect(aboutSeo.ogUrl).toBe('https://example.com/about');

    const notFoundSeo = buildSeoMeta({
      title: zhTw.notFound.seo.title,
      description: zhTw.notFound.seo.description,
      siteTitle: zhTw.site.title,
      siteDescription: zhTw.site.description,
      pathname: '/404',
      siteBase,
    });

    expect(notFoundSeo.title).toBe(`${zhTw.notFound.seo.title} | ${zhTw.site.title}`);
    expect(notFoundSeo.description).toBe(zhTw.notFound.seo.description);
    expect(notFoundSeo.canonicalUrl).toBe('https://example.com/404');
    expect(notFoundSeo.ogTitle).toBe(notFoundSeo.title);
    expect(notFoundSeo.ogDescription).toBe(notFoundSeo.description);
    expect(notFoundSeo.ogUrl).toBe('https://example.com/404');
  });
});
