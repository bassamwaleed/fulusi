// RTL fixes from the manager's walkthrough: the tour advances right-to-left, and the
// day chart starts at day 1 on the right. Source-level checks on the two shapes that
// regressed once already (the .tr-dots direction from #8 and the chart's X()).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { lineSvg } from '../../src/core/reports.js';

const ROOT = path.resolve(process.cwd(), 'src');
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');

describe('tour dots', () => {
  it('lays the dots out right-to-left so step 1 is the right-most dot', () => {
    const m = app.match(/#tour \.tr-dots\{[^}]*\}/);
    expect(m).toBeTruthy();
    expect(m[0]).toContain('direction:rtl');
    expect(m[0]).not.toContain('direction:ltr');
  });
});

describe('day chart axis', () => {
  const pts = [{ d: 1, y: 10 }, { d: 2, y: 30 }, { d: 3, y: 60 }];
  const svg = lineSvg(pts, 0);
  const path = svg.match(/<path d="([^"]+)"/)[1];

  it('starts the line at the right edge and moves leftwards', () => {
    const xs = path.split(/[ML]/).slice(1).map((p) => parseFloat(p.trim().split(' ')[0]));
    expect(xs.length).toBe(3);
    expect(xs[0]).toBeGreaterThan(xs[1]);
    expect(xs[1]).toBeGreaterThan(xs[2]);
  });

  it('labels day 1 on the right and the last day on the left', () => {
    const day1 = svg.match(/<text x="([\d.]+)"[^>]*>يوم 1<\/text>/);
    const dayN = svg.match(/<text x="([\d.]+)"[^>]*>يوم 3<\/text>/);
    expect(+day1[1]).toBeGreaterThan(+dayN[1]);
  });
});

describe('row action buttons', () => {
  it('keeps the edit/delete pair on one line', () => {
    expect(css).toContain('.row .hact{display:flex;flex-wrap:nowrap');
  });
});
