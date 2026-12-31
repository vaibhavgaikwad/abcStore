const KEY = 'change-this-secret';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.key !== KEY) throw new Error('Wrong secret key');
    if (d.action === 'list') {
      const s = SpreadsheetApp.getActive().getSheetByName('Entries');
      const rows = (s ? s.getDataRange().getDisplayValues() : [])
        .filter(r => r[0] === d.date)
        .map(r => ({ name: r[1], amount: Number(r[2].replace(/,/g, '')), heard: r[3] }));
      return reply({ ok: true, rows: rows, total: rows.reduce((t, r) => t + r.amount, 0) });
    }
    if (!(d.amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) throw new Error('Bad amount or date');
    const ss = SpreadsheetApp.getActive();
    let sh = ss.getSheetByName('Entries');
    if (!sh) {
      sh = ss.insertSheet('Entries');
      sh.appendRow(['Date', 'Name', 'Amount', 'Heard']);
      ss.insertSheet('Daily Total').getRange('A1').setFormula(
        "=QUERY(Entries!A:C,\"select A, sum(C), count(C) where A is not null group by A order by A desc label sum(C) 'Total', count(C) 'Entries'\",1)");
    }
    const safe = s => String(s || '').replace(/^([=+\-@])/, "'$1");
    sh.appendRow(["'" + d.date, safe(d.name), Number(d.amount), safe(d.heard)]);
    const total = sh.getDataRange().getDisplayValues()
      .filter(r => r[0] === d.date)
      .reduce((s, r) => s + Number(r[2].replace(/,/g, '')), 0);
    return reply({ ok: true, total: total });
  } catch (err) {
    return reply({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
