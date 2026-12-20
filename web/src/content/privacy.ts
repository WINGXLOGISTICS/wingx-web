// Chữ cố định của trang Privacy (SPEC R8 Đợt 3, mục 3; R14). Nội dung chính nằm trong Sanity.
import type { Locale } from '../lib/i18n/locales';

export const privacy = {
  title: 'Privacy policy',
  description:
    'What WingX Logistics collects through this website, why, where it is kept, for how long, and how to ask us to change or delete it.',
  link: 'Privacy policy',
  updated: (date: string) => `Last updated ${date}`,
  draft: 'Draft for review. Not yet approved, not shown on the live site.',
  who: 'Who handles your data',
  contact: 'Contact',
};

const vi: typeof privacy = {
  title: 'Chính sách bảo mật',
  description:
    'WingX Logistics thu thập dữ liệu gì qua website, để làm gì, lưu ở đâu, trong bao lâu, và cách bạn yêu cầu sửa hoặc xóa.',
  link: 'Chính sách bảo mật',
  updated: (date: string) => `Cập nhật ngày ${date}`,
  draft: 'Bản nháp để duyệt. Chưa được duyệt, chưa hiện trên web thật.',
  who: 'Đơn vị xử lý dữ liệu của bạn',
  contact: 'Liên hệ',
};

export const privacyText: Record<Locale, typeof privacy> = { en: privacy, vi };
