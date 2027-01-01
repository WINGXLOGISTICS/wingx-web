import type { BodyBlock } from './post-body';
import type { SiteSettings } from './sanity';

// Link của công ty (SPEC R24). Địa chỉ thật chỉ nằm trong Sanity "Thông tin chung".

function parseHttps(raw: string | null | undefined): URL | null {
  try {
    const u = new URL(raw?.trim() ?? '');
    return u.protocol === 'https:' ? u : null;
  } catch {
    return null;
  }
}

/**
 * Hồ sơ WingX trên Google Maps (ô gbpUrl). Link loại khác, ví dụ share.google mở trang tìm kiếm chứ
 * không mở bản đồ, thì trả null để nơi dùng giữ cách cũ.
 */
export function mapsProfile(s: Pick<SiteSettings, 'gbpUrl'> | null): string | null {
  const u = parseHttps(s?.gbpUrl);
  if (!u) return null;
  const ok =
    u.hostname === 'maps.app.goo.gl' ||
    u.hostname === 'maps.google.com' ||
    (/^(www\.)?google\.com$/.test(u.hostname) && /^\/maps(\/|$)/.test(u.pathname));
  return ok ? u.href : null;
}

/** Mã số trang WingX mà các bài blog đang dùng trong link. Nhãn trùng với socialLinks (footer.ts). */
const PAGE_IDS = [
  { label: 'LinkedIn', host: 'linkedin.com', path: /^\/company\/144260370\/?$/ },
  { label: 'Facebook', host: 'facebook.com', path: /^\/1434920496380435\/?$/ },
] as const;

function companyHref(href: string, social: { label: string; href: string }[]): string {
  const u = parseHttps(href);
  const page =
    u &&
    PAGE_IDS.find(
      (p) =>
        (u.hostname === p.host || u.hostname.endsWith(`.${p.host}`)) && p.path.test(u.pathname),
    );
  return (page && social.find((l) => l.label === page.label)?.href) || href;
}

/**
 * Link dạng số của trang LinkedIn, Facebook WingX trong thân bài đổi sang link ở "Thông tin chung":
 * link LinkedIn dạng số bắt khách đăng nhập. Làm lúc dựng trang, không sửa bài trong Sanity.
 */
export function withCompanyLinks(
  body: BodyBlock[],
  social: { label: string; href: string }[],
): BodyBlock[] {
  return body.map((b) =>
    b._type === 'block' && b.markDefs?.length
      ? { ...b, markDefs: b.markDefs.map((d) => ({ ...d, href: companyHref(d.href, social) })) }
      : b,
  );
}
