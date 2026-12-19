import { expect, test } from '@playwright/test';

const SHOWCASE_PATH = '/posts/markdown-typography-showcase';
const DRAFT_PATH = '/posts/upcoming-draft-notes';

test.describe('文章內頁、TOC 目錄與 Markdown RWD 排版', () => {
  test('正確渲染完整 Markdown 元素、Shiki 語法高亮、圖片與獨立 article SEO/OG 標籤', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    const response = await page.goto(SHOWCASE_PATH);
    expect(response?.status()).toBe(200);

    await expect(page.locator('header nav a[aria-current="page"]')).toHaveText('文章');
    await expect(page.locator('main article h1')).toHaveCount(1);
    await expect(page.locator('main article h1')).toContainText(
      'Markdown 排版元素與長內容測試指南',
    );
    await expect(page.locator('main article time')).toHaveAttribute('datetime', '2026-12-15');
    await expect(page.locator('[data-post-category="技術"]')).toBeVisible();
    await expect(page.locator('[data-post-tag="Astro"]')).toBeVisible();
    await expect(page.locator('[data-post-tag="Markdown"]')).toBeVisible();
    await expect(page.locator('[data-post-tag="靜態網站"]')).toBeVisible();

    await expect(page).toHaveTitle(/Markdown 排版元素與長內容測試指南/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    expect(await page.locator('meta[property="og:title"]').getAttribute('content')).toContain(
      'Markdown 排版元素與長內容測試指南',
    );
    expect(await page.locator('meta[property="og:description"]').getAttribute('content')).toBe(
      description,
    );
    expect(await page.locator('meta[property="og:type"]').getAttribute('content')).toBe('article');
    expect(await page.locator('meta[property="og:url"]').getAttribute('content')).toContain(
      SHOWCASE_PATH,
    );

    const prose = page.locator('.post-prose');
    await expect(prose.locator('h2').first()).toBeVisible();
    await expect(prose.locator('h3').first()).toBeVisible();
    await expect(prose.locator('h4').first()).toBeVisible();
    await expect(prose.locator('ul').first()).toBeVisible();
    await expect(prose.locator('ol').first()).toBeVisible();
    await expect(prose.locator('blockquote').first()).toBeVisible();
    await expect(prose.locator('table').first()).toBeVisible();

    const image = prose.locator('img').first();
    await expect(image).toBeVisible();
    const alt = await image.getAttribute('alt');
    expect(alt?.trim().length).toBeGreaterThan(0);
    const naturalWidth = await image.evaluate((el) =>
      el instanceof HTMLImageElement ? el.naturalWidth : 0,
    );
    expect(naturalWidth).toBeGreaterThan(0);

    const codeBlock = prose.locator('pre.astro-code').first();
    await expect(codeBlock).toBeVisible();
    const highlightedTokenCount = await codeBlock.locator('span').count();
    expect(highlightedTokenCount).toBeGreaterThan(0);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('桌機版 TOC 預設展開且點擊項目可跳轉至對應章節', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(SHOWCASE_PATH);

    const details = page.locator('[data-toc-details]');
    await expect(details).toHaveJSProperty('open', true);

    const targetLink = page.locator('[data-toc] a', { hasText: '長程式碼區塊' });
    await expect(targetLink).toBeVisible();
    const href = await targetLink.getAttribute('href');
    expect(href).toMatch(/^#.+/);
    const slug = href!.slice(1);

    await targetLink.click();
    await expect(page).toHaveURL(new RegExp(`#${encodeURIComponent(slug)}$`));

    const targetHeading = page.locator(`.post-prose [id="${slug}"]`);
    await expect(targetHeading).toBeVisible();
    const headingTop = await targetHeading.evaluate((el) => el.getBoundingClientRect().top);
    expect(headingTop).toBeGreaterThanOrEqual(-50);
    expect(headingTop).toBeLessThan(page.viewportSize()!.height);
  });

  test('點擊文章標籤可導向 /posts?tag=... 並自動套用篩選（含中文標籤）', async ({ page }) => {
    await page.goto(SHOWCASE_PATH);

    await page.locator('[data-post-tag="靜態網站"]').click();
    await expect(page).toHaveURL(/\/posts\?tag=%E9%9D%9C%E6%85%8B%E7%B6%B2%E7%AB%99$/);
    await expect(page.locator('[data-filter-tag="靜態網站"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('[data-post-item]:visible').first()).toBeVisible();
  });

  test('375px 手機寬度下不破版、寬表格與長程式碼可橫向捲動且 TOC 預設收合', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(SHOWCASE_PATH);

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

    const tableMetrics = await page
      .locator('.post-prose table')
      .first()
      .evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        overflowX: window.getComputedStyle(el).overflowX,
      }));
    expect(['auto', 'scroll']).toContain(tableMetrics.overflowX);
    expect(tableMetrics.scrollWidth).toBeGreaterThan(tableMetrics.clientWidth);

    const preMetrics = await page
      .locator('.post-prose pre.astro-code')
      .first()
      .evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        overflowX: window.getComputedStyle(el).overflowX,
      }));
    expect(['auto', 'scroll']).toContain(preMetrics.overflowX);
    expect(preMetrics.scrollWidth).toBeGreaterThan(preMetrics.clientWidth);

    const details = page.locator('[data-toc-details]');
    const summary = details.locator('summary');
    await expect(details).toHaveJSProperty('open', false);
    await summary.click();
    await expect(details).toHaveJSProperty('open', true);

    const overflowAfterTocOpen = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(overflowAfterTocOpen.scrollWidth).toBeLessThanOrEqual(overflowAfterTocOpen.clientWidth);
  });

  test('正式建置下排除草稿文章路由並回傳 404', async ({ page }) => {
    const response = await page.goto(DRAFT_PATH);
    expect(response?.status()).toBe(404);
  });

  test('支援鍵盤操作 TOC summary 與標籤連結並具備清楚 focus-visible 外框', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(SHOWCASE_PATH);

    const summary = page.locator('[data-toc-details] summary');
    await summary.focus();
    await expect(summary).toBeFocused();
    const summaryStyle = await summary.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        focusVisible: el.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(summaryStyle.focusVisible).toBe(true);
    expect(summaryStyle.outlineStyle).not.toBe('none');
    expect(summaryStyle.outlineWidth).toBeGreaterThanOrEqual(2);

    const details = page.locator('[data-toc-details]');
    await expect(details).toHaveJSProperty('open', false);
    await page.keyboard.press('Enter');
    await expect(details).toHaveJSProperty('open', true);

    const firstTag = page.locator('[data-post-tag]').first();
    await firstTag.focus();
    await expect(firstTag).toBeFocused();
    const tagStyle = await firstTag.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        focusVisible: el.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(tagStyle.focusVisible).toBe(true);
    expect(tagStyle.outlineStyle).not.toBe('none');
    expect(tagStyle.outlineWidth).toBeGreaterThanOrEqual(2);
  });
});
