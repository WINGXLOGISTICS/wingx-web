import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 4, mục 3 và 4: menu mobile, menu "Our services", dải ảnh có nút.

test.describe('menu mobile', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, 'chỉ mobile');
    await page.goto('/about/');
  });

  test('nút ba gạch có tên Menu, 44 px; mở thì thành Close, có Home đầu danh sách', async ({
    page,
  }) => {
    const header = page.locator('header');
    const btn = header.getByRole('button', { name: 'Menu' });
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toHaveAttribute('aria-controls', 'mobile-menu');
    await expect(btn).not.toContainText('Menu');
    await expect(btn.locator('svg')).toBeVisible();
    const box = await btn.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await btn.click();
    const close = header.getByRole('button', { name: 'Close' });
    await expect(close).toHaveAttribute('aria-expanded', 'true');
    const links = header.locator('#mobile-menu a');
    await expect(links.first()).toHaveText('Home');
    await expect(links.first()).toHaveAttribute('href', '/');
  });

  test('đầu trang chỉ có logo và nút menu; Get a quote nằm trong menu', async ({ page }) => {
    const header = page.locator('header');
    await expect(header.getByRole('link', { name: 'Get a quote' })).toBeHidden();
    await header.getByRole('button', { name: 'Menu' }).click();
    const cta = header.locator('#mobile-menu').getByRole('link', { name: 'Get a quote' });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', '/quote/');
    await expect(cta).toHaveCSS('background-color', 'rgb(196, 58, 14)');
    const [panel, link] = await Promise.all([
      header.locator('#mobile-menu').boundingBox(),
      cta.boundingBox(),
    ]);
    // Rộng hết khung menu (trừ lề trong).
    expect(link!.width).toBeGreaterThan(panel!.width - 24);
  });

  test('chạm ra ngoài thì đóng', async ({ page }) => {
    const header = page.locator('header');
    await header.getByRole('button', { name: 'Menu' }).click();
    await expect(header.getByRole('button', { name: 'Close' })).toBeVisible();
    await page.mouse.click(200, 600);
    await expect(header.getByRole('link', { name: 'Tracking' })).toBeHidden();
    await expect(header.getByRole('button', { name: 'Menu' })).toBeVisible();
  });

  test('Esc thì đóng và trả focus về nút', async ({ page }) => {
    const header = page.locator('header');
    await header.getByRole('button', { name: 'Menu' }).click();
    await expect(header.getByRole('button', { name: 'Close' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(header.getByRole('link', { name: 'Tracking' })).toBeHidden();
    await expect(header.getByRole('button', { name: 'Menu' })).toBeFocused();
  });

  test('bản Việt: nút Menu, đóng là Đóng, có Nhận báo giá trong menu', async ({ page }) => {
    await page.goto('/vi/');
    const header = page.locator('header');
    await expect(header.getByRole('link', { name: 'Nhận báo giá' })).toBeHidden();
    await header.getByRole('button', { name: 'Menu' }).click();
    await expect(header.getByRole('button', { name: 'Đóng' })).toBeVisible();
    await expect(
      header.locator('#mobile-menu').getByRole('link', { name: 'Nhận báo giá' }),
    ).toBeVisible();
  });
});

test.describe('đầu trang desktop giữ nguyên', () => {
  test('có Get a quote, không có nút menu', async ({ page, isMobile }) => {
    test.skip(isMobile, 'chỉ desktop');
    await page.goto('/about/');
    const header = page.locator('header');
    await expect(header.getByRole('link', { name: 'Get a quote' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Menu' })).toBeHidden();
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
