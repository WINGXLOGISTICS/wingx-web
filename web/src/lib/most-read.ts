// "Đọc nhiều" cho blog (SPEC R16 mục 1, Nhi chốt 20/12/2026): lượt xem trang bài trong 90 ngày,
// đọc từ API Umami Cloud lúc build. Chỉ chạy lúc build: khóa không bao giờ tới trình duyệt.
// Trang chỉ nhận thứ tự slug, không nhận số lượt xem. Test: most-read.test.ts.
import type { Locale } from './i18n/locales';
import { PAGE_PATHS } from './i18n/routes';

// Hàm xếp nằm ở blog.ts để trang dùng được mà không kéo file gọi API vào trình duyệt.
export { sortByOrder } from './blog';

export const MOST_READ_DAYS = 90;
/** Dưới mức này coi là chưa đủ dữ liệu và ẩn nút "Đọc nhiều" (tính riêng mỗi ngôn ngữ). */
export const MOST_READ_MIN_VIEWS = 100;
export const MOST_READ_MIN_POSTS = 5;

const API = 'https://api.umami.is/v1';
const TIMEOUT_MS = 10_000;
const DAY_MS = 86_400_000;

/** Một dòng kết quả metrics của Umami: `x` là đường dẫn, `y` là số lượt. */
export interface PathViews {
  x: string;
  y: number;
}

type Env = Record<string, string | undefined>;
type FetchFn = (url: string, init: RequestInit) => Promise<Response>;

/**
 * Lượt xem theo đường dẫn trong 90 ngày. Không có khóa, API lỗi, chậm quá 10 giây hoặc trả sai dạng
 * thì trả null: build vẫn chạy, trang xếp theo Mới nhất.
 */
export async function fetchPathViews(
  env: Env = process.env,
  fetchFn: FetchFn = fetch,
  now = Date.now(),
): Promise<PathViews[] | null> {
  const key = env.UMAMI_API_KEY;
  const site = env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!key || !site) return null;
  const params = new URLSearchParams({
    type: 'path',
    startAt: String(now - MOST_READ_DAYS * DAY_MS),
    endAt: String(now),
    limit: '1000',
  });
  try {
    const res = await fetchFn(`${API}/websites/${encodeURIComponent(site)}/metrics?${params}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error('dữ liệu không phải danh sách');
    return data.filter((r): r is PathViews => typeof r?.x === 'string' && typeof r?.y === 'number');
  } catch (e) {
    console.warn(
      `Umami: không đọc được lượt xem, blog xếp theo Mới nhất (${(e as Error).message}).`,
    );
    return null;
  }
}

const SLUG = /^[a-z0-9-]+$/;

/**
 * Địa chỉ blog trước R18 (bản Việt từng nằm dưới /vi/blog/), còn trong số liệu 90 ngày của Umami.
 * Bản Anh cũ ở /blog/ nay trùng địa chỉ bản Việt nên không tách được; lượt xem đó tính cho bản Việt.
 */
const LEGACY_BLOG: Record<Locale, string[]> = { en: [], vi: ['/vi/blog/'] };

/** Lượt xem từng bài của một ngôn ngữ. Bỏ trang danh sách, trang chủ đề và đường dẫn lạ. */
export function viewsBySlug(rows: PathViews[], l: Locale): Map<string, number> {
  const prefixes = [PAGE_PATHS.blog[l], ...LEGACY_BLOG[l]];
  const out = new Map<string, number>();
  for (const { x, y } of rows) {
    if (!Number.isFinite(y) || y <= 0) continue;
    const path = x.split(/[?#]/)[0] ?? '';
    const prefix = prefixes.find((p) => path.startsWith(p));
    if (!prefix) continue;
    const slug = path.slice(prefix.length).replace(/\/$/, '');
    if (!SLUG.test(slug)) continue;
    out.set(slug, (out.get(slug) ?? 0) + y);
  }
  return out;
}

/**
 * Thứ tự slug cho "Đọc nhiều": nhiều lượt trước, bằng lượt thì bài mới hơn trước, bài chưa có lượt
 * xếp cuối theo Mới nhất. Chưa đủ dữ liệu thì null (ẩn nút).
 */
export function mostReadOrder(
  posts: { slug: string; publishedAt: string }[],
  views: Map<string, number> | null,
): string[] | null {
  if (!views) return null;
  const seen = posts.map((p) => ({ ...p, n: views.get(p.slug) ?? 0 }));
  const total = seen.reduce((s, p) => s + p.n, 0);
  const withViews = seen.filter((p) => p.n > 0).length;
  if (total < MOST_READ_MIN_VIEWS || withViews < MOST_READ_MIN_POSTS) return null;
  return seen
    .sort((a, b) => b.n - a.n || b.publishedAt.localeCompare(a.publishedAt))
    .map((p) => p.slug);
}

let cached: Promise<PathViews[] | null> | undefined;

/** Thứ tự "Đọc nhiều" cho danh sách bài của một ngôn ngữ. API chỉ gọi một lần mỗi lần build. */
export async function getMostReadOrder(
  posts: { slug: string; publishedAt: string }[],
  l: Locale,
): Promise<string[] | null> {
  cached ??=
    process.env.WINGX_FIXTURE === 'home'
      ? import('../../../tests/fixtures/blog-extra').then((m) => m.fixtureViews)
      : fetchPathViews();
  const rows = await cached;
  return mostReadOrder(posts, rows ? viewsBySlug(rows, l) : null);
}
