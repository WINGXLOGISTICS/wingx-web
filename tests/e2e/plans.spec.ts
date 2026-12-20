import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 3, mục 5: hai trang cùng 3 tên gói, không còn "MOST CHOSEN".
// R18 mục 11 (Nhi sửa 20/12/2026): gói giữa là Chỉ vận tải, giống 3 lựa chọn của form báo giá.
const names = ['Warehouse only', 'Transport only', 'All in one'];

for (const path of ['/en/warehouse/', '/en/all-in-one/']) {
  test(`${path}: 3 gói cùng tên, không gói nào nổi bật`, async ({ page }) => {
    await page.goto(path);
    const plans = page.locator('article', { has: page.getByRole('link', { name: 'Get a quote' }) });
    await expect(plans.getByRole('heading', { level: 3 })).toHaveText(names);
    await expect(page.getByText('MOST CHOSEN')).toHaveCount(0);
    await expect(plans.getByText('PLAN', { exact: true })).toHaveCount(3);
  });
}

// SPEC R18 mục 8, 11: mỗi gói luôn mở popup với đúng form (lỗi cũ: gói giữa trỏ tới all-in-one). Bấm mỗi gói 5 lần liên tiếp, đóng popup giữa các lần (form dựng lại mỗi lần mở).
const plans = [
  { name: 'Warehouse only', service: 'warehouse' },
  { name: 'Transport only', service: 'transport' },
  { name: 'All in one', service: 'all-in-one' },
];

for (const path of ['/en/warehouse/', '/en/all-in-one/']) {
  test(`${path}: mỗi gói bấm 5 lần đều ra đúng form`, async ({ page }) => {
    await page.goto(path);
    const dialog = page.getByRole('dialog', { name: 'Get a quote' });
    for (let round = 0; round < 5; round++) {
      for (const plan of plans) {
        const card = page.locator('article', {
          has: page.getByRole('heading', { name: plan.name }),
        });
        await card.getByRole('link', { name: 'Get a quote' }).click();
        await expect(dialog.locator('form')).toHaveAttribute('novalidate', '');
        await expect(dialog.locator('input[name="service"]:checked')).toHaveValue(plan.service);
        await expect(dialog.getByText(`Service: ${plan.name}`)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
      }
    }
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  });
}

test('/kho-bai/: bản Việt có Chỉ thuê kho, Chỉ vận tải, Trọn gói', async ({ page }) => {
  await page.goto('/kho-bai/');
  const plans = page.locator('article', { has: page.getByRole('link', { name: 'Nhận báo giá' }) });
  await expect(plans.getByRole('heading', { level: 3 })).toHaveText([
    'Chỉ thuê kho',
    'Chỉ vận tải',
    'Trọn gói',
  ]);
  await expect(plans.nth(1)).not.toContainText(/kho/i);
});
