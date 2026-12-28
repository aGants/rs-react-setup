import { test, expect, type Page } from '@playwright/test';

const backpack = 'Fjallraven Foldsack Backpack';

const getCart = (page: Page) => page.getByRole('complementary', { name: 'Cart summary' });

const addBackpack = (page: Page) => page.getByRole('button', { name: `Add ${backpack}` }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Mini-shop' })).toBeVisible();
});

test('adds a product to the cart', async ({ page }) => {
  await expect(getCart(page)).toContainText('Cart: 0');

  await addBackpack(page);

  await expect(getCart(page)).toContainText('Cart: 1');
  await expect(getCart(page)).toContainText('Total: $109.95');
});

test('changes the quantity and deletes the product', async ({ page }) => {
  await addBackpack(page);
  await addBackpack(page);
  await expect(getCart(page)).toContainText('Total: $219.90');

  await page.getByRole('button', { name: `Decrease ${backpack}` }).click();
  await expect(getCart(page)).toContainText('Total: $109.95');

  await page.getByRole('button', { name: `Delete ${backpack}` }).click();
  await expect(getCart(page)).toContainText('Cart: 0');
  await expect(getCart(page)).toContainText('Total: $0.00');
});

test('keeps the cart across navigation and reload', async ({ page }) => {
  await addBackpack(page);

  await page.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
  await expect(getCart(page)).toContainText('Cart: 1');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
  await expect(getCart(page)).toContainText('Cart: 1');

  await page.getByRole('link', { name: 'Products' }).click();
  await expect(getCart(page)).toContainText('Total: $109.95');
});

test('toggles the theme and keeps it after a reload', async ({ page }) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /dark theme/iu }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: /light theme/iu }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});
