'use client';

import { createContext, Fragment, useContext, useEffect, useState, type ReactNode } from 'react';
import { warehouseText } from '@/content/warehouse';
import { glossaryNote } from '@/lib/i18n/glossary';
import type { Locale } from '@/lib/i18n/locales';
import { FILTER_SERVICES, serviceLabel, type ServiceCode } from '@/lib/warehouse-services';
import { matchLine, matchServices, parseServiceParam, serviceSearch } from '@/lib/warehouse-view';
import styles from './landing.module.css';
import { WalkStrip } from './WalkStrip';

/**
 * Bộ lọc dịch vụ trang Kho (SPEC R18 mục 18): chọn nhiều, lọc ngay trên trang, địa chỉ ghi
 * ?dv=dc,ecom-ffm để chia sẻ. Tắt JavaScript: bộ lọc ẩn, hiện đủ các kho.
 */
type State = { picked: ServiceCode[]; ready: boolean; set: (codes: ServiceCode[]) => void };
const FilterContext = createContext<State>({ picked: [], ready: false, set: () => {} });

export function ServiceFilterProvider({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<ServiceCode[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPicked(parseServiceParam(window.location.search));
    setReady(true);
  }, []);

  const set = (codes: ServiceCode[]) => {
    setPicked(codes);
    const { pathname, search, hash } = window.location;
    window.history.replaceState(null, '', pathname + serviceSearch(search, codes) + hash);
  };

  return <FilterContext.Provider value={{ picked, ready, set }}>{children}</FilterContext.Provider>;
}

type Item = { slug: string; serviceTags: ServiceCode[] };

export function ServiceFilter({ items, locale }: { items: Item[]; locale: Locale }) {
  const { picked, ready, set } = useContext(FilterContext);
  const { filter } = warehouseText[locale].landing;
  const labels = FILTER_SERVICES.map((c) => serviceLabel(c, locale));
  const note = locale === 'vi' ? glossaryNote(labels) : null;
  const count = matchServices(items, picked).length;
  const toggle = (c: ServiceCode) =>
    set(picked.includes(c) ? picked.filter((p) => p !== c) : [...picked, c]);

  return (
    <fieldset className={styles.finder} hidden={!ready}>
      <legend className={styles.h3}>{filter.title}</legend>
      {note && <p className={`muted ${styles.gloss}`}>{note}</p>}
      <div className={styles.chips}>
        {FILTER_SERVICES.map((c, i) => (
          <button
            key={c}
            type="button"
            className={styles.chip}
            aria-pressed={picked.includes(c)}
            onClick={() => toggle(c)}
          >
            {labels[i]}
          </button>
        ))}
      </div>
      <div className={styles.filterFoot}>
        <p className={`tag muted ${styles.count}`} aria-live="polite">
          {matchLine(count, locale)}
        </p>
        {picked.length > 0 && (
          <button type="button" className={styles.clear} onClick={() => set([])}>
            {filter.clear}
          </button>
        )}
      </div>
    </fieldset>
  );
}

/** Dải thẻ kho theo bộ lọc. Lần vẽ đầu (HTML tĩnh, tắt JavaScript): đủ các kho. */
export function FilteredStrip({
  cards,
  locale,
}: {
  cards: (Item & { card: ReactNode })[];
  locale: Locale;
}) {
  const { picked } = useContext(FilterContext);
  const shown = matchServices(cards, picked);
  if (shown.length === 0)
    return (
      <p className={styles.empty} role="status">
        {warehouseText[locale].landing.filter.empty}
      </p>
    );
  return (
    <WalkStrip count={shown.length} locale={locale}>
      {shown.map((c) => (
        <Fragment key={c.slug}>{c.card}</Fragment>
      ))}
    </WalkStrip>
  );
}
