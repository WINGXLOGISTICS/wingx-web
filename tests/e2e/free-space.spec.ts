import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 3, mục 1 và 2: giá tham khảo, diện tích trống có ngày, quá 60 ngày thì ẩn.
// Fixture: mọi kho 1,000 m², kiểm tra 18/12/2026.

test('trang kho: giá ghi "reference price", diện tích có ngày kiểm tra', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
  await page.goto('/en/warehouse/song-than-3/');
  await expect(page.locator('output')).toContainText('per month, reference price, excl. VAT');
  await expect(page.getByText('Your final price comes in your quote.')).toBeVisible();
  const facts = page.locator('dl');
  await expect(facts).toContainText('1,000 m²');
  await expect(facts).toContainText('Checked 18 Dec 2026, or sized to your needs');
});

test('/en/warehouse/: đoạn đầu có diện tích và ngày kiểm tra', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
  await page.goto('/en/warehouse/');
  await expect(page.locator('.lead').first()).toContainText(
    'each with about 1,000 m² free, or sized',
  );
});

test('quá 60 ngày: ẩn con số và ngày, máy tính giá không dùng số cũ', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T09:00:00+07:00'));
  await page.goto('/en/warehouse/song-than-3/');
  await expect(page.locator('dl')).not.toContainText('1,000 m²');
  await expect(page.locator('dl')).not.toContainText('Checked');
  await page.getByLabel('Area (m²)').fill('5000');
  await expect(page.locator('output')).not.toContainText('1,000 m²');
  await page.goto('/en/warehouse/');
  await expect(page.locator('.lead').first()).not.toContainText('m² free');
});
