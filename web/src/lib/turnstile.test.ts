import { describe, expect, it, vi } from 'vitest';
import {
  TURNSTILE_SCRIPT,
  loadTurnstile,
  turnstileOptions,
  turnstileSiteKey,
  type TurnstileApi,
} from './turnstile';

// SPEC R18 mục 10: Cloudflare Turnstile cho form báo giá.

describe('turnstileSiteKey', () => {
  it('khóa trống hoặc sai dạng thì không có widget', () => {
    expect(turnstileSiteKey(undefined)).toBeNull();
    expect(turnstileSiteKey('')).toBeNull();
    expect(turnstileSiteKey('   ')).toBeNull();
    expect(turnstileSiteKey('"><script>')).toBeNull();
  });

  it('nhận khóa site thật và khóa thử của Cloudflare', () => {
    expect(turnstileSiteKey(' 0x4AAAAAAAB1c2D3e4F5g6H7 ')).toBe('0x4AAAAAAAB1c2D3e4F5g6H7');
    expect(turnstileSiteKey('1x00000000000000000000AA')).toBe('1x00000000000000000000AA');
  });
});

describe('turnstileOptions', () => {
  it('ngôn ngữ theo trang, ô ẩn đúng tên PHP đọc', () => {
    const cb = () => {};
    const o = turnstileOptions('0xKEY', 'vi', cb);
    expect(o).toMatchObject({
      sitekey: '0xKEY',
      language: 'vi',
      'response-field-name': 'cf-turnstile-response',
      'refresh-expired': 'auto',
    });
    expect(o.callback).toBe(cb);
    expect(turnstileOptions('0xKEY', 'en', cb).language).toBe('en');
  });
});

/** Trang giả: ghi lại thẻ script được thêm. */
function fakePage() {
  const added: Array<Record<string, unknown>> = [];
  const win: { turnstile?: TurnstileApi } = {};
  const doc = {
    createElement: vi.fn(() => ({}) as Record<string, unknown>),
    head: {
      appendChild: vi.fn((el: Record<string, unknown>) => {
        added.push(el);
        return el;
      }),
    },
  };
  return { added, win, doc };
}

const api: TurnstileApi = { render: () => 'w1', reset: () => {}, remove: () => {} };

describe('loadTurnstile', () => {
  it('thêm script đúng 1 lần, chế độ render tự gọi', async () => {
    const { added, win, doc } = fakePage();
    const first = loadTurnstile(doc as never, win);
    const second = loadTurnstile(doc as never, win);
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({ src: TURNSTILE_SCRIPT, async: true });
    win.turnstile = api;
    (added[0]!.onload as () => void)();
    await expect(first).resolves.toBe(api);
    await expect(second).resolves.toBe(api);
  });

  it('đã có window.turnstile thì không tải lại', async () => {
    const { added, win, doc } = fakePage();
    win.turnstile = api;
    await expect(loadTurnstile(doc as never, win)).resolves.toBe(api);
    expect(added).toHaveLength(0);
  });

  it('script lỗi thì báo lỗi để form vẫn gửi được (máy chủ quyết định)', async () => {
    const { added, win, doc } = fakePage();
    const p = loadTurnstile(doc as never, win);
    (added[0]!.onerror as () => void)();
    await expect(p).rejects.toThrow();
  });

  it('script đã có trên trang từ lần trước: chờ nó tải xong', async () => {
    const { added, win, doc } = fakePage();
    void loadTurnstile(doc as never, win).catch(() => {});
    const again = loadTurnstile(doc as never, win);
    expect(added).toHaveLength(1);
    win.turnstile = api;
    (added[0]!.onload as () => void)();
    await expect(again).resolves.toBe(api);
  });
});
