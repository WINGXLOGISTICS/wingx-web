import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { faqText } from '../../web/src/content/faq';
import { firstUseIssues, SHORT_FIRST_USE } from '../../web/src/lib/i18n/glossary';
import { pagePath, type PageKey } from '../../web/src/lib/i18n/routes';

// SPEC R20 mục 2: hỏi đáp trên trang Kho bãi, Vận tải, Trọn gói, cả hai ngôn ngữ.
const PAGES = [
  ['warehouse', 'warehouse', 6],
  ['transport', 'transport', 5],
  ['allInOne', 'allInOne', 6],
] as const satisfies readonly (readonly [
  PageKey,
  'warehouse' | 'transport' | 'allInOne',
  number,
])[];

for (const locale of ['vi', 'en'] as const) {
  for (const [key, faq, count] of PAGES) {
    const path = pagePath(key, locale);
    const title = faqText[locale][faq].title;

    test(`${path}: câu trả lời nằm sẵn trong HTML`, async ({ request }) => {
      const html = await (await request.get(path)).text();
      const main = html.slice(0, html.indexOf('</main>'));
      const answers = [
        ...main.matchAll(/<details[^>]*><summary>.*?<\/summary><p[^>]*>(.*?)<\/p>/g),
      ];
      expect(answers).toHaveLength(count);
      for (const [, a] of answers) expect(a!.length).toBeGreaterThan(60);
    });

    test(`${path}: bấm câu hỏi thì mở câu trả lời, không lỗi axe`, async ({ page }) => {
      await page.goto(path);
      const section = page.getByRole('region', { name: title });
      await expect(section.locator('details')).toHaveCount(count);
      const first = section.locator('details').first();
      await expect(first.locator('p')).toBeHidden();
      await first.locator('summary').click();
      await expect(first.locator('p')).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include('#faq').analyze();
      expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
        [],
      );
      // Không tràn ngang.
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    });
  }
}

// SPEC R20 mục 5: kho nào cũng thuê từ 3 tháng.
test('không trang nào còn ghi thuê từ 1 tháng', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  for (const p of paths.filter((x) => !x.includes('/blog/'))) {
    const html = (await (await request.get(p)).text()).replace(/<!-- -->/g, '');
    expect(html, p).not.toMatch(/(from|từ) 1 (month|tháng)|1-month minimum/i);
  }
});

test('Vận tải bản Việt: từ viết tắt trong hỏi đáp đã được viết đủ ở phần trên', async ({
  page,
}) => {
  await page.goto(pagePath('transport', 'vi'));
  await page.locator('details').evaluateAll((all) => {
    for (const d of all) (d as HTMLDetailsElement).open = true;
  });
  const text = await page.locator('main').innerText();
  expect(firstUseIssues(text, SHORT_FIRST_USE['transport.hero'])).toEqual([]);
});
