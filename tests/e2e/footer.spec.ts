import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8, chân trang: 4 nút liên hệ có icon.

test.beforeEach(async ({ page }) => {
  await page.goto('/about/');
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
