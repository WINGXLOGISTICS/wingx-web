'use client';

import { useId, useState } from 'react';
import { tracking } from '@/content/tracking';
import { track, trackingFields, type BookingType } from '@/lib/tracking';
import styles from './tracking.module.css';

export function TrackingForm() {
  const id = useId();
  const [type, setType] = useState<BookingType>('transport');
  const [code, setCode] = useState('');
  const [invalid, setInvalid] = useState(false);
  const fields = trackingFields(type);

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        setInvalid(!track(code).valid);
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
              setInvalid(false);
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
            aria-describedby={`${id}-help`}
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
        {invalid && <p className={styles.invalid}>{tracking.invalid}</p>}
      </div>
    </form>
  );
}
