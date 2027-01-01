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
import type { JobOpening } from '../careers';
import type { Locale } from './locales';
import { hubDistances, serviceTags } from '../warehouse-services';
import { readMoreLinks, type RawReadMore, type WarehouseSpecs } from '../warehouse-story';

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

/** Ô mới của R18 (bước A): không bắt buộc, dữ liệu cũ chưa có. */
type R18Fields =
  | 'serviceTags'
  | 'hubDistances'
  | 'distancesSource'
  | 'distancesAsOf'
  | 'minLeaseMonths'
  | 'areaNote';

/** Ô mới của R23 (nội dung riêng, thông số): không bắt buộc. */
type R23Fields = 'story' | 'seoDescription' | 'specs';

/** Ô mới của R25 (dòng lớn và câu mở đầu): không bắt buộc. */
type R25Fields = 'pageHeading' | 'pageIntro';

export type RawWarehouse = Raw<
  Omit<Warehouse, 'photos' | 'services' | R18Fields | R23Fields | R25Fields>,
  | 'name'
  | 'locality'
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
  serviceTags?: unknown;
  hubDistances?: unknown;
  distancesSource?: Localized<string>;
  distancesAsOf?: string | null;
  minLeaseMonths?: number | null;
  areaNote?: Localized<string>;
  storyTitle?: Localized<string>;
  storyIntro?: Localized<string>;
  storySections?: { heading?: Localized<string>; body?: Localized<string> }[] | null;
  readMore?: (RawReadMore | null)[] | null;
  seoDescription?: Localized<string>;
  pageHeading?: Localized<string>;
  pageIntro?: Localized<string>;
  specs?: WarehouseSpecs | null;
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

/** Ô chữ của vị trí tuyển dụng (R15, bản tiếng Việt). */
const JOB_TEXT = [
  'title',
  'subtitle',
  'team',
  'experience',
  'pay',
  'hours',
  'workMode',
  'summary',
  'about',
] as const;
const JOB_LINES = ['duties', 'requirements', 'niceToHave', 'benefits'] as const;
export type RawJob = Raw<JobOpening, (typeof JOB_TEXT)[number] | (typeof JOB_LINES)[number]>;

export interface RawSiteData extends Omit<
  SiteData,
  'warehouses' | 'transportServices' | 'stats' | 'settings' | 'privacy' | 'jobs'
> {
  jobs: RawJob[];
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
    const { _id, storyTitle, storyIntro, storySections, readMore, ...rest } = w;
    void _id;
    const title = t(storyTitle, f('storyTitle'));
    const distances = hubDistances(w.hubDistances, w.distancesAsOf);
    return {
      ...rest,
      name: t(w.name, f('name')) ?? '',
      locality: t(w.locality, f('locality')),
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
      serviceTags: serviceTags(w.serviceTags),
      hubDistances: distances,
      distancesSource: distances.length ? t(w.distancesSource, f('distancesSource')) : null,
      distancesAsOf: distances.length ? (w.distancesAsOf ?? null) : null,
      minLeaseMonths:
        typeof w.minLeaseMonths === 'number' && w.minLeaseMonths > 0 ? w.minLeaseMonths : null,
      areaNote: t(w.areaNote, f('areaNote')),
      story: title
        ? {
            title,
            intro: t(storyIntro, f('storyIntro')),
            sections: (storySections ?? []).flatMap((s, i) => {
              const heading = t(s.heading, `${id}.storySections[${i}].heading`);
              const body = t(s.body, `${id}.storySections[${i}].body`);
              return heading && body ? [{ heading, body }] : [];
            }),
            readMore: readMoreLinks(readMore, l),
          }
        : null,
      seoDescription: t(w.seoDescription, f('seoDescription')),
      pageHeading: t(w.pageHeading, f('pageHeading')),
      pageIntro: t(w.pageIntro, f('pageIntro')),
      specs: w.specs ?? null,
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
    legalNameVi: raw.settings.legalNameVi ?? null,
  };

  const privacy: PrivacyPolicy | null = raw.privacy && {
    ...raw.privacy,
    sections: raw.privacy.sections.map((s, i) => ({
      heading: t(s.heading, `privacyPolicy.sections[${i}].heading`) ?? '',
      body: t(s.body, `privacyPolicy.sections[${i}].body`) ?? '',
    })),
  };

  const jobs = (raw.jobs ?? []).map((j): JobOpening => {
    const out = { ...j } as unknown as JobOpening;
    const path = (k: string) => `job-${j.slug}.${k}`;
    for (const k of JOB_TEXT)
      (out as unknown as Record<string, string | null>)[k] = t(j[k], path(k)) as string | null;
    for (const k of JOB_LINES) {
      const v = Array.isArray(j[k]) ? (j[k] as string[]) : j[k];
      // Bỏ dòng trống trước khi chọn bản, để ô vi chỉ có dòng trống thì dùng tạm en.
      const clean = (x: unknown) =>
        Array.isArray(x) ? x.filter((d) => typeof d === 'string' && d.trim() !== '') : x;
      const pair =
        v && typeof v === 'object' && !Array.isArray(v)
          ? { en: clean(v.en) as string[] | null, vi: clean(v.vi) as string[] | null }
          : (clean(v) as string[] | null);
      out[k] = t<string[]>(pair, path(k)) ?? [];
    }
    if (!out.title) out.title = j.slug;
    return out;
  });

  return {
    data: { ...raw, warehouses, transportServices, stats, settings, privacy, jobs },
    missing,
  };
}
