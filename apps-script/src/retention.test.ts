import { describe, expect, it } from 'vitest';
import { RETENTION_MONTHS, cutoff, expiredRows } from './retention';

// SPEC R8 Đợt 3, mục 3: xóa lead quá 24 tháng tính từ lần liên hệ cuối (Nhi chốt 18/12/2026).

describe('cutoff', () => {
  it('lùi đúng 24 tháng', () => {
    expect(RETENTION_MONTHS).toBe(24);
    expect(cutoff(new Date('2028-12-18T03:00:00Z')).toISOString()).toBe('2026-12-18T03:00:00.000Z');
  });
});

describe('expiredRows', () => {
  const head = ['Mã', 'Nhận lúc', 'Email', 'Xử lý lúc'];
  const now = new Date('2028-12-18T03:00:00Z');

  it('chọn dòng có lần liên hệ cuối quá hạn, trả số dòng trên sheet (từ dưới lên)', () => {
    const values = [
      head,
      ['WX-2026-0001', '2026-12-01T09:00:00+07:00', 'a@a.vn', ''], // quá hạn
      ['WX-2026-0002', '2026-12-01T09:00:00+07:00', 'b@b.vn', '2027-06-01T09:00:00+07:00'], // đã gửi báo giá sau đó
      ['WX-2027-0003', '2027-01-05T09:00:00+07:00', 'c@c.vn', ''], // còn hạn
      ['WX-2026-0004', '2026-11-20T09:00:00+07:00', 'd@d.vn', '2026-11-21T09:00:00+07:00'], // quá hạn
    ];
    expect(expiredRows(values, now)).toEqual([5, 2]);
  });

  it('ngày không đọc được hoặc thiếu cột thì giữ lại, không đoán', () => {
    expect(expiredRows([head, ['WX-1', 'not a date', 'x@x.vn', '']], now)).toEqual([]);
    expect(
      expiredRows(
        [
          ['Mã', 'Email'],
          ['WX-1', 'x@x.vn'],
        ],
        now,
      ),
    ).toEqual([]);
    expect(expiredRows([], now)).toEqual([]);
  });
});
