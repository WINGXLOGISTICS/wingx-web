import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { COPIES } from './sync-design.mjs';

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
