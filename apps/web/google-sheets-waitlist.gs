/**
 * AthleOS Waitlist — Google Sheets Apps Script Collector (with Duplicate Detection)
 *
 * Setup:
 * 1. Open Google Sheets (sheets.new) and name it "AthleOS Waitlist".
 * 2. Click Extensions -> Apps Script, delete any default code, and paste this entire file.
 * 3. Click Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Click Deploy, authorize access, and copy the Web app URL (ends with /exec).
 */

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('Waitlist');
  if (!sheet) {
    sheet = ss.getActiveSheet();
    sheet.setName('Waitlist');
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Email', 'Name', 'Signed Up At', 'Source']);
    sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getUniqueEmailSet_(sheet) {
  const lastRow = sheet.getLastRow();
  const seen = new Set();
  if (lastRow <= 1) return seen;
  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    const email = String(values[i][0] || '').trim().toLowerCase();
    if (email) seen.add(email);
  }
  return seen;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const sheet = getOrCreateSheet_();
  const emails = getUniqueEmailSet_(sheet);
  return jsonResponse_({ ok: true, count: emails.size });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const email = String(data.email || '').trim().toLowerCase();
    const name = String(data.name || '').trim().slice(0, 80);
    const source = String(data.source || 'landing_page').trim().slice(0, 60);

    if (!email || email.indexOf('@') === -1 || email.indexOf('.') === -1) {
      return jsonResponse_({ ok: false, error: 'Please enter a valid email address.' });
    }

    const sheet = getOrCreateSheet_();
    const existing = getUniqueEmailSet_(sheet);

    if (existing.has(email)) {
      return jsonResponse_({
        ok: true,
        alreadyJoined: true,
        count: existing.size,
      });
    }

    sheet.appendRow([email, name, new Date().toISOString(), source]);
    return jsonResponse_({
      ok: true,
      alreadyJoined: false,
      count: existing.size + 1,
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
