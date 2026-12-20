import { expect, test, type Locator, type Page } from '@playwright/test';

// SPEC R18 mục 24: thẻ vị trí tuyển dụng có hiệu ứng như thẻ bài blog: nổi lên, ảnh phóng nhẹ,
// tên chuyển màu CTA; có cả khi focus bằng bàn phím; giảm chuyển động thì chỉ đổi màu.

const CTA = 'rgb(196, 58, 14)';

test.skip(({ isMobile }) => isMobile, 'hover chỉ có trên máy tính');

const style = (l: Locator, prop: string) =>
  l.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

const firstCard = (page: Page) => page.locator('#jobs article').first();

test.describe('chuyển động bình thường', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('rê chuột: thẻ nổi lên, ảnh phóng nhẹ, tên đổi màu CTA', async ({ page }) => {
    await page.goto('/en/careers/');
    const card = firstCard(page);
    const title = card.getByRole('heading', { level: 3 });
    expect(await style(title, 'color')).not.toBe(CTA);
    await title.hover();
    await expect.poll(() => style(title, 'color')).toBe(CTA);
    await expect.poll(() => style(card, 'transform')).not.toBe('none');
    await expect
      .poll(() => style(card.locator('img').first(), 'transform'))
      .toMatch(/^matrix\(1\.03/);
  });

  test('focus bằng bàn phím: cùng hiệu ứng', async ({ page }) => {
    await page.goto('/en/careers/');
    const card = firstCard(page);
    const title = card.getByRole('heading', { level: 3 });
    await card.getByRole('link').first().focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect.poll(() => style(title, 'color')).toBe(CTA);
    await expect.poll(() => style(card, 'transform')).not.toBe('none');
    await expect
      .poll(() => style(card.locator('img').first(), 'transform'))
      .toMatch(/^matrix\(1\.03/);
  });
});

test.describe('giảm chuyển động', () => {
  test.use({ reducedMotion: 'reduce' });

  test('chỉ đổi màu, thẻ và ảnh không chuyển động', async ({ page }) => {
    await page.goto('/en/careers/');
    const card = firstCard(page);
    const title = card.getByRole('heading', { level: 3 });
    await title.hover();
    await expect.poll(() => style(title, 'color')).toBe(CTA);
    expect(await style(card, 'transform')).toBe('none');
    expect(await style(card.locator('img').first(), 'transform')).toBe('none');
  });
});
