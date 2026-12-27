import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('shows the feed, exposes story selection, and creates a local draft', async ({ page }) => {
  const consoleIssues: string[] = [];
  page.on('console', message => {
    if (message.type() === 'warning' || message.type() === 'error') consoleIssues.push(message.text());
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Bảng tin' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Một nơi để câu chuyện/ })).toBeVisible();

  const storyButton = page.getByRole('button', { name: 'MA, xem Minh Anh' });
  await storyButton.click();
  await expect(storyButton).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toContainText('Dữ liệu minh họa');

  await page.getByRole('textbox', { name: 'Nội dung bài đăng' }).fill('Bản nháp kiểm tra luồng HW1');
  await page.getByRole('button', { name: 'Đăng bài' }).click();
  const draftCard = page.getByRole('article').filter({ hasText: 'Bản nháp kiểm tra luồng HW1' });
  await expect(draftCard).toBeVisible();
  await expect(draftCard.locator('.post-category')).toHaveText('BẢN NHÁP CỤC BỘ');
  expect(consoleIssues).toEqual([]);
});

test('does not pretend media uploaded when API configuration is absent', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Nội dung bài đăng' }).fill('Bài có tệp đính kèm');
  await page.locator('input[type=file]').setInputFiles({
    name: 'evidence.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not-a-real-image')
  });
  await page.getByRole('button', { name: 'Đăng bài' }).click();
  await expect(page.getByRole('alert')).toContainText('Tải media cần cấu hình API');
  await expect(page.getByRole('article').filter({ hasText: 'Bài có tệp đính kèm' })).toHaveCount(0);
});

test('passes WCAG 2.2 AA automated accessibility rules on the feed', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
