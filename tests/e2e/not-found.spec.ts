import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

test.describe('404 頁面與不存在路徑處理', () => {
  test('建置產物包含 dist/404.html 以相容 Cloudflare Pages', () => {
    expect(existsSync(resolve(process.cwd(), 'dist/404.html'))).toBe(true);
  });

  test('存取不存在路徑回傳 404 並顯示友善提示與返回首頁連結', async ({ page }) => {
    const pageErrors: string[] = [];

    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    const response = await page.goto('/not-a-real-page');
    expect(response?.status()).toBe(404);

    const h1 = page.locator('main h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toBeVisible();
    await expect(page.locator('main')).toContainText('404');
    await expect(page.locator('main')).toContainText('找不到這個頁面');

    const navLinks = page.locator('header nav a');
    await expect(navLinks.nth(0)).not.toHaveAttribute('aria-current', /.*/);
    await expect(navLinks.nth(1)).not.toHaveAttribute('aria-current', /.*/);
    await expect(navLinks.nth(2)).not.toHaveAttribute('aria-current', /.*/);

    await expect(page).toHaveTitle('找不到頁面 | Personal Site');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      '找不到頁面 | Personal Site',
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      description ?? '',
    );

    expect(pageErrors).toEqual([]);
  });

  test('返回首頁連結支援鍵盤 Tab 與 Enter 導向首頁並具備焦點外框', async ({ page }) => {
    await page.goto('/not-a-real-page');

    const backHomeLink = page.locator('main a[href="/"]');

    // 依序略過 skip link 與 3 個導覽連結，抵達返回首頁連結
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    await expect(backHomeLink).toBeFocused();
    const focusState = await backHomeLink.evaluate((el) => {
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

    const [homeResponse] = await Promise.all([
      page.waitForResponse((res) => new URL(res.url()).pathname === '/' && res.status() === 200),
      page.keyboard.press('Enter'),
    ]);
    expect(homeResponse.status()).toBe(200);
    await expect(page).toHaveURL(/\/$/);
  });

  test('375px 手機寬度下 404 頁面不產生水平捲軸破版', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/not-a-real-page');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('main a[href="/"]')).toBeVisible();
  });
});
