import { expect, test } from '@playwright/test';

test('首頁回傳 200 且無 console error', async ({ page }) => {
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

  expect(response).not.toBeNull();
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toBeVisible();
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
