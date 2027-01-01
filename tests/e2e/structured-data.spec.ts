import { expect, test, type Page } from '@playwright/test';

// SPEC R13: BreadcrumbList, Service, LocalBusiness.

type Ld = Record<string, unknown> & { '@type': string | string[] };

async function ldBlocks(page: Page): Promise<Ld[]> {
  const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
  return raw.map((t) => JSON.parse(t) as Ld);
}
const ofType = (all: Ld[], t: string) =>
  all.filter((x) => (Array.isArray(x['@type']) ? x['@type'].includes(t) : x['@type'] === t));
const crumbNames = (ld: Ld) => (ld.itemListElement as { name: string }[]).map((i) => i.name);

test('trang chủ: Organization kiêm LocalBusiness, không có breadcrumb', async ({ page }) => {
  await page.goto('/en/');
  const all = await ldBlocks(page);
  expect(ofType(all, 'LocalBusiness')).toHaveLength(1);
  expect(ofType(all, 'Organization')).toHaveLength(1);
  expect(ofType(all, 'BreadcrumbList')).toHaveLength(0);
});

const pages: [string, string[]][] = [
  ['/en/warehouse/', ['Home', 'Warehouses']],
  ['/en/transport/', ['Home', 'Transport & Express']],
  ['/en/all-in-one/', ['Home', 'All in one']],
  ['/en/tracking/', ['Home', 'Tracking']],
  ['/en/about/', ['Home', 'About us']],
  ['/en/quote/', ['Home', 'Get a quote']],
  ['/en/blog/', ['Home', 'Blog']],
];

for (const [path, names] of pages) {
  test(`${path}: BreadcrumbList đúng`, async ({ page }) => {
    await page.goto(path);
    const crumbs = ofType(await ldBlocks(page), 'BreadcrumbList');
    expect(crumbs).toHaveLength(1);
    expect(crumbNames(crumbs[0]!)).toEqual(names);
  });
}

test('trang kho: breadcrumb tới tên kho', async ({ page }) => {
  await page.goto('/en/warehouse/');
  const href = await page
    .locator('a[href^="/en/warehouse/"][href$="/"]:not([href="/en/warehouse/"])')
    .first()
    .getAttribute('href');
  await page.goto(href!);
  const [crumbs] = ofType(await ldBlocks(page), 'BreadcrumbList');
  const names = crumbNames(crumbs!);
  expect(names.slice(0, 2)).toEqual(['Home', 'Warehouses']);
  expect(names).toHaveLength(3);
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(names[2]!);
});

test('bài blog: Home → Blog → chủ đề → bài', async ({ page }) => {
  await page.goto('/en/blog/sample-post-for-tests/');
  const [crumbs] = ofType(await ldBlocks(page), 'BreadcrumbList');
  const names = crumbNames(crumbs!);
  expect(names.slice(0, 2)).toEqual(['Home', 'Blog']);
  expect(names).toHaveLength(4);
});

test('Service ở 3 trang dịch vụ, trỏ về Organization; /warehouse/ có giá từ', async ({ page }) => {
  for (const path of ['/en/warehouse/', '/en/transport/', '/en/all-in-one/']) {
    await page.goto(path);
    const [svc] = ofType(await ldBlocks(page), 'Service');
    expect(svc, path).toBeTruthy();
    expect((svc!.provider as { '@id': string })['@id']).toMatch(/\/#organization$/);
    if (path === '/en/warehouse/') {
      const spec = (svc!.offers as { priceSpecification: { minPrice: number } }).priceSpecification;
      expect(spec.minPrice).toBeGreaterThan(0);
    }
  }
});

// SPEC R13 mục 4–6: câu đầu trang và mô tả trang có số.
const desc = (page: Page) => page.locator('meta[name="description"]').getAttribute('content');

test('trang kho: câu đầu trang có số; mô tả trang có khu vực, giá từ (SPEC R20)', async ({
  page,
}) => {
  // Song Than 3 trong fixture là dữ liệu cũ (chưa có ô R18): vẫn có số diện tích trống.
  await page.goto('/en/warehouse/song-than-3/');
  const lead = page.locator('h1 + p');
  await expect(lead).toContainText(/m² free as of \d{1,2} \w{3} \d{4}\./);
  await expect(lead).toContainText(/From [\d,]+ VND\/m² a month\./);
  expect(await desc(page)).toMatch(
    /^Warehouse for rent in Song Than 3 Industrial Park, Di An\. From [\d,]+ VND\/m² a month/,
  );
});

test('SPEC R18 mục 17: kho có ô areaNote thì câu đầu trang không có số diện tích', async ({
  page,
}) => {
  await page.goto('/en/warehouse/an-suong/');
  const lead = page.locator('h1 + p');
  await expect(lead).not.toContainText('m² free');
  // Khoảng cách cũ (ô "Khoảng cách") nhường chỗ cho khối khoảng cách mới.
  await expect(lead).not.toContainText('25 km to Cat Lai port');
  expect(await desc(page)).not.toMatch(/m² free/);
});

test('/en/warehouse/: mô tả trang có số kho và giá từ', async ({ page }) => {
  await page.goto('/en/warehouse/');
  expect(await desc(page)).toMatch(
    /^6 warehouses for rent in Ho Chi Minh City and Dong Nai\. From [\d,]+ VND\/m² a month/,
  );
  await expect(page.locator('h1 + p')).toContainText(/From [\d,]+ VND\/m² a month\./);
});

// SPEC R20 mục 3.
test('trang kho: Service cho thuê kho, khu vực và giá đúng chữ trên trang, không phải chi nhánh', async ({
  page,
}) => {
  for (const [path, rent] of [
    ['/en/warehouse/an-suong/', /^An Suong warehouse for rent$/],
    ['/kho-bai/an-suong/', /^Cho thuê kho An Suong$/],
  ] as const) {
    await page.goto(path);
    const all = await ldBlocks(page);
    expect(ofType(all, 'LocalBusiness'), path).toHaveLength(0);
    const [svc] = ofType(all, 'Service');
    expect(svc!.name, path).toMatch(rent);
    expect((svc!.provider as { '@id': string })['@id']).toMatch(/\/#organization$/);
    const lead = await page.locator('h1 + p').innerText();
    expect(lead).toContain((svc!.areaServed as { name: string }).name);
    const { minPrice } = (svc!.offers as { priceSpecification: { minPrice: number } })
      .priceSpecification;
    expect(lead.replace(/[.,]/g, '')).toContain(String(minPrice));
  }
});

test('Organization: điện thoại +84, địa chỉ tách thành phố, khu vực theo ngôn ngữ', async ({
  page,
}) => {
  for (const [path, city, area] of [
    ['/en/', 'Ho Chi Minh City', 'Dong Nai'],
    ['/', 'Thành phố Hồ Chí Minh', 'Đồng Nai'],
  ] as const) {
    await page.goto(path);
    const [org] = ofType(await ldBlocks(page), 'Organization');
    expect(org!.telephone).toBe('+84389001004');
    expect(org!.address).toMatchObject({ addressLocality: city, addressCountry: 'VN' });
    expect((org!.areaServed as { name: string }[]).map((a) => a.name)).toContain(area);
    // Chưa xác nhận giờ mở cửa và tọa độ thì không khai.
    expect(org).not.toHaveProperty('geo');
    expect(org).not.toHaveProperty('openingHoursSpecification');
  }
});

for (const path of ['/en/about/', '/en/transport/', '/en/all-in-one/']) {
  test(`${path}: mô tả trang 70–160 ký tự, khác tiêu đề lớn`, async ({ page }) => {
    await page.goto(path);
    const d = (await desc(page)) ?? '';
    expect(d.length).toBeGreaterThanOrEqual(70);
    expect(d.length).toBeLessThanOrEqual(160);
    expect(d).not.toBe(await page.locator('h1').innerText());
  });
}
