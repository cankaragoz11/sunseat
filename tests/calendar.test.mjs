import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCalendar } from '../assets/js/calendar.js';

const start = Date.UTC(2026, 6, 14, 6, 30);
const trip = { id: 'a1', start, end: start + 3 * 36e5, title: 'Kadıköy → Şişli', text: 'Sağ arka, en serini; otur.\nYol\\iz', place: 'Kadıköy, İstanbul', url: 'https://example.com/#f=1' };
const unfold = (s) => s.replace(/\r\n /g, '');

test('an event with its times in UTC and a reminder', () => {
  const out = makeCalendar([trip], { now: start - 1000, remindMin: 45 });
  for (const line of ['DTSTART:20260714T063000Z', 'DTEND:20260714T093000Z', 'DTSTAMP:20260714T062959Z', 'UID:a1@sunseat', 'TRIGGER:-PT45M']) {
    assert.ok(out.includes(`\r\n${line}\r\n`), line);
  }
  assert.ok(out.startsWith('BEGIN:VCALENDAR\r\n') && out.endsWith('END:VCALENDAR\r\n'));
});

test('commas, semicolons, backslashes and line breaks are escaped', () => {
  const out = unfold(makeCalendar([trip]));
  assert.ok(out.includes('DESCRIPTION:Sağ arka\\, en serini\\; otur.\\nYol\\\\iz\r\n'));
  assert.ok(out.includes('LOCATION:Kadıköy\\, İstanbul\r\n'));
});

test('no line is longer than 75 bytes and folding loses nothing', () => {
  const text = 'ğüşiöçĞÜŞİÖÇ→☀'.repeat(40);
  const out = makeCalendar([{ ...trip, text, url: 'https://example.com/#' + 'x'.repeat(300) }]);
  for (const line of out.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(unfold(out).includes(`DESCRIPTION:${text}\r\n`));
  assert.ok(!out.includes('\uFFFD'));
});

test('the way there and the way back are two events', () => {
  const out = makeCalendar([trip, { ...trip, id: 'a2' }]);
  assert.equal(out.match(/BEGIN:VEVENT/g).length, 2);
  assert.equal(out.match(/END:VALARM/g).length, 2);
});
