// Trang Tracking. Tra cứu theo số vận đơn sắp ra mắt (CLAUDE.md, quy tắc nội dung; SPEC R8 Đợt 1,
// mục 4; R18 mục 23): không tra cứu, không gọi API của TMS, không gửi mã đi đâu. Mã chỉ dùng để chọn
// câu trả lời và điền tiêu đề thư trên máy khách. Định dạng kiểm tra giữ như trước R18.

import type { Locale } from './i18n/locales';

export type BookingType = 'transport' | 'warehouse';

const VI_FIELDS = {
  transport: {
    label: 'Số vận đơn hoặc số container',
    placeholder: 'ví dụ WX-2026-0142 hoặc MSKU1234567',
    help: [
      'Số vận đơn gồm 6–20 ký tự: chữ, số hoặc dấu gạch ngang, ví dụ WX-2026-0142.',
      'Số container gồm 4 chữ cái và 7 chữ số, ví dụ MSKU1234567.',
    ],
  },
  warehouse: {
    label: 'Số vận đơn',
    placeholder: 'ví dụ WX-2026-0142',
    help: [
      'Số vận đơn gồm 6–20 ký tự: chữ, số hoặc dấu gạch ngang, ví dụ WX-2026-0142. Số này ghi trong email xác nhận WingX gửi bạn.',
    ],
  },
};

export function trackingFields(type: BookingType, l: Locale = 'en') {
  if (l === 'vi') return VI_FIELDS[type];
  return type === 'transport'
    ? {
        label: 'Bill or container number',
        placeholder: 'e.g. WX-2026-0142 or MSKU1234567',
        help: [
          'Bill numbers have 6–20 letters, digits or hyphens, like WX-2026-0142.',
          'Container numbers have 4 letters and 7 digits, like MSKU1234567.',
        ],
      }
    : {
        label: 'Bill number',
        placeholder: 'e.g. WX-2026-0142',
        help: [
          'Bill numbers have 6–20 letters, digits or hyphens, like WX-2026-0142. They are on your confirmation email.',
        ],
      };
}

/**
 * Số vận đơn (Nhi chốt 20/12/2026): chữ, số, dấu gạch ngang, 6–20 ký tự, có ít nhất một chữ hoặc số.
 * Kiểm sau khi bỏ khoảng trắng hai đầu và viết hoa. Số container (4 chữ + 7 số) cũng khớp.
 * Siết lại theo định dạng của TMS khi API mở (SPEC R18 mục 23).
 */
const BILL = /^(?=.*[A-Z0-9])[A-Z0-9-]{6,20}$/;

export type TrackResult = { kind: 'not-open'; code: string } | { kind: 'invalid' };

/** Khi có tracking thật thì tra cứu ở đây (theo loại đơn). Hiện chỉ kiểm định dạng. */
export function track(_type: BookingType, input: string): TrackResult {
  const code = input.trim().toUpperCase();
  return BILL.test(code) ? { kind: 'not-open', code } : { kind: 'invalid' };
}

export function trackingMailto(email: string, code: string, l: Locale = 'en'): string {
  const subject =
    l === 'vi' ? `Lô hàng có số vận đơn ${code} đang ở đâu?` : `Where is my shipment ${code}?`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
