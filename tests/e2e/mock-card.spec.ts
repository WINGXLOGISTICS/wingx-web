import { expect, test } from '@playwright/test';
import { pagePath, type PageKey } from '../../web/src/lib/i18n/routes';

// Nhi yêu cầu 20/12/2026 (SPEC R18 mục 13): thẻ minh họa (lớp chung .mock-card) chỉ có nghĩa khi đứng
// cạnh chữ trên màn hình rộng. Điện thoại (390 px) ẩn hẳn, không chiếm chỗ; 768 và 1440 px giữ nguyên.
// Hình "một hóa đơn" ở trang chủ và hero Trọn gói là thẻ minh họa; các trang khác không có.

const WITH_MOCK: PageKey[] = ['home', 'allInOne'];
const PAGES: PageKey[] = [
  ...WITH_MOCK,
  'transport',
  'warehouse',
  'about',
  'careers',
  'contact',
  'quote',
];

for (const l of ['vi', 'en'] as const) {
  for (const key of PAGES) {
    const url = pagePath(key, l);
    test(`${url}: thẻ minh họa ẩn ở 390 px, hiện ở 768 và 1440 px`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'đặt bề rộng riêng, chỉ chạy một lần');
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(url);
      const cards = page.locator('.mock-card');
      const n = await cards.count();
      expect(n).toBe(WITH_MOCK.includes(key) ? 1 : 0);
      for (let i = 0; i < n; i++) {
        await expect(cards.nth(i)).toBeHidden();
        expect(await cards.nth(i).evaluate((e) => e.getBoundingClientRect().height)).toBe(0);
      }
      if (n)
        await expect(page.getByText(/^(Your coordinator|Điều phối viên của bạn)$/)).toBeHidden();
      for (const width of [768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (let i = 0; i < n; i++) await expect(cards.nth(i)).toBeVisible();
      }
    });
  }
}
