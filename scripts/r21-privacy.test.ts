import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { applyEdit, EDITS, HEAD_OFFICE_EN, parseArgs, plan, run } from './r21-privacy.mjs';

// SPEC R21 mục 5: sửa chữ trang bảo mật trong Sanity, mặc định chỉ chạy thử.

interface Edit {
  key: string;
  lang: 'vi' | 'en';
  from: string;
  to: string;
}
const edits = EDITS as Edit[];

/** Tài liệu mẫu: mỗi mục có chữ cũ nằm giữa đoạn văn. */
const privacyDoc = (id = 'privacyPolicy') => ({
  _id: id,
  _rev: 'r1',
  _type: 'privacyPolicy',
  updatedAt: '2026-12-20',
  sections: [...new Set(edits.map((e) => e.key))].map((key) => ({
    _key: key,
    body: Object.fromEntries(
      edits.filter((e) => e.key === key).map((e) => [e.lang, `Đầu. ${e.from}`]),
    ),
  })),
});
const settingsDoc = {
  _id: 'siteSettings',
  _rev: 'r2',
  _type: 'siteSettings',
  headOffice: { en: '0993/3D đường An Phú Đông 27', vi: '0993/3D đường An Phú Đông 27' },
};

type Doc = ReturnType<typeof privacyDoc> | typeof settingsDoc;

/** Ghi các thay đổi vào bản sao tài liệu, như Sanity làm. */
function applied(docs: Doc[], date: string) {
  const out = structuredClone(docs);
  for (const c of plan(docs, date)) {
    const doc = out.find((d) => d._id === c.id)!;
    for (const [path, value] of Object.entries(c.set as Record<string, string>)) {
      const m = /^sections\[_key=="(.+)"\]\.body\.(vi|en)$/.exec(path);
      if (m && 'sections' in doc) doc.sections.find((s) => s._key === m[1])!.body[m[2]!] = value;
      else if (path === 'updatedAt' && 'updatedAt' in doc) doc.updatedAt = value;
      else if (path === 'headOffice.en' && 'headOffice' in doc) doc.headOffice.en = value;
      else throw new Error(path);
    }
  }
  return out;
}

describe('plan', () => {
  it('sửa đủ các mục ở cả hai ngôn ngữ, đổi ngày cập nhật, địa chỉ trụ sở bản Anh', () => {
    const changes = plan([privacyDoc(), settingsDoc], '2026-12-31');
    expect(changes.map((c: { id: string }) => c.id)).toEqual(['privacyPolicy', 'siteSettings']);
    expect(Object.keys(changes[0].set)).toHaveLength(edits.length + 1);
    expect(changes[0].set.updatedAt).toBe('2026-12-31');
    expect(changes[1].set).toEqual({ 'headOffice.en': HEAD_OFFICE_EN });
  });

  it('chạy lại sau khi ghi thì không còn gì để đổi, kể cả ngày', () => {
    const done = applied([privacyDoc(), settingsDoc], '2026-12-31');
    expect(plan(done, '2027-01-15')).toEqual([]);
    const text = JSON.stringify(done);
    expect(text).not.toMatch(/sớm nhất có thể|as soon as possible/);
  });

  it('sửa cả bản nháp', () => {
    expect(plan([privacyDoc('drafts.privacyPolicy')], null)[0].id).toBe('drafts.privacyPolicy');
  });

  it('chữ trong Sanity đã bị sửa khác thì dừng, không đoán', () => {
    const doc = privacyDoc();
    doc.sections[1]!.body.vi = 'Ai đó đã viết lại.';
    expect(() => plan([doc], null)).toThrow(/khác lúc viết script/);
    expect(() => applyEdit('a a', { key: 'k', lang: 'vi', from: 'a', to: 'b' })).toThrow();
  });
});

describe('chữ mới', () => {
  it('có mốc thời gian cụ thể, câu Umami nói đúng theo tài liệu của Umami', () => {
    const all = edits.map((e) => e.to).join('\n');
    expect(all).not.toMatch(/sớm nhất có thể|as soon as possible|—/);
    expect(all).toContain('không lưu địa chỉ IP trong dữ liệu thống kê');
    expect(all).toContain('does not keep IP addresses in its analytics data');
  });
});

describe('parseArgs và run', () => {
  it('mặc định chạy thử; ghi thật phải có ngày', () => {
    expect(parseArgs([])).toEqual({ date: null, write: false, dataset: 'production' });
    expect(() => parseArgs(['--write'])).toThrow(/--date/);
    expect(() => parseArgs(['--date', '31/12/2026'])).toThrow(/--date/);
  });

  const fakeClient = () => {
    const calls: unknown[] = [];
    const patch = (id: string, fn: (p: unknown) => unknown) => {
      const p = {
        ifRevisionId: (rev: string) => ({ set: (set: unknown) => calls.push({ id, rev, set }) }),
      };
      fn(p);
    };
    return {
      calls,
      fetch: async () => [privacyDoc(), settingsDoc],
      transaction: () => ({ patch, commit: async () => calls.push('commit') }),
    };
  };
  const base = { dataset: 'production', log: () => {}, date: '2026-12-31' };

  it('chạy thử không ghi gì', async () => {
    const client = fakeClient();
    const out = await run({ ...base, client, write: false });
    expect(out.changes).toHaveLength(2);
    expect(client.calls).toEqual([]);
  });

  it('ghi thật: lưu bản sao trước, ghi kèm kiểm tra _rev trong một lần', async () => {
    const client = fakeClient();
    const backupDir = mkdtempSync(join(tmpdir(), 'r21-'));
    const out = await run({ ...base, client, write: true, backupDir });
    expect(JSON.parse(readFileSync(out.backup, 'utf8'))).toHaveLength(2);
    expect(client.calls).toHaveLength(3);
    expect(client.calls[0]).toMatchObject({ id: 'privacyPolicy', rev: 'r1' });
    expect(client.calls[2]).toBe('commit');
  });
});
