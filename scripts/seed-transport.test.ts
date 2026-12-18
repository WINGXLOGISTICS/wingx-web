import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { OUT, SOURCE, buildDocuments, readServices, toNdjson } from './seed-transport.mjs';

type Doc = Record<string, unknown>;
const docs = buildDocuments(readServices(readFileSync(SOURCE, 'utf8'))) as Doc[];

describe('file dịch vụ vận tải cho Sanity', () => {
  it('đủ 6 dịch vụ theo thứ tự mockup, _id cố định theo mã', () => {
    expect(docs.map((d) => d.code)).toEqual(['FCL', 'LCL', 'FTL', 'LTL', 'LAST MILE', 'EXPRESS']);
    expect(docs.map((d) => d._id)).toEqual([
      'transport-fcl',
      'transport-lcl',
      'transport-ftl',
      'transport-ltl',
      'transport-last-mile',
      'transport-express',
    ]);
    expect(docs.map((d) => d.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('trạng thái đang chạy / sắp mở', () => {
    expect(docs.filter((d) => d.status === 'soon').map((d) => d.code)).toEqual([
      'LAST MILE',
      'EXPRESS',
    ]);
  });

  it('ô chưa chốt dạng [..] trong mockup thì bỏ trống', () => {
    const lcl = docs.find((d) => d.code === 'LCL')!;
    expect(lcl).not.toHaveProperty('coverage');
    expect(JSON.stringify(docs)).not.toMatch(/\[[A-Z ]+\]/);
  });

  it('icon trỏ tới file có trong bộ icon brand', () => {
    for (const d of docs) {
      expect(() =>
        readFileSync(`web/public/icons/wingx-${d.icon as string}-light.svg`),
      ).not.toThrow();
    }
  });

  it('file trong repo khớp với mockup (chạy npm run seed:transport nếu lệch)', () => {
    expect(readFileSync(OUT, 'utf8')).toBe(toNdjson(docs));
  });
});
