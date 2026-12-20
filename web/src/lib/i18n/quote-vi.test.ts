import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { quoteOptions } from '@wingx/quote';
import { quoteText, VI_UI } from '../../content/quote';
import { firstUseIssues } from './glossary';

// SPEC R14 mục 6: form báo giá tiếng Việt. Chữ cố định trong QuoteForm và mọi lựa chọn
// trong packages/quote/options.json phải có bản dịch, thêm ô mới mà quên dịch là test đỏ.
const form = readFileSync(new URL('../../components/quote/QuoteForm.tsx', import.meta.url), 'utf8');

describe('form báo giá tiếng Việt', () => {
  it('mọi nhãn và gợi ý viết trong QuoteForm có bản dịch', () => {
    const used = [...form.matchAll(/\bL\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1]!);
    expect(used.length).toBeGreaterThan(30);
    expect(used.filter((s) => !(s in VI_UI))).toEqual([]);
  });

  it('mọi lựa chọn hiển thị có bản dịch (trừ mã dịch vụ vận tải)', () => {
    const shown = Object.entries(quoteOptions)
      .filter(
        ([k]) =>
          ![
            'service',
            'service_warehouse',
            'service_transport',
            'wh_unit',
            'tr',
            'source_fields',
          ].includes(k),
      )
      .flatMap(([, v]) => (Array.isArray(v) ? (v as string[]) : []));
    expect(shown.filter((s) => !(s in VI_UI))).toEqual([]);
  });

  it('chữ tiếng Việt đúng quy tắc viết tắt', () => {
    const { quote } = quoteText.vi;
    const text = [
      quote.title,
      ...quote.pick.options.map((o) => o.desc),
      quote.pick.extra.desc,
      quote.cargo.leadBoth,
      ...Object.values(VI_UI),
    ].join('\n');
    expect(firstUseIssues(text)).toEqual([]);
  });
});
