import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8, chân trang: 4 nút liên hệ có icon.

test.beforeEach(async ({ page }) => {
  await page.goto('/en/about/');
});

// SPEC R18 mục 5: chân trang gọn, một cụm chữ nhỏ, dòng thuộc công ty mẹ kèm logo WingX Holdings.
test('chân trang: cụm thông tin nhỏ, mạng xã hội có icon, không còn giấy phép và trụ sở', async ({
  page,
}) => {
  const footer = page.locator('footer');
  const details = footer.getByRole('list', { name: 'Contact' });
  await expect(details.getByRole('listitem')).toHaveText([
    'Office: 22C Dong Xoai, Tan Binh Ward, Ho Chi Minh City, Vietnam',
    'Tax code: 0319776319',
    'Hotline: 0389001004',
    'info@wingx-logistics.vn',
  ]);
  await expect(details.getByRole('link', { name: 'info@wingx-logistics.vn' })).toHaveAttribute(
    'href',
    'mailto:info@wingx-logistics.vn',
  );
  await expect(details.getByRole('link', { name: 'Hotline: 0389001004' })).toHaveAttribute(
    'href',
    'tel:0389001004',
  );
  const social = footer.getByRole('list', { name: 'WingX on social media' });
  await expect(social.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/company/wingx-logistics/',
  );
  await expect(social.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
    'href',
    'https://www.facebook.com/wingxlogistics/',
  );
  for (const link of await social.getByRole('link').all()) {
    const icon = link.locator('[data-icon]');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect((await icon.boundingBox())!.width).toBe(20);
  }
  await expect(footer).not.toContainText('GPKDVT');
  await expect(footer).not.toContainText('Head office');
  await expect(footer).not.toContainText('An Phu Dong');
});

test('chân trang: dòng thuộc Công ty Cổ phần Đầu tư WingX và logo WingX Holdings', async ({
  page,
}) => {
  const footer = page.locator('footer');
  await expect(footer).toContainText(
    'WingX Logistics is part of WingX Investment Joint Stock Company',
  );
  const logo = footer.getByRole('img', { name: 'WingX Holdings' });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  const h = (await logo.boundingBox())!.height;
  expect(h).toBeGreaterThanOrEqual(32);
  expect(h).toBeLessThanOrEqual(40);

  await page.goto('/gioi-thieu/');
  await expect(page.locator('footer')).toContainText(
    'WingX Logistics là thương hiệu thuộc Công ty Cổ phần Đầu tư WingX',
  );
  await expect(page.locator('footer')).toContainText('Mã số thuế: 0319776319');
  await expect(page.locator('footer')).not.toContainText('Trụ sở chính');
});

// SPEC R18 mục 1, 5: logo to hơn; chân trang ở 1440 px không cao quá 60% bản cũ (379 px).
test('logo to hơn, đầu trang không cao thêm, chân trang thấp', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  const logo = (await page.locator('header img[alt="WingX Logistics"]').boundingBox())!;
  expect(Math.round(logo.height)).toBe(mobile ? 34 : 40);
  expect((await page.locator('header').first().boundingBox())!.height).toBeLessThanOrEqual(96 + 8);
  const footerLogo = (await page.locator('footer img[alt="WingX Logistics"]').boundingBox())!;
  expect(Math.round(footerLogo.height)).toBe(mobile ? 34 : 40);
  if (!mobile) {
    expect((await page.locator('footer').boundingBox())!.height).toBeLessThanOrEqual(379 * 0.6);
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
    // SPEC R18 mục 3.
    ['Contact', '/en/contact/'],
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
