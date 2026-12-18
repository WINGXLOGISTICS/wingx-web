// Trang Tracking. WingX chưa có tracking trực tuyến (CLAUDE.md, quy tắc nội dung):
// không tra cứu, không gửi mã đi đâu, luôn báo không hợp lệ và mời liên hệ.

export type BookingType = 'transport' | 'warehouse';

export function trackingFields(type: BookingType) {
  return type === 'transport'
    ? {
        label: 'Order or container number',
        placeholder: 'e.g. WX-2026-0142 or MSKU1234567',
        help: [
          'Order numbers start with WX and have 8 digits after it.',
          'Container numbers have 4 letters and 7 digits.',
        ],
      }
    : {
        label: 'Order or receipt number',
        placeholder: 'e.g. WX-2026-0142',
        help: ['Order and receipt numbers start with WX and are on your confirmation email.'],
      };
}

/** Khi có tracking thật thì tra cứu ở đây. Hiện chưa có: mã nào cũng không hợp lệ. */
export function track(code: string): { valid: false } {
  void code;
  return { valid: false };
}
