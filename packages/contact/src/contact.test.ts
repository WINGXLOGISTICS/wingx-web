import { describe, expect, it } from 'vitest';
import data from '../contact-cases.json' with { type: 'json' };
import {
  CONTACT_FIELDS,
  CONTACT_TOPICS,
  topicLabel,
  validateContact,
  type ContactInput,
} from './contact';

type Case = (typeof data.cases)[number];

/** Ghép một ca: base + set; LONG<n> và WIDE<n> thành chuỗi dài. */
function build(c: Case): ContactInput {
  const all: Record<string, string> = { ...data.base, ...c.set };
  const input: Record<string, string> = {};
  for (const [k, v] of Object.entries(all))
    input[k] = v
      .replace(/LONG(\d+)/, (_, n) => 'x'.repeat(Number(n)))
      .replace(/WIDE(\d+)/, (_, n) => 'ệ'.repeat(Number(n)));
  return input;
}

describe('validateContact (bộ ca chung với PHPUnit)', () => {
  it.each(data.cases.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    expect(validateContact(build(c))).toEqual(c.errors);
  });
});

describe('danh sách', () => {
  it('4 chủ đề theo SPEC R18 mục 3, ô theo thứ tự trên form', () => {
    expect(CONTACT_TOPICS).toEqual(['quote', 'order-support', 'partnership', 'other']);
    expect(CONTACT_FIELDS).toEqual(['name', 'company', 'email', 'phone', 'topic', 'message']);
  });

  it('tên chủ đề theo ngôn ngữ', () => {
    expect(topicLabel('order-support', 'vi')).toBe('Hỗ trợ đơn hàng');
    expect(topicLabel('order-support', 'en')).toBe('Order support');
    expect(topicLabel('la', 'en')).toBe('la');
  });

  it('ô không phải chuỗi coi như trống', () => {
    expect(validateContact({})).toEqual(['name', 'email', 'topic', 'message']);
  });
});
