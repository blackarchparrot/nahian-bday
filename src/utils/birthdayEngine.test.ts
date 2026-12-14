import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampScore,
  computeBootProgress,
  computeEllipticalFaceMask,
  computeRadarPolygonPoints,
  computeSculptedTorsoRadius,
  computeZoomDetailFactor,
  formatLiveClock12h,
  getDaysUntilBirthday,
} from './birthdayEngine';
import {BIRTHDAY_CONFIG} from '../config/birthday.config';

test('clampScore clamps values cleanly between 0 and 100', () => {
  assert.equal(clampScore(135), 100);
  assert.equal(clampScore(-12), 0);
  assert.equal(clampScore(78.6), 79);
  assert.equal(clampScore(Number.NaN), 0);
});

test('computeRadarPolygonPoints computes symmetric radial coordinates', () => {
  const pts = computeRadarPolygonPoints([100, 100, 100, 100, 100, 100], 150, 150, 100);
  assert.equal(pts.length, 6);
  assert.equal(pts[0].x, 150);
  assert.equal(pts[0].y, 50);
  assert.equal(pts[3].x, 150);
  assert.equal(pts[3].y, 250);
});

test('computeZoomDetailFactor scales between 0 (far) and 1 (close zoom)', () => {
  assert.equal(computeZoomDetailFactor(3.0, 0.85, 2.65), 0);
  assert.equal(computeZoomDetailFactor(0.85, 0.85, 2.65), 1);
  assert.equal(computeZoomDetailFactor(1.75, 0.85, 2.65), 0.5);
});

test('computeEllipticalFaceMask preserves center face and fades edges cleanly', () => {
  assert.equal(computeEllipticalFaceMask(0.5, 0.48), 1);
  assert.equal(computeEllipticalFaceMask(0.02, 0.02), 0);
  const edge = computeEllipticalFaceMask(0.78, 0.48);
  assert.ok(edge > 0 && edge < 1);
});

test('computeSculptedTorsoRadius widens at chest and narrows toward collar', () => {
  const waistSide = computeSculptedTorsoRadius(0.1, 0);
  const chestSide = computeSculptedTorsoRadius(0.65, 0);
  const collarSide = computeSculptedTorsoRadius(0.98, 0);
  assert.ok(chestSide > waistSide);
  assert.ok(chestSide > collarSide);
});

test('formatLiveClock12h formats 12-hour clock and readable date', () => {
  const sample = new Date(2026, 11, 12, 14, 5, 9);
  const res = formatLiveClock12h(sample);
  assert.equal(res.time, '02:05:09');
  assert.equal(res.period, 'PM');
  assert.equal(res.dateStr, '12 Dec 2026');
});

test('getDaysUntilBirthday returns 0 on Dec 12 and positive days before', () => {
  const onBday = new Date(2026, 11, 12, 10, 0, 0);
  const twoDaysBefore = new Date(2026, 11, 10, 10, 0, 0);
  assert.equal(getDaysUntilBirthday(onBday, 12, 12), 0);
  assert.equal(getDaysUntilBirthday(twoDaysBefore, 12, 12), 2);
});

test('config enforces Nahian-bday name, age 21, treat leak warning, and no sleep popup', () => {
  assert.equal(BIRTHDAY_CONFIG.appName, 'Nahian-bday');
  assert.equal(BIRTHDAY_CONFIG.recipient.age, 21);
  assert.equal(BIRTHDAY_CONFIG.developer.signature.bn, 'Developed & Deployed by Sunny');
  assert.equal(BIRTHDAY_CONFIG.developer.signature.en, 'Developed & Deployed by Sunny');
  assert.match(BIRTHDAY_CONFIG.recipient.treatLeakWarning.bn, /ট্রিট না দিলে গ্রুপে তার গোপন ছবি ফাঁস/);

  for (const msg of BIRTHDAY_CONFIG.shutdownMessages) {
    assert.equal(msg.bn.includes('Birthday.exe'), false);
    assert.equal(msg.en.includes('Birthday.exe'), false);
  }

  for (const popup of BIRTHDAY_CONFIG.errorPopups) {
    assert.notEqual(popup.id, 'err-sleep');
    assert.equal(popup.title.en.includes('Sleep battery critically low'), false);
    assert.equal(popup.message.en.includes('Scrolling late at night again'), false);
  }
});

test('computeBootProgress calculates clamped percentages accurately', () => {
  assert.equal(computeBootProgress(0, 16), 0);
  assert.equal(computeBootProgress(8, 16), 50);
  assert.equal(computeBootProgress(16, 16), 100);
  assert.equal(computeBootProgress(25, 16), 100);
  assert.equal(computeBootProgress(-3, 16), 0);
});
