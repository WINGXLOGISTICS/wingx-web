'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  CONTACT_TOPICS,
  topicLabel,
  validateContact,
  type ContactField,
  type ContactInput,
} from '@wingx/contact';
import { contactText } from '@/content/contact';
import type { Locale } from '@/lib/i18n/locales';
import { Turnstile } from '@/components/shared/Turnstile';
import q from '@/components/quote/quote.module.css';
import styles from './contact.module.css';

const toInput = (form: HTMLFormElement): ContactInput =>
  Object.fromEntries(
    [...new FormData(form)].filter((e): e is [string, string] => typeof e[1] === 'string'),
  );

/** Ô để đưa con trỏ tới khi có lỗi. */
const anchorId = (f: ContactField) => (f === 'topic' ? 'c-topic-0' : `c-${f}`);

type Sent = { ref: string | null; name: string };

/**
 * Form "Cần hỗ trợ?" ở trang Liên hệ (SPEC R18 mục 3). Kiểm tra bằng packages/contact (cùng luật với
 * api/src/ContactRules.php) và báo lỗi như form báo giá. Không có JavaScript: form HTML gửi thẳng tới
 * /api/contact.php, máy chủ chuyển sang trang đã gửi hoặc trang lỗi (như form báo giá).
 */
export function ContactForm({
  locale,
  privacyHref,
}: {
  locale: Locale;
  /** Link trang Privacy, khi trang có trên bản dựng này. */
  privacyHref: string | null;
}) {
  const { form: t, errors: errText, sent: sentText } = contactText[locale];
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [errors, setErrors] = useState<ContactField[]>([]);
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  // Mã Turnstile chỉ dùng 1 lần: gửi lỗi thì lấy mã mới.
  const [captchaReset, setCaptchaReset] = useState(0);

  // Ghi thời điểm mở form (máy chủ từ chối nếu gửi trong 3 giây), tự kiểm tra bằng JavaScript.
  useEffect(() => {
    const el = form.current;
    if (!el) {
      heading.current?.focus();
      return;
    }
    const started = el.querySelector<HTMLInputElement>('input[name="started_at"]');
    if (started) started.value = String(Date.now());
    el.noValidate = true;
  }, [sent]);

  const has = (f: ContactField) => errors.includes(f);
  const err = (f: ContactField) =>
    has(f) ? (
      <span className={q.err} id={`c-${f}-err`}>
        {errText[f]}
      </span>
    ) : null;
  const a11y = (f: ContactField) =>
    has(f) ? { 'aria-invalid': true as const, 'aria-describedby': `c-${f}-err` } : {};

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const input = toInput(el);
    const found = validateContact(input);
    setTried(true);
    setErrors(found);
    if (found.length) {
      setMessage(t.hasErrors);
      document.getElementById(anchorId(found[0]!))?.focus();
      return;
    }
    setMessage(null);
    setSending(true);
    try {
      const res = await fetch('/api/contact.php', {
        method: 'POST',
        body: new FormData(el),
        headers: { Accept: 'application/json' },
      });
      const body = (await res.json()) as {
        ok: boolean;
        ref?: string | null;
        error?: string;
        fields?: ContactField[];
      };
      if (body.ok) {
        setSent({ ref: body.ref ?? null, name: (input.name ?? '').trim() });
        return;
      }
      setCaptchaReset((n) => n + 1);
      if (body.error === 'invalid' && body.fields?.length) {
        setErrors(body.fields);
        setMessage(t.hasErrors);
        document.getElementById(anchorId(body.fields[0]!))?.focus();
      } else if (body.error === 'too_fast') setMessage(t.tooFast);
      else if (body.error === 'rate') setMessage(t.rate);
      else if (body.error === 'captcha') setMessage(t.captcha);
      else setMessage(t.server);
    } catch {
      setCaptchaReset((n) => n + 1);
      setMessage(t.server);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className={styles.sent}>
        {sent.ref && (
          <p className={q.refCode}>
            {sentText.ref} {sent.ref}
          </p>
        )}
        <h2 ref={heading} tabIndex={-1} className={styles.formTitle}>
          {sentText.title(sent.name)}
        </h2>
        <p className={styles.formLead}>{sentText.lead}</p>
        <div>
          <button
            type="button"
            className={q.linkButton}
            onClick={() => {
              setSent(null);
              setErrors([]);
              setTried(false);
            }}
          >
            {sentText.again}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={form}
      className={styles.form}
      method="post"
      action="/api/contact.php"
      onSubmit={onSubmit}
      onChange={() => tried && form.current && setErrors(validateContact(toInput(form.current)))}
    >
      <div>
        <h2 className={styles.formTitle}>{t.title}</h2>
        <p className={styles.formLead}>{t.lead}</p>
      </div>
      {/* Ngôn ngữ của form: thư trả lời khách và trang chuyển tới theo ngôn ngữ này. */}
      <input type="hidden" name="lang" value={locale} />
      {/* Chống bot: người dùng không thấy ô này. */}
      <div className={q.trap} aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {/* Không đặt defaultValue (xem QuoteForm): giá trị JavaScript điền vào sẽ mất khi vẽ lại. */}
      <input type="hidden" name="started_at" />

      <div className={`${q.grid} ${styles.fields}`}>
        <Field id="name" label={t.name} error={err('name')}>
          <input
            type="text"
            name="name"
            id="c-name"
            autoComplete="name"
            required
            maxLength={100}
            className={q.input}
            {...a11y('name')}
          />
        </Field>
        <Field id="company" label={t.company} optional={t.optional} error={err('company')}>
          <input
            type="text"
            name="company"
            id="c-company"
            autoComplete="organization"
            maxLength={200}
            className={q.input}
            {...a11y('company')}
          />
        </Field>
        <Field id="email" label={t.email} error={err('email')}>
          <input
            type="email"
            name="email"
            id="c-email"
            autoComplete="email"
            required
            maxLength={200}
            className={q.input}
            {...a11y('email')}
          />
        </Field>
        <Field id="phone" label={t.phone} optional={t.optional} error={err('phone')}>
          <input
            type="tel"
            name="phone"
            id="c-phone"
            autoComplete="tel"
            className={q.input}
            {...a11y('phone')}
          />
        </Field>
      </div>

      <fieldset className={q.group}>
        <legend className={q.label}>{t.topic}</legend>
        <div className={q.chips}>
          {CONTACT_TOPICS.map((v, i) => (
            <label key={v} className={q.chip}>
              <input
                type="radio"
                name="topic"
                value={v}
                id={`c-topic-${i}`}
                required
                {...a11y('topic')}
              />
              <span>{topicLabel(v, locale)}</span>
            </label>
          ))}
        </div>
        {err('topic')}
      </fieldset>

      <Field id="message" label={t.message} error={err('message')}>
        <textarea
          name="message"
          id="c-message"
          required
          maxLength={2000}
          placeholder={t.messagePlaceholder}
          className={`${q.input} ${styles.message}`}
          {...a11y('message')}
        />
      </Field>

      {/* Captcha (SPEC R18 mục 10): không có khóa site thì không hiện gì. */}
      <Turnstile locale={locale} resetKey={captchaReset} />
      <div className={q.actions}>
        <button type="submit" className="btn" disabled={sending}>
          {sending ? t.sending : t.send}
        </button>
        <p className={q.formError} role="alert">
          {message}
        </p>
      </div>
      {privacyHref && (
        <p className={styles.privacy}>
          {/* Tab mới để khách không mất phần đã nhập. */}
          <a className="inline-link" href={privacyHref} target="_blank" rel="noopener">
            {t.privacy}
          </a>
        </p>
      )}
    </form>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: ContactField;
  label: string;
  optional?: string;
  error: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={q.field}>
      <label htmlFor={`c-${id}`} className={q.label}>
        {label} {optional && <span className={q.opt}>{optional}</span>}
      </label>
      {children}
      {error}
    </div>
  );
}
