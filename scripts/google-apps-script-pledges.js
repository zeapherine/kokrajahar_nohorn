// Google Apps Script for Horn-Free Kokrajhar Pledge Form & Counter
// Deploy as a Web App (Execute as: Me, Who has access: Anyone)
// Sheet Row 1 headers: Timestamp | Name | DriveFor | QuietDriverNumber

const BASE_COUNT = 0;

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const pledgeRows = Math.max(0, sheet.getLastRow() - 1);
  const count = BASE_COUNT + pledgeRows;

  return ContentService.createTextOutput(
    JSON.stringify({ count })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const body = JSON.parse(e.postData.contents);
    const name = String(body.name || "").trim();
    const driveFor = String(body.driveFor || "").trim();

    if (!name) {
      return ContentService.createTextOutput(
        JSON.stringify({ error: "Name is required" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const pledgeRows = Math.max(0, sheet.getLastRow() - 1);
    const nextNumber = BASE_COUNT + pledgeRows + 1;

    sheet.appendRow([new Date().toISOString(), name, driveFor, nextNumber]);

    return ContentService.createTextOutput(
      JSON.stringify({ count: nextNumber })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
