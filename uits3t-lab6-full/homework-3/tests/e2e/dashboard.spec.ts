import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('shows sample streak, second-from-bottom status, and expandable sample stories', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Pressure makes the story.' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Sample data only');
  await expect(page.getByRole('region', { name: 'CURRENT LOSING STREAK' }).locator('.streak-number')).toContainText('04');
  await expect(page.getByText('Second from bottom in sample table')).toBeVisible();
  await expect(page.locator('.metric-card').nth(1).locator('.metric-value')).toContainText('5');
  const table = page.getByRole('table', { name: /Relegation race/ });
  await expect(table.getByRole('row', { name: /MAN DAN FC/ })).toBeVisible();
  const expand = page.getByRole('button', { name: 'Show all sample stories' });
  await expand.click();
  await expect(page.getByText('Illustrative matchday note')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show fewer stories' })).toHaveAttribute('aria-expanded', 'true');
});

test('passes automated WCAG 2.2 AA checks', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
});
