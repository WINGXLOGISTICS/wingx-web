import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// SPEC R16 mục 5 (Nhi đổi 20/12/2026): câu mời và icon từng kênh ở đầu bài và cuối bài; bấm icon mở
// popup xem trước (ảnh og:image, tiêu đề, mô tả, link, nút sao chép) rồi mới tới nút "Share on <kênh>".
// Không tải script bên thứ ba.

const PAGE = '/en/blog/sample-post-for-tests/';
const POST = /\/en\/blog\/sample-post-for-tests\/$/;
const ICONS = ['Share on Facebook', 'Share on LinkedIn', 'Share on Zalo', 'Copy link'];

const rows = (page: Page) => ({
  top: page.getByRole('region', { name: 'Share this article (top)' }),
  bottom: page.getByRole('region', { name: 'Share this article', exact: true }),
});

/** Link bài bên trong link chia sẻ, kèm UTM. */
function sharedUrl(href: string, param: string) {
  const inner = new URL(new URL(href).searchParams.get(param)!);
  return { path: inner.origin + inner.pathname, utm: Object.fromEntries(inner.searchParams) };
}

const calls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __calls: unknown[] }).__calls);

test.describe('khung chia sẻ', () => {
  test.beforeEach(async ({ page, context }) => {
    // Umami giả ghi lại sự kiện (như analytics.spec.ts). Trang chia sẻ thật không được mở trong test.
    await page.addInitScript(() => {
      const w = window as unknown as { __calls: unknown[]; umami: unknown };
      w.__calls = [];
      w.umami = { track: (...a: unknown[]) => w.__calls.push(a) };
    });
    await context.route(/facebook\.com|linkedin\.com/, (r) => r.fulfill({ body: 'ok' }));
    await page.goto(PAGE);
    await page.waitForLoadState('networkidle');
  });

  test('đầu bài (sau dòng thông tin) và cuối bài (sau Nguồn): câu mời và 4 icon', async ({
    page,
  }) => {
    const { top, bottom } = rows(page);
    await expect(top.getByText('Share this article', { exact: true })).toBeVisible();
    await expect(bottom.getByRole('heading', { name: 'Share this article' })).toBeVisible();
    for (const row of [top, bottom]) {
      for (const name of ICONS) {
        const icon = row.getByRole(
          name.includes('Facebook') || name.includes('LinkedIn') ? 'link' : 'button',
          { name },
        );
        await expect(icon).toBeVisible();
        await expect(icon).toHaveAttribute('aria-haspopup', 'dialog');
        await expect(icon.locator('svg')).toHaveCount(1);
      }
    }
    const sources = await page.getByRole('heading', { name: 'Sources' }).boundingBox();
    const end = await bottom.boundingBox();
    expect(sources && end && end.y > sources.y).toBe(true);
  });

  test('bấm icon Facebook: popup xem trước, rồi nút Share on Facebook mở trang chia sẻ có UTM', async ({
    page,
  }) => {
    const { top } = rows(page);
    await top.getByRole('link', { name: 'Share on Facebook' }).click();
    const dialog = page.getByRole('dialog', { name: 'Share on Facebook' });
    await expect(dialog).toBeVisible();
    // Ảnh og:image của bài, tiêu đề, mô tả, link gọn không UTM.
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(new URL(og!).pathname).toBe(
      new URL((await dialog.locator('img').getAttribute('src'))!, page.url()).pathname,
    );
    await expect(dialog).toContainText(
      'Sample post for tests: preparing warehouse space before Tet',
    );
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    await expect(dialog).toContainText(description!);
    await expect(dialog.getByRole('textbox', { name: 'Article link' })).toHaveValue(POST);
    await expect(dialog.getByRole('button', { name: 'Copy link' })).toBeVisible();

    const go = dialog.getByRole('link', { name: 'Share on Facebook' });
    await expect(go).toHaveAttribute('target', '_blank');
    const f = sharedUrl((await go.getAttribute('href'))!, 'u');
    expect(f.path).toMatch(POST);
    expect(f.utm).toEqual({
      utm_source: 'facebook',
      utm_medium: 'social',
      utm_campaign: 'blog-share',
    });
    const tab = page.context().waitForEvent('page');
    await go.click();
    await (await tab).close();
    await expect(dialog).toBeHidden();
    expect(await calls(page)).toContainEqual([
      'blog_share',
      { network: 'facebook', place: 'top', slug: 'sample-post-for-tests' },
    ]);
  });

  test('LinkedIn: nút trong popup dẫn tới trang chia sẻ LinkedIn có UTM', async ({ page }) => {
    await rows(page).bottom.getByRole('link', { name: 'Share on LinkedIn' }).click();
    const go = page.getByRole('dialog').getByRole('link', { name: 'Share on LinkedIn' });
    const li = sharedUrl((await go.getAttribute('href'))!, 'url');
    expect(li.path).toMatch(POST);
    expect(li.utm.utm_source).toBe('linkedin');
  });

  test('Esc và nút Close đóng popup, focus trở lại icon; Tab chỉ đi trong popup', async ({
    page,
  }) => {
    const icon = rows(page).bottom.getByRole('button', { name: 'Copy link' });
    await icon.click();
    const dialog = page.getByRole('dialog', { name: 'Copy the article link' });
    await expect(dialog).toBeVisible();
    // Đi hết các phần tử bằng Tab (cả hai chiều) mà focus vẫn ở trong popup.
    for (const key of [
      'Tab',
      'Tab',
      'Tab',
      'Tab',
      'Shift+Tab',
      'Shift+Tab',
      'Shift+Tab',
      'Shift+Tab',
    ]) {
      await page.keyboard.press(key);
      expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(icon).toBeFocused();

    await icon.click();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expect(icon).toBeFocused();
  });

  test('sao chép link trong popup: chép địa chỉ gọn không UTM, báo đã sao chép, gửi blog_share', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await rows(page).bottom.getByRole('button', { name: 'Copy link' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Copy link' }).click();
    await expect(dialog.getByRole('status')).toHaveText('Link copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(POST);
    expect(await calls(page)).toContainEqual([
      'blog_share',
      { network: 'copy', place: 'bottom', slug: 'sample-post-for-tests' },
    ]);
  });

  test('ZALO_OA_ID trống: không tải script Zalo hay bất kỳ script bên thứ ba nào', async ({
    page,
  }) => {
    await rows(page).top.getByRole('button', { name: 'Share on Zalo' }).click();
    await expect(
      page.getByRole('dialog').getByRole('button', { name: 'Share on Zalo' }),
    ).toBeVisible();
    const srcs = await page
      .locator('script[src]')
      .evaluateAll((els) => els.map((e) => (e as HTMLScriptElement).src));
    const origin = new URL(page.url()).origin;
    expect(srcs.filter((s) => !s.startsWith(origin))).toEqual([]);
  });

  test('axe không có lỗi serious, critical (cả khi mở popup)', async ({ page }) => {
    const serious = async () =>
      (await new AxeBuilder({ page }).analyze()).violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => v.id);
    expect(await serious()).toEqual([]);
    await rows(page).top.getByRole('link', { name: 'Share on Facebook' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await serious()).toEqual([]);
  });

  test('popup vừa màn hình, không cuộn ngang', async ({ page }) => {
    await rows(page).top.getByRole('link', { name: 'Share on LinkedIn' }).click();
    const box = await page.getByRole('dialog').boundingBox();
    const vw = page.viewportSize()!.width;
    expect(box && box.x >= 0 && box.x + box.width <= vw).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
  });
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('icon Facebook, LinkedIn là link thẳng tới trang chia sẻ; ẩn Zalo và sao chép', async ({
    page,
  }) => {
    await page.goto(PAGE);
    const { top } = rows(page);
    const fb = top.getByRole('link', { name: 'Share on Facebook' });
    await expect(fb).toHaveAttribute(
      'href',
      /^https:\/\/www\.facebook\.com\/sharer\/sharer\.php\?u=/,
    );
    await expect(top.getByRole('link', { name: 'Share on LinkedIn' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.linkedin\.com\/sharing\//,
    );
    await expect(page.getByRole('button', { name: /Zalo|Copy link/ })).toHaveCount(0);
  });
});

// SPEC R14: bản Việt cùng component, chữ tiếng Việt.
test('/: câu mời, icon và popup có chữ tiếng Việt', async ({ page }) => {
  await page.goto('/blog/bai-mau-de-test/');
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('region', { name: 'Chia sẻ bài viết này (đầu bài)' })).toBeVisible();
  const bottom = page.getByRole('region', { name: 'Chia sẻ bài viết này', exact: true });
  await bottom.getByRole('link', { name: 'Chia sẻ lên Facebook' }).click();
  const dialog = page.getByRole('dialog', { name: 'Chia sẻ lên Facebook' });
  await expect(dialog.getByRole('textbox', { name: 'Link bài viết' })).toHaveValue(
    /[^n]\/blog\/bai-mau-de-test\/$/,
  );
  await expect(dialog.getByRole('button', { name: 'Sao chép link' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Chia sẻ lên Facebook' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Đóng' }).click();
  await expect(dialog).toBeHidden();
});
