import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R3: trang Chi tiết kho. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
  await page.goto('/en/warehouse/song-than-3/');
  await page.waitForLoadState('networkidle');
});

test('đủ khối, không có chữ giữ chỗ', async ({ page }) => {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Song Than 3 warehouse');
  await expect(page.getByRole('link', { name: 'ST3 Song Than 3' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  for (const h of ['Key facts', 'What this warehouse does', 'Other warehouses in our network']) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
  // Ô Key facts (câu đầu trang cũng có số này, SPEC R13).
  await expect(page.getByText('1,000 m²', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /View warehouse/ })).toHaveCount(5);
});

test('ảnh: nút sau, nút trước quay vòng, ảnh nhỏ', async ({ page }) => {
  const main = page.locator('[aria-roledescription="carousel"] img').first();
  await expect(main).toHaveAttribute('alt', 'Numbered pallets on the floor');
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(main).toHaveAttribute('alt', 'Rows of pallets ready for dispatch');
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(main).toHaveAttribute('alt', 'Numbered pallets on the floor');
  await page.getByRole('button', { name: 'Photo 2 of 2' }).click();
  await expect(page.getByRole('button', { name: 'Photo 2 of 2' })).toHaveAttribute(
    'aria-current',
    'true',
  );
});

test('ước tính giá cho kho đang xem', async ({ page }) => {
  const result = page.locator('output');
  await expect(result).toContainText('173,000 VND/m²/month × 200 m²');
  await expect(result).toContainText('34,600,000 VND');
  await page.getByLabel('Area (m²)').fill('20');
  await expect(result).toContainText('Under 50 m²? We quote by email.');
  await page.getByLabel('Duration (months)').fill('0');
  await expect(page.getByText('Enter 1 to 120 months.')).toBeVisible();
  await expect(result).not.toContainText('Under 50');
});

test('kho hàng nguy hiểm: báo giá qua email, có ghi chú MSDS', async ({ page }) => {
  await page.goto('/en/warehouse/dangerous-goods/');
  await expect(page.locator('output')).toContainText('quoted by email after we review your MSDS');
  await expect(page.getByText(/needs the MSDS of each product/)).toBeVisible();
});

test('slug lạ ra 404', async ({ request }) => {
  const res = await request.get('/en/warehouse/khong-co/');
  expect(res.status()).toBe(404);
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});
