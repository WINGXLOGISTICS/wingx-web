import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LEGAL_UPDATED, legalText } from '../../web/src/content/legal';
import { firstUseIssues } from '../../web/src/lib/i18n/glossary';

// SPEC R21: Điều khoản sử dụng, Phản ánh và khiếu nại. Bản dựng ở máy (SITE_ENV=local): chưa có ngày
// đăng thì hiện dòng "bản xem trước" và không index; có ngày thì hiện ngày và vào sitemap.
const live = LEGAL_UPDATED !== null;

const PAGES = [
  {
    path: '/dieu-khoan-su-dung/',
    other: '/en/terms/',
    lang: 'vi',
    h1: 'Điều khoản sử dụng',
    sections: [
      'Về website này',
      'Gửi form báo giá chưa phải là ký hợp đồng',
      'Trách nhiệm và quyền của WingX',
      'Quyền và trách nhiệm của bạn',
      'Kho và xe của đối tác',
      'Nội dung trên website',
      'Luật áp dụng và giải quyết tranh chấp',
      'Thay đổi và liên hệ',
      'Thông tin công ty',
    ],
  },
  {
    path: '/en/terms/',
    other: '/dieu-khoan-su-dung/',
    lang: 'en',
    h1: 'Terms of use',
    sections: [
      'About this website',
      'A quote request is not a contract',
      'Our responsibilities and rights',
      'Your rights and responsibilities',
      'Partner warehouses and trucks',
      'Website content',
      'Governing law and disputes',
      'Changes and questions',
      'Company details',
    ],
  },
  {
    path: '/khieu-nai/',
    other: '/en/complaints/',
    lang: 'vi',
    h1: 'Phản ánh và khiếu nại',
    sections: [
      'Gửi khiếu nại ở đâu',
      'Cần gửi những gì',
      'WingX xử lý thế nào',
      'Thời hạn trả lời và giải quyết',
      'Các cách giải quyết',
      'Nếu bạn chưa đồng ý với kết quả',
    ],
  },
  {
    path: '/en/complaints/',
    other: '/khieu-nai/',
    lang: 'en',
    h1: 'Feedback and complaints',
    sections: [
      'Where to send it',
      'What to include',
      'What we do',
      'How long it takes',
      'Possible solutions',
      'If you disagree with the result',
    ],
  },
] as const;

for (const p of PAGES) {
  test.describe(p.path, () => {
    test('đủ mục, đúng ngôn ngữ, không tràn ngang, không lỗi', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.goto(p.path);
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.h1);
      await expect(page.locator('main').getByRole('heading', { level: 2 })).toHaveText([
        ...p.sections,
      ]);
      expect(await page.locator('main').innerText()).not.toMatch(/\[\[|\]\]|undefined|null|—/);
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
          `${width}px`,
        ).toBeLessThanOrEqual(0);
      }
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
        [],
      );
      expect(errors).toEqual([]);
    });

    test('ngày cập nhật, index và sitemap theo ngày đăng', async ({ page, request }) => {
      await page.goto(p.path);
      const robots = page.locator('meta[name="robots"]');
      const xml = await (await request.get('/sitemap.xml')).text();
      if (live) {
        await expect(page.locator('main').getByRole('note')).toHaveCount(0);
        // Ngoài web thật, cả site không index; trang này không được chặn riêng.
        const own = await robots.evaluateAll((els) => els.map((e) => e.getAttribute('content')));
        await page.goto('/en/about/');
        const site = await robots.evaluateAll((els) => els.map((e) => e.getAttribute('content')));
        expect(own).toEqual(site);
        expect(xml).toContain(`${p.path}</loc>`);
      } else {
        await expect(page.locator('main').getByRole('note')).toHaveText(legalText[p.lang].draft);
        await expect(robots).toHaveAttribute('content', /noindex/);
        expect(xml).not.toContain(`${p.path}</loc>`);
      }
    });

    test('canonical, hreflang hai chiều, tiêu đề và mô tả', async ({ page }) => {
      await page.goto(p.path);
      const [vi, en] = p.lang === 'vi' ? [p.path, p.other] : [p.other, p.path];
      const href = (sel: string) => page.locator(sel).getAttribute('href');
      expect(await href('link[rel="canonical"]')).toMatch(new RegExp(`^https?://[^/]+${p.path}$`));
      expect(await href('link[rel="alternate"][hreflang="vi"]')).toMatch(new RegExp(`${vi}$`));
      expect(await href('link[rel="alternate"][hreflang="en"]')).toMatch(new RegExp(`${en}$`));
      expect(await href('link[rel="alternate"][hreflang="x-default"]')).toMatch(
        new RegExp(`${vi}$`),
      );
      const title = await page.title();
      expect(title).toBe(`${p.h1} | WingX Logistics`);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description!.length).toBeGreaterThan(80);
      expect(description!.length).toBeLessThanOrEqual(160);
    });

    test('nút đổi ngôn ngữ sang đúng trang', async ({ page }) => {
      await page.goto(p.path);
      const to = p.lang === 'vi' ? 'en' : 'vi';
      await page.locator(`a[hreflang="${to}"]:visible`).first().click();
      await expect(page).toHaveURL(new RegExp(`${p.other}$`));
      await expect(page.locator('html')).toHaveAttribute('lang', to);
    });

    test('mọi link nội bộ trong bài mở được, đúng ngôn ngữ, neo có thật', async ({
      page,
      request,
    }, info) => {
      test.skip(info.project.name !== 'desktop', 'một lần là đủ');
      await page.goto(p.path);
      const hrefs = await page
        .locator('main a[href^="/"]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
      expect(hrefs.length).toBeGreaterThan(0);
      for (const href of hrefs) {
        expect(href.startsWith('/en/'), href).toBe(p.lang === 'en');
        const [path, hash] = href.split('#');
        const res = await request.get(path!);
        expect(res.status(), href).toBe(200);
        if (hash) expect(await res.text(), href).toContain(`id="${hash}"`);
      }
    });
  });
}

test('trang tiếng Việt viết đủ từ viết tắt ở lần đầu', async ({ page }) => {
  for (const path of ['/dieu-khoan-su-dung/', '/khieu-nai/']) {
    await page.goto(path);
    expect(firstUseIssues(await page.locator('main').innerText()), path).toEqual([]);
  }
});

test('Thông tin công ty: đủ dòng, không có thông tin cá nhân ngoài tên người đại diện', async ({
  page,
}) => {
  await page.goto('/dieu-khoan-su-dung/');
  const rows = page.locator('#company dt');
  await expect(rows).toHaveText([
    'Tên công ty',
    'Tên tiếng Anh',
    'Người đại diện theo pháp luật',
    'Giấy chứng nhận đăng ký doanh nghiệp',
    'Trụ sở chính',
    'Văn phòng',
    'Giấy phép kinh doanh vận tải',
    'Liên hệ',
  ]);
  const text = await page.locator('#company').innerText();
  expect(text).toContain('0319776319');
  expect(text).toContain('792665629/GPKDVT');
  expect(text.match(/[\w.-]+@[\w.-]+/g)).toEqual(['info@wingx-logistics.vn']);
  // Số căn cước có 12 chữ số.
  expect(text).not.toMatch(/\d{12}/);

  await page.goto('/en/terms/');
  await expect(page.locator('#company dt')).toHaveText([
    'Company',
    'Vietnamese name',
    'Legal representative',
    'Business registration certificate',
    'Head office',
    'Office',
    'Road freight transport licence',
    'Contact',
  ]);
});

test('bảng thời hạn đọc được: điện thoại xếp thành khối có nhãn, máy tính là bảng', async ({
  page,
}, info) => {
  await page.goto('/khieu-nai/');
  const table = page.getByRole('table', { name: 'Thời hạn trả lời và giải quyết' });
  await expect(table.getByRole('columnheader')).toHaveCount(3);
  await expect(table.getByRole('rowheader')).toHaveCount(6);
  const row = table.getByRole('row').filter({ hasText: 'Giao trễ, giao sai địa điểm' });
  await expect(row.getByRole('cell')).toHaveText(['1 ngày làm việc', '3 ngày làm việc']);

  const header = (await row.getByRole('rowheader').boundingBox())!;
  const first = (await row.getByRole('cell').first().boundingBox())!;
  const label = await row
    .getByRole('cell')
    .first()
    .evaluate((e) => getComputedStyle(e, '::before').content);
  if (info.project.name === 'mobile') {
    expect(first.y).toBeGreaterThanOrEqual(header.y + header.height);
    expect(label).toContain('Trả lời lần đầu');
    const box = (await table.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  } else {
    expect(first.x).toBeGreaterThanOrEqual(header.x + header.width - 1);
    expect(label).toBe('none');
  }
});

test('tên form và chủ đề nêu ở trang khiếu nại có thật trên trang Liên hệ', async ({ page }) => {
  for (const [from, contact, form, topic] of [
    ['/khieu-nai/', '/lien-he/', 'Cần hỗ trợ?', 'Hỗ trợ đơn hàng'],
    ['/en/complaints/', '/en/contact/', 'Need help?', 'Order support'],
  ] as const) {
    await page.goto(from);
    const item = page.locator('main li').filter({ hasText: `"${form}"` });
    await expect(item).toContainText(`"${topic}"`);
    await expect(item.getByRole('link')).toHaveAttribute('href', contact);
    await page.goto(contact);
    await expect(page.getByRole('heading', { name: form })).toBeVisible();
    await expect(page.locator('form').getByText(topic, { exact: true })).toHaveCount(1);
  }
});

// SPEC R21 mục 4: giấy phép công khai trên trang Vận tải.
for (const t of [
  {
    path: '/van-tai/',
    title: 'Giấy phép kinh doanh vận tải',
    view: 'Xem bản chụp giấy phép',
    close: 'Đóng',
  },
  {
    path: '/en/transport/',
    title: 'Licensed to carry freight by road',
    view: 'View the licence (in Vietnamese)',
    close: 'Close',
  },
]) {
  test.describe(`giấy phép ${t.path}`, () => {
    test('nằm ngay trên Hỏi đáp, đúng số giấy phép', async ({ page }) => {
      await page.goto(t.path);
      const section = page.locator('#licences');
      await expect(section.getByRole('heading', { level: 2 })).toHaveText([t.title]);
      await expect(section).toContainText('792665629/GPKDVT');
      const next = section.locator('xpath=following-sibling::*[1]');
      await expect(next.locator('details').first()).toBeAttached();
    });

    test('ảnh lớn chỉ tải khi bấm; Esc, nút Đóng và nền đều đóng, trả lại vị trí', async ({
      page,
    }) => {
      const full: string[] = [];
      page.on('request', (r) => r.url().includes('-1100.webp') && full.push(r.url()));
      await page.goto(t.path);
      const section = page.locator('#licences');
      const thumb = section.locator('img[src*="-520.webp"]');
      await expect(thumb).toHaveAttribute('loading', 'lazy');
      await thumb.scrollIntoViewIfNeeded();
      await expect
        .poll(() => thumb.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth))
        .toBe(520);
      expect(full).toEqual([]);

      const button = section.getByRole('link', { name: t.view }).first();
      const dialog = page.getByRole('dialog');
      // Bàn phím: Enter mở, Esc đóng, con trỏ về nút vừa bấm.
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(dialog).toBeVisible();
      const image = dialog.getByRole('img');
      await expect
        .poll(() => image.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth))
        .toBe(1100);
      const box = (await image.boundingBox())!;
      const width = page.viewportSize()!.width;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(button).toBeFocused();

      // Bấm vào ảnh nhỏ cũng mở; nút Đóng.
      await thumb.click();
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: t.close }).click();
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`${t.path}$`));

      // Bấm vào nền tối; điện thoại thì popup kín màn hình, không có nền.
      if (width <= 600) return;
      await button.click();
      await expect(dialog).toBeVisible();
      await page.mouse.click(2, 2);
      await expect(dialog).toBeHidden();
    });

    test('không có lỗi axe khi ảnh đang mở', async ({ page }) => {
      await page.goto(t.path);
      await page.locator('#licences').getByRole('link', { name: t.view }).first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include('#licences').analyze();
      expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
        [],
      );
    });
  });
}

test('giấy phép: tắt JavaScript thì nút mở thẳng file ảnh', async ({ browser, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop', 'một lần là đủ');
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/van-tai/');
  const href = await page
    .locator('#licences')
    .getByRole('link', { name: 'Xem bản chụp giấy phép' })
    .first()
    .getAttribute('href');
  const res = await page.request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/webp');
  await page.close();
});

test('chưa nhắc tới giấy tờ hóa chất, hàng nguy hiểm ở mục giấy phép', async ({ page }) => {
  await page.goto('/van-tai/');
  await expect(page.locator('#licences')).not.toContainText(/hóa chất|nguy hiểm/i);
  await page.goto('/en/transport/');
  await expect(page.locator('#licences')).not.toContainText(/chemical|dangerous/i);
});
