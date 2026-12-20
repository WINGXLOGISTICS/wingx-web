import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { FIELDS, migrateDoc, parseArgs } from './i18n-migrate.mjs';
import { firstUseIssues } from '../web/src/lib/i18n/glossary';

// SPEC R14 mục 4: chuyển ô chữ trong Sanity thành { en, vi }. Giữ nguyên chữ cũ ở bản en,
// điền bản vi theo scripts/i18n-vi.json, chạy lại không đổi gì thêm.
const VI = JSON.parse(readFileSync('scripts/i18n-vi.json', 'utf8')) as Record<string, string>;

const warehouse = {
  _id: 'warehouse-as',
  _type: 'warehouse',
  _rev: 'r1',
  name: 'An Suong',
  code: 'AS',
  region: 'Ho Chi Minh City',
  fire: 'Automatic fire protection',
  loading: 'Something new nobody translated',
  note: null,
  distances: ['8 km to Tan Son Nhat airport', '28 km to Cat Lai port'],
  photos: [
    { _key: 'p1', _type: 'image', asset: { _ref: 'image-1' }, alt: 'High pallet racking aisle' },
  ],
  services: [{ _key: 's1', _type: 'service', name: 'Distribution center', code: 'DC' }],
  availableArea: 1000,
};

describe('i18n-migrate', () => {
  it('chữ cũ thành { en, vi }, kể cả tên kho (R14 g); số, mã, ảnh giữ nguyên', () => {
    const { set, missing } = migrateDoc(warehouse, VI);
    expect(set.region).toEqual({ _type: 'localeString', en: 'Ho Chi Minh City', vi: 'TP.HCM' });
    expect(set.fire).toEqual({
      _type: 'localeString',
      en: 'Automatic fire protection',
      vi: 'Hệ thống chữa cháy tự động',
    });
    expect(set.distances).toEqual({
      _type: 'localeStringList',
      en: ['8 km to Tan Son Nhat airport', '28 km to Cat Lai port'],
      vi: ['8 km tới sân bay Tân Sơn Nhất', '28 km tới cảng Cát Lái'],
    });
    expect(set.photos).toEqual([
      {
        _key: 'p1',
        _type: 'image',
        asset: { _ref: 'image-1' },
        alt: {
          _type: 'localeString',
          en: 'High pallet racking aisle',
          vi: 'Lối đi giữa các dãy kệ pallet cao',
        },
      },
    ]);
    expect(set.services[0].name.vi).toBe('Trung tâm phân phối');
    expect(set.services[0].code).toBe('DC');
    expect(set.name).toEqual({ _type: 'localeString', en: 'An Suong', vi: 'An Sương' });
    for (const k of ['code', 'availableArea', 'note']) expect(set).not.toHaveProperty(k);
    expect(missing).toEqual(['warehouse-as.loading']);
    expect(set.loading).toEqual({ _type: 'localeString', en: 'Something new nobody translated' });
  });

  it('chạy lại trên dữ liệu đã chuyển thì không đổi gì', () => {
    const { set } = migrateDoc(warehouse, VI);
    const again = migrateDoc({ ...warehouse, ...set }, VI);
    expect(again.set).toEqual({});
    expect(again.missing).toEqual([]);
  });

  it('địa chỉ công ty đã viết tiếng Việt: chép sang cả hai bản', () => {
    const { set } = migrateDoc(
      { _id: 'siteSettings', _type: 'siteSettings', address: 'Địa chỉ mẫu', headOffice: null },
      VI,
    );
    expect(set).toEqual({ address: { _type: 'localeText', en: 'Địa chỉ mẫu', vi: 'Địa chỉ mẫu' } });
  });

  it('bản nháp (drafts.) chuyển như bản đã publish', () => {
    const { set } = migrateDoc(
      {
        _id: 'drafts.privacyPolicy',
        _type: 'privacyPolicy',
        sections: [{ _key: 'a', _type: 'section', heading: 'Cookies', body: 'X' }],
      },
      VI,
    );
    expect(set.sections[0].heading).toEqual({ _type: 'localeString', en: 'Cookies', vi: 'Cookie' });
    expect(set.sections[0].body).toEqual({ _type: 'localeText', en: 'X' });
  });

  it('chỉ chạy thật khi có --apply; mặc định chạy thử, dataset bắt buộc ghi rõ', () => {
    expect(parseArgs(['--dataset', 'copy-r14'])).toEqual({ dataset: 'copy-r14', apply: false });
    expect(parseArgs(['--dataset', 'production', '--apply'])).toEqual({
      dataset: 'production',
      apply: true,
    });
    expect(() => parseArgs([])).toThrow(/--dataset/);
  });

  it('đủ loại và ô theo SPEC R14 mục 4', () => {
    expect(Object.keys(FIELDS).sort()).toEqual(
      ['privacyPolicy', 'siteSettings', 'stat', 'transportService', 'warehouse'].sort(),
    );
  });

  it('bản dịch đúng quy tắc viết tắt và không để trống', () => {
    expect(Object.values(VI).filter((v) => v.trim() === '')).toEqual([]);
    const per = Object.values(VI).filter((v) => /\b(MSDS|CFS|KCN|FCL|LCL|FTL|LTL)\b/.test(v));
    for (const v of per) expect(firstUseIssues(v)).toEqual([]);
  });
});
