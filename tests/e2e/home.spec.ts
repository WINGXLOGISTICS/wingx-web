import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R2: trang Home. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

// Trang tĩnh: đợi JavaScript nạp xong rồi mới thao tác (React gắn sự kiện sau khi tải).
test.beforeEach(async ({ page }) => {
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
});

test('không có chữ giữ chỗ và đủ các khối', async ({ page }) => {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Omni-channel Delivery – Tailored for you, run on one platform',
  );
  for (const h of [
    'Store it, deliver it, with one team.',
    'How WingX is different',
    'Warehouses close to your customers.',
    'How it works.',
    'Every promise has proof on the back.',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'info@wingx-logistics.vn' })).toBeVisible();
});

test('bản đồ: bấm ghim thì hiện kho, nút toàn bản đồ thì quay lại', async ({ page }) => {
  const pin = page.getByRole('button', { name: /Zoom to Long Duc/ });
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Dong Nai', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('link', { name: 'View warehouse', exact: true })).toHaveAttribute(
    'href',
    '/en/warehouse/long-duc/',
  );

  await page.getByRole('button', { name: 'Show the whole map' }).click();
  await expect(page.getByText('Tap a pin or a region to zoom in')).toBeVisible();
  await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('thẻ giá trị lật được bằng bàn phím', async ({ page }) => {
  const card = page.getByRole('button', { name: /^Fair:/ });
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('aria-pressed', 'true');
});

test('menu trên mobile mở được', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'chỉ mobile');
  await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('header').getByRole('link', { name: 'Tracking' })).toBeVisible();
});

test('a11y: axe không có lỗi serious hoặc critical', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual(
    [],
  );
});

// SPEC R16 mục 11: bài mới nhất, ảnh bìa ở trên, chữ ở dưới. Dữ liệu mẫu có 12 bài tiếng Anh.
// Nhi duyệt 20/12/2026: dải thẻ cuộn ngang 8 bài, "All posts" ở góc trên bên phải ngang tiêu đề.
test('khối Latest insights: 8 bài mới nhất, ảnh trên chữ dưới, All posts ngang tiêu đề', async ({
  page,
}) => {
  const block = page.getByRole('region', { name: 'Latest insights' });
  await expect(block).toBeVisible();
  const cards = block.getByRole('article');
  await expect(cards).toHaveCount(8);
  const card = cards.first();
  await expect(
    card.getByRole('link', { name: 'Sample post for tests: preparing warehouse space before Tet' }),
  ).toHaveAttribute('href', '/en/blog/sample-post-for-tests/');
  await expect(card).toContainText('Costs and tips');
  await expect(card).toContainText('18 Dec 2026');
  const img = await card.locator('img').boundingBox();
  const title = await card.getByRole('heading').boundingBox();
  expect(img && title && img.y + img.height <= title.y).toBe(true);
  // Nút "All posts" ở trên dải thẻ, bên phải, cùng hàng với tiêu đề khối.
  const all = block.getByRole('link', { name: 'All posts' });
  await expect(all).toHaveAttribute('href', '/en/blog/');
  const btn = (await all.boundingBox())!;
  const h2 = (await block.getByRole('heading', { name: 'Latest insights' }).boundingBox())!;
  const strip = (await block.getByRole('region', { name: 'Latest posts' }).boundingBox())!;
  expect(btn.y + btn.height).toBeLessThanOrEqual(strip.y);
  expect(btn.x).toBeGreaterThan(h2.x + h2.width);
  expect(btn.y).toBeLessThan(h2.y + h2.height);
  expect(btn.y + btn.height).toBeGreaterThan(h2.y);
  const a11y = await new AxeBuilder({ page }).include('#latest-insights').analyze();
  expect(a11y.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
    [],
  );
});

test('Latest insights desktop: 4 thẻ một hàng, mũi tên cuộn từng thẻ, mờ ở đầu/cuối, dùng bàn phím', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'chỉ desktop');
  const block = page.getByRole('region', { name: 'Latest insights' });
  const strip = block.getByRole('region', { name: 'Latest posts' });
  const prev = block.getByRole('button', { name: 'Previous post' });
  const next = block.getByRole('button', { name: 'Next post' });
  // 4 thẻ đầu vừa khung, thẻ thứ 5 nằm ngoài.
  const box = (await strip.boundingBox())!;
  const fourth = (await block.getByRole('article').nth(3).boundingBox())!;
  const fifth = (await block.getByRole('article').nth(4).boundingBox())!;
  expect(fourth.x + fourth.width).toBeLessThanOrEqual(box.x + box.width + 1);
  expect(fifth.x).toBeGreaterThanOrEqual(box.x + box.width);
  await expect(prev).toBeDisabled();
  await expect(prev).toHaveAttribute('aria-controls', 'latest-strip');
  // Bàn phím: Tab tới nút sau, Enter cuộn đúng một thẻ; nút trước sáng lên.
  await block.getByRole('link', { name: 'All posts' }).focus();
  await page.keyboard.press('Tab');
  await expect(prev).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  const step = fifth.x - fourth.x;
  await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeCloseTo(step, -1);
  await expect(prev).toBeEnabled();
  // Tới cuối: nút sau mờ nhưng vẫn giữ focus bàn phím.
  for (let i = 0; i < 6 && (await next.isEnabled()); i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  await expect(next).toBeDisabled();
  await expect(next).toBeFocused();
  expect(
    await strip.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft),
  ).toBeLessThan(3);
});

test('Latest insights điện thoại: không có nút, vuốt ngang được, lộ mép thẻ sau', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'chỉ mobile');
  const block = page.getByRole('region', { name: 'Latest insights' });
  const strip = block.getByRole('region', { name: 'Latest posts' });
  await expect(block.getByRole('button', { name: 'Next post' })).toBeHidden();
  await expect(block.getByRole('link', { name: 'All posts' })).toBeVisible();
  const style = await strip.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { overflow: cs.overflowX, snap: cs.scrollSnapType };
  });
  expect(style.overflow).toBe('auto');
  expect(style.snap).toContain('x');
  const second = (await block.getByRole('article').nth(1).boundingBox())!;
  expect(second.x).toBeLessThan(page.viewportSize()!.width);
  await strip.evaluate((el) => el.scrollBy({ left: el.clientWidth }));
  await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
});

// SPEC R14 (e), R18 mục 2: trang chủ tiếng Việt (/) hiện bài tiếng Việt, link sang /blog/.
test('/: khối bài viết mới chỉ có bài tiếng Việt, link tới /blog/', async ({ page }) => {
  await page.goto('/');
  const block = page.getByRole('region', { name: 'Bài viết mới' });
  await expect(block.getByRole('link', { name: 'Bài mẫu để chạy test' })).toHaveAttribute(
    'href',
    '/blog/bai-mau-de-test/',
  );
  await expect(block.getByText('Sample post', { exact: false })).toHaveCount(0);
  await expect(block.getByRole('link', { name: 'Xem tất cả bài' })).toHaveAttribute(
    'href',
    '/blog/',
  );
  // Chỉ có 1 bài tiếng Việt: hai nút mũi tên (nếu hiện) đều mờ.
  await expect(block.getByRole('region', { name: 'Các bài viết mới' })).toBeVisible();
  for (const name of ['Bài trước', 'Bài sau']) {
    const btn = block.getByRole('button', { name, includeHidden: true });
    await expect(btn).toHaveAttribute('aria-disabled', 'true');
  }
});
