import { describe, expect, it } from 'vitest';
import { track, trackingFields, trackingMailto } from './tracking';

// SPEC R8 Đợt 1, mục 4: chưa có tracking trực tuyến. Không tra cứu, không gửi mã đi đâu;
// mã đúng định dạng thì nói thật là chưa mở và mời email, mã sai thì nhắc kiểm tra.

describe('trackingFields', () => {
  it('gợi ý định dạng khớp mã đơn thật (WX-2026-0142)', () => {
    expect(trackingFields('transport')).toEqual({
      label: 'Order or container number',
      placeholder: 'e.g. WX-2026-0142 or MSKU1234567',
      help: [
        'Order numbers look like WX-2026-0142.',
        'Container numbers have 4 letters and 7 digits, like MSKU1234567.',
      ],
    });
    expect(trackingFields('warehouse')).toEqual({
      label: 'Order or receipt number',
      placeholder: 'e.g. WX-2026-0142',
      help: ['Order numbers look like WX-2026-0142 and are on your confirmation email.'],
    });
  });
});

describe('track', () => {
  it('mã đơn đúng định dạng: chưa mở, trả mã đã chuẩn hóa', () => {
    expect(track('transport', 'WX-2026-0001')).toEqual({ kind: 'not-open', code: 'WX-2026-0001' });
    expect(track('warehouse', '  wx-2026-0142 ')).toEqual({
      kind: 'not-open',
      code: 'WX-2026-0142',
    });
    expect(track('transport', 'WX-2026-12345')).toEqual({
      kind: 'not-open',
      code: 'WX-2026-12345',
    });
  });

  it('mã container (4 chữ + 7 số) chỉ hợp lệ khi chọn Transport', () => {
    expect(track('transport', 'msku1234567')).toEqual({ kind: 'not-open', code: 'MSKU1234567' });
    expect(track('warehouse', 'MSKU1234567')).toEqual({ kind: 'invalid' });
  });

  it('mã sai định dạng', () => {
    for (const code of [
      '',
      '   ',
      'WX-DEMO-001',
      'WX-26-0001',
      'WX-2026-001',
      'MSK1234567',
      'MSKU123456',
      'abc',
    ]) {
      expect(track('transport', code), code).toEqual({ kind: 'invalid' });
    }
  });
});

describe('trackingMailto', () => {
  it('thư tới email công ty, tiêu đề có sẵn mã', () => {
    expect(trackingMailto('info@wingx-logistics.vn', 'WX-2026-0001')).toBe(
      'mailto:info@wingx-logistics.vn?subject=Where%20is%20my%20order%20WX-2026-0001%3F',
    );
  });
});
