import { describe, expect, it } from 'vitest';
import data from '../apply-cases.json' with { type: 'json' };
import { cvProblem, validateApplication, type ApplyInput, type CvInfo } from './apply';

type Case = (typeof data.cases)[number];

/** Ghép một ca: base + set; LONG<n> và WIDE<n> thành chuỗi dài. */
function build(c: Case): { input: ApplyInput; cv: CvInfo } {
  const all: Record<string, unknown> = { ...data.base, ...c.set };
  const input: Record<string, string> = {};
  for (const [k, v] of Object.entries(all)) {
    if (k === 'cv' || typeof v !== 'string') continue;
    input[k] = v
      .replace(/LONG(\d+)/, (_, n) => 'x'.repeat(Number(n)))
      .replace(/WIDE(\d+)/, (_, n) => 'ệ'.repeat(Number(n)));
  }
  return { input, cv: (all.cv ?? null) as CvInfo };
}

describe('validateApplication (bộ ca chung với PHPUnit)', () => {
  it.each(data.cases.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    const { input, cv } = build(c);
    expect(validateApplication(input, cv)).toEqual(c.errors);
  });
});

describe('cvProblem', () => {
  it('nói rõ lý do để form báo đúng câu', () => {
    expect(cvProblem(null)).toBe('missing');
    expect(cvProblem({ size: 6_000_000, head: '%PDF-1.7' })).toBe('size');
    expect(cvProblem({ size: 1000, head: 'GIF89a' })).toBe('type');
    expect(cvProblem({ size: 1000, head: '%PDF-1.7' })).toBeNull();
  });
});
