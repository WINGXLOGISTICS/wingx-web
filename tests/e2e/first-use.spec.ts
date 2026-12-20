import { expect, test } from '@playwright/test';
import { firstUseIssues, SHORT_FIRST_USE } from '../../web/src/lib/i18n/glossary';
import { pagePath } from '../../web/src/lib/i18n/routes';

// SPEC R14 mục 8, rà sau phát hành R18: từ viết tắt viết đủ ở lần đầu trên trang, kể cả chữ lấy từ
// Sanity (tên bài blog, tên dịch vụ vận tải). DG ở trang chủ là mã kho trên bản đồ, chờ Nhi quyết
// (không phải thuật ngữ) nên không xét ở đây.

test('trang chủ bản Việt: tên bài có CFS được viết đủ trước, thẻ Công nghệ theo ngoại lệ', async ({
  page,
}) => {
  await page.goto(pagePath('home', 'vi'));
  const text = await page.locator('main').innerText();
  expect(text).toContain('CFS (Container Freight Station, kho gom và tách hàng lẻ)');
  const issues = firstUseIssues(text, SHORT_FIRST_USE['home.different.technology']);
  expect(issues.filter((t) => t !== 'DG')).toEqual([]);
});

test('Trọn gói bản Việt: LCL, LTL ở tab dịch vụ được viết đủ lần đầu', async ({ page }) => {
  await page.goto(pagePath('allInOne', 'vi'));
  const text = await page.locator('main').innerText();
  expect(firstUseIssues(text).filter((t) => t !== 'DG')).toEqual([]);
});
