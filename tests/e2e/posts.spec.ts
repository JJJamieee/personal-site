import { expect, test } from '@playwright/test';

test.describe('文章列表頁與主分類／標籤篩選', () => {
  test('預設依日期新到舊顯示所有已發佈文章、排除草稿且具備獨立 SEO meta', async ({ page }) => {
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

    const response = await page.goto('/posts');
    expect(response?.status()).toBe(200);

    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('main h1')).toContainText('文章');
    await expect(page.locator('header nav a[aria-current="page"]')).toHaveText('文章');

    await expect(page).toHaveTitle(/文章/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toBeTruthy();
    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
    const ogDescription = await page
      .locator('meta[property="og:description"]')
      .getAttribute('content');
    expect(ogTitle).toContain('文章');
    expect(ogDescription).toBe(description);

    const visibleItems = page.locator('[data-post-item]:visible');
    const count = await visibleItems.count();
    expect(count).toBeGreaterThanOrEqual(2);

    const dates = await visibleItems
      .locator('time')
      .evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''));
    expect(dates).toHaveLength(count);
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));

    for (let i = 0; i < count; i += 1) {
      const card = visibleItems.nth(i).locator('article');
      await expect(card.locator('h3 a')).toHaveAttribute('href', /^\/posts\/.+$/);
      await expect(card.locator('time')).toBeVisible();
      const summary = card.locator('p');
      if ((await summary.count()) > 0) {
        await expect(summary).toHaveText(/\S/);
      }
    }

    const html = await page.content();
    expect(html).not.toContain('草稿測試：尚未完成的實驗性筆記');
    expect(html).not.toContain('data-filter-category="實驗"');
    expect(html).not.toContain('data-filter-tag="草稿測試"');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('支援主分類篩選與切回全部，並同步更新 URL Query 與 aria-pressed', async ({ page }) => {
    await page.goto('/posts');

    const allButton = page.locator('[data-filter-category=""]');
    const techButton = page.locator('[data-filter-category="技術"]');

    await expect(allButton).toHaveAttribute('aria-pressed', 'true');
    const totalCount = await page.locator('[data-post-item]').count();

    await techButton.click();
    await expect(techButton).toHaveAttribute('aria-pressed', 'true');
    await expect(allButton).toHaveAttribute('aria-pressed', 'false');
    await expect(page).toHaveURL(/\/posts\?category=%E6%8A%80%E8%A1%93$/);

    const visibleTech = page.locator('[data-post-item]:visible');
    const techCount = await visibleTech.count();
    expect(techCount).toBeGreaterThanOrEqual(1);
    expect(techCount).toBeLessThan(totalCount);

    for (let i = 0; i < techCount; i += 1) {
      await expect(visibleTech.nth(i)).toHaveAttribute('data-category', '技術');
    }

    await allButton.click();
    await expect(allButton).toHaveAttribute('aria-pressed', 'true');
    await expect(techButton).toHaveAttribute('aria-pressed', 'false');
    await expect(page).toHaveURL(/\/posts$/);
    await expect(page.locator('[data-post-item]:visible')).toHaveCount(totalCount);
  });

  test('支援標籤篩選、主分類交集篩選、0 筆空狀態與一鍵清除篩選', async ({ page }) => {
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

    await page.goto('/posts');
    const totalCount = await page.locator('[data-post-item]').count();

    const astroTagButton = page.locator('[data-filter-tag="Astro"]');
    await astroTagButton.click();
    await expect(astroTagButton).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/posts\?tag=Astro$/);

    const astroVisible = await page.locator('[data-post-item]:visible').count();
    expect(astroVisible).toBeGreaterThanOrEqual(1);
    expect(astroVisible).toBeLessThan(totalCount);

    // 交集「隨筆 + Astro」預期為 0 筆，應顯示 EmptyState
    await page.locator('[data-filter-category="隨筆"]').click();
    await expect(page.locator('[data-posts-empty]')).toBeVisible();
    await expect(page.locator('[data-posts-empty]')).toContainText('找不到符合條件的文章');
    await expect(page.locator('[data-posts-list]')).toBeHidden();

    const resetButton = page.locator('[data-filter-reset]');
    await expect(resetButton).toBeVisible();
    await resetButton.click();

    await expect(page).toHaveURL(/\/posts$/);
    await expect(page.locator('[data-posts-empty]')).toBeHidden();
    await expect(page.locator('[data-posts-list]')).toBeVisible();
    await expect(page.locator('[data-post-item]:visible')).toHaveCount(totalCount);
    await expect(resetButton).toBeHidden();
    await expect(page.locator('[data-filter-category=""]')).toBeFocused();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('直接開啟帶參網址與重新整理皆可正確還原篩選狀態（含中文標籤）', async ({ page }) => {
    await page.goto('/posts?category=技術&tag=Astro');
    await expect(page.locator('[data-filter-category="技術"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('[data-filter-tag="Astro"]')).toHaveAttribute('aria-pressed', 'true');

    const visibleBeforeReload = page.locator('[data-post-item]:visible');
    const expectedCount = await visibleBeforeReload.count();
    expect(expectedCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < expectedCount; i += 1) {
      await expect(visibleBeforeReload.nth(i)).toHaveAttribute('data-category', '技術');
      const tagsRaw = await visibleBeforeReload.nth(i).getAttribute('data-tags');
      expect(JSON.parse(tagsRaw ?? '[]')).toContain('Astro');
    }

    await page.reload();
    await expect(page.locator('[data-filter-category="技術"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('[data-filter-tag="Astro"]')).toHaveAttribute('aria-pressed', 'true');
    const visibleAfterReload = page.locator('[data-post-item]:visible');
    await expect(visibleAfterReload).toHaveCount(expectedCount);
    for (let i = 0; i < expectedCount; i += 1) {
      await expect(visibleAfterReload.nth(i)).toHaveAttribute('data-category', '技術');
      const tagsRaw = await visibleAfterReload.nth(i).getAttribute('data-tags');
      expect(JSON.parse(tagsRaw ?? '[]')).toContain('Astro');
    }

    await page.goto('/posts?tag=寫作');
    await expect(page.locator('[data-filter-tag="寫作"]')).toHaveAttribute('aria-pressed', 'true');
    const writingVisible = page.locator('[data-post-item]:visible');
    const writingCount = await writingVisible.count();
    expect(writingCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < writingCount; i += 1) {
      const tagsRaw = await writingVisible.nth(i).getAttribute('data-tags');
      expect(JSON.parse(tagsRaw ?? '[]')).toContain('寫作');
    }
  });

  test('不存在的查詢分類顯示空狀態且無 Console 錯誤', async ({ page }) => {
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

    await page.goto('/posts?category=不存在的分類');
    await expect(page.locator('[data-posts-empty]')).toBeVisible();
    await expect(page.locator('[data-posts-empty]')).toContainText('找不到符合條件的文章');
    await expect(page.locator('[data-posts-list]')).toBeHidden();

    // 空狀態中的清除篩選連結也能恢復全部文章
    await page.locator('[data-posts-empty] a').click();
    await expect(page).toHaveURL(/\/posts$/);
    await expect(page.locator('[data-posts-empty]')).toBeHidden();
    await expect(page.locator('[data-post-item]:visible').first()).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('支援鍵盤 Tab / Enter 操作篩選按鈕並具備清楚焦點樣式', async ({ page }) => {
    await page.goto('/posts');

    const firstCategoryFilter = page.locator('[data-filter-category="技術"]');
    await firstCategoryFilter.focus();
    await expect(firstCategoryFilter).toBeFocused();

    // 以 Tab 切換並確認 focus-visible 外框
    await page.keyboard.press('Tab');
    const focusedStyle = await page.evaluate(() => {
      const el = document.activeElement;
      if (!(el instanceof HTMLElement)) {
        return null;
      }
      const style = window.getComputedStyle(el);
      return {
        tagName: el.tagName,
        focusVisible: el.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(focusedStyle?.tagName).toBe('BUTTON');
    expect(focusedStyle?.focusVisible).toBe(true);
    expect(focusedStyle?.outlineStyle).not.toBe('none');
    expect(focusedStyle?.outlineWidth).toBeGreaterThanOrEqual(2);

    // 切回「技術」並以 Enter 觸發篩選
    await page.keyboard.press('Shift+Tab');
    await expect(firstCategoryFilter).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(firstCategoryFilter).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/posts\?category=%E6%8A%80%E8%A1%93$/);
  });

  test('375px 手機寬度下文章列表頁不產生水平捲軸破版', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/posts');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    await expect(page.locator('[data-filter-bar]')).toBeVisible();
    await expect(page.locator('[data-post-item]:visible').first()).toBeVisible();
  });
});
