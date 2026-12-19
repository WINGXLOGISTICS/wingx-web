import { describe, expect, it } from 'vitest';
// @ts-expect-error: file .mjs không có kiểu
import { BOTS, checkBots, formatReport } from './check-bots.mjs';

// SPEC R10, mục 1: bot tìm kiếm và bot AI phải vào được web thật.
const fakeFetch =
  (blocked: string[]) => async (url: string, init: { headers: Record<string, string> }) => {
    const ua = init.headers['User-Agent'] ?? '';
    const hit = blocked.some((b) => ua.includes(b));
    return { status: hit ? 406 : 200, url };
  };

describe('BOTS', () => {
  it('có đủ bot đã chốt, không có Bytespider', () => {
    const names = BOTS.map((b: { name: string }) => b.name);
    for (const n of [
      'Googlebot',
      'bingbot',
      'GPTBot',
      'OAI-SearchBot',
      'ClaudeBot',
      'PerplexityBot',
      'Applebot',
      'CCBot',
    ]) {
      expect(names).toContain(n);
    }
    expect(names).not.toContain('Bytespider');
  });

  it('chuỗi User-Agent chứa đúng tên bot', () => {
    for (const b of BOTS) expect(b.ua).toContain(b.name);
  });
});

describe('checkBots', () => {
  it('mọi bot nhận 200 thì đạt', async () => {
    const r = await checkBots({
      base: 'https://example.test',
      paths: ['/', '/warehouse/'],
      fetchFn: fakeFetch([]),
    });
    expect(r.ok).toBe(true);
    expect(r.rows).toHaveLength(BOTS.length * 2);
  });

  it('bot bị chặn thì không đạt và nêu tên bot, trang, mã', async () => {
    const r = await checkBots({
      base: 'https://example.test/',
      paths: ['/'],
      fetchFn: fakeFetch(['PerplexityBot']),
    });
    expect(r.ok).toBe(false);
    const bad = r.rows.filter((x: { status: number }) => x.status !== 200);
    expect(bad).toEqual([{ bot: 'PerplexityBot', url: 'https://example.test/', status: 406 }]);
    expect(formatReport(r)).toMatch(/PerplexityBot.*406/);
  });

  it('lỗi mạng tính là không đạt, mã 0', async () => {
    const r = await checkBots({
      base: 'https://example.test',
      paths: ['/'],
      fetchFn: async () => {
        throw new Error('timeout');
      },
    });
    expect(r.ok).toBe(false);
    expect(r.rows[0].status).toBe(0);
  });
});
