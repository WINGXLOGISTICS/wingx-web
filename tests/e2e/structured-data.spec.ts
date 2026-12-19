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
