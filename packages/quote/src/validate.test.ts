import { describe, expect, it } from 'vitest';
import cases from '../cases.json' with { type: 'json' };
import { validateQuote, type QuoteInput } from './validate';

type Part = keyof typeof cases.base;

/** Ghép dữ liệu một ca từ các phần dùng chung; "LONG<n>" thành chuỗi n ký tự. */
function build(c: (typeof cases.cases)[number]): QuoteInput {
  const input: QuoteInput = {};
  for (const part of c.use as Part[]) Object.assign(input, cases.base[part]);
  Object.assign(input, c.set);
  for (const [k, v] of Object.entries(input)) {
    const m = typeof v === 'string' ? /^LONG(\d+)$/.exec(v) : null;
    if (m) input[k] = 'x'.repeat(Number(m[1]));
  }
  return input;
}

describe('validateQuote (bộ ca chung với PHPUnit)', () => {
  it.each(cases.cases.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    expect(validateQuote(build(c))).toEqual(c.errors);
  });
});

describe('validateQuote', () => {
  it('bỏ qua ô của phần không chọn', () => {
    // Chỉ thuê kho: ô vận tải sai cũng không tính.
    const input = build(cases.cases[0]!);
    expect(validateQuote({ ...input, tr: ['Express'], need: '' })).toEqual([]);
  });
});
