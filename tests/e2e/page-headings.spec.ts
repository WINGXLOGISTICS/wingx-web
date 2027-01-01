import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { firstUseIssues } from '../../web/src/lib/i18n/glossary';
import { pagePath, warehousePath } from '../../web/src/lib/i18n/routes';
// @ts-expect-error: file .mjs không có kiểu
import { HEADINGS, INTROS } from '../../scripts/r25-headings.mjs';

// SPEC R25: dòng lớn đầu trang nói rõ dịch vụ và khu vực. Dữ liệu mẫu: kho Sóng Thần 3 chưa có
// `pageHeading` nên giữ "Kho Sóng Thần 3" (vi-pages.spec.ts, warehouse-r18.spec.ts).
type Pair = { en: string; vi: string };
const headings = HEADINGS as Record<string, Pair>;
const SLUGS = {
  AS: 'an-suong',
  DG: 'dangerous-goods',
  HP: 'hiep-phuoc',
  ST1: 'song-than-1',
  LD: 'long-duc',
};

const TEXT = {
  vi: {
    home: 'Giao hàng đa kênh – Thiết kế riêng cho bạn, quản lý trên một nền tảng',
    lead: 'Một kho, một tồn kho, giao cho mọi kênh bán',
    offer: 'Cho thuê kho bãi, vận tải và thủ tục hải quan tại TP.HCM và Đồng Nai',
    warehouse: 'Cho thuê kho bãi tại TP.HCM và Đồng Nai, diện tích vừa đúng nhu cầu',
    transport: 'Vận tải hàng hóa từ TP.HCM: nguyên container, hàng lẻ, nguyên xe, ghép xe',
  },
  en: {
    home: 'Omni-channel Delivery – Tailored for you, run on one platform',
    lead: 'One warehouse. One inventory. Every sales channel.',
    offer: 'Warehouses for rent, transport and customs clearance in Ho Chi Minh City and Dong Nai',
    warehouse: 'Warehouses for rent in Ho Chi Minh City and Dong Nai, sized to what you store',
    transport:
      'Freight transport from Ho Chi Minh City: full or shared containers, full or shared trucks',
  },
};

for (const l of ['vi', 'en'] as const) {
  const pages = [
    { path: pagePath('home', l), h1: TEXT[l].home },
    { path: pagePath('warehouse', l), h1: TEXT[l].warehouse },
    { path: pagePath('transport', l), h1: TEXT[l].transport },
    ...Object.entries(SLUGS).map(([code, slug]) => ({
      path: warehousePath(slug, l),
      h1: headings[code]![l],
    })),
  ];
  for (const p of pages) {
    test(`${p.path}: một H1 đúng chữ, không tràn ngang, không lỗi axe`, async ({ page }) => {
      await page.goto(p.path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(p.h1);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over).toBeLessThanOrEqual(0);
      // Chỉ phần đầu trang, chỗ R25 sửa. Cả trang đã có ở các test riêng từng trang.
      const { violations } = await new AxeBuilder({ page }).include(':has(> h1)').analyze();
      expect(violations.filter((v) => /serious|critical/.test(v.impact ?? ''))).toEqual([]);
    });
  }

  test(`trang chủ (${l}): dòng nói rõ dịch vụ ngay dưới câu "một kho"`, async ({ page }) => {
    await page.goto(pagePath('home', l));
    const { lead, offer } = TEXT[l];
    const line = page.getByText(offer, { exact: true });
    await expect(line).toBeVisible();
    const above = await page.getByText(lead, { exact: true }).boundingBox();
    expect((await line.boundingBox())!.y).toBeGreaterThan(above!.y);
  });

  test(`Long Đức (${l}): câu mở đầu ngay dưới dòng lớn, câu giá vẫn còn`, async ({ page }) => {
    await page.goto(warehousePath('long-duc', l));
    await expect(page.locator('h1 + p')).toHaveText((INTROS as Record<string, Pair>).LD![l]);
    await expect(page.locator('h1 + p + p')).toContainText(/VND\/m²|đồng\/m²/);
    const title = l === 'vi' ? 'Kho Long Duc' : 'Long Duc Warehouse';
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(title);
  });
}

test('Long Đức bản Việt: CFS viết đủ một lần, ở câu mở đầu', async ({ page }) => {
  await page.goto(warehousePath('long-duc', 'vi'));
  const text = await page.locator('main').innerText();
  const below = text.slice(text.indexOf(headings.LD!.vi) + headings.LD!.vi.length);
  expect(firstUseIssues(below)).not.toContain('CFS');
  expect(below.split('CFS (Container Freight Station').length - 1).toBe(1);
});
