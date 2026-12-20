import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HUB_TARGETS, SERVICE_CODES, hubDistances } from '../web/src/lib/warehouse-services';
import { firstUseIssues } from '../web/src/lib/i18n/glossary';
import {
  HUB_KM,
  SERVICE_TAGS,
  STEP_A,
  STEP_B,
  STEP_C,
  formatDiff,
  parseArgs,
  plan,
  run,
  // @ts-expect-error: file .mjs không có kiểu
} from './r18-warehouses.mjs';

type Doc = Record<string, unknown> & { _id: string; _rev: string };

/** Dữ liệu giống production trước R18 (rút gọn). */
function before(): Doc[] {
  const wh = (code: string, slug: string, extra: Record<string, unknown> = {}) => ({
    _id: `warehouse-${code.toLowerCase()}`,
    _rev: `r-${code}`,
    _type: 'warehouse',
    code,
    slug: { _type: 'slug', current: slug },
    name: { _type: 'localeString', en: 'Old', vi: 'Cũ' },
    fire: { _type: 'localeString', en: 'Automatic fire protection', vi: 'Hệ thống tự động' },
    ...extra,
  });
  return [
    wh('AS', 'an-suong'),
    wh('DG', 'dangerous-goods', { name: { _type: 'localeString', en: 'Dangerous goods' } }),
    wh('HP', 'hiep-phuoc'),
    wh('ST1', 'song-than-1'),
    wh('ST3', 'song-than-3'),
    wh('LD', 'long-duc'),
    // Bản nháp đang mở trong Studio cũng phải được sửa, kẻo Publish sau đó ghi đè.
    { ...wh('HP', 'hiep-phuoc'), _id: 'drafts.warehouse-hp', _rev: 'r-HP-draft' },
    {
      _id: 'siteSettings',
      _rev: 'r-s',
      _type: 'siteSettings',
      legalName: 'WINGX INVESTMENT JOINT STOCK COMPANY',
    },
  ];
}

/** Sanity client giả: ghi vào mảng docs, kiểm tra _rev như thật. */
function fakeClient(docs: Doc[]) {
  const commits: { id: string; rev: string; set: Record<string, unknown> }[][] = [];
  return {
    commits,
    fetch: async () => structuredClone(docs),
    transaction() {
      const ops: { id: string; rev: string; set: Record<string, unknown> }[] = [];
      return {
        patch(id: string, fn: (p: unknown) => void) {
          const op = { id, rev: '', set: {} as Record<string, unknown> };
          const p = {
            ifRevisionId(rev: string) {
              op.rev = rev;
              return p;
            },
            set(s: Record<string, unknown>) {
              op.set = s;
              return p;
            },
          };
          fn(p);
          ops.push(op);
        },
        async commit() {
          for (const op of ops) {
            const d = docs.find((x) => x._id === op.id)!;
            if (d._rev !== op.rev) throw new Error(`_rev đổi: ${op.id}`);
            Object.assign(d, structuredClone(op.set), { _rev: `${op.rev}+` });
          }
          commits.push(ops);
        },
      };
    },
  };
}

const quiet = () => {};
const DIST_KEYS = ['areaNote', 'distancesAsOf', 'distancesSource', 'hubDistances'];

describe('r18-warehouses: tham số', () => {
  it('cần --step A, B hoặc C; mặc định chạy thử trên production', () => {
    expect(parseArgs(['--step', 'a'])).toEqual({ step: 'A', dataset: 'production', write: false });
    expect(parseArgs(['--step', 'B', '--dataset', 'r18-copy', '--write'])).toEqual({
      step: 'B',
      dataset: 'r18-copy',
      write: true,
    });
    expect(() => parseArgs([])).toThrow(/--step/);
    expect(parseArgs(['--step', 'c']).step).toBe('C');
    expect(() => parseArgs(['--step', 'D'])).toThrow(/--step/);
  });
});

describe('r18-warehouses: bước A', () => {
  it('mã dịch vụ theo sheet, chỉ dùng mã có trong bảng chung', () => {
    for (const tags of Object.values(SERVICE_TAGS) as string[][])
      for (const t of tags) expect(SERVICE_CODES).toContain(t);
    expect(SERVICE_TAGS.LD).toEqual([
      'ecom-ffm',
      'retail-ffm',
      'dc',
      'bonded-cfs',
      'cross-border',
      'docking',
    ]);
  });

  it('khoảng cách theo bảng Nhi duyệt: đủ 4 điểm cho 6 kho, _key theo điểm đến, web đọc được', () => {
    expect(HUB_KM.AS).toEqual([35, 5, 70, 85]);
    expect(HUB_KM.LD).toEqual([35, 45, 30, 45]);
    const wh = STEP_A.warehouse as Record<string, Record<string, unknown>>;
    for (const [code, f] of Object.entries(wh)) {
      const rows = f.hubDistances as { _key: string; target: string; km: number }[];
      expect(
        rows.map((r) => r.target),
        code,
      ).toEqual([...HUB_TARGETS]);
      expect(rows.map((r) => r._key)).toEqual([...HUB_TARGETS]);
      expect(rows.every((r) => r.km > 0 && r.km % 5 === 0)).toBe(true);
      expect(f.distancesAsOf).toBe('2026-12-20');
      expect(f.distancesSource).toEqual({
        _type: 'localeString',
        en: 'Google Maps, shortest driving route, rounded to 5 km',
        vi: 'Google Maps, tuyến lái xe ngắn nhất, làm tròn 5 km',
      });
      expect(hubDistances(rows, f.distancesAsOf as string)).toEqual(
        rows.map(({ target, km }) => ({ target, km })),
      );
    }
  });

  it('chạy thử: in thay đổi, không ghi, không lưu bản sao', async () => {
    const docs = before();
    const client = fakeClient(docs);
    const out: string[] = [];
    const { changes, backup } = await run({
      client,
      step: 'A',
      dataset: 'production',
      write: false,
      log: (m: string) => out.push(m),
    });
    expect(client.commits).toEqual([]);
    expect(backup).toBeNull();
    expect(changes.map((c: { id: string }) => c.id)).toEqual([
      'drafts.warehouse-hp',
      'siteSettings',
      'warehouse-as',
      'warehouse-dg',
      'warehouse-hp',
      'warehouse-ld',
      'warehouse-st1',
      'warehouse-st3',
    ]);
    const text = out.join('\n');
    expect(text).toContain('warehouse-dg\n  serviceTags: (trống)\n    -> ["dg-chemical"]');
    expect(text).toContain('minLeaseMonths: (trống)\n    -> 3');
    expect(text).toContain('"Flexible to your needs" | "Linh hoạt theo nhu cầu"');
    expect(text).toContain('legalNameVi: (trống)\n    -> "Công ty Cổ phần Đầu tư WingX"');
    expect(text).toContain('chạy thử, chưa ghi');
  });

  it('chỉ thêm ô mới, không đụng ô cũ; thuê tối thiểu chỉ ở kho DG', () => {
    for (const c of plan(before(), 'A') as { id: string; set: Record<string, unknown> }[]) {
      const keys = Object.keys(c.set).sort();
      if (c.id === 'siteSettings') expect(keys).toEqual(['legalNameVi']);
      else if (c.id === 'warehouse-dg')
        expect(keys).toEqual([...DIST_KEYS, 'minLeaseMonths', 'serviceTags'].sort());
      else expect(keys).toEqual([...DIST_KEYS, 'serviceTags'].sort());
    }
  });

  it('ghi thật: lưu bản sao trước, ghi kèm _rev; chạy lại không đổi gì thêm', async () => {
    const docs = before();
    const client = fakeClient(docs);
    const dir = mkdtempSync(join(tmpdir(), 'r18-'));
    const first = await run({
      client,
      step: 'A',
      dataset: 'production',
      write: true,
      backupDir: dir,
      now: new Date('2026-12-20T10:00:00Z'),
      log: quiet,
    });
    expect(first.backup).toBe(
      join(dir, 'r18-warehouses-A-production-2026-12-20T10-00-00-000Z.json'),
    );
    const saved = JSON.parse(readFileSync(first.backup, 'utf8')) as Doc[];
    expect(saved).toHaveLength(8);
    expect(saved.every((d) => !('serviceTags' in d))).toBe(true);
    expect(client.commits).toHaveLength(1);
    expect(client.commits[0]!.find((o) => o.id === 'warehouse-as')!.rev).toBe('r-AS');

    const second = await run({
      client,
      step: 'A',
      dataset: 'production',
      write: true,
      backupDir: dir,
      log: quiet,
    });
    expect(second.changes).toEqual([]);
    expect(second.backup).toBeNull();
    expect(client.commits).toHaveLength(1);
    expect(formatDiff(second.changes)).toBe('Không có gì cần đổi.');
  });
});

describe('r18-warehouses: bước B', () => {
  it('kho DG: slug binh-chanh, tên Bình Chánh, mã giữ DG, PCCC riêng', () => {
    const dg = (plan(before(), 'B') as { id: string; set: Record<string, unknown> }[]).find(
      (c) => c.id === 'warehouse-dg',
    )!;
    expect(dg.set.slug).toEqual({ _type: 'slug', current: 'binh-chanh' });
    expect(dg.set.name).toEqual({ _type: 'localeString', en: 'Binh Chanh', vi: 'Bình Chánh' });
    expect(dg.set).not.toHaveProperty('code');
    expect((dg.set.fire as { vi: string }).vi).toBe('Hệ thống chữa cháy nước và foam chuyên dụng');
  });

  it('chỉ kho DG đổi slug, tên và PCCC; không kho nào đổi an ninh, dịch vụ, mô tả ngắn', () => {
    for (const c of plan(before(), 'B') as { id: string; set: Record<string, unknown> }[]) {
      for (const k of ['security', 'services', 'short']) expect(c.set).not.toHaveProperty(k);
      if (c.id === 'warehouse-dg') continue;
      expect(c.set).not.toHaveProperty('slug');
      expect(c.set).not.toHaveProperty('name');
      expect(c.set).not.toHaveProperty('fire');
    }
  });

  it('ghi xong chạy lại không đổi gì; diff in slug mới', async () => {
    const docs = before();
    const client = fakeClient(docs);
    const out: string[] = [];
    await run({
      client,
      step: 'B',
      dataset: 'r18-copy',
      write: true,
      backupDir: mkdtempSync(join(tmpdir(), 'r18-')),
      log: (m: string) => out.push(m),
    });
    expect(out.join('\n')).toContain('slug: "dangerous-goods"\n    -> "binh-chanh"');
    expect(docs.find((d) => d._id === 'warehouse-dg')!.code).toBe('DG');
    expect(plan(docs, 'B')).toEqual([]);
  });

  it('chữ tiếng Việt đúng quy tắc viết tắt; khu vực ngắn tối đa 20 ký tự', () => {
    const wh = STEP_B.warehouse as Record<string, Record<string, { en: string; vi: string }>>;
    for (const fields of Object.values(wh)) {
      for (const k of ['area', 'systems'])
        expect(firstUseIssues(fields[k]!.vi), `${k}: ${fields[k]!.vi}`).toEqual([]);
      expect(fields.locality!.en.length).toBeLessThanOrEqual(20);
      expect(fields.locality!.vi.length).toBeLessThanOrEqual(20);
    }
  });
});

/** Dữ liệu như production sau bước A và B: kho Bình Chánh đã có slug mới, mã còn DG. */
function afterB(): Doc[] {
  const docs = before();
  const dg = docs.find((d) => d._id === 'warehouse-dg')!;
  Object.assign(dg, {
    slug: { _type: 'slug', current: 'binh-chanh' },
    name: { _type: 'localeString', en: 'Binh Chanh', vi: 'Bình Chánh' },
    serviceTags: ['dg-chemical'],
    services: [{ _key: 'dg', name: 'Dangerous and controlled chemicals storage', code: 'DG' }],
  });
  return docs;
}

describe('r18-warehouses: bước C (mã Bình Chánh DG → BC)', () => {
  it('chỉ đổi ô code của warehouse-dg, từ DG thành BC', () => {
    expect(STEP_C.warehouse).toEqual({ DG: { code: 'BC' } });
    const changes = plan(afterB(), 'C') as { id: string; set: Record<string, unknown> }[];
    expect(changes.map((c) => [c.id, c.set])).toEqual([['warehouse-dg', { code: 'BC' }]]);
  });

  it('bản nháp đang mở của kho Bình Chánh cũng được đổi', () => {
    const docs = afterB();
    docs.push({ ...docs.find((d) => d._id === 'warehouse-dg')!, _id: 'drafts.warehouse-dg' });
    expect((plan(docs, 'C') as { id: string }[]).map((c) => c.id)).toEqual([
      'drafts.warehouse-dg',
      'warehouse-dg',
    ]);
  });

  it('chạy thử: in DG -> BC, không ghi', async () => {
    const docs = afterB();
    const client = fakeClient(docs);
    const out: string[] = [];
    const { backup } = await run({
      client,
      step: 'C',
      dataset: 'production',
      write: false,
      log: (m: string) => out.push(m),
    });
    expect(client.commits).toEqual([]);
    expect(backup).toBeNull();
    expect(out.join('\n')).toContain('warehouse-dg\n  code: "DG"\n    -> "BC"');
    expect(docs.find((d) => d._id === 'warehouse-dg')!.code).toBe('DG');
  });

  it('ghi thật: giữ _id, slug, mã dịch vụ DG; chạy lại không đổi gì', async () => {
    const docs = afterB();
    const client = fakeClient(docs);
    const dir = mkdtempSync(join(tmpdir(), 'r18-'));
    const first = await run({
      client,
      step: 'C',
      dataset: 'production',
      write: true,
      backupDir: dir,
      now: new Date('2026-12-20T10:00:00Z'),
      log: quiet,
    });
    expect(first.backup).toBe(
      join(dir, 'r18-warehouses-C-production-2026-12-20T10-00-00-000Z.json'),
    );
    const saved = JSON.parse(readFileSync(first.backup, 'utf8')) as Doc[];
    expect(saved.map((d) => [d._id, d.code])).toEqual([['warehouse-dg', 'DG']]);
    const bc = docs.find((d) => d._id === 'warehouse-dg')!;
    expect(bc.code).toBe('BC');
    expect(bc.slug).toEqual({ _type: 'slug', current: 'binh-chanh' });
    expect(bc.serviceTags).toEqual(['dg-chemical']);
    expect((bc.services as { code: string }[])[0]!.code).toBe('DG');
    expect(docs.filter((d) => d.code === 'DG')).toEqual([]);

    const second = await run({ client, step: 'C', dataset: 'production', write: true, log: quiet });
    expect(second.changes).toEqual([]);
    expect(client.commits).toHaveLength(1);
  });

  it('sau bước C, bước A và B vẫn nhận ra kho Bình Chánh (tìm theo _id, không theo mã)', async () => {
    const docs = afterB();
    const client = fakeClient(docs);
    for (const step of ['A', 'B', 'C'])
      await run({
        client,
        step,
        dataset: 'production',
        write: true,
        backupDir: mkdtempSync(join(tmpdir(), 'r18-')),
        log: quiet,
      });
    expect(docs.find((d) => d._id === 'warehouse-dg')!.code).toBe('BC');
    expect(plan(docs, 'A')).toEqual([]);
    expect(plan(docs, 'B')).toEqual([]);
    // Bước A, B không đổi mã ngược lại DG.
    for (const step of ['A', 'B'])
      for (const c of plan(before(), step) as { set: Record<string, unknown> }[])
        expect(c.set).not.toHaveProperty('code');
  });
});
