import { expect, test, type Page } from '@playwright/test';

// SPEC R18 (Nhi chốt 20/12/2026): mã kho Bình Chánh đổi DG thành BC ở mọi chỗ hiện mã kho.
// Mã dịch vụ hàng nguy hiểm (nhãn "Dangerous goods (DG)") giữ nguyên.
// Fixture tests/fixtures/home.json: kho warehouse-dg mang mã BC, slug cũ dangerous-goods.

const cards = (page: Page) =>
  page.getByRole('region', { name: /All warehouses|Tất cả các kho/ }).locator('article');

test('trang Kho: thẻ Bình Chánh ghi mã BC, không còn mã kho DG; nhãn dịch vụ DG vẫn hiện', async ({
  page,
}) => {
  await page.goto('/en/warehouse/');
  const card = cards(page).filter({ has: page.locator('a[href$="/dangerous-goods/"]') });
  await expect(card).toHaveCount(1);
  await expect(card.locator('p.tag')).toHaveText(/^BC · /);
  await expect(card.locator('li')).toHaveText(['Dangerous goods (DG)']);
  // Không thẻ nào dùng DG làm mã kho.
  for (const tag of await cards(page).locator('p.tag').allInnerTexts())
    expect(tag).not.toMatch(/^DG\b/);
});

for (const [lang, path, label] of [
  ['EN', '/en/warehouse/dangerous-goods/', 'Dangerous goods (DG)'],
  ['VI', '/kho-bai/dangerous-goods/', 'Hóa chất nguy hiểm (DG)'],
] as const) {
  test(`${lang}: trang kho Bình Chánh ghi mã BC ở dòng nhỏ và ô chọn kho`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main p.tag').first()).toHaveText(/^BC · /);
    const pick = page.locator('#warehouse-pick');
    await expect(pick.locator('a[aria-current="page"]')).toHaveText(/^BC /);
    await expect(pick).not.toContainText(/(^|\s)DG\s/);
    // Nhãn dịch vụ hàng nguy hiểm giữ mã DG.
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  });
}

test('Home: ghim Bình Chánh ghi mã BC', async ({ page }) => {
  await page.goto('/en/');
  await page.waitForLoadState('networkidle');
  const pin = page.getByRole('button', { name: /^Zoom to Dangerous goods/ });
  await expect(pin).toHaveText('BC');
  await pin.click();
  await expect(page.getByText(/^BC Dangerous goods · /)).toBeVisible();
});
