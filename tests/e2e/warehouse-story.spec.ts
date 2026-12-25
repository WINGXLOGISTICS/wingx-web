import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R23: phần giới thiệu riêng và thông số ở trang từng kho. Dữ liệu mẫu: chỉ kho AS có.
const PAGES = [
  {
    path: '/kho-bai/an-suong/',
    title: 'Kho trên Quốc lộ 1, giao vào nội thành hay đi Tây Ninh đều tiện',
    facts: 'Thông tin chính',
    section: 'Xe tải ra vào giờ nào?',
    other: { name: 'kho Long Đức', href: '/kho-bai/long-duc/' },
    more: { label: 'Đọc thêm', href: '/blog/bai-mau-de-test/' },
    spec: 'Tải trọng sàn3 tấn/m²',
    description: /^Kho trên Quốc lộ 1, Quận 12 cũ/,
  },
  {
    path: '/en/warehouse/an-suong/',
    title: 'On National Route 1, handy for inner-city drops and the road to Tay Ninh',
    facts: 'Key facts',
    section: 'When can trucks get in and out?',
    other: { name: 'Long Duc', href: '/en/warehouse/long-duc/' },
    more: { label: 'Read more', href: '/en/blog/sample-post-for-tests/' },
    spec: 'Floor load3 tonnes/m²',
    description: /^Warehouse on National Route 1/,
  },
];
const story = (page: Page) => page.locator('section[aria-labelledby="story"]');

for (const p of PAGES) {
  test(`${p.path}: giới thiệu nằm giữa ảnh và Thông tin chính, có link, có Đọc thêm`, async ({
    page,
  }) => {
    await page.goto(p.path);
    await expect(story(page).getByRole('heading', { level: 2 })).toHaveText(p.title);
    await expect(story(page).getByRole('heading', { level: 3, name: p.section })).toBeVisible();
    const y = async (l: ReturnType<Page['locator']>) => (await l.boundingBox())!.y;
    const top = await y(story(page));
    expect(top).toBeGreaterThan(await y(page.locator('#quote-cta')));
    expect(top).toBeLessThan(await y(page.getByRole('heading', { name: p.facts, exact: true })));

    await expect(story(page).getByRole('link', { name: p.other.name })).toHaveAttribute(
      'href',
      p.other.href,
    );
    const more = story(page).getByRole('navigation', { name: p.more.label });
    await expect(more.getByRole('link')).toHaveAttribute('href', p.more.href);
  });

  test(`${p.path}: thông số kho và mô tả trang`, async ({ page }) => {
    await page.goto(p.path);
    await expect(page.locator('section[aria-labelledby="facts"]')).toContainText(p.spec);
    const content = await page.locator('meta[name="description"]').getAttribute('content');
    expect(content).toMatch(p.description);
    expect(content!.length).toBeLessThanOrEqual(160);
  });

  test(`${p.path}: không tràn ngang, không lỗi axe serious hoặc critical`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(p.path);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => /serious|critical/.test(v.impact ?? ''))).toEqual([]);
  });
}

test('kho chưa có nội dung riêng: không có khối giới thiệu, không có thẻ thông số', async ({
  page,
}) => {
  await page.goto('/kho-bai/long-duc/');
  await expect(story(page)).toHaveCount(0);
  await expect(page.locator('section[aria-labelledby="facts"] dl')).toHaveCount(1);
});
