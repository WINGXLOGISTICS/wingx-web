import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 3, mục 5: hai trang cùng 3 tên gói, không còn "MOST CHOSEN".
const names = ['Warehouse only', 'Warehouse + transport', 'All in one'];

for (const path of ['/en/warehouse/', '/en/all-in-one/']) {
  test(`${path}: 3 gói cùng tên, không gói nào nổi bật`, async ({ page }) => {
    await page.goto(path);
    const plans = page.locator('article', { has: page.getByRole('link', { name: 'Get a quote' }) });
    await expect(plans.getByRole('heading', { level: 3 })).toHaveText(names);
    await expect(page.getByText('MOST CHOSEN')).toHaveCount(0);
    await expect(plans.getByText('PLAN', { exact: true })).toHaveCount(3);
  });
}
