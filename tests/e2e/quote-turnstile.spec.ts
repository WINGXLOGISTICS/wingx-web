import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 10: Cloudflare Turnstile trên form báo giá.
// Bản dựng e2e trong CI không có khóa site: form chạy như cũ, không tải script.
// Thử widget: dựng với NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA (khóa thử của Cloudflare)
// rồi chạy e2e với cùng biến; script Cloudflare được giả lập, không gọi mạng.
const KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
const CF = 'https://challenges.cloudflare.com/**';

/** Script giả: vẽ ô ẩn cf-turnstile-response, mỗi lần reset ra mã mới. */
const MOCK_SCRIPT = `
  (() => {
    let n = 0;
    const boxes = {};
    window.__tsCalls = [];
    window.turnstile = {
      render(el, o) {
        window.__tsCalls.push(['render', o.sitekey, o.language]);
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = o['response-field-name'];
        input.value = 'tok-' + (++n);
        el.appendChild(input);
        boxes.w1 = input;
        return 'w1';
      },
      reset(id) { window.__tsCalls.push(['reset', id]); boxes[id].value = 'tok-' + (++n); },
      remove(id) { window.__tsCalls.push(['remove', id]); },
    };
  })();
`;

async function fillWarehouse(page: Page) {
  await page.getByLabel(/Warehouse only/).check();
  await page.getByLabel('Area (m²)').fill('200');
  await page.getByLabel('Duration (months)').fill('6');
  await page.getByLabel('Full name').fill('Tran Thi B');
  await page.getByLabel('Company').fill('B Trading');
  await page.getByLabel('Phone').fill('0903 456 218');
  await page.getByLabel('Work email').fill('b@btrading.vn');
  await page.getByLabel(/I agree that WingX Logistics stores/).check();
}

/** Máy chủ giả: trả lần lượt các câu trả lời, ghi lại thân yêu cầu. */
async function mockLead(page: Page, replies: object[]) {
  const posted: string[] = [];
  await page.route('**/api/lead.php', async (route) => {
    posted.push(route.request().postData() ?? '');
    const body = replies[Math.min(posted.length, replies.length) - 1];
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });
  return posted;
}

async function open(page: Page) {
  await page.goto('/en/quote/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('form')).toHaveAttribute('novalidate', '');
}

test.describe('chưa có khóa site', () => {
  test.skip(KEY !== '', 'bản dựng này có khóa site');

  test('không tải script Cloudflare, form vẫn gửi được', async ({ page }) => {
    const cf: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('challenges.cloudflare.com')) cf.push(r.url());
    });
    const posted = await mockLead(page, [{ ok: true, ref: 'WX-2026-0009' }]);
    await open(page);
    await fillWarehouse(page);
    await expect(page.locator('[data-turnstile]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.getByText('REFERENCE WX-2026-0009')).toBeVisible();
    expect(posted[0]).not.toContain('cf-turnstile-response');
    expect(cf).toEqual([]);
  });

  test('máy chủ từ chối captcha: báo lỗi kèm email', async ({ page }) => {
    await mockLead(page, [{ ok: false, error: 'captcha' }]);
    await open(page);
    await fillWarehouse(page);
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.locator('form [role="alert"]')).toContainText(
      'We could not confirm the security check. Reload the page and send again, or email info@wingx-logistics.vn.',
    );
  });
});

test.describe('có khóa site (script giả)', () => {
  test.skip(KEY === '', 'dựng và chạy với NEXT_PUBLIC_TURNSTILE_SITE_KEY để thử widget');

  test('script chỉ tải khi đã chọn dịch vụ, mã gửi kèm, gửi lỗi thì lấy mã mới', async ({
    page,
  }) => {
    const cf: string[] = [];
    await page.route(CF, async (route) => {
      cf.push(route.request().url());
      await route.fulfill({ status: 200, contentType: 'text/javascript', body: MOCK_SCRIPT });
    });
    const posted = await mockLead(page, [
      { ok: false, error: 'captcha' },
      { ok: true, ref: 'WX-2026-0010' },
    ]);
    await open(page);
    expect(cf).toEqual([]);

    await fillWarehouse(page);
    await expect(page.locator('[data-turnstile] input[name="cf-turnstile-response"]')).toHaveValue(
      'tok-1',
    );
    expect(cf).toEqual(['https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit']);
    expect(
      await page.evaluate(() => (window as never as { __tsCalls: unknown[] }).__tsCalls),
    ).toEqual([['render', KEY, 'en']]);

    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.locator('form [role="alert"]')).toContainText('security check');
    expect(posted[0]).toMatch(/name="cf-turnstile-response"\r\n\r\ntok-1/);

    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page.getByText('REFERENCE WX-2026-0010')).toBeVisible();
    expect(posted[1]).toMatch(/name="cf-turnstile-response"\r\n\r\ntok-2/);
  });
});
