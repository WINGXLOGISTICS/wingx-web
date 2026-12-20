import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 27: khối chọn dịch vụ vận tải. Tới 900 px là dạng xổ xuống (chi tiết mở ngay dưới
// dòng vừa bấm), trên 900 px giữ tab. Trang Vận tải và trang Trọn gói, cả hai ngôn ngữ.

const pages = [
  { path: '/van-tai/', page: 'transport', quote: 'Nhận báo giá' },
  { path: '/en/transport/', page: 'transport', quote: 'quote' },
  { path: '/tron-goi/', page: 'all-in-one', quote: 'Nhận báo giá' },
  { path: '/en/all-in-one/', page: 'all-in-one', quote: 'Get a quote' },
];

// Dòng dịch vụ: nút xổ xuống có nhãn trạng thái (khác nút menu, nút liên hệ nổi).
const STATUS = /ĐANG CHẠY|SẮP CÓ|LIVE|COMING SOON/;
const rows = (page: Page) => page.locator('button[aria-expanded]').filter({ hasText: STATUS });
const row = (page: Page, re: RegExp) => rows(page).filter({ hasText: re });

for (const p of pages) {
  test.describe(p.path, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(p.path);
      await page.waitForLoadState('networkidle');
    });

    test('390 px: bấm LCL thì chi tiết LCL mở ngay dưới dòng, trong màn hình', async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, 'chỉ khổ điện thoại');
      await expect(page.getByRole('tab')).toHaveCount(0);
      await expect(rows(page)).toHaveCount(6);
      // Mục đầu mở sẵn, các mục khác đóng; nhãn trạng thái nằm trên từng dòng.
      await expect(rows(page).nth(0)).toHaveAttribute('aria-expanded', 'true');
      for (const b of await rows(page).all()) await expect(b.locator('.tag')).toHaveText(STATUS);

      // Dòng LCL ở cuối màn hình, khung FCL đang mở ở trên: khung FCL đóng lại kéo dòng LCL lên.
      const lcl = row(page, /\(LCL\)/);
      await lcl.evaluate((el) =>
        window.scrollBy(0, el.getBoundingClientRect().bottom - innerHeight + 8),
      );
      await lcl.click();
      await expect(lcl).toHaveAttribute('aria-expanded', 'true');
      const others = await rows(page).evaluateAll((bs) =>
        bs.filter((b) => !/\(LCL\)/.test(b.textContent ?? '')).map((b) => b.ariaExpanded),
      );
      expect(others).toEqual(['false', 'false', 'false', 'false', 'false']);

      const id = await lcl.getAttribute('aria-controls');
      const panel = page.locator(`[id="${id}"]`);
      await expect(panel).toHaveRole('region');
      await expect(panel).toHaveAccessibleName(/\(LCL\)/);
      await expect(panel).toBeVisible();
      await expect(panel).toContainText(/CBM/);
      const vh = page.viewportSize()!.height;
      const b = (await lcl.boundingBox())!;
      const r = (await panel.boundingBox())!;
      // Dòng không bị thanh menu dính che.
      const covered = await page.evaluate(
        () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0,
      );
      expect(b.y).toBeGreaterThanOrEqual(covered - 1);
      expect(r.y).toBeGreaterThanOrEqual(b.y + b.height - 1);
      expect(r.y).toBeLessThanOrEqual(b.y + b.height + 16);
      expect(r.y).toBeLessThan(vh - 100);
      // Chỉ một khung mở; khung đóng không nằm trong cây truy cập.
      await expect(page.getByRole('region').filter({ has: page.locator('dl') })).toHaveCount(1);

      // Nút báo giá trong khung chọn sẵn LCL.
      await expect(panel.getByRole('link', { name: new RegExp(p.quote, 'i') })).toHaveAttribute(
        'href',
        /tr=LCL/,
      );

      // Bấm lại mục đang mở thì đóng.
      await lcl.click();
      await expect(lcl).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
    });

    test('390 px: Enter và Space đóng mở', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'chỉ khổ điện thoại');
      const first = rows(page).nth(0);
      const lcl = row(page, /\(LCL\)/);
      await lcl.focus();
      await page.keyboard.press('Enter');
      await expect(lcl).toHaveAttribute('aria-expanded', 'true');
      await expect(first).toHaveAttribute('aria-expanded', 'false');
      await expect(lcl).toBeFocused();
      await page.keyboard.press('Space');
      await expect(lcl).toHaveAttribute('aria-expanded', 'false');
      await page.keyboard.press('Space');
      await expect(lcl).toHaveAttribute('aria-expanded', 'true');
    });

    test('390 px: không có lỗi axe serious hoặc critical khi mở LCL', async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, 'chỉ khổ điện thoại');
      await row(page, /\(LCL\)/).click();
      const { violations } = await new AxeBuilder({ page }).include('#main').analyze();
      const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });

    test('1440 px: giữ tab như cũ', async ({ page, isMobile }) => {
      test.skip(isMobile, 'chỉ khổ máy tính');
      await expect(rows(page)).toHaveCount(0);
      await expect(page.getByRole('tab')).toHaveCount(6);
      const panel = page.getByRole('tabpanel').filter({ visible: true });
      await expect(panel).toHaveCount(1);
      const lcl = page.getByRole('tab', { name: /\(LCL\)/ });
      await lcl.click();
      await expect(lcl).toHaveAttribute('aria-selected', 'true');
      await expect(panel).toContainText(/CBM/);
      // Tab và khung cạnh nhau.
      const t = (await lcl.boundingBox())!;
      const r = (await panel.boundingBox())!;
      expect(r.x).toBeGreaterThan(t.x + t.width - 1);
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('tab').nth(2)).toBeFocused();
      await expect(page.getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true');
    });
  });
}
