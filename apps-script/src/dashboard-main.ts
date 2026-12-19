/**
 * Web app thứ hai: dashboard duyệt báo giá (SPEC R5b). Chạy dưới tài khoản người mở.
 * Script properties của project dashboard:
 *   SALES_EMAILS  email Google được mở dashboard, cách nhau bằng dấu phẩy
 *   SHEET_ID      cùng sheet Leads với web app nhận lead (chia sẻ quyền sửa cho các email trên)
 *   SANITY_URL    như web app nhận lead
 *   SEND_URL      https://<môi trường>/api/send-quote.php
 *   SECRET        trùng apps_script_secret trong wingx-config.php (Nhi tự dán)
 */
import {
  DASH_HEADERS,
  cleanPrices,
  dashLead,
  isAllowed,
  rowsToObjects,
  sourceStats,
} from './dashboard';
import { STATUS, safeCell } from './lead';
import { buildEmail } from './quote';
import { sanityData } from './sanity';

const prop = (k: string) => PropertiesService.getScriptProperties().getProperty(k);

function user(): string {
  const email = Session.getActiveUser().getEmail();
  if (!isAllowed(email, prop('SALES_EMAILS'))) throw new Error('Không có quyền');
  return email;
}

export function doGet() {
  const email = Session.getActiveUser().getEmail();
  if (!isAllowed(email, prop('SALES_EMAILS'))) {
    return HtmlService.createHtmlOutput(
      '<p style="font-family:sans-serif;padding:24px">Không có quyền mở dashboard duyệt báo giá. Nhờ quản trị thêm email của bạn.</p>',
    ).setTitle('Không có quyền');
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Duyệt báo giá · WingX Logistics')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function sheet() {
  const s = SpreadsheetApp.openById(prop('SHEET_ID')).getSheetByName('Leads');
  if (!s) throw new Error('Không thấy sheet Leads');
  // Thêm cột của dashboard nếu chưa có.
  const head = s.getRange(1, 1, 1, s.getLastColumn()).getDisplayValues()[0] ?? [];
  DASH_HEADERS.forEach((h) => {
    if (!head.includes(h)) {
      head.push(h);
      s.getRange(1, head.length).setValue(h);
    }
  });
  return { s, head };
}

function find(ref: string) {
  const { s, head } = sheet();
  const values = s.getDataRange().getDisplayValues();
  const rows = rowsToObjects(values);
  const i = rows.findIndex((r) => r['Mã'] === ref);
  if (i < 0) throw new Error(`Không thấy lead ${ref}`);
  const data = sanityData(prop('SANITY_URL'));
  const lead = dashLead(rows[i]!, data);
  if (!lead) throw new Error(`Dữ liệu lead ${ref} bị hỏng`);
  const write = (cells: Record<string, string>) => {
    for (const [k, v] of Object.entries(cells)) {
      const c = head.indexOf(k);
      if (c >= 0)
        s.getRange(i + 2, c + 1)
          .setNumberFormat('@')
          .setValue(safeCell(v));
    }
  };
  return { lead, data, write };
}

const now = () => Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', "yyyy-MM-dd'T'HH:mm:ssXXX");

function locked<T>(fn: () => T): T {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

export function dashLoad() {
  const email = user();
  const { s } = sheet();
  const data = sanityData(prop('SANITY_URL'));
  const leads = rowsToObjects(s.getDataRange().getDisplayValues())
    .map((r) => dashLead(r, data))
    .filter((l) => l !== null)
    .reverse();
  return {
    user: email,
    staging: /staging\./.test(prop('SEND_URL') ?? ''),
    settings: data.settings ?? null,
    leads,
    stats: sourceStats(leads, new Date()),
  };
}

export function dashSave(ref: string, input: unknown) {
  user();
  return locked(() => {
    const { lead, write } = find(ref);
    const prices = cleanPrices(input, lead.quote.lines.length);
    if (!prices) return { ok: false, error: 'Giá không hợp lệ' };
    write({ 'Giá sales điền': JSON.stringify(prices) });
    return { ok: true };
  });
}

export function dashReject(ref: string, reason: string) {
  const email = user();
  const why = String(reason ?? '').trim();
  if (!why || why.length > 500) return { ok: false, error: 'Cần ghi lý do (tối đa 500 ký tự)' };
  return locked(() => {
    const { lead, write } = find(ref);
    if (lead.status === STATUS.sent) return { ok: false, error: 'Lead này đã gửi báo giá' };
    write({
      'Trạng thái': STATUS.rejected,
      'Lý do': `Từ chối: ${why}`,
      'Người xử lý': email,
      'Xử lý lúc': now(),
    });
    return { ok: true };
  });
}

export function dashSend(ref: string, input: unknown, resend: boolean) {
  const email = user();
  return locked(() => {
    const { lead, data, write } = find(ref);
    if (lead.status === STATUS.rejected) return { ok: false, error: 'Lead này đã bị từ chối' };
    const prices = cleanPrices(input, lead.quote.lines.length);
    const mail = prices && buildEmail(lead.quote, prices, data.settings);
    if (!prices || !mail) return { ok: false, error: 'Còn ô giá trống hoặc sai' };
    const res = UrlFetchApp.fetch(prop('SEND_URL') ?? '', {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      payload: JSON.stringify({
        secret: prop('SECRET'),
        ref,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        sent_by: email,
        resend: resend === true,
      }),
    });
    let body: { ok?: boolean; error?: string; sent_to?: string };
    try {
      body = JSON.parse(res.getContentText());
    } catch {
      body = { ok: false, error: `http_${res.getResponseCode()}` };
    }
    if (!body.ok) return { ok: false, error: body.error ?? 'send_failed' };
    const at = now();
    write({
      'Trạng thái': STATUS.sent,
      'Giá sales điền': JSON.stringify(prices),
      'Người xử lý': email,
      'Xử lý lúc': at,
    });
    return { ok: true, sentTo: body.sent_to ?? '', at };
  });
}
