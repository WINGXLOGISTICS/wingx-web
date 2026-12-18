import { expect, test } from '@playwright/test';

// SPEC R8 Đợt 1, mục 3: từ giá trị trên thẻ lật không tràn thẻ ở mọi bề rộng.

test.skip(({ viewport }) => (viewport?.width ?? 0) < 1000, 'tự đổi bề rộng, chạy một lần');

for (const width of [375, 768, 1024, 1280, 1440]) {
  test(`từ giá trị không tràn thẻ ở ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const section = page.locator('section', {
      has: page.getByRole('heading', { name: 'Every promise has proof on the back.' }),
    });
    // Mặt trước mỗi thẻ: button > mặt xoay > mặt trước > [hàng trên, từ giá trị].
    const words = section.locator('button[aria-pressed] > div > div:first-child > div:last-child');
    await expect(words).toHaveCount(4);
    const sizes = await words.evaluateAll((els) =>
      els.map((el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        const text = r.getBoundingClientRect().width;
        const box = el.getBoundingClientRect().width;
        return { word: el.textContent, text, box, font: parseFloat(getComputedStyle(el).fontSize) };
      }),
    );
    for (const s of sizes) {
      expect(s.text, `${s.word} ở ${width}px`).toBeLessThanOrEqual(s.box + 0.5);
      expect(s.font).toBeGreaterThanOrEqual(20);
      expect(s.font).toBeLessThanOrEqual(31);
    }
  });
}

// Nhi yêu cầu 18/12/2026: 4 thẻ chung một dải nền, mỗi thẻ là một phần liên tiếp.
test('4 thẻ dùng chung một dải nền', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const section = page.locator('section', {
    has: page.getByRole('heading', { name: 'Every promise has proof on the back.' }),
  });
  const fronts = section.locator('button[aria-pressed] > div > div:first-child');
  const bg = await fronts.evaluateAll((els) =>
    els.map((el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { size: cs.backgroundSize, x: cs.backgroundPositionX, left: r.left, width: r.width };
    }),
  );
  expect(bg).toHaveLength(4);
  // Cùng kích thước nền: 4 thẻ + 3 khe (khe thật giữa thẻ là 12px).
  expect(new Set(bg.map((b) => b.size)).size).toBe(1);
  expect(bg[0]!.size).toContain('400%');
  expect(bg[1]!.left - (bg[0]!.left + bg[0]!.width)).toBeCloseTo(12, 0);
  // Thẻ thứ i lấy phần thứ i của dải: vị trí 0%, 33.3%, 66.7%, 100%.
  expect(bg.map((b) => Math.round(parseFloat(b.x)))).toEqual([0, 33, 67, 100]);
});

// SPEC R8 Đợt 4, mục 5: gợi ý lật thẻ, thẻ thấp hơn trên mobile.
test('có dòng gợi ý lật thẻ theo loại màn hình', async ({ page, isMobile }) => {
  await page.goto('/');
  const hint = isMobile ? 'Tap a card to see the proof' : 'Click a card to see the proof';
  const other = isMobile ? 'Click a card to see the proof' : 'Tap a card to see the proof';
  await expect(page.getByText(hint, { exact: true })).toBeVisible();
  await expect(page.getByText(other, { exact: true })).toBeHidden();
});

test('mobile: thẻ cao khoảng 1/3 màn hình, mặt sau không tràn chữ', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'chỉ mobile');
  await page.goto('/');
  const cards = page.getByRole('button', { name: /^(Fair|Accountable|Caring|Transparent):/ });
  const vh = page.viewportSize()?.height ?? 844;
  for (let i = 0; i < 4; i++) {
    const box = await cards.nth(i).boundingBox();
    expect(box?.height ?? 999).toBeLessThanOrEqual(vh * 0.36);
    await cards.nth(i).click();
  }
  // Đo chiều cao tự nhiên của mặt sau (bản sao không giới hạn chiều cao) so với thẻ.
  const fits = await page
    .locator('[aria-pressed="true"] > div > div:last-child')
    .evaluateAll((els) =>
      els.map((e) => {
        const box = e.getBoundingClientRect();
        const c = e.cloneNode(true) as HTMLElement;
        Object.assign(c.style, { position: 'static', height: 'auto', transform: 'none' });
        c.style.width = `${box.width}px`;
        document.body.appendChild(c);
        const need = c.offsetHeight;
        c.remove();
        return need <= box.height + 0.5;
      }),
    );
  expect(fits).toEqual([true, true, true, true]);
});
