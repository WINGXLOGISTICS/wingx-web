import { expect, test, type ElementHandle, type Locator, type Page } from '@playwright/test';

// Giữ đúng phần tử đã chọn (thanh báo giá dính đáy có thể hiện hoặc ẩn khi cuộn).
type Target = ElementHandle<Node>;

// SPEC R18 mục 4: ở điện thoại nút liên hệ nổi không che bảng, ô form, nút gửi, nút chính.
// Mỗi mục tiêu được cuộn tới góc dưới phải màn hình; lúc đó nút nổi phải ẩn hoặc không đè lên nó.

const float = (page: Page) => page.locator('[data-contact-place="float"]');
const toggle = (page: Page) => float(page).locator('button[aria-controls]');

test.skip(({ isMobile }) => !isMobile, 'khổ 390 px (project mobile)');

/** Cuộn để đáy mục tiêu nằm sát đáy màn hình, đợi 2 khung hình cho nút nổi kịp tính lại. */
async function scrollToBottom(t: Target) {
  await t.evaluate(async (el) => {
    const r = (el as Element).getBoundingClientRect();
    window.scrollBy(0, r.bottom - (window.innerHeight - 24));
    for (let i = 0; i < 3; i++) await new Promise((ok) => requestAnimationFrame(ok));
  });
}

/** true nếu nút nổi đang hiện và đè lên mục tiêu. */
async function covers(page: Page, t: Target) {
  const target = await t.evaluate((el) => {
    const r = (el as Element).getBoundingClientRect();
    return { l: r.left, r: r.right, t: r.top, b: r.bottom };
  });
  return toggle(page).evaluate((btn, x) => {
    const cs = getComputedStyle(btn.closest('[data-contact-place="float"]')!);
    if (cs.visibility === 'hidden' || cs.opacity === '0') return false;
    const r = btn.getBoundingClientRect();
    return r.left < x.r && r.right > x.l && r.top < x.b && r.bottom > x.t;
  }, target);
}

async function expectNoCover(page: Page, targets: Target[]) {
  expect(targets.length).toBeGreaterThan(0);
  for (const t of targets) {
    await scrollToBottom(t);
    const label = await t.evaluate((el) => (el as Element).outerHTML.slice(0, 80));
    expect(await covers(page, t), label).toBe(false);
  }
}

/** Cuộn tới cuối trang, hoặc để phần tử `center` nằm giữa màn hình. */
async function scrollTo(page: Page, center?: string) {
  await page.evaluate(async (sel) => {
    if (sel) document.querySelector(sel)?.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, document.documentElement.scrollHeight);
    for (let i = 0; i < 3; i++) await new Promise((ok) => requestAnimationFrame(ok));
  }, center);
}

/**
 * Ở cuối trang nút không đè link chân trang (chân trang chừa chỗ). Hết thứ cần tránh bên dưới thì
 * nút hiện lại: ở cuối trang, hoặc ở chỗ `clear` (trang kho: thanh báo giá dính đáy hiện ở cuối
 * trang, nút nổi ẩn sau thanh đó; thanh ẩn khi nút báo giá trong trang đang hiện).
 */
async function expectBack(page: Page, clear?: string) {
  await scrollTo(page);
  for (const link of await handles(page.locator('footer a:visible'))) {
    expect(await covers(page, link)).toBe(false);
  }
  if (clear) await scrollTo(page, clear);
  await expect(toggle(page)).toBeVisible();
}

const FORM = 'main table, main input:visible, main select:visible, main textarea:visible';
const handles = (l: Locator): Promise<Target[]> => l.elementHandles();
const generic = (page: Page) =>
  handles(page.locator(`${FORM}, main [type="submit"]:visible, main a.btn:visible`));

test('Home: bản đồ đã chọn ghim, thẻ kho, nút phóng to và nút chính', async ({ page }) => {
  await page.goto('/en/');
  const pin = page.getByRole('button', { name: /Zoom to Long Duc/ });
  await pin.click();
  await expect(page.getByRole('link', { name: 'View warehouse', exact: true })).toBeVisible();
  const map = page.getByRole('button', { name: 'Show the whole map' }).locator('xpath=../..');
  const targets = [
    ...(await handles(map.locator('a:visible, button:visible'))),
    ...(await generic(page)),
  ];
  await expectNoCover(page, targets);
  await expectBack(page);
});

test('trang kho: khoảng cách và nút chính', async ({ page }) => {
  await page.goto('/en/warehouse/dangerous-goods/');
  const dist = page.getByRole('region', { name: 'Distance to ports and airports' });
  await expectNoCover(page, [...(await handles(dist.locator('li'))), ...(await generic(page))]);
  await expectBack(page, '#quote-cta');
});

for (const path of ['/bao-gia/?service=warehouse', '/en/quote/?service=warehouse']) {
  test(`${path}: ô form, chọn dịch vụ, nút gửi`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('form [type="submit"]')).toBeVisible();
    const radios = await handles(page.locator('main label:visible'));
    await expectNoCover(page, [...(await generic(page)), ...radios]);
    await expectBack(page);
  });
}

for (const path of ['/lien-he/', '/en/contact/']) {
  test(`${path}: form liên hệ`, async ({ page }) => {
    const res = await page.goto(path);
    test.skip(res?.status() === 404, 'trang Liên hệ chưa có (PR #190)');
    await expectNoCover(page, await generic(page));
    await expectBack(page);
  });
}

test('ẩn khi có thứ cần tránh bên dưới; giữ hiện khi đang focus hoặc menu đang mở', async ({
  page,
}) => {
  await page.goto('/en/about/');
  await expect(toggle(page)).toBeVisible();
  const block = () =>
    page.evaluate(() => {
      const d = document.createElement('div');
      d.id = 'avoid';
      d.setAttribute('data-float-avoid', '');
      d.style.cssText =
        'position:fixed;right:0;bottom:0;width:120px;height:120px;pointer-events:none';
      document.body.append(d);
    });
  const unblock = () => page.evaluate(() => document.getElementById('avoid')?.remove());

  await block();
  await expect(toggle(page)).toBeHidden();
  await unblock();
  await expect(toggle(page)).toBeVisible();

  await toggle(page).focus();
  await block();
  await expect(toggle(page)).toBeVisible();
  await unblock();

  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
  await block();
  await expect(toggle(page)).toBeVisible();
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
});

test('nút gọn 48 × 48 px', async ({ page }) => {
  await page.goto('/en/about/');
  const box = (await toggle(page).boundingBox())!;
  expect(box.width).toBe(48);
  expect(box.height).toBe(48);
});
