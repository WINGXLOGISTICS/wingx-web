import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { firstUseIssues } from '../../web/src/lib/i18n/glossary';

// SPEC R18 mục 17, 18, 19: trang Kho (bộ lọc dịch vụ, thẻ chỉ có dịch vụ, cả thẻ là link) và trang
// từng kho (tên "Kho + địa danh", diện tích bằng chữ, thuê tối thiểu, khoảng cách).
// Fixture: 5 kho có ô mới; Song Than 3 là dữ liệu cũ (chưa có ô R18), kho DG có thuê tối thiểu 3 tháng.

const cards = (page: Page) =>
  page.getByRole('region', { name: /All warehouses|Tất cả các kho/ }).locator('article');
const filter = (page: Page) => page.getByRole('group', { name: 'What services do you need?' });

async function noSeriousAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
}

test.describe('bộ lọc dịch vụ trang Kho', () => {
  test('chọn nhiều, lọc không tải lại, địa chỉ ghi ?dv=, xóa bộ lọc', async ({ page }) => {
    await page.goto('/en/warehouse/');
    await expect(cards(page)).toHaveCount(6);
    const dc = filter(page).getByRole('button', { name: 'DC', exact: true });
    const bonded = filter(page).getByRole('button', { name: 'Bonded or CFS' });
    // Không có mục "Hóa chất" thường; có đủ 6 dịch vụ.
    await expect(filter(page).getByRole('button')).toHaveCount(6);
    await expect(filter(page).getByRole('button', { name: 'Chemicals' })).toHaveCount(0);

    await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1));
    await dc.click();
    await expect(dc).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/\/en\/warehouse\/\?dv=dc$/);
    await expect(cards(page)).toHaveCount(4);
    await expect(page.getByText('4 WAREHOUSES FIT')).toBeVisible();

    await bonded.click();
    await expect(page).toHaveURL(/\?dv=dc,bonded-cfs$/);
    await expect(cards(page)).toHaveCount(1);
    await expect(cards(page).getByRole('link')).toHaveText('Long Duc Warehouse');
    // Không tải lại trang.
    expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1);

    await page.getByRole('button', { name: 'Clear filter' }).click();
    await expect(cards(page)).toHaveCount(6);
    await expect(page).toHaveURL(/\/en\/warehouse\/$/);
    await expect(dc).toHaveAttribute('aria-pressed', 'false');
  });

  test('mở link có ?dv= thì áp dụng bộ lọc', async ({ page }) => {
    await page.goto('/en/warehouse/?dv=dc,ecom-ffm');
    await expect(filter(page).getByRole('button', { name: 'eCom FFM' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(filter(page).getByRole('button', { name: 'DC', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(cards(page)).toHaveCount(4);
    await expect(cards(page).getByRole('link', { name: 'Song Than 3 Warehouse' })).toHaveCount(0);
  });

  test('không có kho nào phù hợp: báo và xóa được bộ lọc', async ({ page }) => {
    await page.goto('/en/warehouse/?dv=dc,dg-chemical');
    await expect(cards(page)).toHaveCount(0);
    await expect(page.getByText('No single warehouse offers all of these services')).toBeVisible();
    await expect(page.getByText('0 WAREHOUSES FIT')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filter' }).click();
    await expect(cards(page)).toHaveCount(6);
  });

  test('bản Việt: nhãn dịch vụ, viết đủ thuật ngữ lần đầu', async ({ page }) => {
    await page.goto('/kho-bai/?dv=bonded-cfs');
    const group = page.getByRole('group', { name: 'Bạn cần dịch vụ gì?' });
    await expect(group.getByRole('button', { name: 'Ngoại quan hoặc CFS' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByText('1 KHO PHÙ HỢP')).toBeVisible();
    await expect(cards(page).getByRole('link')).toHaveText('Kho Long Duc');
    const text = await page.locator('main').innerText();
    expect(firstUseIssues(text).filter((t) => ['DC', 'FFM', 'CFS', 'DG'].includes(t))).toEqual([]);
  });

  test('không lỗi axe serious hoặc critical khi đang lọc', async ({ page }) => {
    await page.goto('/en/warehouse/?dv=dc');
    await expect(cards(page)).toHaveCount(4);
    await noSeriousAxe(page);
    await page.goto('/kho-bai/?dv=dc,dg-chemical');
    await expect(page.getByText('0 KHO PHÙ HỢP')).toBeVisible();
    await noSeriousAxe(page);
  });
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('hiện đủ 6 kho, kể cả khi địa chỉ có ?dv=; bộ lọc ẩn', async ({ page }) => {
    await page.goto('/en/warehouse/?dv=dc');
    await expect(cards(page)).toHaveCount(6);
    await expect(page.getByRole('group', { name: 'What services do you need?' })).toBeHidden();
  });
});

test('thẻ kho: chỉ nhãn dịch vụ, một link duy nhất phủ cả thẻ', async ({ page }) => {
  await page.goto('/en/warehouse/');
  const ld = cards(page).filter({ hasText: 'Long Duc Warehouse' });
  await expect(ld.locator('li')).toHaveText([
    'eCom FFM',
    'Retail FFM',
    'DC',
    'Bonded or CFS',
    'Cross-border e-commerce',
    'Loading dock',
  ]);
  await expect(ld).not.toContainText('m²');
  await expect(ld).not.toContainText('fire protection');
  for (const card of await cards(page).all()) await expect(card.locator('a')).toHaveCount(1);
  // Bấm vào ảnh (góc trên trái thẻ, không phải chữ) cũng vào trang kho.
  await ld.click({ position: { x: 24, y: 24 } });
  await expect(page).toHaveURL(/\/en\/warehouse\/long-duc\/$/);
});

test.describe('trang từng kho', () => {
  test('kho DG: diện tích bằng chữ, thuê tối thiểu 3 tháng, khoảng cách tới 4 điểm', async ({
    page,
  }) => {
    await page.goto('/en/warehouse/dangerous-goods/');
    const facts = page.locator('dl');
    await expect(facts).toContainText('AreaFlexible to your needs');
    await expect(facts).toContainText('Minimum lease3 months');
    await expect(facts).not.toContainText('m²');
    await expect(page.getByRole('heading', { name: 'What this warehouse does' })).toBeVisible();
    await expect(page.getByText('Dangerous goods (DG)', { exact: true })).toBeVisible();
    const dist = page.getByRole('region', { name: 'Distance to ports and airports' });
    await expect(dist.locator('li')).toHaveText([
      'Cat Lai portabout 40 km',
      'Tan Son Nhat airportabout 20 km',
      'Long Thanh airportabout 70 km',
      'Cai Mep – Thi Vai port clusterabout 90 km',
    ]);
    await expect(dist).toContainText('Estimated road distance, Google Maps, 20 Dec 2026');
    await noSeriousAxe(page);
  });

  test('bản Việt: thuê tối thiểu, "khoảng", ngày đo, viết đủ thuật ngữ', async ({ page }) => {
    await page.goto('/kho-bai/dangerous-goods/');
    await expect(page.locator('dl')).toContainText('Diện tíchLinh hoạt theo nhu cầu');
    await expect(page.locator('dl')).toContainText('Thời gian thuê tối thiểu3 tháng');
    const dist = page.getByRole('region', { name: 'Khoảng cách tới cảng và sân bay' });
    await expect(dist.locator('li').first()).toHaveText('cảng Cát Láikhoảng 40 km');
    await expect(dist).toContainText('Khoảng cách đường bộ ước tính, Google Maps, 20/12/2026');
    // Mã kho ở dòng nhỏ và ô chọn kho ("DG · ...") là mã nội bộ, không phải thuật ngữ: xét từ Thông tin chính.
    const text = (
      await page.locator('[aria-labelledby="facts"], [aria-labelledby="services"]').allInnerTexts()
    ).join('\n');
    const terms = ['DC', 'FFM', 'CFS', 'DG', 'OMS', 'WMS', 'TMS'];
    expect(firstUseIssues(text).filter((t) => terms.includes(t))).toEqual([]);
    await noSeriousAxe(page);
  });

  test('dữ liệu cũ (chưa có ô R18): ẩn khoảng cách, thuê tối thiểu theo mức chung, giữ số diện tích', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-12-20T09:00:00+07:00'));
    await page.goto('/en/warehouse/song-than-3/');
    await expect(page.getByRole('heading', { name: 'Distance to ports and airports' })).toHaveCount(
      0,
    );
    await expect(page.locator('dl')).toContainText('Minimum lease3 months');
    await expect(page.locator('dl')).toContainText('1,000 m²');
  });

  test('tên "<địa danh> Warehouse" / "Kho <địa danh>" ở h1 (kho chưa có dòng lớn riêng), breadcrumb, kho khác, schema', async ({
    page,
  }) => {
    await page.goto('/en/warehouse/song-than-3/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Song Than 3 Warehouse');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(
      'Song Than 3 Warehouse',
    );
    await expect(page.getByRole('link', { name: /Long Duc Warehouse/ })).toBeVisible();
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.join('\n')).toContain('"name":"Song Than 3 Warehouse"');
    await page.goto('/kho-bai/song-than-3/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kho Sóng Thần 3');
  });

  test('ô chọn kho trong form báo giá dùng tên đầy đủ', async ({ page }) => {
    await page.goto('/en/quote/?service=warehouse');
    await expect(
      page
        .getByLabel('Preferred warehouse')
        .locator('option', { hasText: 'Song Than 3 Warehouse' }),
    ).toHaveCount(1);
  });
});
