import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 4, mục 3 và 4: menu mobile, menu "Our services", dải ảnh có nút.

test.describe('menu mobile', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, 'chỉ mobile');
    await page.goto('/about/');
  });

  test('mở: chữ đổi Close, có Home đầu danh sách', async ({ page }) => {
    const header = page.locator('header');
    await header.getByText('Menu', { exact: true }).click();
    await expect(header.getByText('Close', { exact: true })).toBeVisible();
    const links = header.locator('details a');
    await expect(links.first()).toHaveText('Home');
    await expect(links.first()).toHaveAttribute('href', '/');
  });

  test('chạm ra ngoài thì đóng', async ({ page }) => {
    const header = page.locator('header');
    await header.getByText('Menu', { exact: true }).click();
    await expect(header.getByText('Close', { exact: true })).toBeVisible();
    await page.mouse.click(200, 600);
    await expect(header.getByRole('link', { name: 'Tracking' })).toBeHidden();
    await expect(header.getByText('Menu', { exact: true })).toBeVisible();
  });

  test('Esc thì đóng', async ({ page }) => {
    const header = page.locator('header');
    await header.getByText('Menu', { exact: true }).click();
    await expect(header.getByText('Close', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(header.getByRole('link', { name: 'Tracking' })).toBeHidden();
  });
});

test.describe('menu Our services (desktop)', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, 'chỉ desktop');
    await page.goto('/about/');
  });

  test('aria-expanded đổi khi mở, Esc đóng và trả focus', async ({ page }) => {
    const btn = page.getByRole('button', { name: 'Our services' });
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await btn.focus();
    await page.keyboard.press('Enter');
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    const first = page.locator('header').getByRole('link', { name: 'Warehouse', exact: true });
    await expect(first).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toBeFocused();
    await expect(first).toBeHidden();
  });
});

test.describe('dải ảnh Walk through every warehouse', () => {
  test('desktop: nút mũi tên cuộn mỗi lần một ảnh, chữ gợi ý không có SCROLL SIDEWAYS', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'chỉ desktop');
    await page.goto('/warehouse/');
    const car = page.getByRole('region', { name: 'All warehouses' });
    const prev = page.getByRole('button', { name: 'Previous warehouse' });
    const next = page.getByRole('button', { name: 'Next warehouse' });
    await expect(page.getByText(/^\d+ WAREHOUSES$/)).toBeVisible();
    await expect(page.getByText(/SCROLL SIDEWAYS/)).toBeHidden();
    await expect(prev).toBeDisabled();
    await next.click();
    await expect.poll(() => car.evaluate((el) => el.scrollLeft)).toBeGreaterThan(200);
    await expect(prev).toBeEnabled();
    // Bấm tới cuối: nút Next mờ đi, dải đã cuộn hết.
    for (let i = 0; i < 10 && (await next.isEnabled()); i++) {
      await next.click();
      await page.waitForTimeout(100);
    }
    await expect(next).toBeDisabled();
    expect(
      await car.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft),
    ).toBeLessThan(3);
  });

  test('mobile: không có nút, giữ chữ SCROLL SIDEWAYS', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'chỉ mobile');
    await page.goto('/warehouse/');
    await expect(page.getByText(/SCROLL SIDEWAYS/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next warehouse' })).toBeHidden();
  });
});
