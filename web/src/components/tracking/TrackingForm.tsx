'use client';

import { useId, useState } from 'react';
import { trackingText } from '@/content/tracking';
import type { Locale } from '@/lib/i18n/locales';
import {
  track,
  trackingFields,
  trackingMailto,
  type BookingType,
  type TrackResult,
} from '@/lib/tracking';
import styles from './tracking.module.css';

export function TrackingForm({
  email,
  hotline,
  locale = 'en',
}: {
  email: string;
  hotline: string | null;
  locale?: Locale;
}) {
  const tracking = trackingText[locale];
  const id = useId();
  const [type, setType] = useState<BookingType>('transport');
  const [code, setCode] = useState('');
  const [result, setResult] = useState<TrackResult | null>(null);
  const fields = trackingFields(type, locale);
  const invalid = result?.kind === 'invalid';

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        setResult(track(type, code));
      }}
    >
      <div className={styles.bar}>
        <label className={styles.type}>
          {tracking.bookingLabel}
          <select
            className={styles.field}
            value={type}
            onChange={(e) => {
              setType(e.target.value as BookingType);
              setResult(null);
            }}
          >
            {tracking.types.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.code}>
          {fields.label}
          <input
            className={`${styles.field} mono`}
            type="text"
            name="code"
            autoComplete="off"
            placeholder={fields.placeholder}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? `${id}-help ${id}-error` : `${id}-help`}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
        <button type="submit" className={`btn ${styles.track}`}>
          {tracking.button}
        </button>
      </div>
      <p id={`${id}-help`} className={`muted ${styles.help}`}>
        {fields.help.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </p>
      <div role="alert" className={styles.alertSlot}>
        {invalid && (
          <p id={`${id}-error`} className={styles.invalid}>
            {tracking.invalid}
          </p>
        )}
        {result?.kind === 'not-open' && (
          <div className={styles.notOpen}>
            <p>{tracking.notOpen}</p>
            <p className={styles.contact}>
              <a className="btn" href={trackingMailto(email, result.code, locale)}>
                {tracking.emailButton(result.code)}
              </a>
              {hotline && (
                <span className="muted">
                  {tracking.orCall} <a href={`tel:${hotline.replace(/\s+/g, '')}`}>{hotline}</a>
                </span>
              )}
            </p>
          </div>
        )}
      </div>
    </form>
  );
}
