// Part 3 (empty screens): a fresh account should not show numbers or buttons that
// have nothing behind them — no daily allowance before there is income, no export
// buttons on an empty month, no duplicated empty message, no weekly share without
// data, and goals get a way in instead of a section that simply disappears.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const src = (f) => fs.readFileSync(path.join(process.cwd(), 'src', f), 'utf8');

describe('empty home', () => {
  it('hides «تصرف في اليوم» until there is income', () => {
    const code = src('core/entries.js');
    expect(code).toMatch(/\$\{s\.total > 0 \? `<div><span>تصرف في اليوم/);
  });
  it('shows an empty goals card with an add button instead of nothing', () => {
    const code = src('core/entries.js');
    expect(code).toMatch(/أهدافك<\/p><h2>الادخار<\/h2><div class="card"><p class="sub"/);
    expect(code).toMatch(/href="#settings"[^>]*>أضف هدف</);
  });
});

describe('empty month', () => {
  it('does not repeat the empty message under the movement list', () => {
    const code = src('core/reports.js');
    expect(code).toMatch(/\$\{list\.length \? `<p class="sub" style="font-size:13px">/);
  });
  it('hides the PDF and CSV buttons when the month has no movements', () => {
    const code = src('core/reports.js');
    expect(code).toMatch(/class="noprint"\$\{S\.store\.e\.some\(\(x\) => x\.m === S\.viewMonth\) \? '' : ' hidden'\}/);
  });
});

describe('empty report and shares', () => {
  it('hides «شارك مصروفي الأسبوع» until the month has expenses', () => {
    const code = src('views/lists.js');
    expect(code).toMatch(/\$\{s\.outs\.length \? '<section><button class="btn sec" id="shwk"/);
  });
  it('does not tell the user to send a code from a section that is not there', () => {
    const code = src('views/lists.js');
    expect(code).not.toMatch(/ابعت كود من أي بند فوق/);
    expect(code).toMatch(/الكود بتلاقيه في تفاصيل أي دين أو جمعية/);
  });
});

describe('empty home: one way in', () => {
  it('the empty card can render without a button, so the home keeps one action', () => {
    const code = src('core/entries.js');
    expect(code).toMatch(/export const emptyCard = \(t, d, btn\) => .*\$\{btn \? `<button/);
    expect(code).toMatch(/لسه مفيش حركات في المحفظة دي\. اكتب أول مصروف أو دخل في الخانة اللي فوق/);
  });
  it('quick buttons explain how to add one instead of pointing at a missing control', () => {
    const code = src('views/panels.js');
    expect(code).toMatch(/احفظه كزر سريع» — وبعدها هتلاقيه هنا/);
  });
});

describe('mobile: no double-tap zoom', () => {
  const css = fs.readFileSync(path.join(process.cwd(), 'src/style.css'), 'utf8');
  it('sets touch-action manipulation on tappable elements', () => {
    expect(css).toMatch(/button,a,input,select,textarea,summary,label,\[role="button"\]/);
    expect(css).toMatch(/touch-action:manipulation/);
  });
  it('keeps input text at 16px on phones so iOS does not zoom on focus', () => {
    expect(css).toMatch(/@media \(max-width:820px\)\{input,select,textarea\{font-size:16px\}\}/);
  });
  it('does not disable pinch zoom in the viewport meta', () => {
    const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
    expect(html).not.toMatch(/user-scalable=no|maximum-scale=1/);
  });
});

describe('copy: part 4 text fixes', () => {
  it('does not print the pound sign twice on the income line', () => {
    const code = src('views/panels.js');
    expect(code).toMatch(/من اللي سجلته: <b>\$\{fmt\(incSum\.total\)\}<\/b>\$\{incSum\.extra/);
    expect(code).not.toMatch(/<b>\$\{fmt\(incSum\.total\)\}<\/b> ج/);
  });
  it('spells «أكلك» with a hamza', () => {
    expect(src('views/panels.js')).not.toMatch(/اكلك/);
  });
});

describe('mobile: touch targets', () => {
  const css = fs.readFileSync(path.join(process.cwd(), 'src/style.css'), 'utf8');
  it('gives tappable chips, links and row buttons a 44px minimum height', () => {
    expect(css).toMatch(/\.chip,\.wdi,\.acr,\.link,\[data-qk\][^{]*\{min-height:44px/);
  });
});

describe('login: links row', () => {
  it('lays the sign-in links in a wrapped row instead of a tall column', () => {
    const code = src('core/ui-shell.js');
    expect(code).toMatch(/\.a2-links\{[^}]*flex-wrap:wrap[^}]*gap:4px 18px/);
    expect(code).not.toMatch(/\.a2-links\{[^}]*flex-direction:column/);
  });
});
