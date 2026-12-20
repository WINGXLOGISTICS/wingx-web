import { describe, expect, it } from 'vitest';
import { localize, localizeSiteData, type RawSiteData } from './localize';

// SPEC R14 mục 4: ô chữ trong Sanity là { en, vi }. Thiếu vi thì dùng tạm en và ghi vào danh sách.
describe('localize', () => {
  it('chữ cũ (chưa chuyển dữ liệu) giữ nguyên ở cả hai ngôn ngữ', () => {
    expect(localize('Forklifts', 'vi')).toBe('Forklifts');
    expect(localize('Forklifts', 'en')).toBe('Forklifts');
  });

  it('ô hai ngôn ngữ lấy đúng bản', () => {
    const v = { en: 'Forklifts', vi: 'Xe nâng' };
    expect(localize(v, 'en')).toBe('Forklifts');
    expect(localize(v, 'vi')).toBe('Xe nâng');
  });

  it('thiếu vi thì dùng en và báo ô thiếu; trống cả hai thì null', () => {
    const missing: string[] = [];
    expect(localize({ en: 'Forklifts', vi: '  ' }, 'vi', missing, 'warehouse-as.loading')).toBe(
      'Forklifts',
    );
    expect(missing).toEqual(['warehouse-as.loading']);
    expect(localize({ en: '' }, 'vi')).toBeNull();
    expect(localize(null, 'vi')).toBeNull();
  });

  it('bản en không báo thiếu', () => {
    const missing: string[] = [];
    localize({ en: 'A' }, 'en', missing, 'x');
    expect(missing).toEqual([]);
  });
});

describe('localizeSiteData', () => {
  const raw = {
    warehouses: [
      {
        _id: 'warehouse-as',
        code: 'AS',
        name: 'An Suong',
        slug: 'an-suong',
        region: { en: 'Ho Chi Minh City', vi: 'TP.HCM' },
        locality: 'HCMC',
        short: { en: 'Fulfillment', vi: 'Xử lý đơn hàng' },
        dangerousGoods: false,
        area: { en: 'An Suong area' },
        mapUrl: null,
        photos: [{ url: 'u', alt: { en: 'Racking', vi: 'Kệ hàng' }, width: 1, height: 1 }],
        fire: null,
        security: 'CCTV',
        loading: null,
        cargo: null,
        systems: null,
        cargoTypes: ['general'],
        availableArea: null,
        availableAreaAsOf: null,
        distances: { en: ['8 km to Tan Son Nhat airport'], vi: ['8 km tới sân bay Tân Sơn Nhất'] },
        services: [{ name: { en: 'Distribution center', vi: 'Trung tâm phân phối' }, code: 'DC' }],
        note: null,
      },
    ],
    priceTable: null,
    transportServices: [
      {
        _id: 'transport-fcl',
        name: { en: 'Full container', vi: 'Hàng nguyên container' },
        code: 'FCL',
        status: 'live',
        summary: null,
        coverage: null,
        vehicle: null,
        pricing: { en: 'Per container', vi: 'Theo container' },
        bestFor: null,
        icon: 'fcl',
      },
    ],
    stats: [{ _id: 's1', page: 'home', value: 6, unit: null, label: { en: 'warehouses' } }],
    settings: {
      email: 'info@wingx-logistics.vn',
      hotline: null,
      legalName: null,
      taxCode: null,
      address: { en: '22C Dong Xoai', vi: '22C Đồng Xoài' },
      headOffice: null,
      transportLicence: null,
      linkedinUrl: null,
      facebookUrl: null,
      gbpUrl: null,
    },
    privacy: {
      updatedAt: '2026-12-19',
      approvedAt: null,
      sections: [{ heading: { en: 'Cookies', vi: 'Cookie' }, body: { en: 'None.' } }],
    },
    posts: [],
  } as unknown as RawSiteData;

  it('bản vi: chữ tiếng Việt, thiếu thì dùng en và liệt kê', () => {
    const { data, missing } = localizeSiteData(raw, 'vi');
    const w = data.warehouses[0]!;
    expect(w.region).toBe('TP.HCM');
    expect(w.area).toBe('An Suong area');
    expect(w.photos[0]!.alt).toBe('Kệ hàng');
    expect(w.distances).toEqual(['8 km tới sân bay Tân Sơn Nhất']);
    expect(w.services[0]!.name).toBe('Trung tâm phân phối');
    expect(w.security).toBe('CCTV');
    expect(data.transportServices[0]!.pricing).toBe('Theo container');
    expect(data.stats[0]!.label).toBe('warehouses');
    expect(data.settings!.address).toBe('22C Đồng Xoài');
    expect(data.privacy!.sections[0]).toEqual({ heading: 'Cookie', body: 'None.' });
    expect(missing).toEqual(['warehouse-as.area', 's1.label', 'privacyPolicy.sections[0].body']);
  });

  it('bản en giữ chữ tiếng Anh, không thiếu ô nào', () => {
    const { data, missing } = localizeSiteData(raw, 'en');
    expect(data.warehouses[0]!.region).toBe('Ho Chi Minh City');
    expect(data.warehouses[0]!.distances).toEqual(['8 km to Tan Son Nhat airport']);
    expect(missing).toEqual([]);
  });
});

// Vị trí tuyển dụng hai ngôn ngữ (R15, bản tiếng Việt).
describe('localizeSiteData: jobs', () => {
  const raw = {
    warehouses: [],
    transportServices: [],
    stats: [],
    settings: null,
    privacy: null,
    posts: [],
    jobs: [
      {
        title: { en: 'Marketing Intern', vi: 'Thực tập sinh Marketing' },
        subtitle: null,
        slug: 'marketing-intern',
        team: { en: 'Marketing', vi: 'Marketing' },
        employmentType: 'internship',
        experience: { en: '2 months' },
        pay: 'Paid',
        hours: null,
        workMode: null,
        summary: { en: 'A paid internship.', vi: 'Thực tập có lương.' },
        about: { en: 'About.', vi: 'Giới thiệu.' },
        duties: { en: ['Write', ' '], vi: ['Viết bài'] },
        requirements: ['Graduate'],
        niceToHave: [],
        benefits: { en: ['Leave'] },
        postedAt: '2026-12-20',
      },
    ],
  } as unknown as RawSiteData;

  it('bản vi lấy chữ tiếng Việt; ô chưa dịch dùng tạm en và báo thiếu theo slug', () => {
    const { data, missing } = localizeSiteData(raw, 'vi');
    expect(data.jobs[0]).toMatchObject({
      title: 'Thực tập sinh Marketing',
      subtitle: null,
      experience: '2 months',
      pay: 'Paid',
      summary: 'Thực tập có lương.',
      duties: ['Viết bài'],
      requirements: ['Graduate'],
      niceToHave: [],
      benefits: ['Leave'],
      slug: 'marketing-intern',
      employmentType: 'internship',
    });
    expect(missing).toEqual(['job-marketing-intern.experience', 'job-marketing-intern.benefits']);
  });

  it('bản en bỏ dòng trống trong danh sách', () => {
    const { data, missing } = localizeSiteData(raw, 'en');
    expect(data.jobs[0]).toMatchObject({ title: 'Marketing Intern', duties: ['Write'] });
    expect(missing).toEqual([]);
  });
});
