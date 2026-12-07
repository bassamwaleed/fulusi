// The line chart in the dark theme: the threshold title used to sit on top of its own red dashed
// line, and the axis numbers were a dark grey on a near-black card. The label now clears the line
// (and drops below it when there is no room above), carries a halo of the card colour, and the
// axis colours come from the theme tokens.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { lineSvg } from '../../src/core/reports.js';

const css = fs.readFileSync(path.join(process.cwd(), 'src/style.css'), 'utf8');
const pts = Array.from({ length: 30 }, (_, k) => ({ y: 200 + k * 55 }));
const Y = (v, limit) => {
  const max = Math.max(limit, ...pts.map((q) => q.y), 10) * 1.1;
  return 200 - 30 - (200 - 30 - 14) * v / max;
};
const num = (s) => +s;
// The <text> tag carries x and y before its class, so read the tag first.
const textYOf = (svg) => {
  const tag = (svg.match(/<text[^>]*class="clmt"[^>]*>/) || [''])[0];
  return num((tag.match(/y="([\d.]+)"/) || [])[1]);
};

describe('the threshold title clears its line', () => {
  it('sits above the dashed line, not on it', () => {
    const svg = lineSvg(pts, 5000);
    const lineY = num((svg.match(/class="clm"[^>]*y1="([\d.]+)"/) || [])[1]);
    const textY = textYOf(svg);
    expect(lineY).toBeCloseTo(Y(5000, 5000), 1);
    expect(lineY - textY).toBeGreaterThanOrEqual(6);
  });

  it('keeps the whole title inside the drawing even when the line is at the very top', () => {
    const svg = lineSvg(pts, 40000); // the highest the scale allows
    const lineY = num((svg.match(/class="clm"[^>]*y1="([\d.]+)"/) || [])[1]);
    const textY = textYOf(svg);
    expect(textY).toBeLessThan(lineY);
    expect(textY).toBeGreaterThan(8);
  });

  it('keeps the label on the card colour so the dashes stay out of the letters', () => {
    expect(css).toMatch(/svg\.chart \.clmt\{fill:var\(--red\);paint-order:stroke;stroke:var\(--card\)/);
  });
});

describe('the axis is drawn from the theme', () => {
  it('writes the numbers in the readable ink of each theme', () => {
    expect(css).toMatch(/svg\.chart \.cl\{fill:var\(--ink2\)\}/);
    expect(css).toMatch(/svg\.chart \.ce\{fill:var\(--ink2\)\}/);
  });

  it('draws the grid, the baseline and the ticks in a visible line colour', () => {
    expect(css).toMatch(/svg\.chart \.cg,svg\.chart \.cb,svg\.chart \.ct\{stroke:var\(--bd\)\}/);
  });

  it('the dark tokens it uses are readable on the card', () => {
    const dark = (css.match(/:root\[data-theme=dark\]\{([^}]*)\}/) || [])[1] || '';
    const get = (n) => (dark.match(new RegExp('--' + n + ':(#[0-9a-fA-F]{6})')) || [])[1];
    const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16) / 255);
    const lum = (h) => { const [r, g, b] = hex(h).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const cr = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
    expect(cr(get('ink2'), get('card'))).toBeGreaterThanOrEqual(4.5);
    expect(cr(get('red'), get('card'))).toBeGreaterThanOrEqual(4.5);
    expect(cr(get('bd'), get('card'))).toBeGreaterThan(1.4);
  });
});
