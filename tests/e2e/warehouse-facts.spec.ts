import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 19, mẫu A (Nhi chọn 20/12/2026): "Thông tin chính" trang từng kho có 4 ô số liệu,
// thẻ "Dịch vụ tại kho" (nhãn tròn, dòng thuật ngữ, danh sách an toàn và hệ thống) và thẻ khoảng cách
// có thanh ngang. Chạy ở cả 2 project: desktop 1440 px và mobile 390 px.
// Fixture: kho DG có thuê tối thiểu 3 tháng, khoảng cách 40/20/70/90 km; Hiệp Phước có 4 dịch vụ.

const facts = (page: Page) => page.locator('section[aria-labelledby="facts"]');
const tiles = (page: Page) => facts(page).locator('dl > div');

async function barWidths(page: Page, region: string) {
  const rows = page.getByRole('region', { name: region }).locator('li');
  const widths: number[] = [];
  for (const row of await rows.all()) {
    const fill = row.locator('[aria-hidden="true"] > *');
    widths.push((await fill.boundingBox())!.width);
  }
  return widths;
}

async function common(page: Page) {
  // Không tràn ngang (ở 390 px là điều kiện chính).
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
}

test('bản Anh: 4 ô, nhãn dịch vụ, danh sách an toàn, thanh khoảng cách', async ({
  page,
  viewport,
}) => {
  await page.goto('/en/warehouse/dangerous-goods/');
  await expect(tiles(page)).toHaveText([
    'AreaFlexible to your needs',
    'Minimum lease3 months',
    'CargoDangerous and specially controlled chemicals',
    'LoadingRoller doors at ground level',
  ]);
  // Desktop 4 cột trên một hàng; ≤768 px 2 cột.
  const tops = await tiles(page).evaluateAll((els) =>
    els.map((e) => Math.round(e.getBoundingClientRect().top)),
  );
  expect(new Set(tops).size).toBe((viewport?.width ?? 0) > 768 ? 1 : 2);
  // Số liệu không dùng font mono nữa.
  await expect(tiles(page).locator('.mono')).toHaveCount(0);

  const services = page.getByRole('region', { name: 'What this warehouse does' });
  await expect(services.getByRole('list').first().locator('li')).toHaveText([
    'Dangerous goods (DG)',
  ]);
  await expect(services).toContainText('needs the MSDS of each product');
  await expect(services.getByRole('heading', { name: 'Safety and systems' })).toBeVisible();
  await expect(services.getByRole('list').last().locator('li')).toHaveText([
    'Fire protectionWater and foam, 2 layers, electric pumps with diesel backup',
    'SecurityCCTV and guards 24/7',
    'SystemsOMS, WMS, TMS',
  ]);

  const dist = page.getByRole('region', { name: 'Distance to ports and airports' });
  await expect(dist.locator('li')).toHaveText([
    'Cat Lai portabout 40 km',
    'Tan Son Nhat airportabout 20 km',
    'Long Thanh airportabout 70 km',
    'Cai Mep – Thi Vai port clusterabout 90 km',
  ]);
  const w = await barWidths(page, 'Distance to ports and airports');
  expect(w.indexOf(Math.max(...w))).toBe(3);
  expect(w[1]!).toBeLessThan(w[0]!);
  await common(page);
});

test('bản Việt: dòng thuật ngữ ngay dưới nhãn dịch vụ, thanh dài nhất ở điểm xa nhất', async ({
  page,
}) => {
  await page.goto('/kho-bai/hiep-phuoc/');
  await expect(tiles(page)).toHaveCount(4);
  await expect(tiles(page).first()).toHaveText('Diện tíchLinh hoạt theo nhu cầu');

  const services = page.getByRole('region', { name: 'Dịch vụ tại kho' });
  const pills = services.getByRole('list').first();
  await expect(pills.locator('li')).toHaveText(['eCom FFM', 'Retail FFM', 'DC', 'Dock bốc xếp']);
  const gloss = services.getByText(/^DC \(Distribution Center, kho phân phối\)/);
  await expect(gloss).toBeVisible();
  const p = (await pills.boundingBox())!;
  const g = (await gloss.boundingBox())!;
  expect(g.y).toBeGreaterThanOrEqual(p.y + p.height);
  expect(g.y - (p.y + p.height)).toBeLessThan(40);

  await expect(services.getByRole('heading', { name: 'An toàn và hệ thống' })).toBeVisible();
  await expect(services.getByRole('list').last().locator('li')).toHaveCount(3);

  const w = await barWidths(page, 'Khoảng cách tới cảng và sân bay');
  // Hiệp Phước: 25, 25, 55, 60 km.
  expect(w.indexOf(Math.max(...w))).toBe(3);
  await common(page);
});

test('dữ liệu cũ: không có ô thuê tối thiểu riêng thì dùng mức chung 3 tháng, không có thẻ khoảng cách', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
  await page.goto('/en/warehouse/song-than-3/');
  await expect(tiles(page).first()).toContainText('1,000 m²');
  await expect(facts(page).locator('dl')).toContainText('Minimum lease3 months');
  await expect(page.getByRole('region', { name: 'Distance to ports and airports' })).toHaveCount(0);
  await common(page);
});
