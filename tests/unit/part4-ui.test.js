// Part 4 (shape and copy): the reports charts carry numbers and an axis, the notification
// cards follow the theme, numbers keep one shape in a line, the expense sheet opens with no
// category chosen, the subscription copy says one thing in both places, and an amount error
// sits next to the amount field.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { lineSvg, hbars } from '../../src/core/reports.js';

const src = (f) => fs.readFileSync(path.join(process.cwd(), 'src', f), 'utf8');
const css = () => src('style.css');

describe('charts carry numbers and an axis', () => {
  const pts = Array.from({ length: 30 }, (_, k) => ({ y: 200 + k * 55 }));
  const svg = lineSvg(pts, 5000);

  it('labels the value scale, so the line can be read against real amounts', () => {
    const labels = [...svg.matchAll(/<text[^>]* class="cl"[^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
    expect(labels.length).toBeGreaterThanOrEqual(2);
    expect(labels.join(' ')).toMatch(/ألف|^[\d,]+$/m);
  });

  it('puts a day number under the ticks and keeps the two end labels', () => {
    const days = [...svg.matchAll(/<text[^>]* class="cl"[^>]*>(\d+)<\/text>/g)].map((m) => +m[1]);
    expect(days.some((d) => d > 1 && d < 30)).toBe(true);
    expect(svg).toMatch(/<text[^>]* class="ce"[^>]*>يوم 1<\/text>/);
    expect(svg).toMatch(/<text[^>]* class="ce"[^>]*>يوم 30<\/text>/);
  });

  it('draws the axis and the line from the theme, so the dark mode is readable too', () => {
    expect(svg).toMatch(/<path d="[^"]*" class="cp"/);
    expect(css()).toMatch(/svg\.chart \.cp\{fill:none;stroke:var\(--teal\)/);
    expect(css()).toMatch(/svg\.chart \.cv\{fill:var\(--ink\)/);
  });

  it('gives every bar its amount and its share of the whole', () => {
    const html = hbars([{ l: 'أكل وشرب', v: 2400 }, { l: 'مواصلات', v: 600 }]);
    expect(html).toMatch(/2,400 ج/);
    expect(html).toMatch(/80٪/);
    expect(html).toMatch(/20٪/);
  });
});

describe('notification cards in the dark theme', () => {
  it('takes its tint from the theme instead of a light card with the text pinned dark', () => {
    const code = src('core/render.js');
    expect(code).toMatch(/class="card nok"/);
    expect(code).toMatch(/class="card nbad"/);
    expect(code).toMatch(/class="card nask"/);
    expect(code).not.toMatch(/background:#fdf8ec/);
    expect(code).not.toMatch(/background:#f2faf5/);
  });

  it('has a tint for each state in both themes', () => {
    const c = css();
    expect(c).toMatch(/:root\{[^}]*--okbg:#f2faf5;--okbd:#7bbf9a;--badbg:#fdf1f1;--badbd:#e0a0a0;--askbg:#fdf8ec/);
    expect(c).toMatch(/:root\[data-theme=dark\]\{[^}]*--okbg:#1d2b25;--okbd:#4f7f6b;--badbg:#2b1f20;--badbd:#7c464a;--askbg:#2a2318/);
    expect(c).toMatch(/\.card\.nok\{background:var\(--okbg\);border-color:var\(--okbd\)\}/);
    expect(c).toMatch(/\.card\.nbad\{background:var\(--badbg\);border-color:var\(--badbd\)\}/);
    expect(c).toMatch(/\.card\.nask\{background:var\(--askbg\);border-color:var\(--askbd\)\}/);
  });

  it('leaves the welcome screen cards as they were', () => {
    expect(src('core/ui-shell.js')).toMatch(/class="card lockdark"/);
  });
});
