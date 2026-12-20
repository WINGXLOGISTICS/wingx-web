// Ngôn ngữ của web (SPEC R14). Từ R18 (mục 2) tiếng Việt là mặc định và nằm ở gốc, tiếng Anh dưới /en/.
export const LOCALES = ['en', 'vi'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'vi';

/** Giá trị og:locale cho thẻ chia sẻ link. */
export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', vi: 'vi_VN' };

export const otherLocale = (l: Locale): Locale => (l === 'en' ? 'vi' : 'en');
