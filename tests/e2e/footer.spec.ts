import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 5, mẫu 1 (Nhi chọn 20/12/2026): chân trang 4 cột, hàng dưới có công ty mẹ và 4 link
// pháp lý (SPEC R21).

const LOCALES = [
  {
    path: '/',
    nav: 'Chân trang',
    headings: ['Dịch vụ', 'Công ty', 'Liên hệ'],
    services: [
      ['Kho bãi', '/kho-bai/'],
      ['Vận tải', '/van-tai/'],
      ['Trọn gói', '/tron-goi/'],
      ['Tra cứu đơn hàng', '/tra-cuu/'],
      ['Nhận báo giá', '/bao-gia/'],
    ],
    company: [
      ['Giới thiệu', '/gioi-thieu/'],
      ['Tuyển dụng', '/tuyen-dung/'],
      ['Blog', '/blog/'],
      ['Liên hệ', '/lien-he/'],
    ],
    contact: [
      'Hotline: 0389001004',
      'info@wingx-logistics.vn',
      'Văn phòng: 22C Đồng Xoài, Phường Tân Bình, Thành phố Hồ Chí Minh, Việt Nam',
      'Mã số thuế: 0319776319',
    ],
    parent: 'WingX Logistics là thương hiệu thuộc Công ty Cổ phần Đầu tư WingX',
    legalName: 'Thông tin pháp lý',
    legal: [
      ['Thông tin công ty', '/dieu-khoan-su-dung/#company'],
      ['Điều khoản sử dụng', '/dieu-khoan-su-dung/'],
      ['Phản ánh và khiếu nại', '/khieu-nai/'],
      ['Chính sách bảo mật', '/chinh-sach-bao-mat/'],
    ],
    social: 'WingX trên mạng xã hội',
  },
  {
    path: '/en/',
    nav: 'Footer',
    headings: ['Services', 'Company', 'Contact'],
    services: [
      ['Warehouse', '/en/warehouse/'],
      ['Transport & Express', '/en/transport/'],
      ['All in one', '/en/all-in-one/'],
      ['Tracking', '/en/tracking/'],
      ['Get a quote', '/en/quote/'],
    ],
    company: [
      ['About us', '/en/about/'],
      ['Careers', '/en/careers/'],
      // Fixture có 1 bài blog tiếng Anh nên có Blog (SPEC R9).
      ['Blog', '/en/blog/'],
      ['Contact', '/en/contact/'],
    ],
    contact: [
      'Hotline: 0389001004',
      'info@wingx-logistics.vn',
      'Office: 22C Dong Xoai, Tan Binh Ward, Ho Chi Minh City, Vietnam',
      'Tax code: 0319776319',
    ],
    parent: 'WingX Logistics is part of WingX Investment Joint Stock Company',
    legalName: 'Legal',
    legal: [
      ['Company details', '/en/terms/#company'],
      ['Terms of use', '/en/terms/'],
      ['Feedback and complaints', '/en/complaints/'],
      ['Privacy policy', '/en/privacy/'],
    ],
    social: 'WingX on social media',
  },
] as const;

async function expectLinks(
  page: Page,
  nav: string,
  col: number,
  expected: readonly (readonly string[])[],
) {
  const links = page
    .locator('footer')
    .getByRole('navigation', { name: nav })
    .locator('[data-footer-col]')
    .nth(col)
    .getByRole('link');
  await expect(links).toHaveText(expected.map(([name]) => name!));
  for (const [i, [, href]] of expected.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', href!);
  }
}

for (const l of LOCALES) {
  test.describe(`chân trang ${l.path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(l.path);
    });

    test('3 cột có tiêu đề, link đúng địa chỉ', async ({ page }) => {
      const footer = page.locator('footer');
      await expect(footer.getByRole('heading')).toHaveText([...l.headings]);
      // Nhi bỏ dòng giới thiệu dưới logo (20/12/2026).
      const brand = footer.locator('[data-footer-brand]');
      await expect(brand.locator('p')).toHaveCount(0);
      // Logo nằm ngay trên nút mạng xã hội, khoảng cách bình thường (không chừa chỗ trống).
      const logo = (await brand.getByRole('img', { name: 'WingX Logistics' }).boundingBox())!;
      const social = (await brand.getByRole('list').boundingBox())!;
      const gap = social.y - (logo.y + logo.height);
      expect(gap).toBeGreaterThanOrEqual(8);
      expect(gap).toBeLessThanOrEqual(24);
      await expectLinks(page, l.nav, 0, l.services);
      await expectLinks(page, l.nav, 1, l.company);
    });

    test('cột liên hệ: hotline, email, văn phòng, mã số thuế', async ({ page }) => {
      const list = page.locator('footer').getByRole('list', { name: l.headings[2] });
      await expect(list.getByRole('listitem')).toHaveText([...l.contact]);
      await expect(list.getByRole('link', { name: 'Hotline: 0389001004' })).toHaveAttribute(
        'href',
        'tel:0389001004',
      );
      await expect(list.getByRole('link', { name: 'info@wingx-logistics.vn' })).toHaveAttribute(
        'href',
        'mailto:info@wingx-logistics.vn',
      );
      // SPEC R24 mục 2: địa chỉ mở hồ sơ WingX trên Google Maps; đủ cao để bấm trên điện thoại.
      const office = list.getByRole('link', { name: l.contact[2] });
      await expect(office).toHaveAttribute(
        'href',
        'https://www.google.com/maps?cid=1234567890123456789',
      );
      expect((await office.boundingBox())!.height).toBeGreaterThanOrEqual(36);
    });

    test('hàng dưới: công ty mẹ, logo WingX Holdings', async ({ page }) => {
      const bottom = page.locator('footer [data-footer-bottom]');
      await expect(bottom).toContainText(l.parent);
      const logo = bottom.getByRole('img', { name: 'WingX Holdings' });
      await expect(logo).toBeVisible();
      expect(await logo.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(
        true,
      );
      const h = (await logo.boundingBox())!.height;
      expect(h).toBeGreaterThanOrEqual(32);
      expect(h).toBeLessThanOrEqual(40);
    });

    // SPEC R21 mục 3. Dựng ở máy nên bản nháp cũng có link (web thật: chỉ khi đã có ngày đăng).
    test('hàng dưới: 4 link pháp lý đúng thứ tự, không trùng, mở được', async ({
      page,
      request,
    }) => {
      const list = page.locator('footer').getByRole('list', { name: l.legalName });
      const links = list.getByRole('link');
      await expect(links).toHaveText(l.legal.map(([name]) => name));
      for (const [i, [, href]] of l.legal.entries()) {
        await expect(links.nth(i)).toHaveAttribute('href', href);
        expect((await request.get(href.split('#')[0]!)).status(), href).toBe(200);
        expect((await links.nth(i).boundingBox())!.height, href).toBeGreaterThanOrEqual(24);
      }
      await expect(page.locator('footer').getByRole('link', { name: l.legal[3][0] })).toHaveCount(
        1,
      );
      await links.first().click();
      await expect(page).toHaveURL(new RegExp(`${l.legal[0][1]}$`));
      await expect(page.locator('#company')).toBeInViewport();
    });

    test('mạng xã hội có icon', async ({ page }) => {
      const social = page.locator('footer').getByRole('list', { name: l.social });
      await expect(social.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
        'href',
        'https://www.linkedin.com/company/wingx-logistics/',
      );
      await expect(social.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
        'href',
        'https://www.facebook.com/wingxlogistics/',
      );
      for (const link of await social.getByRole('link').all()) {
        const icon = link.locator('[data-icon]');
        await expect(icon).toHaveAttribute('aria-hidden', 'true');
        expect((await icon.boundingBox())!.width).toBe(20);
      }
    });

    test('không tràn ngang ở 390, 768, 1440 px', async ({ page }) => {
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        // Ghost X trang trí bị cắt bởi overflow: hidden; chỉ kiểm chữ, link, ảnh nội dung.
        const over = await page
          .locator('footer .wrap')
          .evaluateAll((els) =>
            Math.max(
              ...els.flatMap((w) =>
                [...w.querySelectorAll('a, p, li, img, h2')].map(
                  (e) => e.getBoundingClientRect().right - window.innerWidth,
                ),
              ),
            ),
          );
        expect(over, `${width}px`).toBeLessThanOrEqual(0);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        ).toBeLessThanOrEqual(0);
      }
    });

    test('không có lỗi axe serious hoặc critical', async ({ page }) => {
      const { violations } = await new AxeBuilder({ page }).include('footer').analyze();
      const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => v.id)).toEqual([]);
    });
  });
}

test('không còn giấy phép vận tải và trụ sở chính', async ({ page }) => {
  await page.goto('/en/about/');
  const footer = page.locator('footer');
  await expect(footer).not.toContainText('GPKDVT');
  await expect(footer).not.toContainText('Head office');
  await expect(footer).not.toContainText('An Phu Dong');
  await page.goto('/gioi-thieu/');
  await expect(page.locator('footer')).not.toContainText('Trụ sở chính');
});

// Điện thoại (≤ 800 px): Dịch vụ và Công ty cạnh nhau; cột logo và Liên hệ trải hết chiều ngang.
test('390 px: Dịch vụ và Công ty cùng hàng, hàng dưới xếp dọc', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const footer = page.locator('footer');
  const cols = footer.getByRole('navigation', { name: 'Chân trang' }).locator('[data-footer-col]');
  const svc = (await cols.nth(0).boundingBox())!;
  const co = (await cols.nth(1).boundingBox())!;
  expect(Math.abs(svc.y - co.y)).toBeLessThan(2);
  expect(co.x).toBeGreaterThan(svc.x + svc.width - 1);
  const contact = (await footer.locator('[data-footer-contact]').boundingBox())!;
  expect(contact.y).toBeGreaterThan(svc.y + svc.height - 1);
  const parent = (await footer.locator('[data-footer-bottom] p').boundingBox())!;
  const legal = footer.getByRole('list', { name: 'Thông tin pháp lý' }).getByRole('link');
  const boxes = await legal.evaluateAll((els) =>
    els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y })),
  );
  const parentBottom = parent.y + parent.height;
  expect(boxes[0]!.y).toBeGreaterThan(parentBottom - 1);
  // 2 cột, thẳng hàng với Dịch vụ và Công ty ở trên.
  expect(boxes[0]!.y).toBe(boxes[1]!.y);
  expect(boxes[2]!.y).toBe(boxes[3]!.y);
  expect(Math.abs(boxes[1]!.x - co.x)).toBeLessThan(2);
});

// Rà web (20/12/2026): ở 390 px vùng bấm Hotline chồng lên email; logo WingX Holdings bị bóp.
test('390 px: link liên hệ cao ít nhất 24 px, không chồng nhau; logo Holdings giữ tỉ lệ', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    const list = page.locator('footer [data-footer-contact] ul');
    const hotline = (await list.locator('a[href^="tel:"]').boundingBox())!;
    const email = (await list.locator('a[href^="mailto:"]').boundingBox())!;
    expect(hotline.height).toBeGreaterThanOrEqual(24);
    expect(email.height).toBeGreaterThanOrEqual(24);
    const overlapY =
      Math.min(hotline.y + hotline.height, email.y + email.height) - Math.max(hotline.y, email.y);
    const overlapX =
      Math.min(hotline.x + hotline.width, email.x + email.width) - Math.max(hotline.x, email.x);
    expect(overlapX > 0 && overlapY > 0, 'hotline và email chồng nhau').toBe(false);
    const { violations } = await new AxeBuilder({ page })
      .include('footer')
      .withRules(['target-size'])
      .analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    const logo = page.locator('footer').getByRole('img', { name: 'WingX Holdings' });
    const box = (await logo.boundingBox())!;
    expect(Math.abs(box.width / box.height - 159 / 64)).toBeLessThan(0.05);
  }
});

// SPEC R18 mục 1, 5: logo to hơn; mẫu 1 không cao hơn chân trang trước R18 (379 px ở 1440 px).
test('logo to hơn, đầu trang không cao thêm, chân trang không cao quá bản cũ', async ({
  page,
}, info) => {
  await page.goto('/en/about/');
  const mobile = info.project.name === 'mobile';
  const logo = (await page.locator('header img[alt="WingX Logistics"]').boundingBox())!;
  expect(Math.round(logo.height)).toBe(mobile ? 34 : 40);
  expect((await page.locator('header').first().boundingBox())!.height).toBeLessThanOrEqual(96 + 8);
  const footerLogo = (await page.locator('footer img[alt="WingX Logistics"]').boundingBox())!;
  expect(Math.round(footerLogo.height)).toBe(mobile ? 34 : 40);
  if (!mobile) {
    expect((await page.locator('footer').boundingBox())!.height).toBeLessThanOrEqual(379);
  }
});
