import { expect, test } from '@playwright/test';

test.describe('首頁定位文案與最新文章列表', () => {
  test('顯示單一 h1 定位文案且不包含任何社群或聯絡快捷連結', async ({ page }) => {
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

    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    const h1 = page.locator('main h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toBeVisible();
    await expect(page.locator('main section').first()).toContainText('軟體工程師');

    const allHrefs = await page
      .locator('a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    const forbiddenPattern = /^(mailto:|tel:)|github\.com|linkedin\.com|twitter\.com|x\.com/i;
    for (const href of allHrefs) {
      expect(href).not.toMatch(forbiddenPattern);
    }

    const mainHrefs = await page
      .locator('main a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(mainHrefs.length).toBeGreaterThan(0);
    for (const href of mainHrefs) {
      expect(href).toMatch(/^\/posts(\/|$)/);
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('最新文章最多 5 篇、依日期新到舊排序、排除草稿且含查看全部文章連結', async ({ page }) => {
    await page.goto('/');

    const latestHeading = page.locator('main h2', { hasText: '最新文章' });
    await expect(latestHeading).toBeVisible();

    const viewAllLink = page.locator('main a', { hasText: '查看全部文章' });
    await expect(viewAllLink).toBeVisible();
    await expect(viewAllLink).toHaveAttribute('href', '/posts');

    const articles = page.locator('main article');
    const count = await articles.count();
    expect(count).toBeGreaterThanOrEqual(1);
    expect(count).toBeLessThanOrEqual(5);

    const dates = await articles
      .locator('time')
      .evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''));
    expect(dates).toHaveLength(count);
    for (const date of dates) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));

    for (let i = 0; i < count; i += 1) {
      const card = articles.nth(i);
      const link = card.locator('h3 a');
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', /^\/posts\/.+$/);
      await expect(card.locator('time')).toBeVisible();

      const summary = card.locator('p');
      if ((await summary.count()) > 0) {
        await expect(summary).toBeVisible();
        await expect(summary).toHaveText(/\S/);
      }
    }

    const html = await page.content();
    expect(html).not.toContain('草稿測試：尚未完成的實驗性筆記');
    expect(html).not.toContain('>實驗<');
    expect(html).toContain('技術');
    expect(html).toContain('隨筆');
  });

  test('支援鍵盤 Tab 操作前往查看全部文章與文章卡片且具備焦點外框', async ({ page }) => {
    await page.goto('/');

    const viewAllLink = page.locator('main a[href="/posts"]');
    const firstCardLink = page.locator('main article h3 a').first();

    // 依序略過 skip link 與 3 個導覽連結，抵達主要內容中的連結
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    await expect(viewAllLink).toBeFocused();
    const viewAllFocus = await viewAllLink.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        focusVisible: el.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(viewAllFocus.focusVisible).toBe(true);
    expect(viewAllFocus.outlineStyle).not.toBe('none');
    expect(viewAllFocus.outlineWidth).toBeGreaterThanOrEqual(2);

    await page.keyboard.press('Tab');
    await expect(firstCardLink).toBeFocused();
    const cardFocus = await firstCardLink.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        focusVisible: el.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(cardFocus.focusVisible).toBe(true);
    expect(cardFocus.outlineStyle).not.toBe('none');
    expect(cardFocus.outlineWidth).toBeGreaterThanOrEqual(2);
  });

  test('375px 手機寬度下首頁不產生水平捲軸破版', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('main article').first()).toBeVisible();
  });
});
