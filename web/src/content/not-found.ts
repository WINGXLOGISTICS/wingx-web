import type { Locale } from '../lib/i18n/locales';
import { localizedPath, PAGE_PATHS } from '../lib/i18n/routes';
import { routes } from './home';

/** Chữ trang 404. SPEC R8 Đợt 4, mục 2. */
export const notFoundPage = {
  meta: 'Page not found',
  title: "We can't find that page.",
  lead: 'The link may be old or mistyped. These pages are a good place to start.',
  links: [
    { label: 'Home', href: PAGE_PATHS.home.en as string, primary: false },
    { label: 'View warehouses', href: routes.warehouse as string, primary: false },
    { label: 'Get a quote', href: routes.quote as string, primary: true },
  ],
};

const vi: typeof notFoundPage = {
  meta: 'Không tìm thấy trang',
  title: 'WingX không tìm thấy trang này.',
  lead: 'Đường link có thể đã cũ hoặc gõ nhầm. Bạn có thể bắt đầu từ các trang dưới đây.',
  links: [
    { label: 'Trang chủ', href: localizedPath('home', 'vi'), primary: false },
    { label: 'Xem các kho', href: localizedPath('warehouse', 'vi'), primary: false },
    { label: 'Nhận báo giá', href: localizedPath('quote', 'vi'), primary: true },
  ],
};

export const notFoundText: Record<Locale, typeof notFoundPage> = { en: notFoundPage, vi };
