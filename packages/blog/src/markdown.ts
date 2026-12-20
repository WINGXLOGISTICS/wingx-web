// Đọc phần thân post.md (Markdown giới hạn, SPEC R9b) thành các khối của ô body.
// Hỗ trợ: đoạn văn, ## H2, ### H3, danh sách - / 1., **đậm**, *nghiêng*, [link](url),
// 3 khối ::: figure / ::: quote / ::: callout và 6 khối số liệu của SPEC R17 (datablocks.ts).
// Cú pháp khác thì báo lỗi, không bỏ qua.

import { buildDataBlock, DATA_FENCES, DATA_KINDS, isDataKind } from './datablocks';
import type { DraftBlock, DraftLink, DraftSpan, DraftTextBlock } from './validate';

type Inline = { children: DraftSpan[]; markDefs: DraftLink[]; errors: string[] };

const isWordChar = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);

/** Vị trí dấu * đóng chữ nghiêng (bỏ qua ** và ký tự có \ phía trước), -1 nếu không có. */
function findEmClose(s: string, from: number) {
  for (let j = from; j < s.length; j++) {
    if (s[j] === '\\') j++;
    else if (s[j] === '*' && s[j + 1] === '*') j++;
    else if (s[j] === '*' && s[j - 1] !== ' ') return j;
  }
  return -1;
}

function findStrongClose(s: string, from: number) {
  for (let j = from; j < s.length - 1; j++) {
    if (s[j] === '\\') j++;
    else if (s[j] === '*' && s[j + 1] === '*' && s[j - 1] !== ' ') return j;
  }
  return -1;
}

/** Đọc chữ trong một đoạn: đậm, nghiêng, link. Key link cố định: link1, link2... */
export function parseInline(source: string): Inline {
  const out: Inline = { children: [], markDefs: [], errors: [] };

  const push = (text: string, marks: string[]) => {
    if (!text) return;
    const last = out.children.at(-1);
    if (last && last.marks.join() === marks.join()) last.text += text;
    else out.children.push({ text, marks: [...marks] });
  };

  const walk = (s: string, marks: string[]) => {
    let plain = '';
    const flush = () => {
      push(plain, marks);
      plain = '';
    };
    for (let i = 0; i < s.length; i++) {
      const c = s[i]!;
      const opensHere = !isWordChar(s[i - 1]);
      if (c === '\\' && i + 1 < s.length) {
        plain += s[++i];
      } else if (c === '*' && s[i + 1] === '*' && opensHere && s[i + 2] && s[i + 2] !== ' ') {
        const end = findStrongClose(s, i + 2);
        if (end < 0) {
          out.errors.push('dấu ** (chữ đậm) chưa đóng');
          plain += s.slice(i);
          break;
        }
        flush();
        walk(s.slice(i + 2, end), [...marks, 'strong']);
        i = end + 1;
      } else if (c === '*' && opensHere && s[i + 1] && s[i + 1] !== ' ') {
        const end = findEmClose(s, i + 1);
        if (end < 0) {
          out.errors.push('dấu * (chữ nghiêng) chưa đóng');
          plain += s.slice(i);
          break;
        }
        flush();
        walk(s.slice(i + 1, end), [...marks, 'em']);
        i = end;
      } else if (c === '[' && s.indexOf('](', i) > i) {
        const mid = s.indexOf('](', i);
        const end = s.indexOf(')', mid + 2);
        if (end < 0) {
          out.errors.push('link [chữ](url) chưa có dấu ) đóng');
          plain += s.slice(i);
          break;
        }
        flush();
        const key = `link${out.markDefs.length + 1}`;
        out.markDefs.push({ _key: key, _type: 'link', href: s.slice(mid + 2, end).trim() });
        walk(s.slice(i + 1, mid), [...marks, key]);
        i = end;
      } else {
        plain += c;
      }
    }
    flush();
  };

  walk(source, []);
  return out;
}

const FENCE_FIELDS = {
  figure: ['file', 'alt', 'caption', 'credit'],
  quote: ['text', 'attribution'],
  callout: ['title', 'text'],
} as const;
type FenceKind = keyof typeof FENCE_FIELDS;

const UNSUPPORTED: [RegExp, string][] = [
  [/^!\[/, 'ảnh Markdown ![...](...) không hỗ trợ, dùng khối ::: figure'],
  [/^\|/, 'bảng không hỗ trợ, dùng khối ::: table'],
  [/^</, 'HTML không hỗ trợ'],
  [/^>/, 'trích dẫn bằng > không hỗ trợ, dùng khối ::: quote'],
  [/^(-{3,}|\*{3,}|_{3,})$/, 'đường kẻ ngang không hỗ trợ'],
];

/**
 * Đọc thân bài. lineOffset: số dòng của phần đầu (front matter) phía trên, để lỗi chỉ đúng
 * dòng trong file post.md.
 */
export function parseBody(
  markdown: string,
  lineOffset = 0,
): { blocks: DraftBlock[]; errors: string[] } {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const blocks: DraftBlock[] = [];
  const errors: string[] = [];
  const at = (i: number) => `dòng ${lineOffset + i + 1}`;

  let para: string[] = [];
  let paraStart = 0;

  const textBlock = (src: string, i: number, extra: Partial<DraftTextBlock>) => {
    const r = parseInline(src.trim());
    for (const e of r.errors) errors.push(`${at(i)}: ${e}`);
    blocks.push({
      _type: 'block',
      style: 'normal',
      ...extra,
      children: r.children,
      markDefs: r.markDefs,
    });
  };
  const flush = () => {
    if (para.length) textBlock(para.join(' '), paraStart, {});
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]!;
    const line = raw.trim();

    if (!line) {
      flush();
      continue;
    }

    if (line.startsWith('```')) {
      flush();
      errors.push(`${at(i)}: khối code \`\`\` không hỗ trợ`);
      while (i + 1 < lines.length && !lines[++i]!.trim().startsWith('```'));
      continue;
    }

    const fence = /^:::\s*(\S+)?\s*(.*)$/.exec(line);
    if (fence) {
      flush();
      const kind = fence[1] ?? '';
      const start = i;
      const fields: Record<string, string> = {};
      for (const m of (fence[2] ?? '').matchAll(/(\w+)=(\S+)/g)) fields[m[1]!] = m[2]!;
      let closed = false;
      const body: [number, string][] = [];
      while (i + 1 < lines.length) {
        const next = lines[++i]!.trim();
        if (next === ':::') {
          closed = true;
          break;
        }
        body.push([i, next]);
      }
      if (!closed) {
        errors.push(`${at(start)}: khối ::: ${kind} chưa có dòng ::: đóng`);
        continue;
      }
      if (isDataKind(kind)) {
        const { scalars: names, list: listKey } = DATA_FENCES[kind];
        const scalars: Record<string, [number, string]> = {};
        for (const [k, v] of Object.entries(fields)) scalars[k] = [start, v];
        const list: [number, string][] = [];
        for (const [j, l] of body) {
          if (!l) continue;
          const kv = /^(\w+):\s*(.*)$/.exec(l);
          if (kv?.[1] === listKey) list.push([j, kv[2]!.trim()]);
          else if (kv && names.includes(kv[1]!)) scalars[kv[1]!] = [j, kv[2]!.trim()];
          else
            errors.push(
              `${at(j)}: ô "${kv?.[1] ?? l}" không có trong khối ${kind} (dùng ${[...names, listKey].join(', ')})`,
            );
        }
        const r = buildDataBlock(kind, scalars, list, at);
        errors.push(...r.errors);
        blocks.push(r.block);
        continue;
      }
      if (!(kind in FENCE_FIELDS)) {
        const all = [...Object.keys(FENCE_FIELDS), ...DATA_KINDS].join(', ');
        errors.push(`${at(start)}: khối ::: ${kind} không có (dùng ${all})`);
        continue;
      }
      const allowed: readonly string[] = FENCE_FIELDS[kind as FenceKind];
      for (const [j, l] of body) {
        if (!l) continue;
        const kv = /^(\w+):\s*(.*)$/.exec(l);
        if (!kv || !allowed.includes(kv[1]!)) {
          const name = kv?.[1] ?? l;
          errors.push(
            `${at(j)}: ô "${name}" không có trong khối ${kind} (dùng ${allowed.join(', ')})`,
          );
          continue;
        }
        fields[kv[1]!] = kv[2]!.trim();
      }
      const f = (k: string) => fields[k] ?? '';
      if (kind === 'figure')
        blocks.push({
          _type: 'figure',
          file: f('file'),
          alt: f('alt'),
          caption: f('caption'),
          credit: f('credit'),
        });
      else if (kind === 'quote')
        blocks.push({ _type: 'pullQuote', text: f('text'), attribution: f('attribution') });
      else
        blocks.push({
          _type: 'callout',
          ...(fields.title ? { title: fields.title } : {}),
          text: f('text'),
        });
      continue;
    }

    const heading = /^(#+)\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      const level = heading[1]!.length;
      if (level === 2 || level === 3) textBlock(heading[2]!, i, { style: `h${level}` });
      else if (level === 1)
        errors.push(`${at(i)}: tiêu đề H1 (#) không hỗ trợ, tiêu đề bài nằm ở ô title`);
      else errors.push(`${at(i)}: tiêu đề H${level} không hỗ trợ, dùng ## hoặc ###`);
      continue;
    }

    const list = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(raw);
    if (list) {
      flush();
      if (list[1]!.length > 0) {
        errors.push(`${at(i)}: danh sách lồng nhau không hỗ trợ`);
        continue;
      }
      textBlock(list[3]!, i, { listItem: /\d/.test(list[2]!) ? 'number' : 'bullet', level: 1 });
      continue;
    }

    const bad = UNSUPPORTED.find(([re]) => re.test(line));
    if (bad) {
      flush();
      errors.push(`${at(i)}: ${bad[1]}`);
      continue;
    }

    if (!para.length) paraStart = i;
    para.push(line);
  }
  flush();
  return { blocks, errors };
}
