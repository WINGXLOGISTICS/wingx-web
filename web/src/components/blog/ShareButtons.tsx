'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { blogText } from '@/content/blog';
import { useHydrated } from '@/components/shared/useHydrated';
import { track } from '@/lib/analytics';
import type { Locale } from '@/lib/i18n/locales';
import { shareHref, withUtm, zaloMode, ZALO_OA_ID, ZALO_SDK, type ShareNetwork } from '@/lib/share';
import { ShareIcon } from './ShareIcons';
import styles from './post.module.css';

interface Props {
  /** Địa chỉ tuyệt đối của bài. */
  url: string;
  title: string;
  description: string;
  /** Ảnh og:image của bài (postOgImage), hiện trong khung xem trước. */
  image: string;
  slug: string;
  /** Đầu bài hay cuối bài (SPEC R16 mục 5, Nhi chốt 20/12/2026). */
  place: 'top' | 'bottom';
  locale: Locale;
}

const NAME = { facebook: 'Facebook', linkedin: 'LinkedIn', zalo: 'Zalo' } as const;

/** Script Zalo chỉ tải khi có mã OA, một lần cho cả trang. */
function useZaloSdk(on: boolean) {
  useEffect(() => {
    if (!on || document.querySelector(`script[src="${ZALO_SDK}"]`)) return;
    const s = document.createElement('script');
    s.src = ZALO_SDK;
    s.async = true;
    document.body.appendChild(s);
  }, [on]);
}

/**
 * Khung chia sẻ bài (SPEC R16 mục 5; Nhi đổi 20/12/2026): câu mời, bên dưới là icon Facebook,
 * LinkedIn, Zalo, sao chép link. Bấm icon mở popup xem trước (ảnh og:image, tiêu đề, mô tả, link,
 * nút sao chép), rồi mới tới nút "Share on <kênh>". Không script bên thứ ba (trừ khi điền
 * ZALO_OA_ID). Tắt JavaScript: icon Facebook, LinkedIn mở thẳng trang chia sẻ; ẩn Zalo, sao chép.
 */
export function ShareButtons(props: Props) {
  const { url, place, locale } = props;
  const text = blogText[locale].share;
  const hydrated = useHydrated();
  const [network, setNetwork] = useState<ShareNetwork>('copy');
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useZaloSdk(hydrated && zaloMode() === 'official');

  const label = (n: ShareNetwork) => (n === 'copy' ? text.copy : text.on(NAME[n]));
  const open = (n: ShareNetwork, e: MouseEvent<HTMLElement>) => {
    // Ctrl/Cmd/Shift + bấm vào link: để trình duyệt mở thẳng trang chia sẻ trong tab mới.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      if (n === 'facebook' || n === 'linkedin')
        track('blog_share', { network: n, place, slug: props.slug });
      return;
    }
    e.preventDefault();
    opener.current = e.currentTarget;
    setNetwork(n);
    dialog.current?.showModal();
  };

  const heading = `share-${place}`;
  const icon = (n: ShareNetwork) => ({
    'aria-label': label(n),
    title: label(n),
    onClick: (e: MouseEvent<HTMLElement>) => open(n, e),
    ...(hydrated ? { 'aria-haspopup': 'dialog' as const } : {}),
  });
  return (
    <section
      className={`${styles.share} ${place === 'top' ? styles.shareTop : styles.shareBottom}`}
      {...(place === 'top' ? { 'aria-label': text.top } : { 'aria-labelledby': heading })}
    >
      {place === 'bottom' ? (
        <h2 id={heading}>{text.title}</h2>
      ) : (
        <p className={styles.shareInvite} aria-hidden="true">
          {text.title}
        </p>
      )}
      <ul>
        {(['facebook', 'linkedin'] as const).map((n) => (
          <li key={n}>
            <a href={shareHref(url, n)} target="_blank" rel="noopener" {...icon(n)}>
              <ShareIcon network={n} />
            </a>
          </li>
        ))}
        {hydrated &&
          (['zalo', 'copy'] as const).map((n) => (
            <li key={n}>
              <button type="button" {...icon(n)}>
                <ShareIcon network={n} />
              </button>
            </li>
          ))}
      </ul>
      {hydrated &&
        createPortal(
          <SharePreview
            {...props}
            network={network}
            dialog={dialog}
            onClose={() => opener.current?.focus()}
          />,
          document.body,
        )}
    </section>
  );
}

const FOCUSABLE = 'a[href], button, input, [tabindex="0"]';

/** Popup xem trước. Esc và nút Close đóng, bấm nền tối cũng đóng; Tab chỉ đi trong popup. */
function SharePreview({
  url,
  title,
  description,
  image,
  slug,
  place,
  locale,
  network,
  dialog,
  onClose,
}: Props & {
  network: ShareNetwork;
  dialog: RefObject<HTMLDialogElement | null>;
  onClose: () => void;
}) {
  const text = blogText[locale].share;
  const id = useId();
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const sent = (n: ShareNetwork) => track('blog_share', { network: n, place, slug });
  const close = () => dialog.current?.close();
  const say = (msg: string) => {
    setStatus(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 3000);
  };
  const copy = async (value: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(value);
      say(msg);
    } catch {
      // Trình duyệt chặn sao chép: không báo đã sao chép, khách vẫn chọn được link trong ô.
    }
  };
  const zalo = async () => {
    sent('zalo');
    const link = withUtm(url, 'zalo');
    if (navigator.share) {
      try {
        await navigator.share({ title, url: link });
      } catch {
        // Khách đóng bảng chia sẻ.
      }
      return;
    }
    await copy(link, text.zaloCopied);
  };
  const trap = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.getClientRects().length > 0,
    );
    const first = items[0];
    const last = items.at(-1);
    if (!first || !last) return;
    if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  };

  return (
    <dialog
      ref={dialog}
      className={styles.shareDialog}
      aria-labelledby={`${id}t`}
      aria-describedby={`${id}d`}
      onKeyDown={trap}
      onClose={() => {
        setStatus('');
        onClose();
      }}
      onClick={(e) => {
        // Bấm vào nền tối (chính phần tử dialog, ngoài khung) thì đóng.
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={styles.shareDialogBody}>
        <button type="button" className={styles.shareClose} onClick={close}>
          {text.close}
        </button>
        <h2 id={`${id}t`}>{network === 'copy' ? text.copyTitle : text.on(NAME[network])}</h2>
        <p id={`${id}d`} className="muted">
          {text.preview}
        </p>
        <div className={styles.sharePreview}>
          <img src={image} alt="" width={1200} height={630} loading="lazy" decoding="async" />
          <p className="tag">{new URL(url).host}</p>
          <p className={styles.sharePreviewTitle}>{title}</p>
          <p className={styles.sharePreviewText}>{description}</p>
        </div>
        <label className={styles.shareLinkLabel} htmlFor={`${id}u`}>
          {text.link}
        </label>
        <div className={styles.shareLink}>
          <input
            id={`${id}u`}
            type="text"
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
          />
          <button
            type="button"
            className="btn btn-o"
            onClick={() => {
              sent('copy');
              void copy(url, text.copied);
            }}
          >
            {text.copy}
          </button>
        </div>
        <p className={styles.shareStatus} role="status" aria-live="polite">
          {status}
        </p>
        {(network === 'facebook' || network === 'linkedin') && (
          <a
            className={`btn ${styles.shareGo}`}
            href={shareHref(url, network)}
            target="_blank"
            rel="noopener"
            onClick={() => {
              sent(network);
              close();
            }}
          >
            {text.on(NAME[network])}
          </a>
        )}
        {/* Nút chính thức của Zalo phải có sẵn trong trang khi script Zalo chạy: luôn dựng, ẩn khi
            popup không phải của Zalo. */}
        {zaloMode() === 'official' ? (
          <span
            className={`btn zalo-share-button ${styles.shareGo}`}
            style={network === 'zalo' ? undefined : { display: 'none' }}
            data-href={withUtm(url, 'zalo')}
            data-oaid={ZALO_OA_ID}
            data-customize="true"
            role="button"
            tabIndex={0}
            onClick={() => sent('zalo')}
          >
            {text.on('Zalo')}
          </span>
        ) : (
          network === 'zalo' && (
            <button type="button" className={`btn ${styles.shareGo}`} onClick={zalo}>
              {text.on('Zalo')}
            </button>
          )
        )}
      </div>
    </dialog>
  );
}
