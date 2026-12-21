import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { schemaTypes } from '../studio/schemaTypes';
// @ts-expect-error: file .mjs không có kiểu
import { REBUILD_TYPES, WEBHOOK_FILTER } from './sanity-webhook.mjs';

// SPEC R19: Publish mọi nội dung web đọc trong Sanity thì web tự dựng lại.
// Bộ lọc webhook nằm trong Sanity manage (Nhi dán tay), nên repo giữ bản chuẩn ở đây
// và test giữ cho bản chuẩn, RUNBOOK và workflow khớp nhau.
const root = new URL('..', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');

describe('bộ lọc webhook Sanity', () => {
  it('gồm đủ mọi loại tài liệu trong Studio, không thừa', () => {
    const documentTypes = schemaTypes
      .filter((t) => t.type === 'document')
      .map((t) => t.name)
      .sort();
    expect([...REBUILD_TYPES].sort()).toEqual(documentTypes);
  });

  it('bỏ bản nháp và bản trong Content Release', () => {
    expect(WEBHOOK_FILTER).toContain('!(_id in path("drafts.**"))');
    expect(WEBHOOK_FILTER).toContain('!(_id in path("versions.**"))');
  });

  it('liệt kê từng loại trong _type in [...]', () => {
    const list = REBUILD_TYPES.map((t: string) => `"${t}"`).join(', ');
    expect(WEBHOOK_FILTER.startsWith(`_type in [${list}] && `)).toBe(true);
  });

  it('RUNBOOK ghi đúng chuỗi filter để Nhi dán', () => {
    expect(read('docs/RUNBOOK.md')).toContain('`' + WEBHOOK_FILTER + '`');
  });
});

describe('workflow content-rebuild', () => {
  const wf = parse(read('.github/workflows/content-rebuild.yml'));
  const steps: { name?: string; if?: string; run?: string }[] = wf.jobs.rebuild.steps;

  it('nhận webhook sanity-publish, lịch 6:00 và chạy tay', () => {
    expect(wf.on.repository_dispatch.types).toEqual(['sanity-publish']);
    expect(wf.on.schedule[0].cron).toBe('0 23 * * *');
    expect(wf.on).toHaveProperty('workflow_dispatch');
  });

  it('Publish liền nhau: lần mới hủy lần đang đợi', () => {
    expect(wf.concurrency).toEqual({ group: 'content-rebuild', 'cancel-in-progress': true });
  });

  it('chỉ webhook mới đợi 60 giây, trước khi gọi dựng', () => {
    const waitIndex = steps.findIndex((s) => /sleep 60\b/.test(s.run ?? ''));
    expect(waitIndex).toBeGreaterThanOrEqual(0);
    expect(steps[waitIndex]?.if).toBe("github.event_name == 'repository_dispatch'");
    const firstDeploy = steps.findIndex((s) => /gh workflow run deploy\.yml/.test(s.run ?? ''));
    expect(waitIndex).toBeLessThan(firstDeploy);
  });

  it('web thật luôn dựng từ tag phát hành, không từ main', () => {
    const prod = steps.filter((s) => /target=production/.test(s.run ?? ''));
    expect(prod).toHaveLength(1);
    expect(prod[0]?.run).toContain('--ref "$TAG"');
    expect(prod[0]?.run).toContain('ref="$TAG"');
    expect(prod[0]?.run).not.toMatch(/\bmain\b/);
  });
});
