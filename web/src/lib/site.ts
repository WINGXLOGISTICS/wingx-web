// Cấu hình theo môi trường. Danh sách biến: .env.example.
import type { OfficeHours } from './seo';

const env = process.env.SITE_ENV ?? 'local';

export const site = {
  env,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  /** Chỉ web thật, sau ngày ra mắt, mới được index. */
  indexable: env === 'production' && process.env.SITE_INDEXABLE === 'true',
  email: 'info@wingx-logistics.vn',
  /** Zalo Official Account WingX Logistics (đã xác thực 21/12/2026). Mọi nút "Nhắn Zalo" mở OA này. */
  zaloOa: 'https://zalo.me/2893928297919693138',
  /**
   * Giờ mở cửa văn phòng cho dữ liệu có cấu trúc (SPEC R20 mục 3). null = chưa khai: hồ sơ Google ghi
   * 8:00–17:00 còn trang Tuyển dụng ghi 9:00–18:00, Nhi để nguyên (23/12/2026).
   */
  officeHours: null as OfficeHours | null,
} as const;
