import { describe, expect, it } from 'vitest';
import { EMPLOYMENT_TYPES } from '@wingx/careers';
import { jobOpening } from './jobOpening';

// SPEC R15 mục 2: document "Job opening". Tên ô là hợp đồng với web (lib/sanity.ts): đổi thì sửa cả hai.

type Field = {
  name: string;
  type: string;
  validation?: (r: unknown) => unknown;
  options?: { list?: { value: string }[] };
};
const fields = jobOpening.fields as unknown as Field[];
const field = (name: string) => fields.find((f) => f.name === name);

/** Bắt buộc: r.required(), hoặc ô hai ngôn ngữ có luật chặn (error) khi thiếu bản tiếng Anh. */
function isRequired(f: Field | undefined): boolean {
  let required = false;
  const rule: Record<string, unknown> = {};
  for (const k of ['min', 'max', 'error', 'warning', 'unique']) rule[k] = () => rule;
  rule.required = () => {
    required = true;
    return rule;
  };
  rule.custom = () => ({
    warning: () => rule,
    error: () => {
      required = true;
      return rule;
    },
  });
  f?.validation?.(rule);
  return required;
}

describe('jobOpening', () => {
  it('đủ các ô trong SPEC, đúng tên', () => {
    expect(fields.map((f) => f.name)).toEqual([
      'title',
      'subtitle',
      'slug',
      'team',
      'employmentType',
      'experience',
      'pay',
      'hours',
      'workMode',
      'summary',
      'about',
      'duties',
      'requirements',
      'niceToHave',
      'benefits',
      'postedAt',
      'status',
    ]);
  });

  it('ô cần cho trang và JobPosting là bắt buộc', () => {
    for (const name of [
      'title',
      'slug',
      'employmentType',
      'summary',
      'about',
      'duties',
      'requirements',
      'postedAt',
      'status',
    ]) {
      expect(isRequired(field(name)), name).toBe(true);
    }
    expect(isRequired(field('pay'))).toBe(false);
  });

  it('hình thức và trạng thái lấy từ @wingx/careers', () => {
    expect(field('employmentType')?.options?.list?.map((o) => o.value)).toEqual(
      EMPLOYMENT_TYPES.map((t) => t.value),
    );
    expect(field('status')?.options?.list?.map((o) => o.value)).toEqual(['open', 'closed']);
  });

  // Bản tiếng Việt cho trang /vi/tuyen-dung/ (R15, chia việc với R14 ngày 20/12/2026).
  it('chữ hiện trên trang là ô hai ngôn ngữ; slug, ngày, hình thức, trạng thái thì không', () => {
    const types = Object.fromEntries(fields.map((f) => [f.name, f.type]));
    for (const name of ['title', 'subtitle', 'team', 'experience', 'pay', 'hours', 'workMode'])
      expect(types[name], name).toBe('localeString');
    for (const name of ['summary', 'about']) expect(types[name], name).toBe('localeText');
    for (const name of ['duties', 'requirements', 'niceToHave', 'benefits'])
      expect(types[name], name).toBe('localeLines');
    expect(types).toMatchObject({
      slug: 'slug',
      employmentType: 'string',
      postedAt: 'date',
      status: 'string',
    });
  });
});
