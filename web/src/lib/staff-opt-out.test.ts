import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lightTokens, optOutPage } from './staff-opt-out';

// SPEC R22: trang /khong-dem/. Bấm tắt, bấm bật, trình duyệt chặn lưu: tests/e2e/staff-opt-out.spec.ts.
const tokens = readFileSync(new URL('../../../packages/ui/tokens.css', import.meta.url), 'utf8');
const html = optOutPage(tokens);

describe('lightTokens', () => {
  it('chỉ lấy biến màu nền sáng và khoảng cách, không lấy font, nền tối, lớp chữ', () => {
    const css = lightTokens(tokens);
    expect(css).toContain('--wx-cta: #C43A0E;');
    expect(css).toContain('--wx-space-16: 16px;');
    expect(css).not.toContain('@font-face');
    expect(css).not.toContain('data-theme="dark"');
    expect(css).not.toContain('.wx-display');
  });

  it('tokens.css đổi cấu trúc thì báo lỗi lúc build, không ra trang mất màu', () => {
    expect(() => lightTokens('body { color: red; }')).toThrow();
  });
});

describe('optOutPage', () => {
  it('có noindex, tiếng Việt', () => {
    expect(html).toContain('<html lang="vi">');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
  });

  it('không tải script nào từ ngoài, không gọi hàm gửi sự kiện của Umami', () => {
    expect(html).not.toMatch(/<script[^>]*\ssrc=/);
    expect(html).not.toMatch(/umami\.is|data-website-id|umami\.track|umami\.identify/);
    expect(html).not.toMatch(/fetch\(|sendBeacon|XMLHttpRequest/);
  });

  it('màu chỉ lấy từ tokens.css', () => {
    expect(html.replace(lightTokens(tokens), '')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });
});
