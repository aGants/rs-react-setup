import { test, expect } from '@playwright/test';
import { mockApi } from './mock-api';

test('unknown url shows 404 and links back to characters', async ({ page }) => {
  await mockApi(page);
  await page.goto('/some/unknown/url');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to characters' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
});
