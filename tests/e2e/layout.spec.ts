import { expect, test } from '@playwright/test';

test.describe('全站骨架、導覽列與 SEO/OG 標籤', () => {
  test('語意結構與導覽列嚴格只包含 3 個主要入口並標示當前頁面', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hant');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('header nav')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();

    const headerLinks = page.locator('header a');
    const navLinks = page.locator('header nav a');
    await expect(headerLinks).toHaveCount(3);
    await expect(navLinks).toHaveCount(3);

    await expect(navLinks).toHaveText(['首頁', '文章', '關於']);
    const hrefs = await navLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(hrefs).toEqual(['/', '/posts', '/about']);

    await expect(navLinks.nth(0)).toHaveAttribute('aria-current', 'page');
    await expect(navLinks.nth(1)).not.toHaveAttribute('aria-current', /.*/);
    await expect(navLinks.nth(2)).not.toHaveAttribute('aria-current', /.*/);

    await expect(page.locator('header input, header button, header select')).toHaveCount(0);
    await expect(page.locator('footer a')).toHaveCount(0);
  });

  test('支援鍵盤 Tab / Enter 操作並顯示清楚的 focus-visible 焦點樣式', async ({ page }) => {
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

    await page.goto('/');

    const skipLink = page.locator('a[href="#main-content"]');
    await page.keyboard.press('Tab');
    await expect(skipLink).toBeFocused();

    const navLinks = page.locator('header nav a');
    for (let i = 0; i < 3; i += 1) {
      await page.keyboard.press('Tab');
      const link = navLinks.nth(i);
      await expect(link).toBeFocused();

      const focusState = await link.evaluate((el) => {
        const style = window.getComputedStyle(el);
        return {
          focusVisible: el.matches(':focus-visible'),
          outlineStyle: style.outlineStyle,
          outlineWidth: Number.parseFloat(style.outlineWidth),
        };
      });

      expect(focusState.focusVisible).toBe(true);
      expect(focusState.outlineStyle).not.toBe('none');
      expect(focusState.outlineWidth).toBeGreaterThanOrEqual(2);
    }

    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(navLinks.nth(0)).toBeFocused();

    await Promise.all([page.waitForURL('**/'), page.keyboard.press('Enter')]);
    expect(new URL(page.url()).pathname).toBe('/');
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('輸出獨立 SEO、Canonical 與完整絕對網址的 Open Graph 標籤', async ({ page, request }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Personal Site');

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://example.com/',
    );

    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
    const ogDescription = await page
      .locator('meta[property="og:description"]')
      .getAttribute('content');
    const ogType = await page.locator('meta[property="og:type"]').getAttribute('content');
    const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content');
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    const ogSiteName = await page.locator('meta[property="og:site_name"]').getAttribute('content');
    const ogLocale = await page.locator('meta[property="og:locale"]').getAttribute('content');

    expect(ogTitle).toBe('Personal Site');
    expect(ogDescription).toBe(description);
    expect(ogType).toBe('website');
    expect(ogUrl).toBe('https://example.com/');
    expect(ogImage).toBe('https://example.com/og-default.png');
    expect(ogSiteName).toBe('Personal Site');
    expect(ogLocale).toBe('zh_TW');

    const ogImagePath = new URL(ogImage ?? '').pathname;
    const imageResponse = await request.get(ogImagePath);
    expect(imageResponse.status()).toBe(200);
    expect(imageResponse.headers()['content-type']).toContain('image/png');
  });

  test('375px 手機寬度下不產生水平捲軸且 3 個導覽連結皆可見', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    const navLinks = page.locator('header nav a');
    await expect(navLinks).toHaveCount(3);
    for (let i = 0; i < 3; i += 1) {
      await expect(navLinks.nth(i)).toBeVisible();
    }
  });
});
