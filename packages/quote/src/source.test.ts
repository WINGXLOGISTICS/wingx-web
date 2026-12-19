import { describe, expect, it } from 'vitest';
import options from '../options.json' with { type: 'json' };
import data from '../source-cases.json' with { type: 'json' };
import { SOURCE_FIELDS, cleanSource } from './source';

/** "LONG<n>" thành n ký tự x; "/LONG<n>" thành "/" và n ký tự x. */
const expand = (v: unknown) => {
  if (typeof v !== 'string') return v;
  const m = /^(\/?)LONG(\d+)$/.exec(v);
  return m ? m[1] + 'x'.repeat(Number(m[2])) : v;
};
const expandAll = (o: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [k, expand(v)]));

describe('cleanSource (bộ ca chung với PHPUnit)', () => {
  it.each(data.cases.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    const want = Object.fromEntries(SOURCE_FIELDS.map((f) => [f, '']));
    Object.assign(want, expandAll(c.out));
    expect(cleanSource(expandAll(c.in))).toEqual(want);
  });
});

describe('SOURCE_FIELDS', () => {
  it('lấy từ options.json, một chỗ cho web và PHP', () => {
    expect(SOURCE_FIELDS).toEqual(options.source_fields);
    expect(SOURCE_FIELDS).toEqual([
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'landing_page',
      'referrer_host',
    ]);
  });
});
