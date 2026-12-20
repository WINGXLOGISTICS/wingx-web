import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// SPEC R15: trang tuyển dụng. Dữ liệu từ tests/fixtures/home.json (2 vị trí "Open").

const SENIOR = 'Senior Marketing Executive / Marketing Team Lead';

test.describe('/en/careers/', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/careers/');
  });

  test('đầu trang, thẻ kính, nút xem vị trí', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Join WingX and help shape the future of logistics for SMEs.',
    );
    const card = page.getByRole('region', { name: 'Working at WingX' });
    await expect(card).toContainText('Monday to Saturday, 9:00 to 18:00');
    await page.getByRole('link', { name: 'See open roles' }).click();
    await expect(page).toHaveURL(/#jobs$/);
  });

  test('mỗi vị trí Open một thẻ: 3 nhãn, 3 dòng mỗi mục, Apply và link chi tiết', async ({
    page,
  }) => {
    const cards = page.locator('#jobs article');
    await expect(cards).toHaveCount(2);
    const senior = cards.filter({ hasText: SENIOR });
    await expect(senior.locator('[data-chip]')).toHaveText([
      'Full-time',
      '3+ years',
      'Salary negotiable',
    ]);
    await expect(senior.locator('ul').nth(0).locator('li')).toHaveCount(3);
    await expect(senior.locator('ul').nth(1).locator('li')).toHaveCount(3);
    await expect(senior.getByRole('link', { name: 'Apply' })).toHaveAttribute(
      'href',
      '/en/careers/senior-marketing-executive/#apply',
    );
    await expect(senior.getByRole('link', { name: 'Read the full description' })).toHaveAttribute(
      'href',
      '/en/careers/senior-marketing-executive/',
    );
  });

  test('thẻ: 2 cột desktop, 1 cột mobile', async ({ page, isMobile }) => {
    const [a, b] = await page
      .locator('#jobs article')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
    if (isMobile) expect(b!).toBeGreaterThan(a!);
    else expect(b).toBe(a);
  });

  test('dải 5 bước', async ({ page }) => {
    await expect(page.locator('section:has(#steps) ol li')).toHaveCount(5);
  });

  test('không lỗi truy cập nặng', async ({ page }) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => v.id)).toEqual([]);
  });
});

test.describe('/en/careers/<slug>/', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/careers/senior-marketing-executive/');
  });

  test('đầu trang: breadcrumb, tên, nút Apply, ngày đăng', async ({ page }) => {
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Marketing');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(SENIOR);
    await expect(page.getByText('Posted 20 Dec 2026 · Open until filled')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Apply for this role' })).toHaveAttribute(
      'href',
      '#apply',
    );
  });

  test('thân trang đủ mục, thẻ thông tin dính khi cuộn (desktop)', async ({ page, isMobile }) => {
    for (const h of [
      'About the role',
      'What you will do',
      'What you bring',
      'Nice to have',
      'What you get',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible();
    }
    const facts = page.getByRole('complementary', { name: 'Role details' });
    await expect(facts).toContainText('3+ years');
    await expect(facts).toContainText('Negotiable');
    // Nhi thêm 20/12/2026: hình thức làm việc ở thẻ thông tin.
    await expect(facts).toContainText('Work mode');
    await expect(facts).toContainText('Hybrid, 2 days a week from home');
    if (isMobile) return;
    await page.mouse.wheel(0, 900);
    await expect.poll(() => facts.evaluate((e) => e.getBoundingClientRect().top)).toBeLessThan(200);
  });

  test('có mục #apply cuối trang', async ({ page }) => {
    await expect(page.locator('#apply')).toBeAttached();
  });

  test('JobPosting đúng vị trí, không có hạn nộp, không có lương', async ({ page }) => {
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const job = blocks.map((b) => JSON.parse(b)).find((d) => d['@type'] === 'JobPosting');
    expect(job).toMatchObject({
      title: SENIOR,
      datePosted: '2026-12-20',
      employmentType: 'FULL_TIME',
    });
    expect(job).not.toHaveProperty('validThrough');
    expect(job).not.toHaveProperty('baseSalary');
  });

  test('không lỗi truy cập nặng', async ({ page }) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => v.id)).toEqual([]);
  });
});

test('menu chính: Careers ngay trước About us (desktop)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'chỉ desktop');
  await page.goto('/en/');
  const names = await page.locator('header nav a:visible').allTextContents();
  // Nhi đổi 20/12/2026: Tracking, Careers, About us, rồi nút báo giá.
  expect(names.indexOf('Careers')).toBe(names.indexOf('About us') - 1);
  expect(names.indexOf('About us')).toBeLessThan(names.indexOf('Get a quote'));
});

test('About có dòng "We are hiring" khi có vị trí mở', async ({ page }) => {
  await page.goto('/en/about/');
  await expect(page.getByRole('link', { name: 'We are hiring' })).toHaveAttribute(
    'href',
    '/en/careers/',
  );
});

test('dải 5 bước nền sáng, tách khỏi chân trang tối', async ({ page }) => {
  // Nhi đổi 20/12/2026: dải tối dính vào chân trang.
  await page.goto('/en/careers/');
  const band = page.locator('section', { has: page.locator('#steps') });
  await expect(band).not.toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('footer')).toHaveAttribute('data-theme', 'dark');
});

test('khối Why WingX sau Open roles, nền sáng; 5 bước có phone screen', async ({ page }) => {
  // Nhi chọn phương án B nền sáng 20/12/2026: điểm mạnh và quyền lợi tách khỏi khung đầu trang.
  await page.goto('/en/careers/');
  const card = page.getByRole('region', { name: 'Working at WingX' });
  await expect(card).toContainText('Hybrid, 2 days a week from home, flexible hours');
  await expect(card).not.toContainText('Work with the CEO');
  const why = page.getByRole('region', { name: 'Small team, big scope, and room to grow fast.' });
  await expect(why).not.toHaveAttribute('data-theme', 'dark');
  await expect(why.getByRole('listitem')).toHaveCount(5);
  await expect(why).toContainText('Work with the CEO');
  await expect(why).toContainText('12 days');
  // Thứ tự: Open roles → Why WingX → 5 bước.
  const order = await page.evaluate(() =>
    ['jobs', 'why', 'steps'].map((id) => document.getElementById(id)!.getBoundingClientRect().top),
  );
  expect(order).toEqual([...order].sort((a, b) => a - b));
  const steps = page.locator('section', { has: page.locator('#steps') });
  await expect(steps).toContainText('Phone screen');
  await expect(steps).toContainText('Online or at our office');
  await expect(page.locator('#jobs img[src="/icons/wingx-job-light.svg"]').first()).toBeAttached();
});
