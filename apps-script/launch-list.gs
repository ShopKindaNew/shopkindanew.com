/**
 * kinda new – App Launch List
 * Receives sign-ups from shopkindanew.com and adds one row per person
 * to the "Sign-ups" tab of this spreadsheet.
 */
const TAB = "Sign-ups";

function doPost(e) {
  const p = (e && e.parameter) || {};
  // Bots fill the hidden "website" field; real people never see it.
  if (p.website) return ok_();

  const email = String(p.email || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return ok_();

  const clean = v => String(v || "").trim().slice(0, 100).replace(/^[=+\-@]/, "'$&");
  const phone = clean(p.phone);
  const okToText = phone && p.ok_to_text === "yes" ? "Yes" : "No";

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName(TAB);
    const when = Utilities.formatDate(new Date(), "America/New_York", "yyyy-MM-dd HH:mm");
    sheet.appendRow([when, clean(p.first_name), clean(p.last_name), email, phone, okToText, clean(p.source), false]);
    sheet.getRange(sheet.getLastRow(), 8).insertCheckboxes();
  } finally {
    lock.releaseLock();
  }
  return ok_();
}

function ok_() {
  return ContentService.createTextOutput("ok");
}
