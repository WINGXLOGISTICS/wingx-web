import { expect, test, type Page } from '@playwright/test';
import { holdScripts } from './hold-scripts';

// SPEC R8 Đợt 2, mục 1: nút báo giá mang theo lựa chọn, form tự điền.

// SPEC R18 mục 8: các nút này mở popup báo giá, form nằm trong popup.
const form = (page: Page) => page.locator('form').filter({ has: page.getByLabel('Rent by') });
const value = (page: Page, name: string) => form(page).locator(`[name="${name}"]`).inputValue();

// R18 mục 7 bỏ máy tính giá trang chủ; link có sẵn diện tích, số tháng vẫn tự điền form.
test('link báo giá có kho, diện tích, số tháng: form có sẵn', async ({ page }) => {
  await page.goto('/en/quote/?service=warehouse&warehouse=song-than-3&unit=m2&qty=300&months=12');
  await expect(page.locator('#q-service-warehouse')).toBeChecked();
  expect(await value(page, 'wh_warehouse')).toBe('song-than-3');
  expect(await value(page, 'wh_unit')).toBe('m2');
  expect(await value(page, 'wh_qty')).toBe('300');
  expect(await value(page, 'wh_months')).toBe('12');
});

test('trang kho: nút báo giá mang theo kho đang xem', async ({ page }) => {
  await page.goto('/en/warehouse/an-suong/');
  await page.getByRole('link', { name: 'Get a quote for this warehouse' }).first().click();
  await expect(page.locator('#q-service-warehouse')).toBeChecked();
  expect(await value(page, 'wh_warehouse')).toBe('an-suong');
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

// Mạng chậm: khách chọn ngay trên form trong HTML, trước khi JavaScript đọc link.
test.describe('mã trang tải chậm', () => {
  /** JavaScript đã chạy xong phần điền sẵn. */
  const ready = (page: Page) => expect(form(page)).toHaveAttribute('novalidate', '');

  test('ô khách đã chọn giữ nguyên, ô còn lại vẫn lấy từ link', async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto('/en/quote/?service=warehouse&warehouse=song-than-3&unit=m2&qty=50&months=6', {
      waitUntil: 'commit',
    });
    await page.getByLabel(/All in one/).check();
    await page.locator('#q-wh_qty').fill('200');
    release();
    await ready(page);
    await expect(page.locator('#q-service-all-in-one')).toBeChecked();
    expect(await value(page, 'wh_qty')).toBe('200');
    expect(await value(page, 'wh_months')).toBe('6');
    expect(await value(page, 'wh_warehouse')).toBe('song-than-3');
  });

  test('khách đổi kho, số tháng, thuê theo pallet: không lấy số m² của link', async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto('/en/quote/?service=warehouse&warehouse=song-than-3&unit=m2&qty=50&months=6', {
      waitUntil: 'commit',
    });
    await page.getByLabel(/Warehouse only/).check();
    await page.locator('#q-wh_unit').selectOption('pallet');
    await page.locator('#q-wh_months').fill('12');
    await page.locator('#q-wh_warehouse').selectOption('an-suong');
    release();
    await ready(page);
    expect(await value(page, 'wh_unit')).toBe('pallet');
    expect(await value(page, 'wh_qty')).toBe('');
    expect(await value(page, 'wh_months')).toBe('12');
    expect(await value(page, 'wh_warehouse')).toBe('an-suong');
  });

  test('khách đã tick dịch vụ vận tải khác: không tick thêm dịch vụ của link', async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto('/en/quote/?service=transport&tr=FCL', { waitUntil: 'commit' });
    await page.getByLabel(/Transport only/).check();
    await page.locator('#q-tr-LCL').check();
    release();
    await ready(page);
    await expect(page.locator('#q-tr-LCL')).toBeChecked();
    await expect(page.locator('#q-tr-FCL')).not.toBeChecked();
  });
});
