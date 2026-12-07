// Selected chips are the one place a teal surface carries text, and in the dark theme that
// surface is a light teal: white text on it measured 2.19:1 and could not be read. The selected
// colour now comes from two tokens per theme (--selbg / --seltx) that clear 4.5:1.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');
const css = () => read('src/style.css');

const hex = (h) => {
  let v = String(h).replace('#', '');
  if (v.length === 3) v = v.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
};
const lum = (h) => {
  const [r, g, b] = hex(h).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
// Pulls --name out of the block that starts at `start`.
const vars = (start) => {
  const c = css();
  const i = c.indexOf(start);
  expect(i, start).toBeGreaterThan(-1);
  const block = c.slice(i, c.indexOf('}', i));
  const get = (n) => (block.match(new RegExp('--' + n + ':(#[0-9a-fA-F]{3,8})')) || [])[1];
  return { bg: get('selbg'), tx: get('seltx') };
};

const THEMES = {
  light: ':root{',
  dark: ':root[data-theme=dark]{',
  auto: '@media(prefers-color-scheme:dark){:root[data-theme=auto]{',
};

describe('the selected chip is readable in every theme', () => {
  for (const [name, start] of Object.entries(THEMES)) {
    it(name + ' clears 4.5:1', () => {
      const { bg, tx } = vars(start);
      expect(bg, name + ' --selbg').toBeTruthy();
      expect(tx, name + ' --seltx').toBeTruthy();
      expect(ratio(bg, tx)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('the old pair (white on the light teal) is the one that failed', () => {
    expect(ratio('#ffffff', '#7fbbab')).toBeLessThan(3);
    expect(ratio('#ffffff', '#73a89a')).toBeLessThan(3);
  });

  it('every selected chip takes its colours from the tokens', () => {
    const c = css();
    for (const sel of ['.chip.on', '.cbtn.on', '.subgrid .sbtn.on', '.mdcat.on', '.md .sbtn.on']) {
      const rule = (c.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{[^}]*\\}')) || [''])[0];
      expect(rule, sel).toMatch(/background:var\(--selbg\)/);
      expect(rule, sel).toMatch(/color:var\(--seltx\)/);
    }
    expect(c).not.toMatch(/background:var\(--teal\)[^;}]*;color:#fff/);
    expect(read('src/lib/sheet-css.js')).toMatch(/\.dcs \.chip\.on \.ic\{color:var\(--seltx\)\}/);
  });

  it('the teal round buttons carry the same tokens instead of white on light teal', () => {
    const c = css();
    expect(c).toMatch(/\.fab\{[^}]*background:var\(--selbg\);color:var\(--seltx\)/);
    expect(c).toMatch(/\.tabadd button\{[^}]*background:var\(--selbg\);color:var\(--seltx\)/);
  });
});
