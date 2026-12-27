import { expect, test } from '@playwright/test';

test('visible feed controls meet the 44px minimum touch target', async ({ page }) => {
  await page.goto('/');
  const controls = page.locator('button:visible, a:visible');
  const count = await controls.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    const box = await controls.nth(index).boundingBox();
    expect(box, `control ${index} should have a visible box`).not.toBeNull();
    expect(box!.width, `control ${index} width`).toBeGreaterThanOrEqual(44);
    expect(box!.height, `control ${index} height`).toBeGreaterThanOrEqual(44);
  }
});
