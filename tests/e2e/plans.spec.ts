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

// SPEC R18 mục 11: mỗi gói luôn mở đúng form. Lỗi cũ: gói "Warehouse + transport" trỏ tới all-in-one.
// Bấm mỗi gói 5 lần liên tiếp, quay lại bằng nút Back (trang có thể lấy từ bfcache) giữa các lần.
const plans = [
  { name: 'Warehouse only', service: 'warehouse' },
  { name: 'Warehouse + transport', service: 'warehouse-transport' },
  { name: 'All in one', service: 'all-in-one' },
];

for (const path of ['/en/warehouse/', '/en/all-in-one/']) {
  test(`${path}: mỗi gói bấm 5 lần đều ra đúng form`, async ({ page }) => {
    await page.goto(path);
    for (const plan of plans) {
      for (let i = 0; i < 5; i++) {
        const card = page.locator('article', {
          has: page.getByRole('heading', { name: plan.name }),
        });
        await card.getByRole('link', { name: 'Get a quote' }).click();
        await expect(page).toHaveURL(new RegExp(`[?&]service=${plan.service}(&|$)`));
        await expect(page.locator('form')).toHaveAttribute('novalidate', '');
        await expect(page.locator('input[name="service"]:checked')).toHaveValue(plan.service);
        await page.goBack();
        await expect(page).toHaveURL(new RegExp(`${path}$`));
      }
    }
  });
}
