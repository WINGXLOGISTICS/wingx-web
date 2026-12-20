import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 8, 9: nút báo giá mở popup ngay trên trang, đúng form; trang báo giá ẩn khối chọn.

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Get a quote' });
const checked = (page: Page) => dialog(page).locator('input[name="service"]:checked');

async function ready(page: Page) {
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).locator('form')).toHaveAttribute('novalidate', '');
}

test('đầu trang: popup mở bước chọn dịch vụ, Esc đóng và trả focus, khóa cuộn trang', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/about/');
  if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  const cta = page
    .locator('header')
    .getByRole('link', { name: 'Get a quote' })
    .filter({ visible: true });
  await cta.click();
  await ready(page);
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(dialog(page).getByRole('group', { name: 'What do you need?' })).toBeVisible();
  await expect(checked(page)).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
  if (isMobile) {
    const box = (await dialog(page).boundingBox())!;
    expect(Math.round(box.width)).toBe(390);
    expect(Math.round(box.height)).toBe(844);
  }

  // Chọn dịch vụ: khối chọn ẩn, còn dòng "Service: … Change service".
  await dialog(page)
    .getByLabel(/Warehouse only/)
    .check();
  await expect(dialog(page).getByRole('group', { name: 'What do you need?' })).toBeHidden();
  await expect(dialog(page).getByText('Service: Warehouse only')).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Change service' }).click();
  await expect(dialog(page).getByRole('group', { name: 'What do you need?' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  // Mobile: menu đã đóng nên nút không còn hiện; trả focus chỉ kiểm ở desktop.
  if (!isMobile) await expect(cta).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('trang kho: form Kho, chọn sẵn kho đang xem; nút Close đóng', async ({ page }) => {
  await page.goto('/en/warehouse/an-suong/');
  await page.getByRole('link', { name: 'Get a quote for this warehouse' }).first().click();
  await ready(page);
  await expect(checked(page)).toHaveValue('warehouse');
  await expect(dialog(page).locator('[name="wh_warehouse"]')).toHaveValue('an-suong');
  await expect(dialog(page).getByRole('group', { name: 'What do you need?' })).toBeHidden();
  await expect(dialog(page).getByRole('combobox', { name: /^Rent by/ })).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(dialog(page)).toBeHidden();
});

test('trang Vận tải: form Vận tải với dịch vụ của tab đang xem', async ({ page }) => {
  await page.goto('/en/transport/');
  await page.getByRole('link', { name: 'Get a full container quote' }).click();
  await ready(page);
  await expect(checked(page)).toHaveValue('transport');
  await expect(dialog(page).locator('#q-tr-FCL')).toBeChecked();
  await expect(dialog(page).locator('#q-tr-LCL')).not.toBeChecked();
});

test('gửi trong popup: lời cảm ơn hiện trong popup', async ({ page }) => {
  await page.route('**/api/lead.php', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '{"ok":true,"ref":"WX-2026-0042"}',
    }),
  );
  await page.goto('/en/warehouse/an-suong/');
  await page.getByRole('link', { name: 'Get a quote for this warehouse' }).first().click();
  await ready(page);
  const d = dialog(page);
  await d.getByLabel('Area (m²)').fill('200');
  await d.getByLabel('Duration (months)').fill('6');
  await d.getByLabel('Full name').fill('Tran Thi B');
  await d.getByLabel('Company').fill('B Trading');
  await d.getByLabel('Phone').fill('0903 456 218');
  await d.getByLabel('Work email').fill('b@btrading.vn');
  await d.getByLabel(/I agree that WingX Logistics stores/).check();
  await d.getByRole('button', { name: 'Send request' }).click();
  await expect(d.getByText('REFERENCE WX-2026-0042')).toBeVisible();
  await expect(page).toHaveURL(/\/warehouse\/an-suong\/$/);
});

test('bản Việt: popup tiếng Việt, nút Đóng', async ({ page }) => {
  await page.goto('/van-tai/');
  await page.locator('main a[href*="service=transport"]').first().click();
  const d = page.getByRole('dialog', { name: 'Nhận báo giá' });
  await expect(d).toBeVisible();
  await expect(d.getByText('Dịch vụ: Chỉ vận tải')).toBeVisible();
  await expect(d.getByRole('button', { name: 'Đổi dịch vụ' })).toBeVisible();
  await d.getByRole('button', { name: 'Đóng' }).click();
  await expect(d).toBeHidden();
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('nút vẫn là link tới trang báo giá có ?service=', async ({ page }) => {
    await page.goto('/en/all-in-one/');
    const plan = page.locator('article', {
      has: page.getByRole('heading', { name: 'Warehouse + transport' }),
    });
    await plan.getByRole('link', { name: 'Get a quote' }).click();
    await expect(page).toHaveURL(/\/quote\/\?service=warehouse-transport$/);
  });
});

test.describe('trang báo giá', () => {
  test('?service= vào thẳng form, có link Đổi dịch vụ; không mở popup', async ({ page }) => {
    await page.goto('/en/quote/?service=transport');
    await expect(page.locator('form')).toHaveAttribute('novalidate', '');
    await expect(page.getByRole('group', { name: 'What do you need?' })).toBeHidden();
    await expect(page.getByText('Service: Transport only')).toBeVisible();
    await page.getByRole('button', { name: 'Change service' }).click();
    await expect(page.getByLabel(/Transport only/)).toBeFocused();
    await page.getByLabel(/Warehouse only/).check();
    await expect(page.getByRole('combobox', { name: /^Rent by/ })).toBeVisible();
    // Nút đầu trang trên chính trang báo giá: không mở popup.
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

// SPEC R18 mục 9a (Nhi thêm 20/12/2026): thẻ chọn dịch vụ dạng danh sách, 3 thẻ cao bằng nhau.
const LISTS = {
  en: {
    page: '/en/quote/',
    from: '/en/about/',
    group: 'What do you need?',
    cards: {
      'Warehouse only': ['Rent by m²', 'Rent by pallet'],
      'Transport only': [
        'FCL – Full container load',
        'LCL – Less than container load',
        'FTL – Full truckload',
        'LTL – Less than truckload',
      ],
      'All in one': [
        'Warehouse + transport',
        'Customs clearance',
        'Container haulage from port to warehouse',
        'One contract, one invoice',
      ],
    },
  },
  vi: {
    page: '/bao-gia/',
    from: '/gioi-thieu/',
    group: 'Bạn cần dịch vụ nào?',
    cards: {
      'Chỉ thuê kho': ['Thuê theo m²', 'Thuê theo pallet'],
      'Chỉ vận tải': [
        'FCL – Hàng nguyên container',
        'LCL – Hàng lẻ ghép container',
        'FTL – Thuê nguyên xe tải',
        'LTL – Hàng lẻ ghép xe',
      ],
      'Trọn gói': [
        'Kho + vận tải',
        'Thủ tục hải quan',
        'Kéo container từ cảng về kho',
        'Một hợp đồng, một hóa đơn',
      ],
    },
  },
} as const;

for (const [lang, t] of Object.entries(LISTS)) {
  for (const where of ['trang', 'popup'] as const) {
    test(`${lang} ${where}: thẻ chọn dịch vụ là danh sách, cao bằng nhau`, async ({
      page,
      isMobile,
    }) => {
      if (where === 'trang') {
        await page.goto(t.page);
      } else {
        await page.goto(t.from);
        await page.waitForLoadState('networkidle');
        await page.evaluate((p) => {
          const a = [...document.querySelectorAll('a')].find((x) => x.getAttribute('href') === p);
          a!.click();
        }, t.page);
        await expect(page.getByRole('dialog')).toBeVisible();
      }
      const scope = where === 'popup' ? page.getByRole('dialog') : page.locator('main');
      const group = scope.getByRole('group', { name: t.group });
      await expect(group).toBeVisible();
      const boxes = [];
      for (const [name, items] of Object.entries(t.cards)) {
        const card = group.locator('label', { hasText: name });
        await expect(card.getByRole('listitem')).toHaveText([...items]);
        boxes.push({
          card: (await card.boundingBox())!,
          list: (await card.getByRole('list').boundingBox())!,
        });
      }
      if (!isMobile) {
        // 1440 px: 3 thẻ trên một hàng, cao bằng nhau, danh sách thẳng hàng ở trên.
        expect(new Set(boxes.map((b) => Math.round(b.card.height))).size).toBe(1);
        expect(new Set(boxes.map((b) => Math.round(b.list.y))).size).toBe(1);
      }
    });
  }
}
