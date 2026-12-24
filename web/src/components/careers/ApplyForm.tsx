'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type Ref } from 'react';
import {
  APPLY_RULES,
  FOUND_VIA,
  cvProblem,
  validateApplication,
  type ApplyField,
  type ApplyInput,
  type CvInfo,
} from '@wingx/careers';
import { careersText } from '@/content/careers';
import type { Locale } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/routes';
import q from '@/components/quote/quote.module.css';
import styles from './apply.module.css';

/** Cỡ và 8 byte đầu của file, để kiểm tra PDF thật như PHP (ApplyRules::cvInfo). */
async function readCv(file: File | undefined): Promise<CvInfo> {
  if (!file) return null;
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return { size: file.size, head: String.fromCharCode(...bytes) };
}

function toInput(form: HTMLFormElement): ApplyInput {
  const data = new FormData(form);
  const get = (k: string) => {
    const v = data.get(k);
    return typeof v === 'string' ? v : '';
  };
  return {
    name: get('name'),
    phone: get('phone'),
    email: get('email'),
    link: get('link'),
    why: get('why'),
    found_via: get('found_via'),
    consent: get('consent'),
  };
}

type Failure = 'server' | 'rate' | 'closed';

/**
 * Form ứng tuyển (SPEC R15 mục 5). Không có JavaScript: form gửi thẳng tới /api/apply.php, PHP chuyển
 * sang /careers/sent/ hoặc /careers/error/. Có JavaScript: kiểm tra bằng packages/careers (cùng luật
 * với PHP) và gửi không tải lại trang.
 */
export function ApplyForm({
  jobSlug,
  email,
  privacyHref,
  locale = 'en',
}: {
  jobSlug: string;
  email: string;
  privacyHref: string | null;
  locale?: Locale;
}) {
  const t = careersText[locale].form;
  const failed = careersText[locale].failed;
  const form = useRef<HTMLFormElement>(null);
  const [cv, setCv] = useState<CvInfo>(null);
  const [errors, setErrors] = useState<ApplyField[]>([]);
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ ref: string | null; email: string } | null>(null);
  const [fileName, setFileName] = useState('');
  const sentHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = form.current;
    if (!el) return;
    const started = el.querySelector<HTMLInputElement>('input[name="started_at"]');
    // Lúc mở trang, không phải lúc JavaScript chạy: mạng chậm thì ứng viên có thể đã điền xong.
    if (started) started.value = String(Math.round(performance.timeOrigin));
    el.noValidate = true;
    // CV chọn trước khi JavaScript chạy thì không có sự kiện change: đọc ngay từ ô file.
    const chosen = el.querySelector<HTMLInputElement>('input[name="cv"]')?.files?.[0];
    if (chosen) void takeCv(chosen);
  }, []);

  useEffect(() => {
    if (sent) sentHeading.current?.focus();
  }, [sent]);

  const check = (info: CvInfo) =>
    form.current ? validateApplication(toInput(form.current), info) : [];

  async function takeCv(file: File | undefined) {
    setFileName(file?.name ?? '');
    const info = await readCv(file);
    setCv(info);
    return info;
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const info = await takeCv(e.target.files?.[0]);
    if (tried) setErrors(check(info));
  }

  function onChange() {
    if (tried) setErrors(check(cv));
  }

  function focusFirst(fields: ApplyField[]) {
    document.getElementById(`apply-${fields[0]}`)?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const found = check(cv);
    setTried(true);
    setErrors(found);
    setFailure(null);
    if (found.length) {
      setMessage(t.hasErrors);
      focusFirst(found);
      return;
    }
    setMessage(null);
    setSending(true);
    try {
      const res = await fetch('/api/apply.php', {
        method: 'POST',
        body: new FormData(el),
        headers: { Accept: 'application/json' },
      });
      const body = (await res.json()) as {
        ok: boolean;
        ref?: string | null;
        error?: string;
        fields?: ApplyField[];
      };
      if (body.ok) {
        setSent({ ref: body.ref ?? null, email: toInput(el).email?.trim() ?? '' });
        return;
      }
      if (body.error === 'invalid' && body.fields?.length) {
        setErrors(body.fields);
        setMessage(t.hasErrors);
        focusFirst(body.fields);
      } else if (body.error === 'too_large') {
        setCv({ size: APPLY_RULES.cvMaxBytes + 1, head: '%PDF-' });
        setErrors(['cv']);
        focusFirst(['cv']);
      } else if (body.error === 'too_fast') setMessage(t.tooFast);
      else if (body.error === 'rate') setFailure('rate');
      else if (body.error === 'job') setFailure('closed');
      else setFailure('server');
    } catch {
      setFailure('server');
    } finally {
      setSending(false);
    }
  }

  if (sent)
    return (
      <SentPanel refCode={sent.ref} email={sent.email} headingRef={sentHeading} locale={locale} />
    );

  const has = (f: ApplyField) => errors.includes(f);
  const cvMessage = () => {
    const p = cvProblem(cv);
    return p === 'size' ? t.errors.cvSize : p === 'type' ? t.errors.cvType : t.errors.cv;
  };
  const err = (f: ApplyField) =>
    has(f) ? (
      <span className={q.err} id={`apply-${f}-err`}>
        {f === 'cv' ? cvMessage() : t.errors[f]}
      </span>
    ) : null;
  const a11y = (f: ApplyField) =>
    has(f) ? { 'aria-invalid': true as const, 'aria-describedby': `apply-${f}-err` } : {};
  const opt = <span className={q.opt}>{t.optional}</span>;

  return (
    <div className={styles.layout}>
      <form
        ref={form}
        className={styles.form}
        method="post"
        action="/api/apply.php"
        encType="multipart/form-data"
        onSubmit={onSubmit}
        onChange={onChange}
      >
        <input type="hidden" name="job" value={jobSlug} />
        {/* Ngôn ngữ của email xác nhận và trang đã gửi/lỗi (SPEC R15 mục 10). */}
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

        <div className={styles.pair}>
          <div className={q.field}>
            <label className={q.label} htmlFor="apply-name">
              {t.name}
            </label>
            <input
              className={q.input}
              id="apply-name"
              name="name"
              autoComplete="name"
              maxLength={APPLY_RULES.nameMax}
              required
              {...a11y('name')}
            />
            {err('name')}
          </div>
          <div className={q.field}>
            <label className={q.label} htmlFor="apply-phone">
              {t.phone}
            </label>
            <input
              className={q.input}
              id="apply-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              {...a11y('phone')}
            />
            {err('phone')}
          </div>
        </div>

        <div className={q.field}>
          <label className={q.label} htmlFor="apply-email">
            {t.email}
          </label>
          <input
            className={q.input}
            id="apply-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-describedby={has('email') ? 'apply-email-err' : 'apply-email-help'}
            aria-invalid={has('email') || undefined}
          />
          <span className={styles.help} id="apply-email-help">
            {t.emailHelp}
          </span>
          {err('email')}
        </div>

        <div className={q.field}>
          <span className={q.label} id="apply-cv-label">
            {t.cv}
          </span>
          <input
            className={styles.fileInput}
            id="apply-cv"
            name="cv"
            type="file"
            accept="application/pdf,.pdf"
            required
            aria-labelledby="apply-cv-label"
            onChange={onFile}
            {...a11y('cv')}
          />
          <label className={styles.file} htmlFor="apply-cv" data-invalid={has('cv') || undefined}>
            <span className={styles.fileName}>{fileName || t.cvChoose}</span>
            <span className={styles.help}>{t.cvHelp}</span>
          </label>
          {err('cv')}
        </div>

        <div className={q.field}>
          <label className={q.label} htmlFor="apply-link">
            {t.link} {opt}
          </label>
          <input
            className={q.input}
            id="apply-link"
            name="link"
            type="url"
            placeholder="https://"
            maxLength={APPLY_RULES.linkMax}
            {...a11y('link')}
          />
          {err('link')}
        </div>

        <div className={q.field}>
          <label className={q.label} htmlFor="apply-why">
            {t.why} {opt}
          </label>
          <textarea
            className={`${q.input} ${q.textarea}`}
            id="apply-why"
            name="why"
            rows={4}
            maxLength={APPLY_RULES.whyMax}
            aria-describedby={has('why') ? 'apply-why-err' : 'apply-why-help'}
            aria-invalid={has('why') || undefined}
          />
          <span className={styles.help} id="apply-why-help">
            {t.whyHelp}
          </span>
          {err('why')}
        </div>

        <div className={q.field}>
          <label className={q.label} htmlFor="apply-found_via">
            {t.foundVia}
          </label>
          <select className={q.input} id="apply-found_via" name="found_via" {...a11y('found_via')}>
            {FOUND_VIA.map((v) => (
              <option key={v} value={v}>
                {t.foundViaOptions[v] ?? v}
              </option>
            ))}
          </select>
          {err('found_via')}
        </div>

        <div className={q.field}>
          <label className={styles.consent}>
            <input
              type="checkbox"
              id="apply-consent"
              name="consent"
              value="yes"
              required
              {...a11y('consent')}
            />
            <span>
              {t.consent[0]} {privacyHref ? <a href={privacyHref}>{t.consent[1]}</a> : t.consent[1]}
              {t.consent[2]}
            </span>
          </label>
          {err('consent')}
        </div>

        {message ? (
          <p className={q.err} role="alert">
            {message}
          </p>
        ) : null}
        <div>
          <button className="btn" type="submit" disabled={sending}>
            {sending ? t.sending : t.submit}
          </button>
        </div>
      </form>

      {failure ? (
        <aside className={styles.failure} role="alert">
          <p className={styles.failureTitle}>{failed.title}</p>
          <p>
            {failure === 'rate' ? (
              failed.rate
            ) : failure === 'closed' ? (
              <>
                {failed.closed} <a href={pagePath('careers', locale)}>{failed.back}</a>
              </>
            ) : (
              <>
                {failed.body[0]} <a href={`mailto:${email}`}>{email}</a> {failed.body[1]}
              </>
            )}
          </p>
        </aside>
      ) : null}
    </div>
  );
}

const REF = /^UV-\d{4}-\d{4,}$/;

/** Khung "We have your application": sau khi gửi, và ở trang /careers/sent/ (không có JavaScript). */
export function SentPanel({
  refCode,
  email,
  headingRef,
  locale = 'en',
}: {
  refCode: string | null;
  email: string;
  headingRef?: Ref<HTMLHeadingElement>;
  locale?: Locale;
}) {
  const s = careersText[locale].sent;
  return (
    <div className={styles.sent}>
      <h2 ref={headingRef} tabIndex={-1} className={styles.sentTitle}>
        {s.title}
      </h2>
      <p className={styles.muted}>
        {email ? (
          <>
            {s.lead[0]} <strong>{email}</strong>
            {s.lead[1]}
          </>
        ) : (
          s.noEmail
        )}
      </p>
      {refCode && REF.test(refCode) ? (
        <div className={styles.ref}>
          <span className={styles.refLabel}>{s.idLabel}</span>
          <span className={styles.refCode}>{refCode}</span>
        </div>
      ) : null}
      <p>{s.next}</p>
      <a className={styles.textLink} href={pagePath('careers', locale)}>
        {s.others}
      </a>
    </div>
  );
}

/** Trang /careers/sent/?id=…: đọc mã trên địa chỉ sau khi trang tải (trang tĩnh). */
export function SentFromQuery({ locale = 'en' }: { locale?: Locale }) {
  const [ref, setRef] = useState<string | null>(null);
  useEffect(() => {
    setRef(new URLSearchParams(window.location.search).get('id'));
  }, []);
  return <SentPanel refCode={ref} email="" locale={locale} />;
}
