// Bảng địa chỉ hai ngôn ngữ (SPEC R14 mục 1; R18 mục 2: tiếng Việt ở gốc, tiếng Anh dưới /en/). Menu, nút chuyển ngôn ngữ, breadcrumb,
// sitemap, hreflang đều lấy địa chỉ từ đây. Test: routes.test.ts.
import { otherLocale, type Locale } from './locales';

export const PAGE_PATHS = {
  home: { en: '/en/', vi: '/' },
  warehouse: { en: '/en/warehouse/', vi: '/kho-bai/' },
  transport: { en: '/en/transport/', vi: '/van-tai/' },
  allInOne: { en: '/en/all-in-one/', vi: '/tron-goi/' },
  about: { en: '/en/about/', vi: '/gioi-thieu/' },
  quote: { en: '/en/quote/', vi: '/bao-gia/' },
  quoteSent: { en: '/en/quote/sent/', vi: '/bao-gia/da-gui/' },
  quoteError: { en: '/en/quote/error/', vi: '/bao-gia/loi/' },
  tracking: { en: '/en/tracking/', vi: '/tra-cuu/' },
  privacy: { en: '/en/privacy/', vi: '/chinh-sach-bao-mat/' },
  blog: { en: '/en/blog/', vi: '/blog/' },
  careers: { en: '/en/careers/', vi: '/tuyen-dung/' },
  careersSent: { en: '/en/careers/sent/', vi: '/tuyen-dung/da-gui/' },
  careersError: { en: '/en/careers/error/', vi: '/tuyen-dung/loi/' },
  // SPEC R18 mục 3: trang Liên hệ; đã gửi, lỗi là trang api/contact.php chuyển tới khi tắt JavaScript.
  contact: { en: '/en/contact/', vi: '/lien-he/' },
  contactSent: { en: '/en/contact/sent/', vi: '/lien-he/da-gui/' },
  contactError: { en: '/en/contact/error/', vi: '/lien-he/loi/' },
  // SPEC R21: Điều khoản sử dụng, Phản ánh và khiếu nại.
  terms: { en: '/en/terms/', vi: '/dieu-khoan-su-dung/' },
  complaints: { en: '/en/complaints/', vi: '/khieu-nai/' },
} as const satisfies Record<string, Record<Locale, string>>;

export type PageKey = keyof typeof PAGE_PATHS;

const TOPIC: Record<Locale, string> = { en: '/en/blog/topic/', vi: '/blog/chu-de/' };

/**
 * Trang đã có bản tiếng Việt trong bản build. Thêm dần theo từng PR của R14.
 * 'warehouse' gồm cả trang từng kho; 'blog' gồm cả chủ đề và bài.
 */
export const VI_PAGES: ReadonlySet<PageKey> = new Set<PageKey>([
  'home',
  'warehouse',
  'transport',
  'allInOne',
  'about',
  'tracking',
  'quote',
  'quoteSent',
  'quoteError',
  'privacy',
  'blog',
  // SPEC R15 mục 10: 'careers' gồm cả trang từng vị trí.
  'careers',
  'careersSent',
  'careersError',
  'contact',
  'contactSent',
  'contactError',
  'terms',
  'complaints',
]);

export const pagePath = (key: PageKey, l: Locale): string => PAGE_PATHS[key][l];
export const warehousePath = (slug: string, l: Locale) => `${PAGE_PATHS.warehouse[l]}${slug}/`;
export const topicPath = (slug: string, l: Locale) => `${TOPIC[l]}${slug}/`;
export const postPath = (slug: string, l: Locale) => `${PAGE_PATHS.blog[l]}${slug}/`;
/** Trang một vị trí tuyển dụng (SPEC R15 mục 1). */
export const jobPath = (slug: string, l: Locale) => `${PAGE_PATHS.careers[l]}${slug}/`;

/** Ngôn ngữ dùng cho link tới trang `key`: trang chưa có bản tiếng Việt thì dẫn bản tiếng Anh. */
export const linkLocale = (key: PageKey, l: Locale, vi: ReadonlySet<PageKey> = VI_PAGES): Locale =>
  l === 'vi' && vi.has(key) ? 'vi' : 'en';

/** Địa chỉ trang `key` để đặt link từ trang ngôn ngữ `l`. */
export const localizedPath = (key: PageKey, l: Locale, vi: ReadonlySet<PageKey> = VI_PAGES) =>
  PAGE_PATHS[key][linkLocale(key, l, vi)];

/** Link tới trang một kho từ trang ngôn ngữ `l`. */
export const localizedWarehousePath = (slug: string, l: Locale) =>
  warehousePath(slug, linkLocale('warehouse', l));

// SPEC R18 mục 2: tiếng Việt ở gốc, tiếng Anh dưới /en/.
export const localeOfPath = (path: string): Locale =>
  path === '/en' || path.startsWith('/en/') ? 'en' : 'vi';

/** Bỏ ?query và #hash, thêm dấu / cuối. */
const normalize = (path: string) => {
  const p = path.split(/[?#]/)[0] || '/';
  return p.endsWith('/') ? p : `${p}/`;
};

/** Phần slug một bậc sau `prefix`, ví dụ "/warehouse/an-suong/" → "an-suong". */
const slugAfter = (path: string, prefix: string): string | null => {
  if (!path.startsWith(prefix)) return null;
  const slug = path.slice(prefix.length, -1);
  return /^[a-z0-9-]+$/.test(slug) ? slug : null;
};

export interface CounterpartOptions {
  /**
   * Bản dịch bài: "en:slug" → slug bản vi, "vi:slug" → slug bản en; chủ đề có bài:
   * "topic:vi:slug" (lib/blog postTranslations).
   */
  posts?: Readonly<Record<string, string>>;
  /** Mặc định VI_PAGES; test truyền vào. */
  viPages?: ReadonlySet<PageKey>;
  /** Bài chưa có bản dịch thì trả trang blog của ngôn ngữ kia (nút chuyển). hreflang không dùng. */
  fallback?: boolean;
}

/** Địa chỉ trang tương ứng ở ngôn ngữ kia; không có thì null. */
export function counterpartPath(path: string, opts: CounterpartOptions = {}): string | null {
  const vi = opts.viPages ?? VI_PAGES;
  const p = normalize(path);
  const from = localeOfPath(p);
  const to = otherLocale(from);

  for (const key of Object.keys(PAGE_PATHS) as PageKey[]) {
    if (PAGE_PATHS[key][from] === p) return vi.has(key) ? PAGE_PATHS[key][to] : null;
  }
  const topic = slugAfter(p, TOPIC[from]);
  if (topic) {
    if (!vi.has('blog')) return null;
    // Có bảng bài thì chỉ sang chủ đề đã có bài ở ngôn ngữ kia (khóa topic:, lib/blog).
    if (opts.posts && !opts.posts[`topic:${to}:${topic}`])
      return opts.fallback ? PAGE_PATHS.blog[to] : null;
    return topicPath(topic, to);
  }
  const warehouse = slugAfter(p, PAGE_PATHS.warehouse[from]);
  if (warehouse) return vi.has('warehouse') ? warehousePath(warehouse, to) : null;
  const job = slugAfter(p, PAGE_PATHS.careers[from]);
  if (job) return vi.has('careers') ? jobPath(job, to) : null;
  const post = slugAfter(p, PAGE_PATHS.blog[from]);
  if (post) {
    if (!vi.has('blog')) return null;
    const translated = opts.posts?.[`${from}:${post}`];
    if (translated) return postPath(translated, to);
    return opts.fallback ? PAGE_PATHS.blog[to] : null;
  }
  return null;
}

/** Phần đầu địa chỉ các trang trước R18 chỉ có bản Anh (nay ở /en/). Khớp hosting/common.htaccess. */
const EN_ONLY_SEGMENTS = new Set([
  'warehouse',
  'transport',
  'all-in-one',
  'about',
  'quote',
  'tracking',
  'privacy',
  'careers',
  'contact',
]);

/** Link viết đủ tên miền của web thật. Biên tập viên hay chép nguyên địa chỉ từ thanh trình duyệt. */
const OWN_ORIGIN = /^https?:\/\/(?:www\.)?wingx-logistics\.vn(?=[/?#]|$)/i;

/** Địa chỉ trang (không phải file, API, Studio) thiếu / cuối thì thêm, để khỏi qua một lần chuyển 301. */
const withSlash = (path: string) =>
  path.endsWith('/') || /\.[a-z0-9]+$/i.test(path) || /^\/(?:api|studio)\//.test(path)
    ? path
    : `${path}/`;

/**
 * Link nội bộ trong nội dung Sanity (bài blog) theo địa chỉ R18 (SPEC R18 mục 2). Nội dung cũ viết
 * "/blog/x/", "/quote/", "/vi/kho-bai/"; sửa lúc hiện trang `l`, không sửa dữ liệu.
 * - "/vi/..." → "/..." (bản Việt ở gốc).
 * - Trang chỉ có bản Anh trước R18 ("/quote/", "/blog/topic/...") → "/en/...".
 * - Trang tiếng Anh: "/" và "/blog/..." → "/en/..." (nay hai địa chỉ này là bản Việt).
 * - Link đủ tên miền của web ("https://wingx-logistics.vn/blog/x") → link nội bộ, có / cuối (SPEC R20).
 * Link ngoài, mailto, tel, neo, file tĩnh và địa chỉ đã đúng giữ nguyên.
 */
export function contentHref(raw: string, l: Locale): string {
  const own = raw.replace(OWN_ORIGIN, '');
  const href = own !== raw && !own.startsWith('/') ? `/${own}` : own;
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const cut = href.search(/[?#]/);
  const path = withSlash(cut === -1 ? href : href.slice(0, cut));
  const rest = cut === -1 ? '' : href.slice(cut);
  if (path.startsWith('/en/')) return `${path}${rest}`;
  if (path.startsWith('/vi/')) return `${path.slice(3)}${rest}`;
  const first = path.split('/')[1] ?? '';
  const enOnly = EN_ONLY_SEGMENTS.has(first) || path.startsWith('/blog/topic/');
  const enHome = l === 'en' && (path === '/' || first === 'blog');
  return `${enOnly || enHome ? '/en' : ''}${path}${rest}`;
}
