import { expect, test, type Page } from '@playwright/test';

// SPEC R18 mục 9b (Nhi thêm 20/12/2026): form trọn gói hỏi thêm hải quan và kéo container từ cảng.
// Trang báo giá và popup, tiếng Anh và tiếng Việt. /api/lead.php được giả lập.

const T = {
  en: {
    page: '/en/quote/',
    from: '/en/about/',
    card: /All in one/,
    other: /Transport only/,
    change: 'Change service',
    customs: 'Need customs clearance',
    haulage: 'Need container haulage from port to warehouse',
    port: 'Port',
    ports: ['Not sure yet', 'Cát Lái', 'Cái Mép – Thị Vải', 'Hiệp Phước', 'Other'],
    send: 'Send warehouse and transport request',
    fill: {
      cargo: 'Dry food or F&B',
      area: 'Area (m²)',
      months: 'Duration (months)',
      load: /Weight \(kg\) or volume/,
      need: 'Describe your shipment',
      name: 'Full name',
      company: 'Company',
      phone: 'Phone',
      email: 'Work email',
      consent: /I agree that WingX Logistics stores/,
    },
  },
  vi: {
    page: '/bao-gia/',
    from: '/gioi-thieu/',
    card: /Trọn gói/,
    other: /Chỉ vận tải/,
    change: 'Đổi dịch vụ',
    customs: 'Cần làm thủ tục hải quan',
    haulage: 'Cần kéo container từ cảng về kho',
    port: 'Cảng',
    ports: ['Chưa rõ', 'Cát Lái', 'Cái Mép – Thị Vải', 'Hiệp Phước', 'Khác'],
    send: null,
    fill: null,
  },
} as const;

async function mockLead(page: Page) {
  const posted: string[] = [];
  await page.route('**/api/lead.php', async (route) => {
    posted.push(route.request().postData() ?? '');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, ref: 'WX-2026-0042' }),
    });
  });
  return posted;
}

for (const [lang, t] of Object.entries(T)) {
  for (const where of ['trang', 'popup'] as const) {
    test(`${lang} ${where}: trọn gói có hải quan, kéo container; ô cảng hiện khi tick`, async ({
      page,
    }) => {
      if (where === 'trang') {
        await page.goto(t.page);
        await page.waitForLoadState('networkidle');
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
      await expect(scope.locator('form')).toHaveAttribute('novalidate', '');

      await scope.getByLabel(t.card).check();
      const customs = scope.getByLabel(t.customs);
      const haulage = scope.getByLabel(t.haulage);
      const port = scope.getByLabel(t.port, { exact: false }).and(scope.locator('select'));
      await expect(customs).toBeVisible();
      await expect(customs).not.toBeChecked();
      await expect(haulage).not.toBeChecked();
      await expect(port).toBeHidden();

      await haulage.check();
      await expect(port).toBeVisible();
      await expect(port).not.toHaveAttribute('required', '');
      expect(await port.locator('option').allInnerTexts()).toEqual([...t.ports]);
      await haulage.uncheck();
      await expect(port).toBeHidden();

      // Đổi sang dịch vụ khác: không còn các ô này.
      await scope.getByRole('button', { name: t.change }).click();
      await scope.getByLabel(t.other).check();
      await expect(customs).toBeHidden();
      await expect(haulage).toBeHidden();
    });
  }
}

test('gửi trọn gói: các ô mới đi kèm', async ({ page }) => {
  const f = T.en.fill;
  const posted = await mockLead(page);
  await page.goto('/en/quote/?service=all-in-one');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('form')).toHaveAttribute('novalidate', '');
  await page.getByLabel(f.cargo).check();
  await page.getByLabel(f.area).fill('300');
  await page.getByLabel(f.months).fill('12');
  await page.getByLabel(/^LTL/).check();
  await page.getByLabel(f.load).fill('800 kg');
  await page.getByLabel(T.en.customs).check();
  await page.getByLabel(T.en.haulage).check();
  await page.locator('#q-aio_port').selectOption('Cái Mép – Thị Vải');
  await page.getByLabel(f.need).fill('Dry food, two trucks a week to Can Tho.');
  await page.getByLabel(f.name).fill('Tran Thi B');
  await page.getByLabel(f.company).fill('B Trading');
  await page.getByLabel(f.phone).fill('0903 456 218');
  await page.getByLabel(f.email).fill('b@btrading.vn');
  await page.getByLabel(f.consent).check();
  await page.getByRole('button', { name: T.en.send }).click();
  await expect(page.getByText('REFERENCE WX-2026-0042')).toBeVisible();
  expect(posted[0]).toContain('name="aio_customs"\r\n\r\nyes');
  expect(posted[0]).toContain('name="aio_haulage"\r\n\r\nyes');
  expect(posted[0]).toContain('name="aio_port"\r\n\r\nCái Mép – Thị Vải');
});

test('gửi trọn gói không tick: không gửi ô tick, cảng rỗng', async ({ page }) => {
  const f = T.en.fill;
  const posted = await mockLead(page);
  await page.goto('/en/quote/?service=all-in-one');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('form')).toHaveAttribute('novalidate', '');
  await page.getByLabel(f.cargo).check();
  await page.getByLabel(f.area).fill('300');
  await page.getByLabel(f.months).fill('12');
  await page.getByLabel(/^LTL/).check();
  await page.getByLabel(f.load).fill('800 kg');
  await page.getByLabel(f.need).fill('Dry food, two trucks a week to Can Tho.');
  await page.getByLabel(f.name).fill('Tran Thi B');
  await page.getByLabel(f.company).fill('B Trading');
  await page.getByLabel(f.phone).fill('0903 456 218');
  await page.getByLabel(f.email).fill('b@btrading.vn');
  await page.getByLabel(f.consent).check();
  await page.getByRole('button', { name: T.en.send }).click();
  await expect(page.getByText('REFERENCE WX-2026-0042')).toBeVisible();
  expect(posted[0]).not.toContain('name="aio_customs"');
  expect(posted[0]).not.toContain('name="aio_haulage"');
  expect(posted[0]).toContain('name="aio_port"\r\n\r\n\r\n');
});
