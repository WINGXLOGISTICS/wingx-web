import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8, chân trang: 4 nút liên hệ có icon.

test.beforeEach(async ({ page }) => {
  await page.goto('/en/about/');
});

test('chân trang có 4 nút liên hệ, mỗi nút có icon và link đúng', async ({ page }) => {
  const contact = page.locator('footer').getByRole('list', { name: 'Contact' });
  const links = contact.getByRole('link');
  await expect(links).toHaveCount(4);
  await expect(contact.getByRole('link', { name: 'info@wingx-logistics.vn' })).toHaveAttribute(
    'href',
    'mailto:info@wingx-logistics.vn',
  );
  await expect(contact.getByRole('link', { name: '0389001004' })).toHaveAttribute(
    'href',
    'tel:0389001004',
  );
  await expect(contact.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/company/wingx-logistics/',
  );
  await expect(contact.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
    'href',
    'https://www.facebook.com/wingxlogistics/',
  );
  for (const link of await links.all()) {
    const icon = link.locator('[data-icon]');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    const box = await icon.boundingBox();
    expect(box!.width).toBe(20);
  }
});

test('chân trang không có lỗi axe serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).include('footer').analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => v.id)).toEqual([]);
});

// SPEC R8 Đợt 3, mục 4: hàng link điều hướng, lấy từ menu. Privacy thêm khi trang lên web.
test('chân trang có link điều hướng đúng', async ({ page }) => {
  const nav = page.locator('footer').getByRole('navigation', { name: 'Footer' });
  const expected = [
    ['Warehouse', '/en/warehouse/'],
    ['Transport & Express', '/en/transport/'],
    ['All in one', '/en/all-in-one/'],
    ['Tracking', '/en/tracking/'],
    // Fixture có 1 bài blog tiếng Anh nên có Blog (SPEC R9).
    ['Blog', '/en/blog/'],
    // SPEC R15 mục 8: Careers trước About us (Nhi đổi 20/12/2026).
    ['Careers', '/en/careers/'],
    ['About us', '/en/about/'],
    ['Get a quote', '/en/quote/'],
    // Fixture có bản nháp Privacy, dựng ở máy nên có link (web thật: chỉ khi đã duyệt).
    ['Privacy policy', '/en/privacy/'],
  ];
  const links = nav.getByRole('link');
  await expect(links).toHaveText(expected.map(([name]) => name!));
  for (const [i, [, href]] of expected.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', href!);
  }
});
