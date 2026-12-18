import { describe, expect, it } from 'vitest';
import { track, trackingFields } from './tracking';

describe('Tracking', () => {
  it('nhãn, ví dụ và gợi ý đổi theo loại booking (mockup Tracking)', () => {
    expect(trackingFields('transport')).toEqual({
      label: 'Order or container number',
      placeholder: 'e.g. WX-2026-0142 or MSKU1234567',
      help: [
        'Order numbers start with WX and have 8 digits after it.',
        'Container numbers have 4 letters and 7 digits.',
      ],
    });
    expect(trackingFields('warehouse').label).toBe('Order or receipt number');
  });

  it('chưa có tracking thật: mã nào cũng không hợp lệ (CLAUDE.md, quy tắc nội dung)', () => {
    for (const code of ['', 'WX-DEMO-001', 'WX-2026-0142', 'MSKU1234567', '  abc ']) {
      expect(track(code)).toEqual({ valid: false });
    }
  });
});
