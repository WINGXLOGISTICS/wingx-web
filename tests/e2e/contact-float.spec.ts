import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 4: nút liên hệ nổi ở cạnh phải, xổ dọc Zalo, Email, LinkedIn, Facebook.

const toggle = (page: Page) => page.getByRole('button', { name: 'Contact WingX' });
const menu = (page: Page) => page.getByRole('list', { name: 'Contact WingX' });

test('mở bằng chuột: 4 kênh, link đúng; Esc đóng và trả focus', async ({ page }) => {
  await page.goto('/en/about/');
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(menu(page).getByRole('link')).toHaveCount(0);
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
  const links = menu(page).getByRole('link');
  await expect(links).toHaveCount(4);
  for (const [i, name] of ['Zalo', 'Email', 'LinkedIn', 'Facebook'].entries()) {
    await expect(links.nth(i)).toHaveAccessibleName(name);
  }
  await expect(links.nth(0)).toHaveAttribute('href', 'https://zalo.me/2893928297919693138');
  await expect(links.nth(1)).toHaveAttribute('href', 'mailto:info@wingx-logistics.vn');
  await expect(links.nth(2)).toHaveAttribute(
    'href',
    'https://www.linkedin.com/company/wingx-logistics/',
  );
  await expect(links.nth(3)).toHaveAttribute('href', 'https://www.facebook.com/wingxlogistics/');
  await page.keyboard.press('Escape');
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle(page)).toBeFocused();
});

test('bấm ra ngoài thì đóng', async ({ page }) => {
  await page.goto('/en/about/');
  await toggle(page).click();
  await page.mouse.click(10, 300);
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
});

test('bàn phím: Enter mở, Tab đi qua các kênh, Tab ra ngoài thì đóng', async ({ page }) => {
  await page.goto('/en/about/');
  await toggle(page).focus();
  await page.keyboard.press('Enter');
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(menu(page).getByRole('link', { name: 'Zalo' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(menu(page).getByRole('link', { name: 'Facebook' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false');
});

test('luôn hiện khi cuộn; nằm ở cạnh phải', async ({ page }) => {
  await page.goto('/en/about/');
  await page.mouse.wheel(0, 2000);
  await expect(toggle(page)).toBeInViewport();
  const box = (await toggle(page).boundingBox())!;
  const vw = page.viewportSize()!.width;
  expect(vw - (box.x + box.width)).toBeLessThanOrEqual(24);
});

test('ẩn khi có popup đang mở', async ({ page }) => {
  await page.goto('/en/about/');
  await expect(toggle(page)).toBeVisible();
  await page.evaluate(() => document.documentElement.setAttribute('data-modal-open', ''));
  await expect(toggle(page)).toBeHidden();
  await page.evaluate(() => document.documentElement.removeAttribute('data-modal-open'));
  await expect(toggle(page)).toBeVisible();
  await page.evaluate(() => {
    const d = document.createElement('dialog');
    d.textContent = 'x';
    document.body.append(d);
    d.showModal();
  });
  await expect(toggle(page)).toBeHidden();
});

test('không che nút gửi form báo giá', async ({ page }) => {
  await page.goto('/en/quote/?service=warehouse');
  const submit = page.locator('form [type="submit"]').first();
  await submit.scrollIntoViewIfNeeded();
  const s = (await submit.boundingBox())!;
  const t = await toggle(page).boundingBox();
  const overlap =
    !!t &&
    (await toggle(page).isVisible()) &&
    t.x < s.x + s.width &&
    t.x + t.width > s.x &&
    t.y < s.y + s.height &&
    t.y + t.height > s.y;
  expect(overlap).toBe(false);
});

test('bấm kênh trong nút nổi: contact_click với place=float', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __calls: unknown[]; umami: unknown };
    w.__calls = [];
    w.umami = { track: (...a: unknown[]) => w.__calls.push(a) };
  });
  await page.goto('/en/about/');
  await toggle(page).click();
  await menu(page)
    .getByRole('link', { name: 'Zalo' })
    .evaluate((a) => {
      a.addEventListener('click', (e) => e.preventDefault());
      (a as HTMLElement).click();
    });
  const calls = await page.evaluate(() => (window as unknown as { __calls: unknown[] }).__calls);
  expect(calls).toContainEqual(['contact_click', { channel: 'zalo', place: 'float' }]);
});

test('bản Việt: nhãn tiếng Việt', async ({ page }) => {
  await page.goto('/gioi-thieu/');
  await expect(page.getByRole('button', { name: 'Liên hệ WingX' })).toBeVisible();
});

test('không có lỗi axe serious hoặc critical khi mở', async ({ page }) => {
  await page.goto('/en/about/');
  await toggle(page).click();
  const { violations } = await new AxeBuilder({ page })
    .include('[data-contact-place="float"]')
    .analyze();
  const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => v.id)).toEqual([]);
});

// SPEC R18 mục 2, 4: nút nổi không đè nút đổi ngôn ngữ gọn, nút ba gạch, hay menu đang mở.
for (const width of [390, 768, 1080]) {
  test(`${width} px: không đè nút ngôn ngữ, nút ba gạch và menu`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'đổi khổ màn hình trong một project là đủ');
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/en/about/');
    const float = (await toggle(page).boundingBox())!;
    const burger = page.getByRole('button', { name: 'Menu' });
    const targets = [burger, page.locator('header [hreflang]:visible').first()];
    for (const t of targets) {
      const b = (await t.boundingBox())!;
      const overlap =
        float.x < b.x + b.width &&
        float.x + float.width > b.x &&
        float.y < b.y + b.height &&
        float.y + float.height > b.y;
      expect(overlap).toBe(false);
    }
    await burger.click();
    // Mọi link trong menu bấm được: điểm giữa link thuộc về chính link, không bị nút nổi che.
    for (const link of await page.locator('#mobile-menu a').all()) {
      await link.scrollIntoViewIfNeeded();
      const hit = await link.evaluate((a) => {
        const r = a.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!el && a.contains(el);
      });
      expect(hit).toBe(true);
    }
  });
}

// Nhi đổi 20/12/2026 (SPEC R18 mục 4): nút dùng icon chat (bóng thoại có 3 chấm) thay icon điện thoại.
test('nút dùng icon chat, không còn icon điện thoại', async ({ page }) => {
  await page.goto('/');
  const icon = page
    .getByRole('button', { name: 'Liên hệ WingX' })
    .locator('span[aria-hidden="true"]');
  await expect(icon).toHaveAttribute('style', /wingx-chat-white\.svg/);
  const res = await page.request.get('/icons/wingx-chat-white.svg');
  expect(res.status()).toBe(200);
});
