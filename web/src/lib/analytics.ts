/**
 * Đo lượt xem và lượt bấm bằng Umami Cloud (SPEC R12 Đợt 2): không cookie, không lưu IP.
 * Mọi sự kiện đi qua track(); chỉ các khóa trong EVENTS được gửi, không gửi dữ liệu cá nhân.
 */
export const EVENTS = {
  lead_submitted: ['service'],
  quote_start: ['service'],
  form_error: ['fields'],
  contact_click: ['channel', 'place'],
  estimate_used: [],
  blog_read: ['slug'],
  blog_share: ['network', 'place', 'slug'],
} as const satisfies Record<string, readonly string[]>;

export type EventName = keyof typeof EVENTS;
type Props<N extends EventName> = Partial<Record<(typeof EVENTS)[N][number], string>>;

const MAX = 100;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Thẻ script Umami: chỉ web thật, chỉ khi có Website ID đúng dạng. */
export function umamiScript(env: string, websiteId: string | undefined, siteUrl: string) {
  if (env !== 'production' || !websiteId || !UUID.test(websiteId)) return null;
  return {
    src: 'https://cloud.umami.is/script.js',
    websiteId,
    domains: new URL(siteUrl).hostname,
  };
}

/** Dữ liệu kèm sự kiện: chỉ khóa được phép, giá trị cắt 100 ký tự, bỏ giá trị rỗng. */
export function eventData<N extends EventName>(
  name: N,
  props: Props<N> = {},
): Record<string, string> | undefined {
  const keys: readonly string[] = EVENTS[name];
  const out = Object.fromEntries(
    Object.entries(props as Record<string, unknown>)
      .filter(([k, v]) => keys.includes(k) && typeof v === 'string' && v !== '')
      .map(([k, v]) => [k, (v as string).slice(0, MAX)]),
  );
  return Object.keys(out).length ? out : undefined;
}

type Umami = { track(name: string, data?: Record<string, string>): void };

/** Gửi sự kiện nếu Umami đã tải; lỗi (trình chặn quảng cáo…) không làm hỏng trang. */
export function track<N extends EventName>(name: N, props?: Props<N>): void {
  const u = (globalThis as { umami?: Umami }).umami;
  if (!u || typeof u.track !== 'function') return;
  const data = eventData(name, props);
  try {
    if (data) u.track(name, data);
    else u.track(name);
  } catch {
    // Bỏ qua.
  }
}

const isHost = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

export type ContactChannel = 'hotline' | 'email' | 'zalo' | 'linkedin' | 'facebook';

/** Kênh liên hệ của một link (khóa `channel` của contact_click), null nếu không phải link liên hệ. */
export function contactType(href: string): ContactChannel | null {
  if (href.startsWith('tel:')) return 'hotline';
  if (href.startsWith('mailto:')) return 'email';
  let host: string;
  try {
    host = new URL(href).hostname;
  } catch {
    return null;
  }
  if (isHost(host, 'zalo.me')) return 'zalo';
  if (isHost(host, 'linkedin.com')) return 'linkedin';
  if (isHost(host, 'facebook.com')) return 'facebook';
  return null;
}

const PLACES = ['float', 'footer', 'contact'] as const;

/** Chỗ đặt link liên hệ (khóa `place` của contact_click, SPEC R18 mục 4); chỗ khác thì bỏ. */
export function contactPlace(v: string | undefined): (typeof PLACES)[number] | undefined {
  return PLACES.find((p) => p === v);
}

/** Đã đọc tới 75% trang chưa. Trang ngắn hơn màn hình thì không tính. */
export function readDone(scrollY: number, viewport: number, docHeight: number): boolean {
  if (docHeight <= viewport) return false;
  return (scrollY + viewport) / docHeight >= 0.75;
}
