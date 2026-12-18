import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { COPIES, FAVICON, transparentFavicon } from './sync-design.mjs';

const files = (p: string): string[] =>
  statSync(p).isDirectory() ? readdirSync(p).flatMap((f) => files(join(p, f))) : [p];

describe('bản chép từ gói hand-off', () => {
  it.each(COPIES as [string, string][])('%s trùng khớp %s', (from, to) => {
    for (const src of files(from)) {
      const dest = src.replace(from, to);
      expect(readFileSync(dest).equals(readFileSync(src)), `${dest} bị sửa tay`).toBe(true);
    }
  });
});

describe('favicon nền trong suốt', () => {
  it('favicon.svg = bản hand-off bỏ nền trắng', () => {
    const [from, to] = FAVICON as [string, string];
    const out = readFileSync(to, 'utf8');
    expect(out).toBe(transparentFavicon(readFileSync(from, 'utf8')));
    expect(out).not.toMatch(/fill="#FFFFFF"/i);
  });

  it('favicon.ico chứa ảnh PNG 16, 32, 48 px', () => {
    const ico = readFileSync('web/public/favicon.ico');
    expect(ico.readUInt16LE(2)).toBe(1);
    expect(ico.readUInt16LE(4)).toBe(3);
    expect([0, 1, 2].map((i) => ico.readUInt8(6 + 16 * i))).toEqual([16, 32, 48]);
    expect(ico.includes(Buffer.from('IHDR'))).toBe(true);
  });
});
