import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R16 mục 5: nút chia sẻ chữ ở đầu bài và cuối bài, không tải script bên thứ ba.

const PAGE = '/blog/sample-post-for-tests/';
const POST = /\/blog\/sample-post-for-tests\/$/;

const rows = (page: Page) => ({
  top: page.getByRole('region', { name: 'Share this post (top)' }),
  bottom: page.getByRole('region', { name: 'Share this post', exact: true }),
});

/** Link bài bên trong link chia sẻ, kèm UTM. */
function sharedUrl(href: string, param: string) {
  const inner = new URL(new URL(href).searchParams.get(param)!);
  return { path: inner.origin + inner.pathname, utm: Object.fromEntries(inner.searchParams) };
}

test.describe('nút chia sẻ', () => {
  test.beforeEach(async ({ page }) => {
    // Umami giả ghi lại sự kiện (như analytics.spec.ts).
    await page.addInitScript(() => {
      const w = window as unknown as { __calls: unknown[]; umami: unknown };
      w.__calls = [];
      w.umami = { track: (...a: unknown[]) => w.__calls.push(a) };
    });
    await page.goto(PAGE);
    await page.waitForLoadState('networkidle');
  });

  test('có ở đầu bài (sau dòng thông tin) và cuối bài (sau Nguồn), đủ 4 nút chữ', async ({
    page,
  }) => {
    const { top, bottom } = rows(page);
    for (const row of [top, bottom]) {
      for (const name of ['Facebook', 'LinkedIn', 'Zalo', 'Copy link'])
        await expect(
          row.getByRole(name.endsWith('link') || name === 'Zalo' ? 'button' : 'link', { name }),
        ).toBeVisible();
      await expect(row.locator('img, svg')).toHaveCount(0);
    }
    await expect(bottom.getByRole('heading', { name: 'Share this post' })).toBeVisible();
    const sources = await page.getByRole('heading', { name: 'Sources' }).boundingBox();
    const end = await bottom.boundingBox();
    expect(sources && end && end.y > sources.y).toBe(true);
  });

  test('Facebook, LinkedIn: mở tab mới, link bài có UTM đúng ở cả hai chỗ', async ({ page }) => {
    for (const row of Object.values(rows(page))) {
      const fb = row.getByRole('link', { name: 'Facebook' });
      await expect(fb).toHaveAttribute('target', '_blank');
      const f = sharedUrl((await fb.getAttribute('href'))!, 'u');
      expect(f.path).toMatch(POST);
      expect(f.utm).toEqual({
        utm_source: 'facebook',
        utm_medium: 'social',
        utm_campaign: 'blog-share',
      });
      const li = sharedUrl(
        (await row.getByRole('link', { name: 'LinkedIn' }).getAttribute('href'))!,
        'url',
      );
      expect(li.path).toMatch(POST);
      expect(li.utm.utm_source).toBe('linkedin');
    }
  });

  test('Copy link: chép địa chỉ gọn không UTM, báo đã sao chép, gửi blog_share', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const { bottom } = rows(page);
    await bottom.getByRole('button', { name: 'Copy link' }).click();
    await expect(bottom.getByRole('status')).toHaveText('Link copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(POST);
    const calls = await page.evaluate(() => (window as unknown as { __calls: unknown[] }).__calls);
    expect(calls).toContainEqual([
      'blog_share',
      { network: 'copy', place: 'bottom', slug: 'sample-post-for-tests' },
    ]);
  });

  test('ZALO_OA_ID trống: không tải script Zalo hay bất kỳ script bên thứ ba nào', async ({
    page,
  }) => {
    const srcs = await page
      .locator('script[src]')
      .evaluateAll((els) => els.map((e) => (e as HTMLScriptElement).src));
    const origin = new URL(page.url()).origin;
    expect(srcs.filter((s) => !s.startsWith(origin))).toEqual([]);
  });

  test('axe không có lỗi serious, critical', async ({ page }) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => v.id)).toEqual([]);
  });
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('chỉ còn Facebook, LinkedIn; ẩn Zalo và Copy link', async ({ page }) => {
    await page.goto(PAGE);
    const { top } = rows(page);
    await expect(top.getByRole('link', { name: 'Facebook' })).toBeVisible();
    await expect(top.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Zalo|Copy link/ })).toHaveCount(0);
  });
});

// SPEC R14: bản Việt cùng component, chữ tiếng Việt.
test('/vi/: hai hàng nút có tên tiếng Việt', async ({ page }) => {
  await page.goto('/vi/blog/bai-mau-de-test/');
  await expect(page.getByRole('region', { name: 'Chia sẻ bài này (đầu bài)' })).toBeVisible();
  const bottom = page.getByRole('region', { name: 'Chia sẻ bài này', exact: true });
  await expect(bottom.getByRole('button', { name: 'Sao chép link' })).toBeVisible();
});
