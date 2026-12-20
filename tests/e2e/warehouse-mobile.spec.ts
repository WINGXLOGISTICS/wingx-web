import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 2, mục 3: trang kho trên điện thoại, hàng chọn kho gọn, thanh báo giá dính đáy.

const bar = (page: import('@playwright/test').Page) =>
  page.getByRole('region', { name: 'Quote for this warehouse' });

test.describe('điện thoại', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 768, 'chỉ dưới 768px');

  test('hàng chọn kho một dòng, cao tối đa 48px, kho đang xem nằm trong khung', async ({
    page,
  }) => {
    await page.goto('/en/warehouse/long-duc/');
    const nav = page.getByRole('navigation', { name: 'Choose a warehouse' });
    const box = await nav.boundingBox();
    expect(box!.height).toBeLessThanOrEqual(48);
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toBeInViewport();
  });

  test('thanh báo giá: hiện khi nút trong trang khuất, ẩn khi nút hiện, không che chân trang', async ({
    page,
  }) => {
    await page.goto('/en/warehouse/song-than-3/');
    await expect(bar(page)).toBeVisible();
    const link = bar(page).getByRole('link', { name: 'Get a quote' });
    await expect(link).toHaveAttribute('href', /service=warehouse&warehouse=song-than-3/);

    const cta = page.getByRole('link', { name: 'Get a quote for this warehouse' });
    await cta.scrollIntoViewIfNeeded();
    await expect(bar(page)).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(bar(page)).toBeVisible();
    const footer = await page.locator('footer').boundingBox();
    const barBox = await bar(page).boundingBox();
    expect(footer!.y + footer!.height).toBeLessThanOrEqual(barBox!.y + 1);
  });

  test('thanh báo giá mang theo diện tích đang nhập', async ({ page }) => {
    await page.goto('/en/warehouse/song-than-3/');
    await page.getByLabel('Area (m²)').fill('400');
    await page.evaluate(() => window.scrollTo(0, 0));
    await bar(page).getByRole('link', { name: 'Get a quote' }).click();
    // SPEC R18 mục 8: mở popup báo giá với kho và diện tích đang xem.
    const dialog = page.getByRole('dialog', { name: 'Get a quote' });
    await expect(dialog.locator('[name="wh_warehouse"]')).toHaveValue('song-than-3');
    await expect(dialog.locator('[name="wh_qty"]')).toHaveValue('400');
  });
});

test('desktop: không có thanh dính đáy', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) < 768, 'chỉ desktop');
  await page.goto('/en/warehouse/song-than-3/');
  await expect(bar(page)).toBeHidden();
});
