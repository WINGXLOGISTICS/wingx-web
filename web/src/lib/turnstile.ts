/**
 * Cloudflare Turnstile (SPEC R18 mục 10). Khóa site công khai lấy từ NEXT_PUBLIC_TURNSTILE_SITE_KEY;
 * trống thì không có widget và không tải script. Máy chủ (api/src/TurnstileVerifier.php) mới quyết định.
 */
import type { Locale } from './i18n/locales';

/** render=explicit: widget chỉ vẽ khi component gọi, không tự quét trang. */
export const TURNSTILE_SCRIPT =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** Tên ô ẩn trong form; PHP đọc đúng tên này (TurnstileVerifier::FIELD). */
export const TURNSTILE_FIELD = 'cf-turnstile-response';

export interface TurnstileOptions {
  sitekey: string;
  language: Locale;
  'response-field-name': string;
  'refresh-expired': 'auto';
  callback?: (token: string) => void;
}

export interface TurnstileApi {
  render: (el: HTMLElement, options: TurnstileOptions) => string | undefined;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

type TurnstileWindow = { turnstile?: TurnstileApi | undefined };

/** Khóa site: trống hoặc sai dạng thì null (không có widget). */
export function turnstileSiteKey(raw: string | undefined): string | null {
  const key = (raw ?? '').trim();
  return /^[0-9A-Za-z_-]{10,100}$/.test(key) ? key : null;
}

/** Tùy chọn vẽ widget. Chế độ Managed đặt trong Cloudflare, không đặt ở đây. */
export function turnstileOptions(
  sitekey: string,
  locale: Locale,
  callback?: (token: string) => void,
): TurnstileOptions {
  return {
    sitekey,
    language: locale,
    'response-field-name': TURNSTILE_FIELD,
    'refresh-expired': 'auto',
    ...(callback ? { callback } : {}),
  };
}

const pending = new WeakMap<object, Promise<TurnstileApi>>();

/** Tải script Turnstile 1 lần cho mỗi trang. Lỗi tải thì lần sau thử lại. */
export function loadTurnstile(
  doc: Pick<Document, 'createElement' | 'head'>,
  win: TurnstileWindow,
): Promise<TurnstileApi> {
  if (win.turnstile) return Promise.resolve(win.turnstile);
  const cached = pending.get(win);
  if (cached) return cached;
  const p = new Promise<TurnstileApi>((resolve, reject) => {
    const s = doc.createElement('script');
    s.src = TURNSTILE_SCRIPT;
    s.async = true;
    s.onload = () =>
      win.turnstile ? resolve(win.turnstile) : reject(new Error('turnstile: no api'));
    s.onerror = () => {
      pending.delete(win);
      reject(new Error('turnstile: script failed'));
    };
    doc.head.appendChild(s);
  });
  pending.set(win, p);
  return p;
}
