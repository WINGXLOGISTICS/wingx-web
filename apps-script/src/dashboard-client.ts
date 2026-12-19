/**
 * Giao diện dashboard (chạy trong trình duyệt, trong HtmlService). Theo artboard Dashboard trong demo.
 * Email xem trước dựng bằng đúng buildEmail mà máy chủ dùng khi gửi.
 */
import type { DashLead, StatRow } from './dashboard';
import type { SiteSettings } from './lead';
import { buildEmail, escapeHtml as e, fmt } from './quote';

interface Run {
  withSuccessHandler(f: (r: never) => void): Run;
  withFailureHandler(f: (err: Error) => void): Run;
  dashLoad(): void;
  dashSave(ref: string, p: (number | null)[]): void;
  dashSend(ref: string, p: (number | null)[], resend: boolean): void;
  dashReject(ref: string, reason: string): void;
}
declare const google: { script: { run: Run } };

type Load = {
  user: string;
  staging: boolean;
  settings: SiteSettings | null;
  leads: DashLead[];
  stats: { source: StatRow[]; outcome: StatRow[] };
};
type Result = { ok: boolean; error?: string; sentTo?: string; at?: string };

const DONE = ['Đã gửi', 'Từ chối'];
const TAG: Record<string, string> = {
  'Có nháp': 'wait',
  'Chờ báo giá': 'quote',
  'Cần xem lại': 'review',
  'Đã gửi': 'sent',
  'Từ chối': 'rejected',
};

const st = {
  data: null as Load | null,
  sel: '',
  filter: 'open' as 'open' | 'Đã gửi' | 'Từ chối' | 'stats',
  prices: {} as Record<string, string[]>,
  busy: false,
  note: '',
  rejecting: false,
  confirmResend: false,
};

const $ = (id: string) => document.getElementById(id)!;
const run = (ok: (r: never) => void) =>
  google.script.run.withSuccessHandler(ok).withFailureHandler((err) => {
    st.busy = false;
    st.note = `Lỗi: ${err.message}`;
    render();
  });

function load(keep = '') {
  run((d: Load) => {
    st.data = d;
    st.sel =
      keep || st.sel || d.leads.find((l) => !DONE.includes(l.status))?.ref || d.leads[0]?.ref || '';
    st.busy = false;
    render();
  }).dashLoad();
}

const cur = () => st.data?.leads.find((l) => l.ref === st.sel);
const inputs = (l: DashLead) => (st.prices[l.ref] ??= l.prices.map((p) => (p ? fmt(p) : '')));
const parsed = (l: DashLead) =>
  inputs(l).map((s) => {
    const n = Number(s.replace(/[^0-9]/g, ''));
    return n > 0 ? n : null;
  });

function left(deadline: string): string {
  if (!deadline) return '';
  const m = Math.round((new Date(deadline).getTime() - Date.now()) / 60000);
  if (m <= 0) return 'quá hạn';
  return `còn ${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}p`;
}
const hhmm = (iso: string) =>
  iso
    ? new Date(iso).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        timeZone: 'Asia/Ho_Chi_Minh',
      })
    : '';

function render() {
  const d = st.data;
  if (!d) return;
  const open = d.leads.filter((l) => !DONE.includes(l.status));
  const count = (s: string) => d.leads.filter((l) => l.status === s).length;
  $('top').innerHTML =
    [
      ['open', `Chờ duyệt ${open.length}`],
      ['Đã gửi', `Đã gửi ${count('Đã gửi')}`],
      ['Từ chối', `Từ chối ${count('Từ chối')}`],
      ['stats', 'Nguồn lead'],
    ]
      .map(
        ([k, t]) =>
          `<button type="button" class="pill${st.filter === k ? ' on' : ''}" data-filter="${k}">${t}</button>`,
      )
      .join('') + `<span class="who">${e(d.user)}</span>`;

  if (st.filter === 'stats') {
    $('list').innerHTML =
      statsTable('Nguồn', d.stats.source) + statsTable('Kết quả', d.stats.outcome);
    $('detail').innerHTML =
      '<p class="empty">Nguồn: mã UTM trong link, nếu không có thì câu trả lời "Biết WingX qua", rồi trang dẫn tới. Không tính lead từ staging. Điền cột "Kết quả" trong sheet Leads.</p>';
    return;
  }
  const shown = st.filter === 'open' ? open : d.leads.filter((l) => l.status === st.filter);
  $('list').innerHTML =
    shown
      .map(
        (
          l,
        ) => `<button type="button" class="lead${l.ref === st.sel ? ' on' : ''}" data-ref="${e(l.ref)}">
  <span class="row"><span class="mono">${e(l.ref)}</span><span class="tag ${TAG[l.status] ?? ''}">${e(l.status.toUpperCase())}</span></span>
  <span class="co">${e(l.company)}</span><span class="sum">${e(l.summary)}</span>
  <span class="row small"><span>${e(l.service)}</span><span class="mono hot">${left(l.deadline)}</span></span></button>`,
      )
      .join('') || '<p class="empty">Không có lead nào.</p>';

  const l = cur();
  $('detail').innerHTML = l ? detail(l, d) : '<p class="empty">Chọn một lead.</p>';
  const frame = document.getElementById('mail') as HTMLIFrameElement | null;
  if (frame && l) {
    const mail = buildEmail(l.quote, parsed(l), d.settings);
    frame.srcdoc = mail
      ? mail.html
      : '<p style="font:14px sans-serif;color:#4A5170;padding:20px">Điền đủ giá để xem email khách sẽ nhận.</p>';
    $('subject').textContent = mail?.subject ?? '';
  }
}

/** Bảng đếm lead (SPEC R12 Đợt 1). */
function statsTable(label: string, rows: StatRow[]): string {
  const body =
    rows
      .map((r) => `<tr><td>${e(r.k)}</td><td>${r.last30}</td><td>${r.total}</td></tr>`)
      .join('') || '<tr><td colspan="3">Chưa có lead.</td></tr>';
  return `<table class="stats"><caption>Lead theo ${e(label.toLowerCase())}</caption><thead><tr><th>${e(label)}</th><th>30 ngày</th><th>Tất cả</th></tr></thead><tbody>${body}</tbody></table>`;
}

function detail(l: DashLead, d: Load): string {
  const done = DONE.includes(l.status);
  const all = parsed(l).every((p) => p !== null);
  const sent = l.status === 'Đã gửi';
  const lines = l.quote.lines
    .map(
      (
        ln,
        i,
      ) => `<label class="price"><span>${e(ln.vi)} <span class="muted">× ${e(ln.qtyLabel)}</span></span>
  <input inputmode="numeric" data-i="${i}" value="${e(inputs(l)[i] ?? '')}" placeholder="Nhập giá (${e(ln.unit)})" ${done && !sent ? 'disabled' : ''}>
  ${l.hints[i] ? `<span class="hint">${e(l.hints[i]!)}</span>` : ''}</label>`,
    )
    .join('');
  const note =
    st.note ||
    (sent
      ? `Đã gửi lúc ${hhmm(l.handledAt)} bởi ${l.handledBy}.`
      : l.status === 'Từ chối'
        ? `${l.reason} (${l.handledBy}, ${hhmm(l.handledAt)})`
        : all
          ? 'Kiểm tra email bên phải trước khi gửi.'
          : 'Điền giá để mở nút gửi.');
  const actions = st.rejecting
    ? `<textarea id="why" rows="2" placeholder="Lý do từ chối (bắt buộc, khách không nhận được gì)"></textarea>
  <button type="button" class="btn danger" data-act="reject-ok">Xác nhận từ chối</button>
  <button type="button" class="btn ghost" data-act="reject-cancel">Hủy</button>`
    : `<button type="button" class="btn cta" data-act="send" ${!all || st.busy || l.status === 'Từ chối' ? 'disabled' : ''}>${
        sent ? (st.confirmResend ? 'Bấm lần nữa để gửi lại' : 'Gửi lại') : 'Duyệt và gửi'
      }</button>
  <button type="button" class="btn line" data-act="save" ${st.busy || done ? 'disabled' : ''}>Lưu nháp</button>
  <button type="button" class="btn ghost danger-text" data-act="reject" ${st.busy || done ? 'disabled' : ''}>Từ chối</button>`;
  return `<div class="head"><div><div class="mono">${e(l.ref)} · nhận ${e(hhmm(l.receivedAt))}</div>
  <div class="title">${e(l.company)}</div><div class="muted">${e(l.contact)}</div></div>
  ${l.deadline ? `<div class="right"><div class="muted">Hạn trả lời (nội bộ)</div><div class="mono big hot">${e(hhmm(l.deadline))}</div></div>` : ''}</div>
<div class="cols"><div class="col">
  <div class="cap">Khách điền</div>
  ${l.fields.map((f) => `<div class="kv"><span>${e(f.k)}</span><span>${e(f.v)}</span></div>`).join('')}
  ${l.reason && !done ? `<div class="hint warn">${e(l.reason)}</div>` : ''}
  <div class="cap">Đơn giá (VND, chưa VAT)</div>${lines}
</div><div class="col wide">
  <div class="cap">Email khách sẽ nhận</div>
  <div class="mailbox"><div class="mailhead">Từ: info@wingx-logistics.vn<br>Tới: ${e(l.email)}${
    d.staging ? ' <b class="hot">(staging: thư về info@, tiêu đề có [STAGING])</b>' : ''
  }<br>Tiêu đề: <b id="subject"></b></div><iframe id="mail" title="Email xem trước"></iframe></div>
</div></div>
<div class="actions">${actions}<span class="muted">${e(note)}</span></div>`;
}

document.addEventListener('click', (ev) => {
  const t = (ev.target as HTMLElement).closest<HTMLElement>('[data-ref],[data-filter],[data-act]');
  if (!t || st.busy) return;
  const l = cur();
  if (t.dataset.ref) {
    Object.assign(st, { sel: t.dataset.ref, note: '', rejecting: false, confirmResend: false });
  } else if (t.dataset.filter) {
    st.filter = t.dataset.filter as typeof st.filter;
  } else if (l) {
    const act = t.dataset.act;
    const done = (r: Result, ok: string) => {
      st.note = r.ok
        ? ok.replace('{to}', r.sentTo ?? '')
        : `Lỗi: ${r.error === 'already_sent' ? 'lead này đã gửi rồi' : r.error}`;
      st.confirmResend = false;
      load(l.ref);
    };
    if (act === 'reject') st.rejecting = true;
    if (act === 'reject-cancel') st.rejecting = false;
    if (act === 'reject-ok') {
      const why = ($('why') as HTMLTextAreaElement).value.trim();
      if (!why) {
        st.note = 'Cần ghi lý do.';
      } else {
        st.busy = true;
        st.rejecting = false;
        run((r: Result) => done(r, 'Đã từ chối. Khách không nhận được gì.')).dashReject(l.ref, why);
      }
    }
    if (act === 'save') {
      st.busy = true;
      run((r: Result) => done(r, 'Đã lưu nháp.')).dashSave(l.ref, parsed(l));
    }
    if (act === 'send') {
      const resend = l.status === 'Đã gửi';
      if (resend && !st.confirmResend) {
        st.confirmResend = true;
      } else {
        st.busy = true;
        st.note = 'Đang gửi…';
        run((r: Result) => done(r, 'Đã gửi tới {to}.')).dashSend(l.ref, parsed(l), resend);
      }
    }
  }
  render();
});

document.addEventListener('input', (ev) => {
  const t = ev.target as HTMLInputElement;
  const l = cur();
  if (!l || t.dataset.i === undefined) return;
  const digits = t.value.replace(/[^0-9]/g, '');
  inputs(l)[Number(t.dataset.i)] = digits ? fmt(Number(digits)) : '';
  // Chỉ vẽ lại email và nút, giữ con trỏ trong ô đang gõ.
  const pos = t.value.length - (t.selectionStart ?? t.value.length);
  const i = t.dataset.i;
  render();
  const again = document.querySelector<HTMLInputElement>(`input[data-i="${i}"]`);
  if (again) {
    again.focus();
    const at = Math.max(0, again.value.length - pos);
    again.setSelectionRange(at, at);
  }
});

load();
