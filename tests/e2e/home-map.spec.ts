import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 16: bản đồ mạng lưới kho trên Home, ghim mới và khoảng cách tới 4 điểm.
// Dữ liệu tests/fixtures/home.json: kho Sóng Thần 3 chưa có ô khoảng cách (dữ liệu cũ).

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
};

test('ghim Bình Chánh (DG) và Sóng Thần 3 ở vị trí mới, tuyến từ cảng đi tới đúng ghim', async ({
  page,
}) => {
  await open(page, '/en/');
  // Toạ độ trên hình 500 x 400, ghim đặt theo phần trăm.
  const dg = page.getByRole('button', { name: /^Zoom to Dangerous goods/ });
  await expect(dg).toHaveAttribute('style', /left: ?21%; ?top: ?72\.5%/);
  const st3 = page.getByRole('button', { name: /^Zoom to Song Than 3/ });
  await expect(st3).toHaveAttribute('style', /left: ?42\.4%; ?top: ?41%/);

  const ends = await page
    .locator('path.rt')
    .evaluateAll((ps) => ps.map((p) => p.getAttribute('d')?.split(' ').slice(-2).join(' ')));
  // Thứ tự AS, DG, HP, ST1, ST3, LD.
  expect(ends).toEqual(['140 245', '105 290', '215 338', '243 200', '212 164', '402 262']);
});

test('EN: chọn ghim thì hiện khoảng cách, nguồn và ngày đo', async ({ page }) => {
  await open(page, '/en/');
  await expect(page.getByText(/Estimated road distance/)).toHaveCount(0);

  await page.getByRole('button', { name: /^Zoom to An Suong/ }).click();
  const block = page
    .locator('div', { has: page.getByText('Distances from An Suong Warehouse') })
    .last();
  await expect(block.locator('dt')).toHaveText([
    'Cat Lai port',
    'Tan Son Nhat airport',
    'Long Thanh airport',
    'Cai Mep – Thi Vai port cluster',
  ]);
  await expect(block.locator('dd')).toHaveText([
    'about 35 km',
    'about 5 km',
    'about 70 km',
    'about 85 km',
  ]);
  await expect(block).toContainText('Estimated road distance, Google Maps, 20 Dec 2026');
  await expect(block).not.toContainText('Dong Nai');

  await page.getByRole('button', { name: 'Show the whole map' }).click();
  await expect(page.getByText(/Estimated road distance/)).toHaveCount(0);
});

test('VI: khoảng cách bản Việt, Cái Mép không ghi Đồng Nai', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: /^Phóng to kho Long Duc/ }).click();
  const block = page.locator('div', { has: page.getByText('Khoảng cách từ Kho Long Duc') }).last();
  await expect(block.locator('dt')).toHaveText([
    'cảng Cát Lái',
    'sân bay Tân Sơn Nhất',
    'sân bay Long Thành',
    'cụm cảng Cái Mép – Thị Vải',
  ]);
  await expect(block.locator('dd')).toHaveText([
    'khoảng 35 km',
    'khoảng 45 km',
    'khoảng 30 km',
    'khoảng 45 km',
  ]);
  await expect(block).toContainText('Khoảng cách đường bộ ước tính, Google Maps, 20/12/2026');
  await expect(block).not.toContainText('Đồng Nai');
});

test('kho chưa có ngày đo: không hiện khối khoảng cách', async ({ page }) => {
  await open(page, '/en/');
  const st3 = page.getByRole('button', { name: /^Zoom to Song Than 3/ });
  await st3.click();
  await expect(st3).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Distances from Song Than 3 Warehouse')).toHaveCount(0);
  await expect(page.getByText(/Estimated road distance/)).toHaveCount(0);
});

for (const [lang, path, pin] of [
  ['EN', '/en/', /^Zoom to An Suong/],
  ['VI', '/', /^Phóng to kho An Suong/],
] as const) {
  test(`a11y ${lang}: bản đồ có khoảng cách, axe không có lỗi serious hoặc critical`, async ({
    page,
  }) => {
    await open(page, path);
    await page.getByRole('button', { name: pin }).click();
    await expect(
      page.getByText(/^(Estimated road distance|Khoảng cách đường bộ ước tính)/),
    ).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual(
      [],
    );
  });
}
