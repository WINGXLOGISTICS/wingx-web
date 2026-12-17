// Cấu hình theo môi trường. Danh sách biến: .env.example.
const env = process.env.SITE_ENV ?? 'local';

export const site = {
  env,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  /** Chỉ web thật, sau ngày ra mắt, mới được index. */
  indexable: env === 'production' && process.env.SITE_INDEXABLE === 'true',
  email: 'info@wingx-logistics.vn',
} as const;
