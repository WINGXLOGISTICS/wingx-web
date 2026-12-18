import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 1, mục 3: từ giá trị trên thẻ lật không tràn thẻ ở mọi bề rộng.

test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'tự đổi bề rộng, chạy một lần');

for (const width of [375, 768, 1024, 1280, 1440]) {
  test(`từ giá trị không tràn thẻ ở ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const section = page.locator('section', {
      has: page.getByRole('heading', { name: 'Every promise has proof on the back.' }),
    });
    // Mặt trước mỗi thẻ: button > mặt xoay > mặt trước > [hàng trên, từ giá trị].
    const words = section.locator('button[aria-pressed] > div > div:first-child > div:last-child');
    await expect(words).toHaveCount(4);
    const sizes = await words.evaluateAll((els) =>
      els.map((el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        const text = r.getBoundingClientRect().width;
        const box = el.getBoundingClientRect().width;
        return { word: el.textContent, text, box, font: parseFloat(getComputedStyle(el).fontSize) };
      }),
    );
    for (const s of sizes) {
      expect(s.text, `${s.word} ở ${width}px`).toBeLessThanOrEqual(s.box + 0.5);
      expect(s.font).toBeGreaterThanOrEqual(20);
      expect(s.font).toBeLessThanOrEqual(31);
    }
  });
}
