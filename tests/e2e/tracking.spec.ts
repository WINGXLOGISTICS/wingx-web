import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R4: trang Tracking. Chưa có tracking thật: mã nào cũng báo không hợp lệ.

test.beforeEach(async ({ page }) => {
  await page.goto('/tracking/');
  await page.waitForLoadState('networkidle');
});

test('mã nào cũng báo không hợp lệ, không gửi mã đi đâu', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  const alert = page.getByRole('alert').filter({ hasText: /./ }).first();
  for (const code of ['WX-DEMO-001', 'MSKU1234567', 'WX-2026-0142']) {
    await page.getByLabel('Order or container number').fill(code);
    await page.getByRole('button', { name: 'Track' }).click();
    await expect(alert).toHaveText(
      'This number is not valid. Check it, or ask your WingX contact.',
    );
  }
  expect(requests.filter((u) => /WX-|MSKU/.test(u))).toEqual([]);
});

test('đổi loại booking thì đổi nhãn và gợi ý', async ({ page }) => {
  await page.getByLabel('Booking type').selectOption('warehouse');
  await expect(page.getByLabel('Order or receipt number')).toBeVisible();
  await expect(page.getByText('Order and receipt numbers start with WX')).toBeVisible();
});

test('câu hỏi mở được, thẻ cuối trang dẫn đúng chỗ, không có chữ giữ chỗ', async ({ page }) => {
  await page.getByText('What will tracking show me?').click();
  await expect(page.getByText(/booked, picked up, in transit/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/quote/');
  await expect(page.getByText('Warehouse rates for all 6 warehouses')).toBeVisible();
  expect(await page.locator('body').innerText()).not.toMatch(/\[[A-Za-z0-9 ]+\]|\{\{/);
});

test('không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
});
