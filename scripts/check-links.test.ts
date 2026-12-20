import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có khai báo kiểu
import { brokenLinks, internalHrefs } from './check-links.mjs';

// SPEC R18 mục 2: sau khi đổi địa chỉ ngôn ngữ, không còn link nội bộ trỏ vào trang không có.

describe('internalHrefs', () => {
  it('chỉ lấy link nội bộ, bỏ ?query, #hash, link ngoài, mailto và API', () => {
    const html = [
      '<a href="/en/quote/?service=warehouse&amp;x=1">',
      '<a href="/kho-bai/#map">',
      '<a href="//cdn.example.com/x">',
      '<a href="https://wingx-logistics.vn/">',
      '<a href="mailto:info@wingx-logistics.vn">',
      '<form action="/api/lead.php"><a href="/api/lead.php">',
    ].join('');
    expect(internalHrefs(html)).toEqual(['/en/quote/', '/kho-bai/']);
  });
});

describe('brokenLinks', () => {
  it('báo link tới trang không có, chấp nhận trang và file có thật', () => {
    const out = mkdtempSync(path.join(tmpdir(), 'check-links-'));
    mkdirSync(path.join(out, 'en', 'quote'), { recursive: true });
    writeFileSync(path.join(out, 'en', 'quote', 'index.html'), '<a href="/">');
    writeFileSync(path.join(out, 'logo.svg'), '<svg/>');
    writeFileSync(
      path.join(out, 'index.html'),
      '<a href="/en/quote/"><a href="/logo.svg"><a href="/vi/bao-gia/"><a href="/quote/">',
    );
    expect(brokenLinks(out)).toEqual(['/index.html: /vi/bao-gia/', '/index.html: /quote/']);
  });
});
