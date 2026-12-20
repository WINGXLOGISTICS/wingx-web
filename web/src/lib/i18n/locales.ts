// Ngôn ngữ của web (SPEC R14). Tiếng Anh là mặc định và nằm ở gốc, tiếng Việt dưới /vi/.
export const LOCALES = ['en', 'vi'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** Giá trị og:locale cho thẻ chia sẻ link. */
export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', vi: 'vi_VN' };

export const otherLocale = (l: Locale): Locale => (l === 'en' ? 'vi' : 'en');
