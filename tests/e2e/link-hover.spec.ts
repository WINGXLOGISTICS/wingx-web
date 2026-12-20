import { expect, test, type Locator } from '@playwright/test';

// Kiểu hover của link (Nhi duyệt 20/12/2026, "Duyệt, bỏ mũi tên"):
// thẻ bấm được thì không gạch chân, tiêu đề đổi sang màu CTA, ảnh phóng nhẹ;
// link trong đoạn văn giữ gạch chân mảnh, hover thì đậm lên.

const CTA = 'rgb(196, 58, 14)';

test.skip(({ isMobile }) => isMobile, 'hover chỉ có trên máy tính');

const style = (l: Locator, prop: string) =>
  l.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test('thẻ bài blog: hover tiêu đề không gạch chân, đổi màu CTA, ảnh phóng nhẹ', async ({
  page,
}) => {
  // Cấu hình chung chạy ở chế độ giảm chuyển động; test này cần chuyển động bình thường.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/en/blog/');
  const card = page
    .locator('article')
    .filter({ has: page.locator('img') })
    .first();
  const title = card.getByRole('heading').getByRole('link');
  const before = await style(title, 'color');
  await title.hover();
  await expect.poll(() => style(title, 'color')).toBe(CTA);
  expect(before).not.toBe(CTA);
  expect(await style(title, 'text-decoration-line')).toBe('none');
  await expect
    .poll(() => style(card.locator('img').first(), 'transform'))
    .toMatch(/^matrix\(1\.03/);
});

test('không có mũi tên trong tiêu đề thẻ', async ({ page }) => {
  await page.goto('/en/blog/');
  const title = page.locator('article h2 a').first();
  await title.hover();
  expect(await title.textContent()).not.toMatch(/→/);
  expect(await title.evaluate((el) => getComputedStyle(el, '::after').content)).not.toMatch(/→/);
});

test.describe('giảm chuyển động', () => {
  test.use({ reducedMotion: 'reduce' });
  test('ảnh không phóng khi khách bật giảm chuyển động', async ({ page }) => {
    await page.goto('/en/blog/');
    const card = page
      .locator('article')
      .filter({ has: page.locator('img') })
      .first();
    await card.getByRole('heading').getByRole('link').hover();
    expect(await style(card.locator('img').first(), 'transform')).toBe('none');
  });
});

test('link trong bài: gạch chân 1px, hover lên 2px và màu CTA', async ({ page }) => {
  await page.goto('/en/blog/sample-post-for-tests/');
  const link = page.getByRole('link', { name: 'link to the quote page' });
  expect(await style(link, 'text-decoration-line')).toBe('underline');
  expect(await style(link, 'text-decoration-thickness')).toBe('1px');
  await link.hover();
  await expect.poll(() => style(link, 'text-decoration-thickness')).toBe('2px');
  expect(await style(link, 'text-decoration-color')).toBe(CTA);
});

// Chân trang mẫu 1 (SPEC R18 mục 5): link trong cột có tiêu đề, trắng, gạch chân khi hover.
test('link chân trang: trắng, hover thì gạch chân', async ({ page }) => {
  await page.goto('/en/');
  const link = page.locator('footer nav a').first();
  expect(await style(link, 'color')).toBe('rgb(255, 255, 255)');
  expect(await style(link, 'text-decoration-line')).toBe('none');
  await link.hover();
  await expect.poll(() => style(link, 'text-decoration-line')).toBe('underline');
});
