/**
 * Kiểm tra form liên hệ (SPEC R18 mục 3). Bản PHP (api/src/ContactRules.php) làm đúng các bước này;
 * cả hai chạy chung bộ ca packages/contact/contact-cases.json.
 */
import rules from '../contact.json' with { type: 'json' };

export const CONTACT_RULES = rules;
/** Giá trị chủ đề gửi lên máy chủ, theo thứ tự trên form. */
export const CONTACT_TOPICS = rules.topics.map((t) => t.value);

/** Tên chủ đề theo ngôn ngữ trang (cùng tên trong email của api/src/ContactMails.php). */
export const topicLabel = (value: string, locale: 'en' | 'vi'): string =>
  rules.topics.find((t) => t.value === value)?.[locale] ?? value;

/** Thứ tự ô trong danh sách lỗi (cũng là thứ tự trên form). */
export const CONTACT_FIELDS = ['name', 'company', 'email', 'phone', 'topic', 'message'] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactInput = Partial<Record<ContactField, string>>;

/** Đếm theo ký tự (tiếng Việt có dấu là 1 ký tự), như mb_strlen bên PHP. */
const chars = (v: string) => [...v].length;

export const isPhone = (v: string) => /^\+?\d{8,15}$/.test(v.replace(/[\s.\-()]/g, ''));
export const isEmail = (v: string) => v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/** Trả về các ô sai theo CONTACT_FIELDS; rỗng là hợp lệ. Công ty và điện thoại không bắt buộc. */
export function validateContact(input: ContactInput): ContactField[] {
  const s = (k: ContactField) => (typeof input[k] === 'string' ? input[k].trim() : '');
  const bad: ContactField[] = [];
  if (s('name') === '' || chars(s('name')) > rules.nameMax) bad.push('name');
  if (chars(s('company')) > rules.companyMax) bad.push('company');
  if (!isEmail(s('email'))) bad.push('email');
  if (s('phone') !== '' && !isPhone(s('phone'))) bad.push('phone');
  if (!CONTACT_TOPICS.includes(s('topic'))) bad.push('topic');
  if (s('message') === '' || chars(s('message')) > rules.messageMax) bad.push('message');
  return bad;
}
