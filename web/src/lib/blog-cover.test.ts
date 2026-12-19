// Ảnh bìa blog không bị cắt hai lần: URL Sanity và khung CSS cùng một tỉ lệ.
// Ảnh bìa làm cỡ 1200×630; ô nổi bật hiện nguyên ảnh, ảnh nhỏ cắt 14:9 (ảnh bìa chừa lề hai bên).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { COVER, coverImage, THUMB } from './blog';

const URL_SANITY = 'https://cdn.sanity.io/images/p/production/c-1200x630.png';

const ratioOf = (src: string) => {
  const q = new URL(src).searchParams;
  return Number(q.get('w')) / Number(q.get('h'));
};

/** aspect-ratio của khối CSS bắt đầu bằng selector, trong web/src/components/blog/. */
const cssRatio = (file: string, selector: string) => {
  const css = readFileSync(path.join(__dirname, '../components/blog', file), 'utf8');
  const block = css.split(`${selector} {`)[1]?.split('}')[0] ?? '';
  const m = block.match(/aspect-ratio:\s*(\d+)\s*\/\s*(\d+)/);
  if (!m) throw new Error(`Không thấy aspect-ratio ở ${selector}`);
  return Number(m[1]) / Number(m[2]);
};

describe('tỉ lệ ảnh bìa blog', () => {
  it('ô nổi bật xin nguyên ảnh 1200×630, khung cùng tỉ lệ', () => {
    const img = coverImage(URL_SANITY, true);
    expect(img.src).toContain('w=1200&h=630');
    const sources = img.srcSet?.split(', ') ?? [];
    expect(sources).toHaveLength(2);
    for (const s of sources)
      expect(ratioOf(s.split(' ')[0] ?? '')).toBeCloseTo(COVER.w / COVER.h, 2);
    expect(cssRatio('blog.module.css', '.featured .cover img')).toBeCloseTo(COVER.w / COVER.h, 3);
  });

  it('thẻ danh sách và Related posts: URL và khung cùng tỉ lệ ảnh nhỏ', () => {
    const img = coverImage(URL_SANITY, false);
    expect(ratioOf(img.src)).toBeCloseTo(THUMB.w / THUMB.h, 3);
    expect(img.srcSet).toBeUndefined();
    expect(cssRatio('blog.module.css', '.item .cover img')).toBeCloseTo(THUMB.w / THUMB.h, 3);
    expect(cssRatio('post.module.css', '.relatedCard img')).toBeCloseTo(THUMB.w / THUMB.h, 3);
  });

  it('ảnh không phải từ Sanity giữ nguyên', () => {
    expect(coverImage('/og.png', true)).toEqual({ src: '/og.png', srcSet: undefined });
  });
});
