import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có khai báo kiểu
import { setHtmlLang, setLangInDir } from './html-lang.mjs';

// SPEC R14 mục 5: trang /vi/ có <html lang="vi"> ngay trong file HTML.

describe('setHtmlLang', () => {
  it('đổi lang của thẻ <html>, giữ nguyên thuộc tính khác', () => {
    expect(setHtmlLang('<!DOCTYPE html><html lang="en" class="x"><body lang="en">', 'vi')).toBe(
      '<!DOCTYPE html><html lang="vi" class="x"><body lang="en">',
    );
  });

  it('không có thẻ <html lang> thì giữ nguyên', () => {
    expect(setHtmlLang('<p lang="en">', 'vi')).toBe('<p lang="en">');
  });
});

describe('setLangInDir', () => {
  it('đổi mọi file .html trong thư mục và thư mục con, trả số file đã đổi', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'html-lang-'));
    mkdirSync(path.join(dir, 'kho-bai', 'an-suong'), { recursive: true });
    writeFileSync(path.join(dir, 'index.html'), '<html lang="en">');
    writeFileSync(path.join(dir, 'kho-bai', 'an-suong', 'index.html'), '<html lang="en">');
    writeFileSync(path.join(dir, 'index.txt'), '<html lang="en">');
    expect(setLangInDir(dir, 'vi')).toBe(2);
    expect(readFileSync(path.join(dir, 'kho-bai', 'an-suong', 'index.html'), 'utf8')).toBe(
      '<html lang="vi">',
    );
    expect(readFileSync(path.join(dir, 'index.txt'), 'utf8')).toBe('<html lang="en">');
  });

  it('chưa có thư mục /vi/ thì không lỗi, trả 0', () => {
    expect(setLangInDir(path.join(tmpdir(), 'khong-co-thu-muc-nay'), 'vi')).toBe(0);
  });
});
