import { describe, expect, it } from 'vitest';
import { faqText } from '../content/faq';
import { homeText } from '../content/home';
import { planItems } from '../content/plans';
import { leaseText, MIN_LEASE_MONTHS, minLeaseMonths } from './lease';

// SPEC R20 mục 5: kho nào cũng thuê từ 3 tháng (Nhi chốt 23/12/2026).
describe('thời gian thuê kho tối thiểu', () => {
  it('mức chung 3 tháng; kho có số dài hơn thì theo kho, ngắn hơn thì theo mức chung', () => {
    expect(MIN_LEASE_MONTHS).toBe(3);
    expect(minLeaseMonths({ minLeaseMonths: null })).toBe(3);
    expect(minLeaseMonths({ minLeaseMonths: 1 })).toBe(3);
    expect(minLeaseMonths({ minLeaseMonths: 6 })).toBe(6);
  });

  it('chữ theo ngôn ngữ', () => {
    expect(leaseText(3, 'vi')).toBe('3 tháng');
    expect(leaseText(3, 'en')).toBe('3 months');
    expect(leaseText(1, 'en')).toBe('1 month');
  });

  it('Trang chủ, bảng gói, hỏi đáp Trọn gói cùng ghi 3 tháng, không còn 1 tháng', () => {
    for (const l of ['en', 'vi'] as const) {
      const text = [homeText[l], planItems(6, l), faqText[l].allInOne].map((x) =>
        JSON.stringify(x),
      );
      for (const t of text) {
        expect(t).toContain(leaseText(3, l));
        expect(t).not.toMatch(/(?<!\d)1 (month|tháng)/);
      }
    }
  });
});
