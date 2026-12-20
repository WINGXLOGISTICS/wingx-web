import { expect, test, type Page } from '@playwright/test';
import { aboutText } from '../../web/src/content/about';
import { pagePath, type PageKey } from '../../web/src/lib/i18n/routes';

// Rà sau phát hành R18 (Nhi báo 20/12/2026, iPhone 390 px): ở /en/about/ khối giá trị 2 cột làm
// tiêu đề "Accountable", "Transparent" tràn ra ngoài thẻ. Kiểm mọi lưới thẻ trên các trang chính:
// không thẻ nào (và tiêu đề trong thẻ) có nội dung rộng hơn chính nó.

/** Thẻ (con của lưới) hoặc tiêu đề trong thẻ có nội dung rộng hơn khung, kèm chữ để dễ đọc lỗi. */
async function overflowingCards(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const bad: string[] = [];
    const scrolls = (el: Element) => /auto|scroll/.test(getComputedStyle(el).overflowX);
    for (const grid of document.querySelectorAll('main *')) {
      if (getComputedStyle(grid).display !== 'grid' || grid.children.length < 2) continue;
      for (const card of grid.children) {
        if (!(card instanceof HTMLElement) || card.offsetParent === null || scrolls(card)) continue;
        for (const el of [card, ...card.querySelectorAll('h2, h3, h4')]) {
          if (el.scrollWidth > el.clientWidth + 1)
            bad.push(`${el.tagName} "${(el.textContent ?? '').trim().slice(0, 40)}"`);
        }
      }
    }
    return bad;
  });
}

const PAGES: PageKey[] = ['home', 'warehouse', 'allInOne', 'about', 'careers', 'blog', 'quote'];

for (const width of [390, 360]) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const l of ['vi', 'en'] as const) {
      for (const key of PAGES) {
        const url = pagePath(key, l);
        test(`${url}: không thẻ nào tràn nội dung`, async ({ page }, info) => {
          test.skip(info.project.name !== 'mobile', 'đã đặt bề rộng riêng, chỉ chạy một lần');
          await page.goto(url);
          await page.waitForLoadState('networkidle');
          expect(await overflowingCards(page)).toEqual([]);
        });
      }

      test(`${pagePath('about', l)}: khối giá trị 1 cột`, async ({ page }, info) => {
        test.skip(info.project.name !== 'mobile', 'đã đặt bề rộng riêng, chỉ chạy một lần');
        await page.goto(pagePath('about', l));
        const section = page
          .locator('section')
          .filter({ has: page.getByRole('heading', { name: aboutText[l].values.title }) });
        const cards = section.locator('li');
        await expect(cards).toHaveCount(4);
        const lefts = await cards.evaluateAll((els) =>
          els.map((e) => Math.round(e.getBoundingClientRect().left)),
        );
        expect(new Set(lefts).size).toBe(1);
      });
    }
  });
}
