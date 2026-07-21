/**
 * 함께케어 상담 신청을 Google Sheets에 기록하는 Apps Script 웹 앱.
 * 배포 전 SPREADSHEET_ID와 SHEET_NAME이 맞는지 확인하세요.
 */
const SPREADSHEET_ID = '1rAM615ngcKdjcek64y65dfQPJfd-4bn658mHdq5e8Q0';
const SHEET_NAME = '시트1';

function doGet() {
  return jsonResponse({ ok: true, message: '함께케어 상담 접수 웹 앱이 실행 중입니다.' });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const guardianName = cleanText(data.guardianName, 100);
    const contact = cleanText(data.contact, 200);

    if (!guardianName || !contact || data.privacyConsent !== true) {
      return jsonResponse({ ok: false, message: '필수 항목 또는 개인정보 동의가 누락되었습니다.' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
      if (!sheet) throw new Error('대상 시트를 찾을 수 없습니다.');

      sheet.appendRow([
        guardianName,
        contact,
        cleanText(data.preferredContactTime, 100),
        cleanText(data.childAgeGroup, 100),
        cleanText(data.message, 2000),
        '동의',
        Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss')
      ]);
    } finally {
      lock.releaseLock();
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, message: '접수 처리 중 오류가 발생했습니다.' });
  }
}

function cleanText(value, maxLength) {
  return String(value || '').trim().slice(0, maxLength);
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
