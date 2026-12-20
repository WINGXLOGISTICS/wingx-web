// Trang Tracking. WingX chưa có tracking trực tuyến (CLAUDE.md, quy tắc nội dung; SPEC R8 Đợt 1, mục 4):
// không tra cứu, không gửi mã đi đâu. Mã chỉ dùng để chọn câu trả lời và điền tiêu đề thư trên máy khách.

import type { Locale } from './i18n/locales';

export type BookingType = 'transport' | 'warehouse';

const VI_FIELDS = {
  transport: {
    label: 'Mã đơn hàng hoặc số container',
    placeholder: 'ví dụ WX-2026-0142 hoặc MSKU1234567',
    help: [
      'Mã đơn hàng có dạng WX-2026-0142.',
      'Số container gồm 4 chữ cái và 7 chữ số, ví dụ MSKU1234567.',
    ],
  },
  warehouse: {
    label: 'Mã đơn hàng hoặc số phiếu nhập kho',
    placeholder: 'ví dụ WX-2026-0142',
    help: ['Mã đơn hàng có dạng WX-2026-0142, ghi trong email xác nhận WingX gửi bạn.'],
  },
};

export function trackingFields(type: BookingType, l: Locale = 'en') {
  if (l === 'vi') return VI_FIELDS[type];
  return type === 'transport'
    ? {
        label: 'Order or container number',
        placeholder: 'e.g. WX-2026-0142 or MSKU1234567',
        help: [
          'Order numbers look like WX-2026-0142.',
          'Container numbers have 4 letters and 7 digits, like MSKU1234567.',
        ],
      }
    : {
        label: 'Order or receipt number',
        placeholder: 'e.g. WX-2026-0142',
        help: ['Order numbers look like WX-2026-0142 and are on your confirmation email.'],
      };
}

/** Mã đơn: WX-<năm>-<số thứ tự từ 4 số>, như api/src/PdoLeadStore.php tạo. */
const ORDER = /^WX-\d{4}-\d{4,}$/;
/** Mã container ISO 6346: 4 chữ + 7 số (không kiểm số cuối). */
const CONTAINER = /^[A-Z]{4}\d{7}$/;

export type TrackResult = { kind: 'not-open'; code: string } | { kind: 'invalid' };

/** Khi có tracking thật thì tra cứu ở đây. Hiện chỉ kiểm định dạng. */
export function track(type: BookingType, input: string): TrackResult {
  const code = input.trim().toUpperCase();
  if (ORDER.test(code)) return { kind: 'not-open', code };
  if (type === 'transport' && CONTAINER.test(code)) return { kind: 'not-open', code };
  return { kind: 'invalid' };
}

export function trackingMailto(email: string, code: string, l: Locale = 'en'): string {
  const subject = l === 'vi' ? `Đơn hàng ${code} đang ở đâu?` : `Where is my order ${code}?`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
