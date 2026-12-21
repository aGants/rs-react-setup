import { test, expect } from '@playwright/test';
import { mockApi } from './mock-api';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('paginates the list via the url', async ({ page }) => {
  await page.goto('/characters?page=1');
  await expect(page.getByText('Page 1 of 2')).toBeVisible();

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByRole('link', { name: 'Jerry Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeHidden();
});

test('opens and closes the details', async ({ page }) => {
  await page.goto('/characters?page=1');

  await page.getByRole('link', { name: 'Morty Smith' }).click();

  const details = page.getByRole('region', { name: 'Character details' });
  await expect(details.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();
  await expect(page).toHaveURL(/\/characters\/1\?page=1$/u);

  await page.reload();
  await expect(details.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();

  await page.getByRole('link', { name: 'Close details' }).click();
  await expect(details).toBeHidden();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
});

test('searches by name and shows an empty result', async ({ page }) => {
  await page.goto('/characters?page=2');

  await page.getByRole('searchbox', { name: 'Search by name' }).fill('rick');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/characters\?search=rick&page=1$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Jerry Smith' })).toBeHidden();

  await page.getByRole('searchbox', { name: 'Search by name' }).fill('xyz');
  await page.keyboard.press('Enter');
  await expect(page.getByText('No characters found for "xyz".')).toBeVisible();
});
