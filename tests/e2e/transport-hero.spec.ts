import { expect, test } from '@playwright/test';
import { firstUseIssues, SHORT_FIRST_USE } from '../../web/src/lib/i18n/glossary';

// SPEC R18 mục 26: đầu trang Vận tải là câu ngắn, danh sách 4 dịch vụ, rồi câu mời báo giá.
// Bản Việt dùng ngoại lệ danh sách ngắn (R14 mục 8): "FCL – hàng nguyên container".

const cases = [
  {
    path: '/van-tai/',
    intro: 'Một đội vận tải lo cả tuyến Bắc – Nam lẫn khu vực phía Nam:',
    items: [
      'FCL – hàng nguyên container',
      'LCL – hàng lẻ ghép container',
      'FTL – thuê nguyên xe',
      'LTL – hàng lẻ ghép xe',
    ],
    outro: 'Gửi tuyến đường, WingX báo giá qua email.',
    cta: 'Nhận báo giá vận tải',
    more: 'Xem tất cả dịch vụ',
  },
  {
    path: '/en/transport/',
    intro: 'One transport team for NorthâSouth routes and across southern Vietnam:',
    items: [
      'FCL – full container',
      'LCL – shared container',
      'FTL – full truck',
      'LTL – shared truck',
    ],
    outro: 'Send your route and get a price by email.',
    cta: 'Get a transport quote',
    more: 'See all services',
  },
];

for (const c of cases) {
  test(`${c.path}: giới thiệu dạng danh sách, nút giữ nguyên`, async ({ page }) => {
    await page.goto(c.path);
    const hero = page.locator('section').filter({ has: page.getByRole('heading', { level: 1 }) });
    await expect(hero.getByText(c.intro, { exact: true })).toBeVisible();
    const list = hero.getByRole('list', { name: c.intro, exact: true });
    await expect(list.getByRole('listitem')).toHaveText(c.items);
    await expect(hero.getByText(c.outro, { exact: true })).toBeVisible();
    const cta = hero.getByRole('link', { name: c.cta, exact: true });
    await expect(cta).toHaveAttribute('href', /service=transport/);
    await expect(hero.getByRole('link', { name: c.more })).toHaveAttribute('href', '#services');
  });
}

test('/van-tai/: lần đầu mỗi thuật ngữ trên trang là dạng ngắn trong danh sách', async ({
  page,
}) => {
  await page.goto('/van-tai/');
  const text = await page.locator('main').innerText();
  expect(firstUseIssues(text, SHORT_FIRST_USE['transport.hero'])).toEqual([]);
  // Không còn bản viết đủ dài một dòng ở đầu trang.
  expect(text).not.toContain('Full Container Load');
});
