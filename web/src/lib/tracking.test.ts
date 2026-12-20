import { describe, expect, it } from 'vitest';
import { track, trackingFields, trackingMailto } from './tracking';

// SPEC R8 Đợt 1, mục 4 và R18 mục 23: tra cứu theo số vận đơn sắp ra mắt. Không tra cứu, không gửi
// mã đi đâu; mã đúng định dạng thì báo chưa mở và mời email, mã sai thì nhắc kiểm tra.

describe('trackingFields', () => {
  it('tra theo số vận đơn, gợi ý định dạng như mã hiện có (WX-2026-0142)', () => {
    expect(trackingFields('transport')).toEqual({
      label: 'Bill or container number',
      placeholder: 'e.g. WX-2026-0142 or MSKU1234567',
      help: [
        'Bill numbers have 6–20 letters, digits or hyphens, like WX-2026-0142.',
        'Container numbers have 4 letters and 7 digits, like MSKU1234567.',
      ],
    });
    expect(trackingFields('warehouse')).toEqual({
      label: 'Bill number',
      placeholder: 'e.g. WX-2026-0142',
      help: [
        'Bill numbers have 6–20 letters, digits or hyphens, like WX-2026-0142. They are on your confirmation email.',
      ],
    });
  });
});

// Nhi chốt 20/12/2026 ("làm theo mặc định"): số vận đơn gồm chữ, số, dấu gạch ngang, 6–20 ký tự,
// không phân biệt hoa thường. Bỏ khoảng trắng hai đầu và viết hoa trước khi kiểm. Siết lại khi có API TMS.
describe('track', () => {
  it('số vận đơn đúng định dạng: chưa mở, trả số đã chuẩn hóa', () => {
    expect(track('transport', 'WX-2026-0001')).toEqual({ kind: 'not-open', code: 'WX-2026-0001' });
    expect(track('warehouse', '  wx-2026-0142 ')).toEqual({
      kind: 'not-open',
      code: 'WX-2026-0142',
    });
    expect(track('transport', 'hlcusgn2601234')).toEqual({
      kind: 'not-open',
      code: 'HLCUSGN2601234',
    });
    expect(track('warehouse', 'ABC123')).toEqual({ kind: 'not-open', code: 'ABC123' });
    expect(track('transport', 'A'.repeat(20))).toEqual({ kind: 'not-open', code: 'A'.repeat(20) });
  });

  it('số container (4 chữ + 7 số) vẫn hợp lệ', () => {
    expect(track('transport', 'msku1234567')).toEqual({ kind: 'not-open', code: 'MSKU1234567' });
  });

  it('sai định dạng: ngắn hơn 6, dài hơn 20, ký tự lạ, chỉ có dấu gạch ngang', () => {
    for (const code of [
      '',
      '   ',
      'AB123',
      'A'.repeat(21),
      'WX 2026 0001',
      'WX/2026/0001',
      'WX_2026_0001',
      'SỐ-2026-01',
      '------',
    ]) {
      expect(track('transport', code), code).toEqual({ kind: 'invalid' });
      expect(track('warehouse', code), code).toEqual({ kind: 'invalid' });
    }
  });
});
describe('trackingMailto', () => {
  it('thư tới email công ty, tiêu đề có sẵn mã', () => {
    expect(trackingMailto('info@wingx-logistics.vn', 'WX-2026-0001')).toBe(
      'mailto:info@wingx-logistics.vn?subject=Where%20is%20my%20shipment%20WX-2026-0001%3F',
    );
  });
});
