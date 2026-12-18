import { describe, expect, it } from 'vitest';
import { checkedLabel, freshArea, MAX_AGE_DAYS } from './free-space';

// SPEC R8 Đợt 3, mục 2: diện tích trống có ngày kiểm tra, quá 60 ngày thì ẩn.

describe('checkedLabel', () => {
  it('ngày dạng "Checked 18 Dec 2026"', () => {
    expect(checkedLabel('2026-12-18')).toBe('Checked 18 Dec 2026');
    expect(checkedLabel('2027-01-05')).toBe('Checked 5 Jan 2027');
  });
});

describe('freshArea', () => {
  const now = new Date('2027-02-16T10:00:00+07:00');

  it('trong 60 ngày thì giữ con số', () => {
    expect(MAX_AGE_DAYS).toBe(60);
    expect(freshArea(1000, '2026-12-18', now)).toBe(1000);
  });

  it('quá 60 ngày, thiếu ngày hoặc thiếu số thì ẩn', () => {
    expect(freshArea(1000, '2026-12-17', now)).toBeNull();
    expect(freshArea(1000, null, now)).toBeNull();
    expect(freshArea(null, '2027-02-01', now)).toBeNull();
    expect(freshArea(1000, 'not a date', now)).toBeNull();
  });
});
