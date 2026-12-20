import { expect, test, type Page } from '@playwright/test';

// SPEC R8 Đợt 2, mục 1: nút báo giá mang theo lựa chọn, form tự điền.

// SPEC R18 mục 8: các nút này mở popup báo giá, form nằm trong popup.
const form = (page: Page) => page.locator('form').filter({ has: page.getByLabel('Rent by') });
const value = (page: Page, name: string) => form(page).locator(`[name="${name}"]`).inputValue();

test('máy tính giá trang chủ: form có sẵn Warehouse, kho, diện tích, số tháng', async ({
  page,
}) => {
  await page.goto('/en/');
  await page.getByLabel('Warehouse', { exact: true }).selectOption('ST3');
  await page.getByLabel('Area (m²)').fill('300');
  await page.getByLabel('Duration (months)').fill('12');
  await page.getByRole('link', { name: 'Get the full quote by email' }).click();
  await expect(page.getByRole('dialog', { name: 'Get a quote' })).toBeVisible();
  await expect(page.locator('#q-service-warehouse')).toBeChecked();
  expect(await value(page, 'wh_warehouse')).toBe('song-than-3');
  expect(await value(page, 'wh_unit')).toBe('m2');
  expect(await value(page, 'wh_qty')).toBe('300');
  expect(await value(page, 'wh_months')).toBe('12');
});

test('trang kho: nút báo giá mang theo kho đang xem', async ({ page }) => {
  await page.goto('/en/warehouse/an-suong/');
  await page.getByLabel('Area (m²)').fill('150');
  await page.getByRole('link', { name: 'Get a quote for this warehouse' }).first().click();
  await expect(page.locator('#q-service-warehouse')).toBeChecked();
  expect(await value(page, 'wh_warehouse')).toBe('an-suong');
  expect(await value(page, 'wh_qty')).toBe('150');
});

test('trang Transport: nút Full container tick sẵn FCL', async ({ page }) => {
  await page.goto('/en/transport/');
  await page.getByRole('link', { name: 'Get a full container quote' }).click();
  await expect(page.locator('#q-service-transport')).toBeChecked();
  await expect(page.locator('#q-tr-FCL')).toBeChecked();
  await expect(page.locator('#q-tr-LCL')).not.toBeChecked();
});

test('link có giá trị sai: bỏ qua, form vẫn trống', async ({ page }) => {
  await page.goto('/en/quote/?service=hack&warehouse=nowhere&qty=1.5&months=999&tr=XYZ');
  await expect(page.locator('input[name="service"]:checked')).toHaveCount(0);
  expect(await value(page, 'wh_warehouse')).toBe('');
  expect(await value(page, 'wh_qty')).toBe('');
});
