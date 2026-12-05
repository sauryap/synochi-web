/**
 * @OnlyCurrentDoc
 * The line above limits this script to THIS spreadsheet only. It can't open your Drive,
 * Gmail or any other file, even though it runs under your account. Keep it.
 *
 * Synochi waitlist → Google Sheet
 * Paste this into Extensions → Apps Script of your Google Sheet, then deploy as a Web app.
 * Full steps: SETUP-WAITLIST.md
 */
const SHEET_NAME = 'Waitlist';
const PLATFORMS = ['android', 'ios', 'both'];
const MAX_ROWS = 20000; // stops a spam flood from growing the sheet forever

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const email = String(p.email || '').trim().toLowerCase().slice(0, 254);
    if (p.company) return json({ ok: true });                       // spam bot filled the hidden field
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'invalid email' });

    const platform = PLATFORMS.indexOf(p.platform) >= 0 ? p.platform : 'both';
    const source = String(p.source || '').slice(0, 40);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Signed up', 'Email', 'Interested in', 'Source', 'Updated']);
      sh.setFrozenRows(1);
    }

    // One row per email: if they sign up again, update their choice instead of adding a duplicate.
    const rows = sh.getLastRow() - 1;
    if (rows >= MAX_ROWS) return json({ ok: false, error: 'list full' });
    if (rows > 0) {
      const emails = sh.getRange(2, 2, rows, 1).getValues();
      for (let i = 0; i < emails.length; i++) {
        if (String(emails[i][0]).replace(/^'/, '') === email) {
          const old = sh.getRange(i + 2, 3).getValue();
          const merged = old && old !== platform ? 'both' : platform;
          sh.getRange(i + 2, 3).setValue(merged);
          sh.getRange(i + 2, 5).setValue(new Date());
          return json({ ok: true, updated: true });
        }
      }
    }

    sh.appendRow([new Date(), safe(email), platform, safe(source), '']);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Stops values that start with = + - @ being read as spreadsheet formulas.
function safe(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
