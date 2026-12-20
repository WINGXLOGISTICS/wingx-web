import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 4, mục 1: tiêu đề không mờ, hiệu ứng chạy một lần khi khối vào màn hình.
// Các test khác chạy ở chế độ giảm chuyển động; ở đây bật hiệu ứng thật.
test.use({ contextOptions: { reducedMotion: 'no-preference' } });

const PAGES = ['/en/warehouse/', '/en/transport/', '/en/about/'];

for (const path of PAGES) {
  test(`${path}: tiêu đề khối hiện hẳn, không blur, không chạy ngược`, async ({ page }) => {
    await page.goto(path);
    const h2 = page.locator('main > section:not(:first-of-type) .h2').first();
    await h2.scrollIntoViewIfNeeded();
    await expect(h2).toHaveCSS('opacity', '1');
    await expect(h2).toHaveCSS('filter', 'none');
    // Cuộn lên đầu: khối đã hiện thì giữ nguyên, không ẩn lại.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await expect(h2).toHaveCSS('opacity', '1');
  });

  test(`${path}: axe không báo tương phản sau khi cuộn hết trang`, async ({ page }) => {
    await page.goto(path);
    // Cuộn từng đoạn để mọi khối vào màn hình một lần.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    await page.waitForTimeout(1200);
    const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')))).toEqual([]);
  });
}

test('hiệu ứng khi tải trang không dùng blur', async ({ page }) => {
  await page.goto('/en/');
  const lead = page.locator('main h1 ~ p').first();
  await expect(lead).toHaveCSS('opacity', '1');
  await expect(lead).toHaveCSS('filter', 'none');
});
