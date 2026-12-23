'use client';

import { useRef, type MouseEvent } from 'react';
import dialogStyles from '@/components/shared/dialog.module.css';
import { useHydrated } from '@/components/shared/useHydrated';
import styles from './transport.module.css';

export interface LicenceImage {
  thumb: string;
  full: string;
  width: number;
  height: number;
}

export interface LicenceItem {
  title: string;
  text: string;
  rows: [string, string][];
  view: string;
  alt: string;
  image: LicenceImage;
}

/**
 * Giấy phép công khai trên trang Vận tải (SPEC R21 mục 4). Danh sách: thêm giấy tờ mới là thêm một mục
 * trong content/transport.ts. Tắt JavaScript thì nút và ảnh mở thẳng file ảnh.
 */
export function Licences({
  id,
  items,
  close,
}: {
  id: string;
  items: LicenceItem[];
  close: string;
}) {
  return (
    <section id={id} className={`section ${styles.tint}`}>
      <div className={`wrap ${styles.stack48}`}>
        {items.map((item) => (
          <Licence key={item.title} item={item} close={close} />
        ))}
      </div>
    </section>
  );
}

function Licence({ item, close }: { item: LicenceItem; close: string }) {
  const hydrated = useHydrated();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const { image } = item;

  const trigger = {
    href: image.full,
    ...(hydrated ? { 'aria-haspopup': 'dialog' as const } : {}),
    onClick: (e: MouseEvent<HTMLElement>) => {
      // Ctrl/Cmd/Shift + bấm: để trình duyệt mở ảnh trong tab mới.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      opener.current = e.currentTarget;
      dialog.current?.showModal();
    },
  };

  return (
    <article className={styles.licence}>
      <div className={styles.head}>
        <h2 className="h2">{item.title}</h2>
        <p className={styles.licenceText}>{item.text}</p>
        <dl className={styles.licenceFacts}>
          {item.rows.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <a className={`btn btn-o ${styles.licenceBtn}`} {...trigger}>
          {item.view}
        </a>
      </div>
      <a className={styles.licenceThumb} aria-label={item.view} {...trigger}>
        <img
          src={image.thumb}
          alt={item.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
        />
      </a>
      <dialog
        ref={dialog}
        className={dialogStyles.dialog}
        aria-label={item.alt}
        onClose={() => opener.current?.focus()}
        onClick={(e) => {
          // Bấm vào nền tối (chính phần tử dialog, ngoài khung) thì đóng.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={`${dialogStyles.dialogBody} ${styles.licenceFull}`}>
          <button
            type="button"
            className={dialogStyles.close}
            onClick={() => dialog.current?.close()}
          >
            {close}
          </button>
          {/* Lười tải: dialog đóng thì trình duyệt chưa tải ảnh lớn. */}
          <img
            src={image.full}
            alt={item.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
          />
        </div>
      </dialog>
    </article>
  );
}
