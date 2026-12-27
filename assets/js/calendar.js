// Takvim dosyası (.ics, RFC 5545). Telefonun ve bilgisayarın kendi takvimi açar; hesap ya da izin istemez.
const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
const escapeText = (s) => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

// Satırlar en çok 75 bayt olabilir; devamı bir boşlukla başlar. Türkçe harfler 2 bayt, ortadan bölünmemeli.
function fold(line) {
  const size = (ch) => new TextEncoder().encode(ch).length;
  let out = '', used = 0;
  for (const ch of line) {
    if (used + size(ch) > 75) { out += '\r\n '; used = 1; }
    out += ch;
    used += size(ch);
  }
  return out;
}

/** events: [{ id, start, end, title, text, place, url }], zamanlar ms. remindMin: kaç dakika önce uyarsın. */
export function makeCalendar(events, { now = Date.now(), remindMin = 30 } = {}) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sunseat//sunseat//EN', 'CALSCALE:GREGORIAN'];
  for (const e of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.id}@sunseat`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(e.start)}`,
      `DTEND:${stamp(e.end)}`,
      `SUMMARY:${escapeText(e.title)}`,
      `DESCRIPTION:${escapeText(e.text)}`,
      `LOCATION:${escapeText(e.place)}`,
      ...(e.url ? [`URL:${e.url}`] : []),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeText(e.title)}`,
      `TRIGGER:-PT${remindMin}M`,
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
