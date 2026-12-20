import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R2: trang Home. Dữ liệu từ tests/fixtures/home.json (WINGX_FIXTURE=home).

// Trang tĩnh: đợi JavaScript nạp xong rồi mới thao tác (React gắn sự kiện sau khi tải).
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
});

test('không có chữ giữ chỗ và đủ các khối', async ({ page }) => {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\[[A-Z ]+\]|\{\{/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Your goods arrive. We handle the rest.',
  );
  for (const h of [
    'Store it, move it, with one team.',
    'What would your space cost?',
    'Warehouses close to your customers.',
    'How it works.',
    'Every promise has proof on the back.',
  ]) {
    await expect(page.getByRole('heading', { name: h })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'info@wingx-logistics.vn' })).toBeVisible();
});

test('ước tính giá theo bảng giá và báo giá qua email khi cần', async ({ page }) => {
  const result = page.locator('output');
  const select = page.getByLabel('Warehouse', { exact: true });
  // Mặc định ST3, 200 m², 6 tháng: bậc 100 m², cột 6 tháng = 173,000.
  await expect(result).toContainText('Song Than 3: 173,000 VND/m²/month × 200 m²');
  await expect(result).toContainText('34,600,000 VND');

  await select.selectOption('DG');
  await expect(result).toContainText('quoted by email after we review your MSDS');

  await select.selectOption('AS');
  await page.getByLabel('Area (m²)').fill('20');
  await expect(result).toContainText('Under 50 m²? We quote by email.');
});

// SPEC R8 Đợt 2, mục 2: báo đúng ô đang sai.
test('máy tính giá: số sai báo đúng ô, quá diện tích trống thì mời email', async ({ page }) => {
  // Diện tích trống chỉ dùng khi ngày kiểm tra (fixture 18/12/2026) còn trong 60 ngày.
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
  await page.goto('/');
  const result = page.locator('output');
  const area = page.getByLabel('Area (m²)');
  const months = page.getByLabel('Duration (months)');

  await months.fill('0');
  await expect(months).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Enter 1 to 120 months.')).toBeVisible();
  await expect(result).not.toContainText('Under 50');
  await expect(result).not.toContainText('VND');

  await months.fill('6');
  await area.fill('50.5');
  await expect(area).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Enter a whole number of m², like 200.')).toBeVisible();

  await area.fill('99999999');
  await expect(area).not.toHaveAttribute('aria-invalid', 'true');
  await expect(result).toContainText('For more than 1,000 m² at Song Than 3, we quote by email.');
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
    '/warehouse/long-duc/',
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
  await page.getByText('Menu', { exact: true }).click();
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

test('máy tính giá: ô chọn kho không có mã nội bộ', async ({ page }) => {
  const options = await page
    .locator('#estimate select')
    .first()
    .locator('option')
    .evaluateAll((os) => os.map((o) => o.textContent ?? ''));
  expect(options).toContain('Song Than 3 (Di An)');
  for (const o of options) expect(o).not.toMatch(/^(AS|DG|HP|ST1|ST3|LD) /);
});

// SPEC R16 mục 11: 4 bài mới nhất, ảnh bìa ở trên, chữ ở dưới. Dữ liệu mẫu có 12 bài tiếng Anh.
test('khối Latest insights: bài mới nhất, ảnh trên chữ dưới, link tới /blog/', async ({ page }) => {
  const block = page.getByRole('region', { name: 'Latest insights' });
  await expect(block).toBeVisible();
  const cards = block.getByRole('article');
  await expect(cards).toHaveCount(4);
  const card = cards.first();
  await expect(
    card.getByRole('link', { name: 'Sample post for tests: preparing warehouse space before Tet' }),
  ).toHaveAttribute('href', '/blog/sample-post-for-tests/');
  await expect(card).toContainText('Costs and tips');
  await expect(card).toContainText('18 Dec 2026');
  const img = await card.locator('img').boundingBox();
  const title = await card.getByRole('heading').boundingBox();
  expect(img && title && img.y + img.height <= title.y).toBe(true);
  await expect(block.getByRole('link', { name: 'All posts' })).toHaveAttribute('href', '/blog/');
  const a11y = await new AxeBuilder({ page }).include('#latest-insights').analyze();
  expect(a11y.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
    [],
  );
});

// SPEC R14 (e): /vi/ hiện bài tiếng Việt, link sang /vi/blog/.
test('/vi/: khối bài viết mới chỉ có bài tiếng Việt, link tới /vi/blog/', async ({ page }) => {
  await page.goto('/vi/');
  const block = page.getByRole('region', { name: 'Bài viết mới' });
  await expect(block.getByRole('link', { name: 'Bài mẫu để chạy test' })).toHaveAttribute(
    'href',
    '/vi/blog/bai-mau-de-test/',
  );
  await expect(block.getByText('Sample post', { exact: false })).toHaveCount(0);
  await expect(block.getByRole('link', { name: 'Xem tất cả bài' })).toHaveAttribute(
    'href',
    '/vi/blog/',
  );
});
