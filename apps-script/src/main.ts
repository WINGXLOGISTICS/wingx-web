/**
 * Web app Apps Script: api/lead.php gửi {secret, lead}, script ghi 1 dòng vào sheet "Leads".
 * Thuộc tính script (Project Settings > Script properties), Nhi tự nhập:
 *   SECRET    trùng apps_script_secret trong wingx-config.php
 *   SHEET_ID  id Google Sheet (staging dùng sheet thử)
 *   SANITY_URL  https://zr3zhc01.apicdn.sanity.io/v2024-01-01/data/query/production
 */
import { HEADERS, leadRow, type Lead, type SanityData } from './lead';

// Chỉ khai báo phần API Apps Script dùng tới.
interface Range {
  setNumberFormat(f: string): Range;
  setValues(v: string[][]): Range;
}
interface Sheet {
  getLastRow(): number;
  appendRow(row: string[]): Sheet;
  setFrozenRows(n: number): void;
  getRange(row: number, col: number, rows: number, cols: number): Range;
}
declare const PropertiesService: {
  getScriptProperties(): { getProperty(key: string): string | null };
};
declare const SpreadsheetApp: {
  openById(id: string | null): {
    getSheetByName(name: string): Sheet | null;
    insertSheet(name: string): Sheet;
  };
};
declare const UrlFetchApp: {
  fetch(
    url: string,
    opts: { muteHttpExceptions: boolean },
  ): { getResponseCode(): number; getContentText(): string };
};
declare const CacheService: {
  getScriptCache(): { get(k: string): string | null; put(k: string, v: string, s: number): void };
};
declare const LockService: {
  getScriptLock(): { waitLock(ms: number): void; releaseLock(): void };
};
declare const ContentService: {
  MimeType: { JSON: unknown };
  createTextOutput(s: string): { setMimeType(t: unknown): unknown };
};

const QUERY = `{
  "priceTable": *[_id == "warehousePriceTable" && defined(confirmedAt)][0]{ durationBands, "tiers": tiers[]{ minArea, maxArea, rates } },
  "warehouses": *[_type == "warehouse" && defined(slug.current)]{ code, name, "slug": slug.current, "dangerousGoods": coalesce(dangerousGoods, false) },
  "settings": *[_id == "siteSettings"][0]{ hotline, legalName, address }
}`;

function json(body: object) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function sanityData(url: string | null): SanityData {
  if (!url) return { priceTable: null, warehouses: [] };
  const cache = CacheService.getScriptCache();
  const hit = cache.get('sanity');
  if (hit) return JSON.parse(hit) as SanityData;
  const res = UrlFetchApp.fetch(`${url}?query=${encodeURIComponent(QUERY)}`, {
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) return { priceTable: null, warehouses: [] };
  const data = JSON.parse(res.getContentText()).result as SanityData;
  cache.put('sanity', JSON.stringify(data), 600);
  return data;
}

export function doPost(e: { postData?: { contents?: string } }) {
  const props = PropertiesService.getScriptProperties();
  let body: { secret?: string; lead?: Lead };
  try {
    body = JSON.parse(e.postData?.contents ?? '{}');
  } catch {
    return json({ ok: false, error: 'bad_json' });
  }
  const secret = props.getProperty('SECRET');
  if (!secret || body.secret !== secret || !body.lead)
    return json({ ok: false, error: 'forbidden' });

  const row = leadRow(body.lead, sanityData(props.getProperty('SANITY_URL')));
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    const sheet = book.getSheetByName('Leads') ?? book.insertSheet('Leads');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([...HEADERS]);
      sheet.setFrozenRows(1);
    }
    // Ghi dạng chữ để Sheets không tự đổi số điện thoại hay ngày.
    const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length);
    range.setNumberFormat('@');
    range.setValues([row]);
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}
