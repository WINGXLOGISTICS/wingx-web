import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 4, mục 3 và 4: menu mobile, menu "Our services", dải ảnh có nút.

test.describe('menu mobile', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(!isMobile, 'chỉ mobile');
    await page.goto('/en/about/');
  });

  test('nút ba gạch có tên Menu, 44 px; mở thì thành Close, có Home đầu danh sách', async ({
    page,
  }) => {
    const header = page.locator('header');
    const btn = header.getByRole('button', { name: 'Menu' });
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toHaveAttribute('aria-controls', 'mobile-menu');
    await expect(btn).not.toContainText('Menu');
    await expect(btn.locator('svg')).toBeVisible();
    const box = await btn.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await btn.click();
    const close = header.getByRole('button', { name: 'Close' });
    await expect(close).toHaveAttribute('aria-expanded', 'true');
    const links = header.locator('#mobile-menu a');
    await expect(links.first()).toHaveText('Home');
    await expect(links.first()).toHaveAttribute('href', '/en/');
  });

  test('đầu trang chỉ có logo và nút menu; Get a quote nằm trong menu', async ({ page }) => {
    const header = page.locator('header');
    await expect(header.getByRole('link', { name: 'Get a quote' })).toBeHidden();
    await header.getByRole('button', { name: 'Menu' }).click();
    const cta = header.locator('#mobile-menu').getByRole('link', { name: 'Get a quote' });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', '/en/quote/');
    await expect(cta).toHaveCSS('background-color', 'rgb(196, 58, 14)');
    const [panel, link] = await Promise.all([
      header.locator('#mobile-menu').boundingBox(),
      cta.boundingBox(),
    ]);
    // Rộng hết khung menu (trừ lề trong).
    expect(link!.width).toBeGreaterThan(panel!.width - 24);
  });

  test('chạm ra ngoài thì đóng', async ({ page }) => {
    const header = page.locator('header');
    await header.getByRole('button', { name: 'Menu' }).click();
    await expect(header.getByRole('button', { name: 'Close' })).toBeVisible();
    await page.mouse.click(200, 600);
    await expect(header.getByRole('link', { name: 'Tracking' })).toBeHidden();
    await expect(header.getByRole('button', { name: 'Menu' })).toBeVisible();
  });

  test('Esc thì đóng và trả focus về nút', async ({ page }) => {
    const header = page.locator('header');
    await header.getByRole('button', { name: 'Menu' }).click();
    await expect(header.getByRole('button', { name: 'Close' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(header.getByRole('link', { name: 'Tracking' })).toBeHidden();
    await expect(header.getByRole('button', { name: 'Menu' })).toBeFocused();
  });

  test('bản Việt: nút Menu, đóng là Đóng, có Nhận báo giá trong menu', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('header');
    await expect(header.getByRole('link', { name: 'Nhận báo giá' })).toBeHidden();
    await header.getByRole('button', { name: 'Menu' }).click();
    await expect(header.getByRole('button', { name: 'Đóng' })).toBeVisible();
    await expect(
      header.locator('#mobile-menu').getByRole('link', { name: 'Nhận báo giá' }),
    ).toBeVisible();
  });
});

test.describe('đầu trang desktop giữ nguyên', () => {
  test('có Get a quote, không có nút menu', async ({ page, isMobile }) => {
    test.skip(isMobile, 'chỉ desktop');
    await page.goto('/en/about/');
    const header = page.locator('header');
    await expect(header.getByRole('link', { name: 'Get a quote' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Menu' })).toBeHidden();
  });
});

// Lỗi 20/12/2026: bản Việt ở 901 đến 1050 px, "Tra cứu đơn hàng", "Tuyển dụng", "Giới thiệu",
// "Nhận báo giá" xuống 2 dòng. Từ 1080 px trở xuống dùng nút ba gạch (cả hai ngôn ngữ).
test.describe('đầu trang không xuống dòng (901 đến 1440 px)', () => {
  test.skip(({ isMobile }) => isMobile, 'đổi khổ màn hình trên dự án desktop');

  for (const path of ['/en/', '/']) {
    for (const width of [901, 960, 1024, 1050, 1080, 1081, 1100, 1280, 1440]) {
      test(`${path} ở ${width} px: mỗi link và nút đầu trang một dòng, logo không bị co`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const r = await page.evaluate(() => {
          const header = document.querySelector('header')!;
          const wrapped: string[] = [];
          for (const el of header.querySelectorAll<HTMLElement>('a, button')) {
            if (!el.offsetParent || !el.innerText.trim()) continue;
            // Đỉnh của từng dòng chữ (chỉ chữ, không tính icon): hai dòng thì có hai đỉnh khác nhau.
            const tops: number[] = [];
            const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            for (let n = walk.nextNode(); n; n = walk.nextNode()) {
              if (!n.textContent?.trim()) continue;
              // Chữ chỉ dành cho máy đọc màn hình (khung 1 px) không tính.
              if ((n.parentElement?.getBoundingClientRect().width ?? 0) <= 1) continue;
              const range = document.createRange();
              range.selectNodeContents(n);
              for (const rect of range.getClientRects()) if (rect.width > 0) tops.push(rect.top);
            }
            if (tops.length && Math.max(...tops) - Math.min(...tops) > 4)
              wrapped.push(el.innerText.replace(/\s+/g, ' ').trim());
          }
          const bar = header.querySelector('nav')!;
          const logo = header.querySelector('nav a img, nav a svg') as Element;
          return {
            wrapped,
            overflow: bar.scrollWidth - bar.clientWidth,
            logoWidth: logo.getBoundingClientRect().width,
          };
        });
        expect(r.wrapped).toEqual([]);
        expect(r.overflow).toBeLessThanOrEqual(0);
        expect(r.logoWidth).toBeGreaterThan(70); // logo cao 30 px, rộng khoảng 74 px
      });
    }
  }

  test('1024 px: nút ba gạch, menu có nút báo giá; 1081 px: link đầy đủ', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/');
    const header = page.locator('header');
    const btn = header.getByRole('button', { name: 'Menu' });
    await expect(btn).toBeVisible();
    await expect(header.getByRole('link', { name: 'Tra cứu đơn hàng' })).toBeHidden();
    await btn.click();
    await expect(
      page.locator('#mobile-menu').getByRole('link', { name: 'Nhận báo giá' }),
    ).toBeVisible();
    await page.setViewportSize({ width: 1081, height: 800 });
    await expect(btn).toBeHidden();
    await expect(header.getByRole('link', { name: 'Tra cứu đơn hàng' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Nhận báo giá' })).toBeVisible();
  });
});

test.describe('menu Our services (desktop)', () => {
  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, 'chỉ desktop');
    await page.goto('/en/about/');
  });

  test('aria-expanded đổi khi mở, Esc đóng và trả focus', async ({ page }) => {
    const btn = page.getByRole('button', { name: 'Our services' });
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await btn.focus();
    await page.keyboard.press('Enter');
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    const first = page.locator('header').getByRole('link', { name: 'Warehouse', exact: true });
    await expect(first).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toBeFocused();
    await expect(first).toBeHidden();
  });
});

test.describe('dải ảnh Walk through every warehouse', () => {
  test('desktop: nút mũi tên cuộn mỗi lần một ảnh, chữ gợi ý không có SCROLL SIDEWAYS', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'chỉ desktop');
    await page.goto('/en/warehouse/');
    const car = page.getByRole('region', { name: 'All warehouses' });
    const prev = page.getByRole('button', { name: 'Previous warehouse' });
    const next = page.getByRole('button', { name: 'Next warehouse' });
    await expect(page.getByText(/^\d+ WAREHOUSES$/)).toBeVisible();
    await expect(page.getByText(/SCROLL SIDEWAYS/)).toBeHidden();
    await expect(prev).toBeDisabled();
    await next.click();
    await expect.poll(() => car.evaluate((el) => el.scrollLeft)).toBeGreaterThan(200);
    await expect(prev).toBeEnabled();
    // Bấm tới cuối: nút Next mờ đi, dải đã cuộn hết.
    for (let i = 0; i < 10 && (await next.isEnabled()); i++) {
      await next.click();
      await page.waitForTimeout(100);
    }
    await expect(next).toBeDisabled();
    expect(
      await car.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft),
    ).toBeLessThan(3);
  });

  test('mobile: không có nút, giữ chữ SCROLL SIDEWAYS', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'chỉ mobile');
    await page.goto('/en/warehouse/');
    await expect(page.getByText(/SCROLL SIDEWAYS/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next warehouse' })).toBeHidden();
  });
});

// SPEC R18 mục 2 (Nhi thêm 20/12/2026): đến 1080 px, nút đổi ngôn ngữ nằm ngoài menu, cạnh nút ba
// gạch; một chạm sang ngôn ngữ kia; hiện cờ và mã của ngôn ngữ sẽ chuyển sang. Menu không còn nút này.
test.describe('nút đổi ngôn ngữ cạnh nút ba gạch', () => {
  for (const width of [390, 768, 1080]) {
    test(`${width} px: bản Việt có nút "EN" ngoài menu, bấm sang bản Anh rồi quay lại`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/kho-bai/');
      const header = page.locator('header');
      const toEn = header.getByRole('link', { name: 'Switch to English' });
      await expect(toEn).toBeVisible();
      await expect(toEn.locator('span:not(.visually-hidden)').last()).toHaveText('EN');
      const box = await toEn.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await header.getByRole('button', { name: 'Menu' }).click();
      await expect(page.locator('#mobile-menu [data-lang-switch]')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await toEn.click();
      await expect(page).toHaveURL(/\/en\/warehouse\/$/);
      const toVi = page.locator('header').getByRole('link', { name: 'Chuyển sang tiếng Việt' });
      await expect(toVi.locator('span:not(.visually-hidden)').last()).toHaveText('VI');
      await toVi.click();
      await expect(page).toHaveURL(/\/kho-bai\/$/);
    });
  }

  test('1081 px trở lên: không có nút gọn, chỉ có cờ cạnh nút báo giá', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'đổi khổ màn hình trên dự án desktop');
    await page.setViewportSize({ width: 1081, height: 800 });
    await page.goto('/kho-bai/');
    await expect(page.getByRole('link', { name: 'Switch to English' })).toBeHidden();
    await expect(page.locator('header [data-lang-switch]:visible')).toHaveCount(1);
  });
});
