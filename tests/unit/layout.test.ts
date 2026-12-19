import { describe, expect, it } from 'vitest';
import { isNavItemActive, normalizePathname } from '../../src/lib/navigation';
import {
  buildSeoMeta,
  DEFAULT_OG_IMAGE_PATH,
  formatPageTitle,
  resolveAbsoluteUrl,
} from '../../src/lib/seo';

describe('navigation helpers', () => {
  it('normalizePathname 會標準化根路徑、空字串與尾端斜線', () => {
    expect(normalizePathname('/')).toBe('/');
    expect(normalizePathname('')).toBe('/');
    expect(normalizePathname('   ')).toBe('/');
    expect(normalizePathname('/posts/')).toBe('/posts');
    expect(normalizePathname('/posts///')).toBe('/posts');
    expect(normalizePathname('/about')).toBe('/about');
  });

  it('isNavItemActive 對根路徑只匹配首頁，不誤配子路徑', () => {
    expect(isNavItemActive('/', '/')).toBe(true);
    expect(isNavItemActive('', '/')).toBe(true);
    expect(isNavItemActive('/posts', '/')).toBe(false);
    expect(isNavItemActive('/about', '/')).toBe(false);
  });

  it('isNavItemActive 對 /posts 匹配列表與文章內頁，但不誤配相似前綴', () => {
    expect(isNavItemActive('/posts', '/posts')).toBe(true);
    expect(isNavItemActive('/posts/', '/posts')).toBe(true);
    expect(isNavItemActive('/posts/my-first-post', '/posts')).toBe(true);
    expect(isNavItemActive('/posts-other', '/posts')).toBe(false);
  });

  it('isNavItemActive 對 /about 匹配關於頁，但不誤配相似前綴', () => {
    expect(isNavItemActive('/about', '/about')).toBe(true);
    expect(isNavItemActive('/about/', '/about')).toBe(true);
    expect(isNavItemActive('/about-me', '/about')).toBe(false);
  });
});

describe('seo helpers', () => {
  const siteBase = new URL('https://example.com');

  it('formatPageTitle 在未提供、空白或與站名相同時不重複拼接', () => {
    expect(formatPageTitle(undefined, 'Personal Site')).toBe('Personal Site');
    expect(formatPageTitle('', 'Personal Site')).toBe('Personal Site');
    expect(formatPageTitle('   ', 'Personal Site')).toBe('Personal Site');
    expect(formatPageTitle('Personal Site', 'Personal Site')).toBe('Personal Site');
    expect(formatPageTitle(' 文章列表 ', 'Personal Site')).toBe('文章列表 | Personal Site');
  });

  it('resolveAbsoluteUrl 會正確產生絕對網址並保留既有絕對 URL', () => {
    expect(resolveAbsoluteUrl('/', siteBase)).toBe('https://example.com/');
    expect(resolveAbsoluteUrl('/posts/hello', siteBase)).toBe('https://example.com/posts/hello');
    expect(resolveAbsoluteUrl('https://cdn.example.com/cover.png', siteBase)).toBe(
      'https://cdn.example.com/cover.png',
    );
  });

  it('buildSeoMeta 會以預設值產出完整絕對網址的 SEO 與 OG 標籤', () => {
    const seo = buildSeoMeta({
      siteTitle: 'Personal Site',
      siteDescription: '軟體工程師個人品牌與技術部落格',
      pathname: '/',
      siteBase,
    });

    expect(seo).toEqual({
      title: 'Personal Site',
      description: '軟體工程師個人品牌與技術部落格',
      canonicalUrl: 'https://example.com/',
      ogTitle: 'Personal Site',
      ogDescription: '軟體工程師個人品牌與技術部落格',
      ogType: 'website',
      ogUrl: 'https://example.com/',
      ogImage: `https://example.com${DEFAULT_OG_IMAGE_PATH}`,
    });
  });

  it('buildSeoMeta 支援子頁自訂欄位、article 類型、相對與絕對 OG 圖片', () => {
    const relativeSeo = buildSeoMeta({
      title: '深入理解 Astro',
      description: '探討 Astro 靜態建置流程。',
      siteTitle: 'Personal Site',
      siteDescription: '預設描述',
      pathname: '/posts/deep-dive-astro/',
      siteBase,
      ogType: 'article',
      ogImage: '/images/astro-og.png',
      canonicalPath: '/posts/deep-dive-astro',
    });

    expect(relativeSeo).toEqual({
      title: '深入理解 Astro | Personal Site',
      description: '探討 Astro 靜態建置流程。',
      canonicalUrl: 'https://example.com/posts/deep-dive-astro',
      ogTitle: '深入理解 Astro | Personal Site',
      ogDescription: '探討 Astro 靜態建置流程。',
      ogType: 'article',
      ogUrl: 'https://example.com/posts/deep-dive-astro',
      ogImage: 'https://example.com/images/astro-og.png',
    });

    const absoluteImgSeo = buildSeoMeta({
      title: '外部 OG 圖測試',
      description: '   ',
      siteTitle: 'Personal Site',
      siteDescription: '預設描述',
      pathname: '/about',
      siteBase,
      ogImage: 'https://cdn.example.com/about-og.png',
    });

    expect(absoluteImgSeo.description).toBe('預設描述');
    expect(absoluteImgSeo.ogImage).toBe('https://cdn.example.com/about-og.png');
  });

  it('buildSeoMeta 在 ogImage 為純空白時回退預設 OG 圖', () => {
    const seo = buildSeoMeta({
      title: '關於',
      description: '關於我',
      siteTitle: 'Personal Site',
      siteDescription: '預設描述',
      pathname: '/about',
      siteBase,
      ogImage: '   ',
    });

    expect(seo.ogImage).toBe(`https://example.com${DEFAULT_OG_IMAGE_PATH}`);
  });
});
