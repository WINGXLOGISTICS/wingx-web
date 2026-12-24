'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  SOURCE_FIELDS,
  quoteOptions as opt,
  validateQuote,
  type QuoteField,
  type QuoteInput,
} from '@wingx/quote';
import { quoteText, uiText } from '@/content/quote';
import type { Locale } from '@/lib/i18n/locales';
import { glossaryEnglish } from '@/lib/i18n/glossary';
import { localizedPath } from '@/lib/i18n/routes';
import { track } from '@/lib/analytics';
import { readSource, rememberSource } from '@/lib/lead-source';
import { readQuoteLink } from '@/lib/quote-link';
import { Turnstile } from '@/components/shared/Turnstile';
import styles from './quote.module.css';

export interface WarehouseOption {
  slug: string;
  label: string;
}

/** Ô nhóm nhiều lựa chọn: gửi lên dạng mảng. */
const LIST_FIELDS = new Set(['tr', 'cargo', 'special']);

/** Ô để đưa con trỏ tới khi có lỗi (lỗi tuyến gắn vào ô "To"). */
const ANCHOR: Partial<Record<QuoteField, string>> = {
  service: 'q-service-warehouse',
  tr: 'q-tr-FCL',
  fcl_route: 'q-fcl_to',
  lcl_route: 'q-lcl_to',
  cargo: 'q-cargo-0',
  special: 'q-special-0',
};
const anchorId = (f: QuoteField) => ANCHOR[f] ?? `q-${f}`;

/** Ngôn ngữ của form, cho các ô con (Select, nhãn "không bắt buộc"). */
const LocaleCtx = createContext<Locale>('en');

type Sent = { ref: string | null; name: string; email: string };

function toInput(form: HTMLFormElement): QuoteInput {
  const fd = new FormData(form);
  const input: QuoteInput = {};
  for (const key of new Set(fd.keys())) {
    const values = fd.getAll(key).filter((v): v is string => typeof v === 'string');
    input[key] = LIST_FIELDS.has(key) ? values : (values[0] ?? '');
  }
  for (const key of LIST_FIELDS) input[key] ??= [];
  return input;
}

/**
 * Form báo giá. Không có JavaScript: form HTML gửi thẳng tới /api/lead.php, CSS hiện phần theo dịch vụ.
 * Có JavaScript: kiểm tra bằng packages/quote (cùng quy tắc với PHP) và gửi không tải lại trang.
 */
export function QuoteForm({
  warehouses,
  hotline,
  privacyHref = null,
  locale = 'en',
  search,
}: {
  locale?: Locale;
  warehouses: WarehouseOption[];
  hotline: string | null;
  /** Link trang Privacy, khi trang có trên bản dựng này (SPEC R8 Đợt 3, mục 3). */
  privacyHref?: string | null;
  /** Lựa chọn điền sẵn dạng "?service=…" (popup báo giá); mặc định lấy từ địa chỉ trang. */
  search?: string;
}) {
  const { quote, fieldErrors } = quoteText[locale];
  const L = (text: string) => uiText(locale, text);
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<QuoteField[]>([]);
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  // Mã Turnstile chỉ dùng 1 lần: gửi lỗi thì lấy mã mới.
  const [captchaReset, setCaptchaReset] = useState(0);
  // Script captcha chỉ tải khi phần câu hỏi hiện ra (đã chọn dịch vụ).
  const [picked, setPicked] = useState(false);
  // SPEC R18 mục 9: đã chọn dịch vụ thì ẩn khối chọn, chỉ còn form và link "Đổi dịch vụ".
  const [chosen, setChosen] = useState('');
  const [changing, setChanging] = useState(false);
  const changeBar = useRef<HTMLDivElement>(null);

  // Điền sẵn lựa chọn từ link (SPEC R8 Đợt 2, mục 1; lib/quote-link.ts), ghi thời điểm mở form.
  useEffect(() => {
    const el = form.current;
    if (!el) return;
    const pre = readQuoteLink(
      search ?? window.location.search,
      warehouses.map((w) => w.slug),
    );
    const pick = (sel: string) => el.querySelector<HTMLInputElement>(sel);
    const field = (name: string) =>
      el.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    // Mạng chậm: khách có thể đã chọn trước khi JavaScript chạy. Ô đã chọn thì không lấy theo link.
    const untouched = (name: string) => {
      const f = field(name);
      return f instanceof HTMLSelectElement ? f.selectedIndex <= 0 : !f?.value;
    };
    const radio = pick(`input[name="service"][value="${CSS.escape(pre.service ?? '')}"]`);
    if (radio && !pick('input[name="service"]:checked')) radio.checked = true;
    // Cả khi trình duyệt tự khôi phục lựa chọn cũ (không có sự kiện change).
    setPicked(Boolean(pick('input[name="service"]:checked')));
    const set = (name: string, value: string | undefined) => {
      const f = field(name);
      if (f && value !== undefined) f.value = value;
    };
    if (untouched('wh_warehouse')) set('wh_warehouse', pre.warehouse);
    // Đơn vị và số lượng đi cùng nhau: 50 m² trong link không được thành 50 pallet.
    if (untouched('wh_unit') && untouched('wh_qty')) {
      set('wh_unit', pre.unit);
      set('wh_qty', pre.qty);
    }
    if (untouched('wh_months')) set('wh_months', pre.months);
    if (!pick('input[name="tr"]:checked')) {
      for (const code of pre.tr) {
        const box = pick(`input[name="tr"][value="${CSS.escape(code)}"]`);
        if (box) box.checked = true;
      }
    }
    const started = el.querySelector<HTMLInputElement>('input[name="started_at"]');
    if (started) started.value = String(Date.now());
    // Nguồn của khách (SPEC R12 Đợt 1). Ghi trước khi đọc: khách có thể vào thẳng trang này.
    rememberSource(window.sessionStorage, window.location.href, document.referrer);
    const source = readSource(window.sessionStorage);
    for (const f of SOURCE_FIELDS) set(f, source[f]);
    el.noValidate = true;
    // Cả khi trình duyệt tự khôi phục lựa chọn cũ (không có sự kiện change).
    setChosen(pick('input[name="service"]:checked')?.value ?? '');
    setChanging(false);
  }, [sent, search, warehouses]);

  const has = (f: QuoteField) => errors.includes(f);
  const err = (f: QuoteField) =>
    has(f) ? (
      <span className={styles.err} id={`q-${f}-err`}>
        {fieldErrors[f]}
      </span>
    ) : null;
  /** Thuộc tính báo lỗi cho ô nhập. */
  const a11y = (f: QuoteField) =>
    has(f) ? { 'aria-invalid': true as const, 'aria-describedby': `q-${f}-err` } : {};

  const quoteStarted = useRef(false);
  const service = () => String(form.current ? (toInput(form.current).service ?? '') : '');

  function onChange(e: FormEvent<HTMLFormElement>) {
    // quote_start: lần đầu khách điền một ô sau khi chọn dịch vụ (SPEC R12 Đợt 2).
    const name = (e.target as HTMLInputElement).name;
    if (name === 'service') {
      setPicked(true);
      const first = !chosen;
      setChosen((e.target as HTMLInputElement).value);
      // Khối chọn vừa ẩn: đưa con trỏ tới dòng "Dịch vụ: … Đổi dịch vụ" để không mất vị trí.
      if (first) requestAnimationFrame(() => changeBar.current?.focus());
    }
    if (!quoteStarted.current && name && name !== 'service' && service()) {
      quoteStarted.current = true;
      track('quote_start', { service: service() });
    }
    if (tried && form.current) setErrors(validateQuote(toInput(form.current)));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const input = toInput(el);
    const found = validateQuote(input);
    setTried(true);
    setErrors(found);
    if (found.length) {
      track('form_error', { fields: found.join(',') });
      setMessage(quote.submit.hasErrors);
      document.getElementById(anchorId(found[0]!))?.focus();
      return;
    }
    setMessage(null);
    setSending(true);
    try {
      const res = await fetch('/api/lead.php', {
        method: 'POST',
        body: new FormData(el),
        headers: { Accept: 'application/json' },
      });
      const body = (await res.json()) as {
        ok: boolean;
        ref?: string | null;
        error?: string;
        fields?: QuoteField[];
      };
      if (body.ok) {
        track('lead_submitted', { service: String(input.service ?? '') });
        setSent({
          ref: body.ref ?? null,
          name: String(input.name ?? '').trim(),
          email: String(input.email ?? '').trim(),
        });
        window.scrollTo({ top: 0 });
        return;
      }
      setCaptchaReset((n) => n + 1);
      if (body.error === 'invalid' && body.fields?.length) {
        setErrors(body.fields);
        setMessage(quote.submit.hasErrors);
        document.getElementById(anchorId(body.fields[0]!))?.focus();
      } else if (body.error === 'too_fast') setMessage(quote.submit.tooFast);
      else if (body.error === 'rate') setMessage(quote.submit.rate);
      else if (body.error === 'captcha') setMessage(quote.submit.captcha);
      else setMessage(quote.submit.server);
    } catch {
      setCaptchaReset((n) => n + 1);
      setMessage(quote.submit.server);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <SentPanel
        refCode={sent.ref}
        name={sent.name}
        email={sent.email}
        hotline={hotline}
        locale={locale}
        onAgain={() => {
          setSent(null);
          setErrors([]);
          setTried(false);
        }}
      />
    );
  }

  const body = (
    <form
      ref={form}
      className={styles.form}
      method="post"
      action="/api/lead.php"
      onSubmit={onSubmit}
      onChange={onChange}
    >
      {/* Ngôn ngữ của form: email báo giá và trang đã gửi theo ngôn ngữ này (SPEC R14 mục 6). */}
      <input type="hidden" name="lang" value={locale} />
      {/* Chống bot: người dùng không thấy ô này. */}
      <div className={styles.trap} aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {/* Không đặt defaultValue: React ghi lại defaultValue mỗi lần vẽ lại, mà với ô hidden
          thì đó cũng là value, nên giá trị JavaScript điền vào sẽ mất. */}
      <input type="hidden" name="started_at" />
      {SOURCE_FIELDS.map((f) => (
        <input key={f} type="hidden" name={f} />
      ))}

      {chosen && !changing && (
        <div ref={changeBar} tabIndex={-1} className={styles.change}>
          <span>
            {quote.pick.chosen}{' '}
            <strong>
              {[...quote.pick.options, quote.pick.extra].find((o) => o.value === chosen)?.name}
            </strong>
          </span>
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => {
              setChanging(true);
              requestAnimationFrame(() =>
                form.current
                  ?.querySelector<HTMLInputElement>('input[name="service"]:checked')
                  ?.focus(),
              );
            }}
          >
            {quote.pick.change}
          </button>
        </div>
      )}
      <fieldset className={styles.pick} hidden={Boolean(chosen) && !changing}>
        <legend className={styles.pickTitle}>{quote.pick.title}</legend>
        <p className="muted">{quote.pick.lead}</p>
        <div className={styles.cards}>
          {[...quote.pick.options, quote.pick.extra].map((o) => (
            <label
              key={o.value}
              className={`${styles.card} ${o === quote.pick.extra ? styles.cardExtra : ''}`}
            >
              <input
                type="radio"
                name="service"
                value={o.value}
                id={`q-service-${o.value}`}
                required
                className={styles.cardInput}
                {...a11y('service')}
              />
              <img src={`/icons/wingx-${o.icon}-light.svg`} alt="" width={64} height={64} />
              <span className={styles.cardName}>{o.name}</span>
              {'points' in o ? (
                <ul className={styles.cardList}>
                  {o.points.map((p) => (
                    <li key={p.text}>
                      {p.abbr && (
                        <>
                          <abbr title={glossaryEnglish(p.abbr) ?? undefined}>{p.abbr}</abbr> –{' '}
                        </>
                      )}
                      {p.text}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className={styles.cardDesc}>{o.desc}</span>
              )}
            </label>
          ))}
        </div>
        {err('service')}
        <p className={`muted ${styles.pickNote}`}>{quote.submit.pickFirst}</p>
      </fieldset>

      <Step className={styles.needsTr} title={quote.cargo.title}>
        <p className={`muted ${styles.lead} ${styles.onlyBoth}`}>{quote.cargo.leadBoth}</p>
        <p className={`muted ${styles.lead} ${styles.onlyTransport}`}>
          {quote.cargo.leadTransport}
        </p>
        <fieldset className={styles.group}>
          <legend className={styles.label}>
            {L('Cargo type')} <Req />
          </legend>
          <div className={styles.chips}>
            {opt.cargo.map((c, i) => (
              <label key={c} className={styles.chip}>
                <input
                  type="checkbox"
                  name="cargo"
                  value={c}
                  id={`q-cargo-${i}`}
                  {...a11y('cargo')}
                />
                <span>{L(c)}</span>
              </label>
            ))}
          </div>
          <input
            type="text"
            name="cargo_other"
            className={`${styles.input} ${styles.cargoOther}`}
            placeholder={quote.cargo.otherPlaceholder}
            aria-label={quote.cargo.otherPlaceholder}
            maxLength={200}
          />
          {err('cargo')}
        </fieldset>
        <fieldset className={styles.group}>
          <legend className={styles.label}>
            {quote.cargo.special} <Opt />
          </legend>
          <div className={styles.chips}>
            {opt.special.map((c, i) => (
              <label key={c} className={styles.chip}>
                <input type="checkbox" name="special" value={c} id={`q-special-${i}`} />
                <span>{L(c)}</span>
              </label>
            ))}
          </div>
          <p className={styles.note}>{quote.cargo.specialNote}</p>
          {err('special')}
        </fieldset>
      </Step>

      <Step
        className={styles.needsWh}
        title={
          <>
            <span className={styles.onlyWarehouse}>{quote.warehouse.titleOnly}</span>
            <span className={styles.onlyBoth}>{quote.warehouse.titleBoth}</span>
          </>
        }
        lead={quote.warehouse.lead}
      >
        <div className={styles.grid}>
          <Field id="wh_unit" label={L('Rent by')} req error={err('wh_unit')}>
            <select name="wh_unit" id="q-wh_unit" className={styles.input} {...a11y('wh_unit')}>
              {opt.wh_unit.map((u) => (
                <option key={u} value={u}>
                  {quote.warehouse.units[u as 'm2' | 'pallet']}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="wh_qty"
            label={
              <>
                <span className={styles.byArea}>{quote.warehouse.qtyLabel.m2}</span>
                <span className={styles.byPallet}>{quote.warehouse.qtyLabel.pallet}</span>
              </>
            }
            req
            error={err('wh_qty')}
          >
            <input
              type="number"
              name="wh_qty"
              id="q-wh_qty"
              min={1}
              step={1}
              inputMode="numeric"
              placeholder={L('e.g. 200')}
              className={styles.input}
              {...a11y('wh_qty')}
            />
          </Field>
          <Field id="wh_months" label={L('Duration (months)')} req error={err('wh_months')}>
            <input
              type="number"
              name="wh_months"
              id="q-wh_months"
              min={1}
              max={120}
              step={1}
              inputMode="numeric"
              placeholder={L('e.g. 6')}
              className={styles.input}
              {...a11y('wh_months')}
            />
          </Field>
          <Field
            id="wh_cargo"
            label={L('Cargo type')}
            req
            error={err('wh_cargo')}
            className={styles.onlyWarehouse}
          >
            <Select name="wh_cargo" values={opt.wh_cargo} a11y={a11y('wh_cargo')} />
          </Field>
          <Field id="wh_services" label={L('Services needed')} req error={err('wh_services')}>
            <Select name="wh_services" values={opt.wh_services} a11y={a11y('wh_services')} />
          </Field>
          <Field id="wh_movein" label={L('Expected move-in date')} error={err('wh_movein')}>
            <input
              type="date"
              name="wh_movein"
              id="q-wh_movein"
              className={styles.input}
              {...a11y('wh_movein')}
            />
          </Field>
          <Field id="wh_warehouse" label={L('Preferred warehouse')} error={err('wh_warehouse')}>
            <select
              name="wh_warehouse"
              id="q-wh_warehouse"
              className={styles.input}
              {...a11y('wh_warehouse')}
            >
              <option value="">{quote.warehouse.anyWarehouse}</option>
              {warehouses.map((w) => (
                <option key={w.slug} value={w.slug}>
                  {w.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field id="wh_notes" label={L('Special requirements')} error={err('wh_notes')}>
          <textarea
            name="wh_notes"
            id="q-wh_notes"
            maxLength={1500}
            placeholder={quote.warehouse.notesPlaceholder}
            className={`${styles.input} ${styles.textarea}`}
            {...a11y('wh_notes')}
          />
        </Field>
      </Step>

      <Step className={styles.needsTr} title={quote.transport.title} lead={quote.transport.lead}>
        <fieldset className={styles.group}>
          <legend className={styles.srOnly}>{quote.transport.title}</legend>
          <div className={styles.services}>
            {[...opt.tr, ...opt.tr_soon].map((s) => {
              const soon = opt.tr_soon.includes(s);
              return (
                <label key={s} className={`${styles.service} ${soon ? styles.soon : ''}`}>
                  <input
                    type="checkbox"
                    name={soon ? undefined : 'tr'}
                    value={s}
                    id={`q-tr-${s.replace(' ', '-')}`}
                    disabled={soon}
                    {...(soon ? {} : a11y('tr'))}
                  />
                  <img
                    src={`/icons/wingx-${quote.transport.icons[s]}-light.svg`}
                    alt=""
                    width={48}
                    height={48}
                  />
                  <span className={styles.serviceHead}>
                    <span className={styles.serviceName}>{L(s)}</span>
                    {soon && <span className="tag muted">{quote.transport.soon}</span>}
                  </span>
                  <span className={styles.serviceDesc}>{quote.transport.services[s]}</span>
                </label>
              );
            })}
          </div>
          {err('tr')}
        </fieldset>
      </Step>

      <Step
        className={`${styles.needsTr} ${styles.needsRoute}`}
        title={quote.route.title}
        lead={quote.route.lead}
      >
        <div className={`${styles.block} ${styles.forFCL}`}>
          <p className="tag">{quote.route.FCL}</p>
          <div className={styles.grid}>
            <Field id="fcl_from" label={L('From')} req>
              <Select name="fcl_from" values={opt.city} />
            </Field>
            <Field id="fcl_to" label={L('To')} req error={err('fcl_route')}>
              <Select
                name="fcl_to"
                values={opt.city}
                initial="Hai Phong"
                a11y={a11y('fcl_route')}
              />
            </Field>
            <Field id="fcl_size" label={L('Container size')} req error={err('fcl_size')}>
              <Select name="fcl_size" values={opt.fcl_size} a11y={a11y('fcl_size')} />
            </Field>
            <Field id="fcl_qty" label={L('Containers per month')} error={err('fcl_qty')}>
              <NumberInput name="fcl_qty" placeholder={L('e.g. 4')} a11y={a11y('fcl_qty')} />
            </Field>
          </div>
        </div>
        <div className={`${styles.block} ${styles.forLCL}`}>
          <p className="tag">{quote.route.LCL}</p>
          <div className={styles.grid}>
            <Field id="lcl_from" label={L('From')} req>
              <Select name="lcl_from" values={opt.city} />
            </Field>
            <Field id="lcl_to" label={L('To')} req error={err('lcl_route')}>
              <Select name="lcl_to" values={opt.city} initial="Hanoi" a11y={a11y('lcl_route')} />
            </Field>
            <Field id="lcl_vol" label={L('Volume per shipment (m³)')} req error={err('lcl_vol')}>
              <input
                type="text"
                name="lcl_vol"
                id="q-lcl_vol"
                maxLength={100}
                placeholder={L('e.g. 6 m³')}
                className={styles.input}
                {...a11y('lcl_vol')}
              />
            </Field>
            <Field id="lcl_qty" label={L('Shipments per month')} error={err('lcl_qty')}>
              <NumberInput name="lcl_qty" placeholder={L('e.g. 2')} a11y={a11y('lcl_qty')} />
            </Field>
          </div>
        </div>
        <div className={`${styles.block} ${styles.forFTL}`}>
          <p className="tag">{quote.route.FTL}</p>
          <div className={styles.grid}>
            <Field id="ftl_to" label={L('Destination')} req error={err('ftl_to')}>
              <Select name="ftl_to" values={opt.ftl_to} a11y={a11y('ftl_to')} />
            </Field>
            <Field id="ftl_truck" label={L('Truck size')} error={err('ftl_truck')}>
              <Select name="ftl_truck" values={opt.ftl_truck} a11y={a11y('ftl_truck')} />
            </Field>
            <Field id="ftl_trips" label={L('Trips per month')} error={err('ftl_trips')}>
              <NumberInput name="ftl_trips" placeholder={L('e.g. 10')} a11y={a11y('ftl_trips')} />
            </Field>
          </div>
        </div>
        <div className={`${styles.block} ${styles.forLTL}`}>
          <p className="tag">{quote.route.LTL}</p>
          <div className={styles.grid}>
            <Field id="ltl_route" label={L('Route')} req error={err('ltl_route')}>
              <Select name="ltl_route" values={opt.ltl_route} a11y={a11y('ltl_route')} />
            </Field>
            <Field
              id="ltl_load"
              label={L('Weight (kg) or volume (m³) per shipment')}
              req
              error={err('ltl_load')}
            >
              <input
                type="text"
                name="ltl_load"
                id="q-ltl_load"
                maxLength={100}
                placeholder={L('e.g. 800 kg or 3 m³')}
                className={styles.input}
                {...a11y('ltl_load')}
              />
            </Field>
          </div>
        </div>
        <div className={styles.grid}>
          <Field id="tr_date" label={L('First pickup date')} error={err('tr_date')}>
            <input
              type="date"
              name="tr_date"
              id="q-tr_date"
              className={styles.input}
              {...a11y('tr_date')}
            />
          </Field>
          <Field id="tr_start" label={L('When do you need to start?')} error={err('tr_start')}>
            <Select
              name="tr_start"
              values={opt.tr_start}
              initial="This month"
              a11y={a11y('tr_start')}
            />
          </Field>
          <Field id="tr_volume" label={L('Total volume per month')} error={err('tr_volume')}>
            <Select name="tr_volume" values={opt.tr_volume} a11y={a11y('tr_volume')} />
          </Field>
        </div>
      </Step>

      <Step className={styles.onlyAio} title={quote.aio.title} lead={quote.aio.lead}>
        <div className={styles.chips}>
          <label className={styles.chip}>
            <input type="checkbox" name="aio_customs" value="yes" id="q-aio_customs" />
            <span>{quote.aio.customs}</span>
          </label>
          {err('aio_customs')}
          <label className={styles.chip}>
            <input type="checkbox" name="aio_haulage" value="yes" id="q-aio_haulage" />
            <span>{quote.aio.haulage}</span>
          </label>
          {err('aio_haulage')}
        </div>
        <div className={`${styles.grid} ${styles.forHaulage}`}>
          <Field id="aio_port" label={quote.aio.port} error={err('aio_port')}>
            <select
              name="aio_port"
              id="q-aio_port"
              defaultValue=""
              className={styles.input}
              {...a11y('aio_port')}
            >
              <option value="">{quote.aio.portAny}</option>
              {opt.aio_port.map((p) => (
                <option key={p} value={p}>
                  {L(p)}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Step>

      <Step className={styles.needsTr} title={quote.need.title} lead={quote.need.lead}>
        <Field id="need" label={quote.need.label} req error={err('need')}>
          <textarea
            name="need"
            id="q-need"
            maxLength={1500}
            placeholder={quote.need.placeholder}
            className={`${styles.input} ${styles.textarea}`}
            {...a11y('need')}
          />
        </Field>
      </Step>

      <Step className={styles.needsService} title={quote.contact.title} lead={quote.contact.lead}>
        <div className={styles.grid}>
          <Field id="name" label={L('Full name')} req error={err('name')}>
            <input
              type="text"
              name="name"
              id="q-name"
              autoComplete="name"
              required
              maxLength={100}
              placeholder={L('Nguyen Van A')}
              className={styles.input}
              {...a11y('name')}
            />
          </Field>
          <Field id="department" label={L('Department')} error={err('department')}>
            <select
              name="department"
              id="q-department"
              className={styles.input}
              {...a11y('department')}
            >
              <option value="">{L('Choose')}</option>
              {opt.department.map((d) => (
                <option key={d} value={d}>
                  {L(d)}
                </option>
              ))}
            </select>
          </Field>
          <Field id="company" label={L('Company')} req error={err('company')}>
            <input
              type="text"
              name="company"
              id="q-company"
              autoComplete="organization"
              required
              maxLength={200}
              placeholder={L('Company name')}
              className={styles.input}
              {...a11y('company')}
            />
          </Field>
          <Field id="phone" label={L('Phone')} req error={err('phone')}>
            <input
              type="tel"
              name="phone"
              id="q-phone"
              autoComplete="tel"
              required
              placeholder={L('0901 234 567')}
              className={styles.input}
              {...a11y('phone')}
            />
          </Field>
          <Field id="email" label={L('Work email')} req error={err('email')}>
            <input
              type="email"
              name="email"
              id="q-email"
              autoComplete="email"
              required
              maxLength={200}
              placeholder={L('name@company.com')}
              className={styles.input}
              {...a11y('email')}
            />
          </Field>
          <Field id="channel" label={L('Best way to reach you')} error={err('channel')}>
            <Select name="channel" values={opt.channel} a11y={a11y('channel')} />
          </Field>
          {/* Không bắt buộc, không kiểm tra lỗi (SPEC R10, mục 5). */}
          <Field id="found_via" label={L('How did you find WingX?')}>
            <select name="found_via" id="q-found_via" className={styles.input}>
              <option value="">{L('Choose')}</option>
              {opt.found_via.map((v) => (
                <option key={v} value={v}>
                  {L(v)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <label className={styles.consent}>
          <input
            type="checkbox"
            name="consent"
            value="yes"
            id="q-consent"
            required
            {...a11y('consent')}
          />
          <span>
            {quote.contact.consent} <Req />
          </span>
        </label>
        {privacyHref && (
          <p className={styles.privacyLink}>
            {/* Tab mới để khách không mất phần đã nhập. */}
            <a href={privacyHref} target="_blank" rel="noopener">
              {quote.contact.privacy}
            </a>
          </p>
        )}
        {err('consent')}
      </Step>

      {/* Captcha (SPEC R18 mục 10): không có khóa site thì không hiện gì. */}
      {picked && <Turnstile locale={locale} resetKey={captchaReset} />}
      <div className={`${styles.actions} ${styles.needsService}`}>
        <button type="submit" className="btn" disabled={sending}>
          {sending ? (
            quote.submit.sending
          ) : (
            <>
              <span className={styles.onlyWarehouse}>{quote.submit.warehouse}</span>
              <span className={styles.onlyTransport}>{quote.submit.transport}</span>
              <span className={styles.onlyBoth}>{quote.submit.both}</span>
            </>
          )}
        </button>
        <p className={styles.formError} role="alert">
          {message}
        </p>
      </div>
    </form>
  );
  return <LocaleCtx.Provider value={locale}>{body}</LocaleCtx.Provider>;
}

function Step({
  title,
  lead,
  className,
  children,
}: {
  title: ReactNode;
  lead?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <section className={`${styles.step} ${className ?? ''}`}>
      <div>
        <h2 className={styles.stepTitle}>{title}</h2>
        {lead && <p className={`muted ${styles.lead}`}>{lead}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({
  id,
  label,
  req,
  error,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  req?: boolean;
  error?: ReactNode;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className={`${styles.field} ${className ?? ''}`}>
      <label htmlFor={`q-${id}`} className={styles.label}>
        {label} {req ? <Req /> : <Opt />}
      </label>
      {children}
      {error}
    </div>
  );
}

function Select({
  name,
  values,
  initial,
  a11y,
}: {
  name: string;
  values: readonly string[];
  initial?: string;
  a11y?: object;
}) {
  const locale = useContext(LocaleCtx);
  return (
    <select
      name={name}
      id={`q-${name}`}
      defaultValue={initial ?? values[0]}
      className={styles.input}
      {...a11y}
    >
      {values.map((v) => (
        <option key={v} value={v}>
          {uiText(locale, v)}
        </option>
      ))}
    </select>
  );
}

function NumberInput({
  name,
  placeholder,
  a11y,
}: {
  name: string;
  placeholder: string;
  a11y?: object;
}) {
  return (
    <input
      type="number"
      name={name}
      id={`q-${name}`}
      min={1}
      step={1}
      inputMode="numeric"
      placeholder={placeholder}
      className={styles.input}
      {...a11y}
    />
  );
}

const Req = () => (
  <span className={styles.req} aria-hidden="true">
    *
  </span>
);
const Opt = () => <span className={styles.opt}>{uiText(useContext(LocaleCtx), '(optional)')}</span>;

export function SentPanel({
  refCode,
  name,
  email,
  hotline,
  onAgain,
  locale = 'en',
}: {
  locale?: Locale;
  refCode: string | null;
  name: string;
  email: string;
  hotline: string | null;
  onAgain?: () => void;
}) {
  const { quote } = quoteText[locale];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className={styles.sent}>
      {refCode && (
        <p className={styles.refCode}>
          {quote.sent.ref} {refCode}
        </p>
      )}
      <h2 ref={heading} tabIndex={-1} className={styles.sentTitle}>
        {quote.sent.title(name)}
      </h2>
      <p className={styles.sentLead}>
        {quote.sent.lead(email)} {hotline ? quote.sent.sooner(hotline) : null}
      </p>
      <ol className={styles.sentSteps}>
        {quote.sent.steps.map((s, i) => (
          <li key={s}>
            <span className="tag">{String(i + 1).padStart(2, '0')}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <div className={styles.sentLinks}>
        <a className="lk" href={localizedPath('warehouse', locale)}>
          {quote.sent.browse}
        </a>
        {onAgain ? (
          <button type="button" className={styles.linkButton} onClick={onAgain}>
            {quote.sent.again}
          </button>
        ) : (
          <a className="lk" href={localizedPath('quote', locale)}>
            {quote.sent.again}
          </a>
        )}
      </div>
    </div>
  );
}
