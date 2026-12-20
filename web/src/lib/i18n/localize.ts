import type {
  SiteData,
  SiteSettings,
  Stat,
  TransportService,
  Warehouse,
  WarehousePhoto,
  WarehouseService,
} from '../sanity';
import type { PrivacyPolicy } from '../privacy';
import type { Locale } from './locales';

// SPEC R14 mục 4: ô chữ trong Sanity dạng { en, vi }. Dữ liệu chưa chuyển (chữ thường) vẫn đọc được,
// nên web và script chuyển dữ liệu không phải lên cùng lúc.

/** Một ô chữ trong Sanity: chữ cũ, hoặc ô hai ngôn ngữ. */
export type Localized<T> = T | { en?: T | null; vi?: T | null } | null | undefined;

const isPair = <T>(v: Localized<T>): v is { en?: T | null; vi?: T | null } =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && ('en' in v || 'vi' in v);

const filled = (v: unknown): boolean =>
  Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null;

/**
 * Chữ của một ô theo ngôn ngữ. Thiếu bản vi thì dùng bản en và ghi `path` vào `missing`
 * (danh sách in ra lúc build để bổ sung trong Studio).
 */
export function localize<T>(
  v: Localized<T>,
  l: Locale,
  missing?: string[],
  path?: string,
): T | null {
  if (!isPair(v)) return filled(v) ? (v as T) : null;
  const own = v[l];
  if (filled(own)) return own as T;
  const en = v.en;
  if (!filled(en)) return null;
  if (l !== 'en' && missing && path) missing.push(path);
  return en as T;
}

type Raw<T, K extends keyof T> = Omit<T, K> & { [P in K]: Localized<NonNullable<T[P]>> };

export type RawWarehouse = Raw<
  Omit<Warehouse, 'photos' | 'services'>,
  | 'region'
  | 'area'
  | 'short'
  | 'fire'
  | 'security'
  | 'loading'
  | 'cargo'
  | 'systems'
  | 'note'
  | 'distances'
> & {
  _id?: string;
  photos: (Omit<WarehousePhoto, 'alt'> & { alt: Localized<string> })[];
  services: (Omit<WarehouseService, 'name'> & { name: Localized<string> })[];
};
export type RawTransportService = Raw<
  TransportService,
  'name' | 'summary' | 'coverage' | 'vehicle' | 'pricing' | 'bestFor'
> & { _id?: string };
export type RawStat = Raw<Stat, 'unit' | 'label'> & { _id?: string };
export type RawSettings = Raw<SiteSettings, 'address' | 'headOffice'>;
export type RawPrivacy = Omit<PrivacyPolicy, 'sections'> & {
  sections: { heading: Localized<string>; body: Localized<string> }[];
};

export interface RawSiteData extends Omit<
  SiteData,
  'warehouses' | 'transportServices' | 'stats' | 'settings' | 'privacy'
> {
  warehouses: RawWarehouse[];
  transportServices: RawTransportService[];
  stats: RawStat[];
  settings: RawSettings | null;
  privacy: RawPrivacy | null;
}

/** Dữ liệu web theo một ngôn ngữ, kèm danh sách ô thiếu bản dịch (dạng "warehouse-as.loading"). */
export function localizeSiteData(
  raw: RawSiteData,
  l: Locale,
): { data: SiteData; missing: string[] } {
  const missing: string[] = [];
  const t = <T>(v: Localized<T>, path: string) => localize(v, l, missing, path);

  const warehouses = raw.warehouses.map((w): Warehouse => {
    const id = w._id ?? w.slug;
    const f = (k: keyof RawWarehouse) => `${id}.${String(k)}`;
    const { _id, ...rest } = w;
    void _id;
    return {
      ...rest,
      region: t(w.region, f('region')) ?? '',
      area: t(w.area, f('area')),
      short: t(w.short, f('short')),
      fire: t(w.fire, f('fire')),
      security: t(w.security, f('security')),
      loading: t(w.loading, f('loading')),
      cargo: t(w.cargo, f('cargo')),
      systems: t(w.systems, f('systems')),
      note: t(w.note, f('note')),
      // Bỏ dòng trống trong danh sách (Studio cho thêm dòng rồi để trống).
      distances:
        t(w.distances, f('distances'))?.filter((d) => typeof d === 'string' && d.trim() !== '') ??
        null,
      photos: w.photos.map((p, i) => ({ ...p, alt: t(p.alt, `${id}.photos[${i}].alt`) ?? '' })),
      services: w.services.map((s, i) => ({
        ...s,
        name: t(s.name, `${id}.services[${i}].name`) ?? '',
      })),
    };
  });

  const transportServices = raw.transportServices.map((s): TransportService => {
    const { _id, ...rest } = s;
    const id = _id ?? s.code;
    return {
      ...rest,
      name: t(s.name, `${id}.name`) ?? '',
      summary: t(s.summary, `${id}.summary`),
      coverage: t(s.coverage, `${id}.coverage`),
      vehicle: t(s.vehicle, `${id}.vehicle`),
      pricing: t(s.pricing, `${id}.pricing`),
      bestFor: t(s.bestFor, `${id}.bestFor`),
    };
  });

  const stats = raw.stats.map((s): Stat => {
    const { _id, ...rest } = s;
    const id = _id ?? `stat-${s.page}-${s.value}`;
    return {
      ...rest,
      unit: t(s.unit, `${id}.unit`),
      label: t(s.label, `${id}.label`) ?? '',
    };
  });

  const settings: SiteSettings | null = raw.settings && {
    ...raw.settings,
    address: t(raw.settings.address, 'siteSettings.address'),
    headOffice: t(raw.settings.headOffice, 'siteSettings.headOffice'),
  };

  const privacy: PrivacyPolicy | null = raw.privacy && {
    ...raw.privacy,
    sections: raw.privacy.sections.map((s, i) => ({
      heading: t(s.heading, `privacyPolicy.sections[${i}].heading`) ?? '',
      body: t(s.body, `privacyPolicy.sections[${i}].body`) ?? '',
    })),
  };

  return {
    data: { ...raw, warehouses, transportServices, stats, settings, privacy },
    missing,
  };
}
