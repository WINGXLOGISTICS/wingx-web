import { cleanSource, type LeadSource } from '@wingx/quote';

/**
 * Nguồn của khách cho form báo giá (SPEC R12 Đợt 1). Lưu trong sessionStorage của tab:
 * đóng tab là mất. Không dùng cookie, không dùng localStorage.
 */
export const SOURCE_KEY = 'wx_source';

interface SessionStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Nguồn của trang đang mở: UTM trong link, đường dẫn trang, tên miền dẫn tới (khác web WingX). */
export function captureSource(href: string, referrer: string): LeadSource {
  const url = new URL(href);
  let referrerHost = '';
  try {
    const host = new URL(referrer).hostname;
    if (host !== url.hostname) referrerHost = host;
  } catch {
    // Không có hoặc không đọc được trang dẫn tới.
  }
  const q = url.searchParams;
  return cleanSource({
    utm_source: q.get('utm_source') ?? '',
    utm_medium: q.get('utm_medium') ?? '',
    utm_campaign: q.get('utm_campaign') ?? '',
    landing_page: url.pathname,
    referrer_host: referrerHost,
  });
}

/** Ghi nguồn ở trang khách vào đầu tiên; trang sau không ghi đè. */
export function rememberSource(store: SessionStore, href: string, referrer: string): void {
  try {
    if (store.getItem(SOURCE_KEY) === null) {
      store.setItem(SOURCE_KEY, JSON.stringify(captureSource(href, referrer)));
    }
  } catch {
    // Trình duyệt chặn sessionStorage: form vẫn gửi, các ô để trống.
  }
}

/** Đọc nguồn đã ghi, lọc lại vì dữ liệu trong trình duyệt có thể bị sửa. */
export function readSource(store: SessionStore): LeadSource {
  try {
    const raw: unknown = JSON.parse(store.getItem(SOURCE_KEY) ?? '{}');
    return cleanSource(raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {});
  } catch {
    return cleanSource({});
  }
}
