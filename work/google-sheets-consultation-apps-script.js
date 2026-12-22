/* eslint-disable */

const SPREADSHEET_ID = "1AaGyDbOmdleXppqS_2J9FWSlvPeGPCQCf7hdHF0Bcb4";
const SHEET_NAME = "무료상담신청";

const HEADERS = [
  "신청일시",
  "이름",
  "연락처",
  "지역",
  "학교명",
  "학년",
  "희망 과목",
  "수업 방식",
  "요청 수업",
  "상담 내용",
  "유입페이지",
];

function doPost(e) {
  const params = e.parameter || {};
  const properties = PropertiesService.getScriptProperties();
  if (params.action === "list") {
    const secret = properties.getProperty("CONSULTATION_READ_KEY");
    if (!secret || params.key !== secret) return json_({ ok: false });
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const last = sheet ? sheet.getLastRow() : 0;
    const count = Math.min(Math.max(last - 1, 0), 100);
    const rows = count ? sheet.getRange(last - count + 1, 1, count, HEADERS.length)
      .getDisplayValues().reverse() : [];
    return json_({ ok: true, rows, total: Math.max(last - 1, 0) });
  }

  const required = ["이름", "연락처", "지역", "학년", "희망 과목"];
  if (params.website || params["개인정보 수집 이용 동의"] !== "동의" ||
      !required.every(field => String(params[field] || "").trim())) {
    return json_({ ok: false });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = getOrCreateSheet_(spreadsheet);
    ensureHeaders_(sheet);

    const row = HEADERS.map((header) => {
      const value = params[header] || "";
      return /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
    });
    sheet.appendRow(row);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  const email = properties.getProperty("CONSULTATION_NOTIFY_EMAIL");
  const dashboard = properties.getProperty("CONSULTATION_DASHBOARD_URL");
  let notified = false;
  if (email) {
    try {
      const details = HEADERS.map(header => header + ": " + String(params[header] || "-")).join("\n");
      MailApp.sendEmail(email, "스터디하이 무료 상담 신청 접수", details +
        (dashboard ? "\n\n상담 목록: " + dashboard : ""));
      notified = true;
    } catch (error) {
      console.error("Consultation notification failed", error);
    }
  }
  return json_({ ok: true, notified });
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput("스터디하이 무료상담신청 접수 API").setMimeType(
    ContentService.MimeType.TEXT,
  );
}

function getOrCreateSheet_(spreadsheet) {
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
}

function ensureHeaders_(sheet) {
  const firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  const hasHeaders = HEADERS.every((header, index) => firstRow[index] === header);

  if (!hasHeaders) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
}
