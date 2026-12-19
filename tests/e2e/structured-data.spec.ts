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
  await page.goto('/');
  const all = await ldBlocks(page);
  expect(ofType(all, 'LocalBusiness')).toHaveLength(1);
  expect(ofType(all, 'Organization')).toHaveLength(1);
  expect(ofType(all, 'BreadcrumbList')).toHaveLength(0);
});

const pages: [string, string[]][] = [
  ['/warehouse/', ['Home', 'Warehouses']],
  ['/transport/', ['Home', 'Transport & Express']],
  ['/all-in-one/', ['Home', 'All in one']],
  ['/tracking/', ['Home', 'Tracking']],
  ['/about/', ['Home', 'About us']],
  ['/quote/', ['Home', 'Get a quote']],
  ['/blog/', ['Home', 'Blog']],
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
  await page.goto('/warehouse/');
  const href = await page
    .locator('a[href^="/warehouse/"][href$="/"]:not([href="/warehouse/"])')
    .first()
    .getAttribute('href');
  await page.goto(href!);
  const [crumbs] = ofType(await ldBlocks(page), 'BreadcrumbList');
  const names = crumbNames(crumbs!);
  expect(names.slice(0, 2)).toEqual(['Home', 'Warehouses']);
  expect(names).toHaveLength(3);
  await expect(page.locator('h1')).toContainText(names[2]!);
});

test('bài blog: Home → Blog → chủ đề → bài', async ({ page }) => {
  await page.goto('/blog/sample-post-for-tests/');
  const [crumbs] = ofType(await ldBlocks(page), 'BreadcrumbList');
  const names = crumbNames(crumbs!);
  expect(names.slice(0, 2)).toEqual(['Home', 'Blog']);
  expect(names).toHaveLength(4);
});

test('Service ở 3 trang dịch vụ, trỏ về Organization; /warehouse/ có giá từ', async ({ page }) => {
  for (const path of ['/warehouse/', '/transport/', '/all-in-one/']) {
    await page.goto(path);
    const [svc] = ofType(await ldBlocks(page), 'Service');
    expect(svc, path).toBeTruthy();
    expect((svc!.provider as { '@id': string })['@id']).toMatch(/\/#organization$/);
    if (path === '/warehouse/') {
      const spec = (svc!.offers as { priceSpecification: { minPrice: number } }).priceSpecification;
      expect(spec.minPrice).toBeGreaterThan(0);
    }
  }
});

// SPEC R13 mục 4–6: câu đầu trang và mô tả trang có số.
const desc = (page: Page) => page.locator('meta[name="description"]').getAttribute('content');

test('trang kho: câu đầu trang có số, mô tả trang trùng câu đó', async ({ page }) => {
  await page.goto('/warehouse/an-suong/');
  const lead = page.locator('h1 + p');
  await expect(lead).toContainText(/m² free as of \d{1,2} \w{3} \d{4}\./);
  await expect(lead).toContainText(/From [\d,]+ VND\/m² a month\./);
  await expect(lead).toContainText('25 km to Cat Lai port.');
  expect(await desc(page)).toMatch(/^[\d,]+ m² free as of .+ From [\d,]+ VND\/m² a month\./);
});

test('/warehouse/: mô tả trang có số kho và giá từ', async ({ page }) => {
  await page.goto('/warehouse/');
  expect(await desc(page)).toMatch(
    /^6 warehouses in Ho Chi Minh City and Dong Nai\. From [\d,]+ VND\/m² a month/,
  );
  await expect(page.locator('h1 + p')).toContainText(/From [\d,]+ VND\/m² a month\./);
});

for (const path of ['/about/', '/transport/', '/all-in-one/']) {
  test(`${path}: mô tả trang 70–160 ký tự, khác tiêu đề lớn`, async ({ page }) => {
    await page.goto(path);
    const d = (await desc(page)) ?? '';
    expect(d.length).toBeGreaterThanOrEqual(70);
    expect(d.length).toBeLessThanOrEqual(160);
    expect(d).not.toBe(await page.locator('h1').innerText());
  });
}
