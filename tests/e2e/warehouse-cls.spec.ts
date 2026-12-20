import { expect, test, type Page } from '@playwright/test';

// Rà sau phát hành R18 (SPEC R18 mục 18): bộ lọc dịch vụ trang Kho không được đẩy thẻ kho xuống khi
// JavaScript chạy xong (CLS đo trên web thật khoảng 0,25). So vị trí thẻ đầu khi chưa chạy JS của trang
// với vị trí sau khi bộ lọc đã dùng được.

const firstCardTop = (page: Page) =>
  page
    .getByRole('region', { name: /All warehouses|Tất cả các kho/ })
    .locator('article')
    .first()
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

for (const path of ['/kho-bai/', '/en/warehouse/']) {
  test(`${path}: thẻ kho đầu tiên không dịch chuyển khi JavaScript chạy xong`, async ({
    browser,
    page,
  }) => {
    // Trước khi JS của trang chạy: chặn file JS của Next.js. Script nhỏ trong <head> vẫn chạy và gắn
    // lớp .js lên <html>, đúng như lúc trình duyệt mới vẽ HTML tĩnh.
    const ctx = await browser.newContext({ viewport: page.viewportSize() });
    const raw = await ctx.newPage();
    await raw.route('**/_next/static/chunks/**/*.js', (route) => route.abort());
    await raw.goto(path);
    await expect(raw.locator('html')).toHaveClass(/\bjs\b/);
    const before = await firstCardTop(raw);
    await ctx.close();

    await page.goto(path);
    // Bộ lọc đã chạy: bấm một nút thì địa chỉ đổi.
    const chip = page.getByRole('group').getByRole('button').first();
    await expect(async () => {
      await chip.click();
      await expect(page).toHaveURL(/\?dv=/, { timeout: 500 });
    }).toPass();
    await chip.click();
    await expect(page).not.toHaveURL(/\?dv=/);
    expect(Math.abs((await firstCardTop(page)) - before)).toBeLessThan(1);
  });

  test(`${path}: tổng dịch chuyển bố cục (CLS) dưới 0,1`, async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number };
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as {
          value: number;
          hadRecentInput: boolean;
        }[])
          if (!e.hadRecentInput) w.__cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    // Không tải font web: đổi font (font-display: swap) cũng gây dịch chuyển ở 1440 px, nhưng là việc
    // chung của cả web, ngoài phạm vi bộ lọc. Ở đây chỉ đo dịch chuyển do trang và JavaScript.
    await page.route('**/*.woff2', (route) => route.abort());
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.1);
  });
}
