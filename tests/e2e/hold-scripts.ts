import type { Page } from '@playwright/test';

/** Mạng chậm: giữ mọi file JavaScript lại cho tới khi gọi hàm trả về. Gọi trước page.goto. */
export async function holdScripts(page: Page) {
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/*.js', async (route) => {
    await gate;
    await route.continue();
  });
  return release;
}
