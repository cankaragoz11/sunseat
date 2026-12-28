import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heatRGB, heatInk, lineChart } from '../assets/js/render.js';
import { fmtDec, setLang } from '../assets/js/i18n.js';

const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('numbers on every heat colour are readable (WCAG 4.5:1)', () => {
  for (let v = 0; v <= 1.0001; v += 0.01) {
    const bg = lum(heatRGB(v)), ink = heatInk(v) === '#fff' ? 1 : 0;
    const ratio = (Math.max(bg, ink) + 0.05) / (Math.min(bg, ink) + 0.05);
    assert.ok(ratio >= 4.5, `${v.toFixed(2)}: ${ratio.toFixed(2)}`);
  }
});

test('the labels at the end of a chart keep apart and inside it', () => {
  for (const [a, b, ref] of [[5, 5, 5], [5.1, 5, 4.9], [40, 39.8, 20], [-3, -3, -3], [60, 25, 25]]) {
    const { html } = lineChart({ series: [{ values: [ref, a], cls: 'hot' }, { values: [ref, b], cls: 'cool' }], ref: { value: ref, label: 'out' } });
    const ys = [...html.matchAll(/class="lc-(?:ref)?label" x="[^"]+" y="([^"]+)"/g)].map((m) => +m[1]).sort((x, y) => x - y);
    assert.equal(ys.length, 3);
    assert.ok(ys[1] - ys[0] > 12.9 && ys[2] - ys[1] > 12.9, `${a}/${b}/${ref}: ${ys}`);
    assert.ok(ys[0] > 5 && ys[2] < 150, `${a}/${b}/${ref}: ${ys}`);
  }
});

test('decimals follow the language', () => {
  globalThis.document ??= { documentElement: {} }; // setLang marks the page's language
  setLang('tr');
  assert.equal(fmtDec(1.46), '1,5');
  setLang('en');
  assert.equal(fmtDec(0), '0.0');
});
