import { describe, expect, it } from 'vitest';
import { formatDate, formatNumber } from './format';

// SPEC R14 mục 3: số và ngày định dạng theo ngôn ngữ, một chỗ.

describe('formatNumber', () => {
  it('tiếng Anh dùng dấu phẩy, tiếng Việt dùng dấu chấm', () => {
    expect(formatNumber(150000)).toBe('150,000');
    expect(formatNumber(150000, 'en')).toBe('150,000');
    expect(formatNumber(150000, 'vi')).toBe('150.000');
    expect(formatNumber(1000, 'vi')).toBe('1.000');
    expect(formatNumber(99, 'vi')).toBe('99');
  });
});

describe('formatDate', () => {
  it('"2026-12-17" thành "17 Dec 2026" và "17/12/2026"', () => {
    expect(formatDate('2026-12-17')).toBe('17 Dec 2026');
    expect(formatDate('2026-12-17', 'vi')).toBe('17/12/2026');
    expect(formatDate('2027-03-01', 'en')).toBe('1 Mar 2027');
    expect(formatDate('2027-03-01', 'vi')).toBe('01/03/2027');
  });
});
