/**
 * Web app Apps Script: api/lead.php gửi {secret, lead}, script ghi 1 dòng vào sheet "Leads".
 * Thuộc tính script (Project Settings > Script properties), Nhi tự nhập:
 *   SECRET    trùng apps_script_secret trong wingx-config.php
 *   SHEET_ID  id Google Sheet (staging dùng sheet thử)
 *   SANITY_URL  https://zr3zhc01.apicdn.sanity.io/v2024-01-01/data/query/production
 *   APPLICANTS_FOLDER_ID  id thư mục Drive "Applicants" (SPEC R15; staging dùng thư mục thử)
 * api/apply.php gửi {secret, application, cv} (cv là PDF dạng base64): ghi sheet "Applicants",
 * cất CV vào thư mục con của vị trí, trả về link CV và link sheet để PHP gửi email người tuyển.
 */
import {
  APPLICANT_HEADERS,
  APPLICANT_SHEET,
  applicantRow,
  cvFileName,
  isRef,
  roleFolderName,
  type Application,
} from './applicant';
import { OUTCOMES, alignRow, leadRow, type Lead } from './lead';
import { expiredRows } from './retention';
import { sanityData } from './sanity';

function json(body: object) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

export function doPost(e: { postData?: { contents?: string } }) {
  const props = PropertiesService.getScriptProperties();
  let body: { secret?: string; lead?: Lead; application?: Application; cv?: string };
  try {
    body = JSON.parse(e.postData?.contents ?? '{}');
  } catch {
    return json({ ok: false, error: 'bad_json' });
  }
  const secret = props.getProperty('SECRET');
  if (!secret || body.secret !== secret) return json({ ok: false, error: 'forbidden' });
  if (body.application) return json(saveApplicant(body.application, body.cv ?? ''));
  if (!body.lead) return json({ ok: false, error: 'forbidden' });

  const row = leadRow(body.lead, sanityData(props.getProperty('SANITY_URL')));
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    const sheet = book.getSheetByName('Leads') ?? book.insertSheet('Leads');
    const empty = sheet.getLastRow() === 0;
    const head = empty
      ? []
      : (sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0] ?? []);
    const aligned = alignRow(head, row);
    if (aligned.head.length !== head.length) {
      // Sheet mới, hoặc sheet cũ thiếu cột mới: ghi lại hàng tiêu đề.
      sheet.getRange(1, 1, 1, aligned.head.length).setValues([aligned.head]);
      if (empty) sheet.setFrozenRows(1);
      // Cột "Kết quả" mới thêm: danh sách chọn cho cả cột (SPEC R12 Đợt 1).
      const col = aligned.head.indexOf('Kết quả') + 1;
      if (col > 0 && !head.includes('Kết quả')) {
        const rule = SpreadsheetApp.newDataValidation()
          .requireValueInList(OUTCOMES, true)
          .setAllowInvalid(false)
          .build();
        sheet.getRange(2, col, Math.max(sheet.getMaxRows() - 1, 1), 1).setDataValidation(rule);
      }
    }
    // Ghi dạng chữ để Sheets không tự đổi số điện thoại hay ngày.
    const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, aligned.values.length);
    range.setNumberFormat('@');
    range.setValues([aligned.values]);
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

/** Thư mục con theo tên vị trí trong "Applicants"; chưa có thì tạo. */
function roleFolder(root: GasFolder, name: string): GasFolder {
  const found = root.getFoldersByName(name);
  return found.hasNext() ? found.next() : root.createFolder(name);
}

/** Cất CV vào Drive, ghi 1 dòng sheet "Applicants" (SPEC R15 mục 6, bước 3). */
function saveApplicant(app: Application, cv: string) {
  if (!isRef(app.ref) || cv === '') return { ok: false, error: 'bad_application' };
  const props = PropertiesService.getScriptProperties();
  const root = DriveApp.getFolderById(props.getProperty('APPLICANTS_FOLDER_ID'));
  const blob = Utilities.newBlob(Utilities.base64Decode(cv), 'application/pdf', cvFileName(app));
  const file = roleFolder(root, roleFolderName(app)).createFile(blob);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
    const sheet = book.getSheetByName(APPLICANT_SHEET) ?? book.insertSheet(APPLICANT_SHEET);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, APPLICANT_HEADERS.length).setValues([[...APPLICANT_HEADERS]]);
      sheet.setFrozenRows(1);
    }
    const row = applicantRow(app, file.getUrl());
    const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length);
    range.setNumberFormat('@');
    range.setValues([row]);
    return { ok: true, cvUrl: file.getUrl(), sheetUrl: book.getUrl() };
  } finally {
    lock.releaseLock();
  }
}

/** Chạy hằng tuần bằng trigger Nhi tạo trong giao diện Apps Script (RUNBOOK): xóa lead quá 24 tháng từ lần liên hệ cuối (trang Privacy, SPEC R8 Đợt 3, mục 3). */
export function purgeOld() {
  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheetByName('Leads');
    if (!sheet || sheet.getLastRow() < 2) return 0;
    const rows = expiredRows(sheet.getDataRange().getDisplayValues(), new Date());
    rows.forEach((r) => sheet.deleteRow(r));
    return rows.length;
  } finally {
    lock.releaseLock();
  }
}
