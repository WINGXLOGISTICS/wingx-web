import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 4, mục 1: tiêu đề không mờ, hiệu ứng chạy một lần khi khối vào màn hình.
// 20/12/2026 (Nhi): bỏ vệt cam chạy ngang tiêu đề khối; tiêu đề khối đứng yên khi cuộn.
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

// Bỏ vệt cam chạy ngang tiêu đề khi cuộn (Nhi, 20/12/2026): tiêu đề khối không có
// ::before/::after vẽ vệt, không chạy animation sau khi cuộn qua, cả bản Việt và bản Anh.
const NO_LINE_PAGES = ['/', '/en/', '/kho-bai/', '/en/warehouse/', '/gioi-thieu/', '/en/about/'];

for (const path of NO_LINE_PAGES) {
  test(`${path}: tiêu đề khối không có vệt cam, không animation khi cuộn`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    await page.waitForTimeout(1200);
    const headings = page.locator('main > section:not(:first-of-type) .h2');
    expect(await headings.count()).toBeGreaterThan(0);
    const found = await headings.evaluateAll((els) =>
      els.map((el) => {
        const cs = getComputedStyle(el);
        const pseudo = (p: string) => {
          const s = getComputedStyle(el, p);
          return { content: s.content, width: s.width, bg: s.backgroundColor };
        };
        return {
          text: el.textContent?.trim().slice(0, 40),
          inSection: el.closest('section')?.hasAttribute('data-in') ?? false,
          animation: cs.animationName,
          running: el.getAnimations().length,
          after: pseudo('::after').content,
          before: pseudo('::before').content,
        };
      }),
    );
    for (const h of found) {
      expect(h, JSON.stringify(h)).toMatchObject({
        animation: 'none',
        running: 0,
        after: 'none',
        before: 'none',
      });
    }
    // Khối vẫn được đánh dấu đã vào màn hình (hiệu ứng lưới vẫn chạy).
    expect(found.some((h) => h.inSection)).toBe(true);
  });
}
