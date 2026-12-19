import { expect, test } from '@playwright/test';

test.describe('關於頁（含合作聯絡）', () => {
  test('顯示背景介紹、擅長領域、開放合作／接案說明與有效聯絡方式', async ({ page }) => {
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

    const response = await page.goto('/about');
    expect(response?.status()).toBe(200);

    const h1 = page.locator('main h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toBeVisible();
    await expect(page.locator('main')).toContainText('軟體工程師');
    await expect(page.locator('main h2', { hasText: '擅長領域' })).toBeVisible();
    await expect(page.locator('main h2', { hasText: '開放合作／接案' })).toBeVisible();

    const navLinks = page.locator('header nav a');
    await expect(navLinks.nth(0)).not.toHaveAttribute('aria-current', /.*/);
    await expect(navLinks.nth(1)).not.toHaveAttribute('aria-current', /.*/);
    await expect(navLinks.nth(2)).toHaveAttribute('aria-current', 'page');

    const contactLinks = page.locator('main ul[aria-label="聯絡方式清單"] a[href]');
    const count = await contactLinks.count();
    expect(count).toBeGreaterThanOrEqual(1);

    for (let i = 0; i < count; i += 1) {
      const link = contactLinks.nth(i);
      await expect(link).toBeVisible();
      const href = (await link.getAttribute('href')) ?? '';
      expect(href).toMatch(/^(mailto:|https:\/\/)/);

      if (href.startsWith('http')) {
        await expect(link).toHaveAttribute('target', '_blank');
        const rel = (await link.getAttribute('rel')) ?? '';
        expect(rel).toContain('noopener');
        expect(rel).toContain('noreferrer');
      }
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('輸出獨立的 SEO、Canonical 與 Open Graph 標籤', async ({ page }) => {
    await page.goto('/about');

    await expect(page).toHaveTitle('關於 | Personal Site');

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://example.com/about/',
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      '關於 | Personal Site',
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      description ?? '',
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      'https://example.com/about/',
    );
  });

  test('聯絡連結支援鍵盤 Tab 操作並具備清楚的 focus-visible 焦點外框', async ({ page }) => {
    await page.goto('/about');

    const firstContactLink = page.locator('main ul[aria-label="聯絡方式清單"] a[href]').first();

    // 依序略過 skip link 與 3 個導覽連結，抵達第一個聯絡連結
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    await expect(firstContactLink).toBeFocused();
    const focusState = await firstContactLink.evaluate((el) => {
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
  });

  test('375px 手機寬度下關於頁不產生水平捲軸破版', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/about');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('main ul[aria-label="聯絡方式清單"] a[href]').first()).toBeVisible();
  });
});
