// Chỉ khai báo phần API Apps Script mà code dùng tới (dùng chung cho web app nhận lead và dashboard).
interface GasRange {
  setNumberFormat(f: string): GasRange;
  setValues(v: string[][]): GasRange;
  setValue(v: string): GasRange;
  getDisplayValues(): string[][];
  setDataValidation(rule: unknown): GasRange;
}
interface GasSheet {
  getLastRow(): number;
  getLastColumn(): number;
  appendRow(row: string[]): GasSheet;
  setFrozenRows(n: number): void;
  getRange(row: number, col: number, rows?: number, cols?: number): GasRange;
  getDataRange(): GasRange;
  getMaxRows(): number;
  deleteRow(row: number): void;
}
interface GasResponse {
  getResponseCode(): number;
  getContentText(): string;
}
declare const PropertiesService: {
  getScriptProperties(): {
    getProperty(key: string): string | null;
    setProperty(key: string, value: string): unknown;
  };
};
declare const SpreadsheetApp: {
  openById(id: string | null): {
    getSheetByName(name: string): GasSheet | null;
    insertSheet(name: string): GasSheet;
    getUrl(): string;
    getName(): string;
  };
  newDataValidation(): {
    requireValueInList(
      values: readonly string[],
      showDropdown: boolean,
    ): {
      setAllowInvalid(allow: boolean): { build(): unknown };
    };
  };
};
declare const UrlFetchApp: {
  fetch(
    url: string,
    opts: { muteHttpExceptions: boolean; method?: 'post'; contentType?: string; payload?: string },
  ): GasResponse;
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
declare const Session: { getActiveUser(): { getEmail(): string } };
interface GasHtml {
  setTitle(t: string): GasHtml;
  addMetaTag(name: string, content: string): GasHtml;
}
declare const HtmlService: {
  createHtmlOutput(html: string): GasHtml;
  createHtmlOutputFromFile(name: string): GasHtml;
};
declare const Utilities: {
  formatDate(d: Date, tz: string, fmt: string): string;
  base64Decode(s: string): number[];
  newBlob(data: number[], contentType: string, name: string): unknown;
};
interface GasFile {
  getUrl(): string;
  getName(): string;
  getDateCreated(): Date;
  setTrashed(trashed: boolean): GasFile;
}
interface GasIterator<T> {
  hasNext(): boolean;
  next(): T;
}
interface GasFolder {
  getId(): string;
  getFoldersByName(name: string): GasIterator<GasFolder>;
  getFolders(): GasIterator<GasFolder>;
  getFiles(): GasIterator<GasFile>;
  createFolder(name: string): GasFolder;
  createFile(blob: unknown): GasFile;
}
declare const DriveApp: {
  getFolderById(id: string | null): GasFolder;
  getRootFolder(): GasFolder;
};
