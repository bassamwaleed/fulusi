// Part 4 (shape and copy): the reports charts carry numbers and an axis, the notification
// cards follow the theme, numbers keep one shape in a line, the expense sheet opens with no
// category chosen, the subscription copy says one thing in both places, and an amount error
// sits next to the amount field.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { lineSvg, hbars } from '../../src/core/reports.js';
import { ntAgo } from '../../src/core/render.js';
import { fbReset, fbStub } from '../stubs/firebase.js';
import { S, EMPTY } from '../../src/state.js';
import { openSheet, drawSheet } from '../../src/core/actions.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));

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

describe('numbers keep one shape in a line', () => {
  it('writes the notification time in the same digits as «منذ 5 دقايق»', () => {
    expect(ntAgo(Date.now() - 5 * 60000)).toMatch(/^منذ 5 دقايق · \d{1,2}:\d{2}/);
    expect(ntAgo(Date.now() - 40 * 86400000)).not.toMatch(/[٠-٩]/);
  });

  it('has no Arabic-Indic digits written by hand into a screen string', () => {
    for (const f of ['core/render.js', 'views/panels.js', 'lib/gold.js', 'core/entries.js']) {
      // The «شكل الأرقام» sample ١٢٣٤ is the one place that is meant to show them.
      const text = src(f).split('\n').filter((l) => !l.includes('١٢٣٤')).join('\n');
      expect(text, f + ' mixes digit shapes').not.toMatch(/[٠-٩]/);
    }
  });

  it('says the defaults and the zakat share in Latin digits like the amounts beside them', () => {
    expect(src('views/panels.js')).toContain('الافتراضي 50 / 30 / 20.');
    expect(src('views/panels.js')).toContain('آخر 14 يوم');
    expect(src('lib/gold.js')).toContain('(2.5٪ من قيمته بسعر النهارده)');
  });
});

describe('the expense sheet opens with no category chosen', () => {
  beforeEach(() => {
    fbReset();
    fbStub('runTransaction', async (db, fn) => fn({ get: async () => ({ exists: () => false, data: () => ({}) }), set: () => {}, update: () => {} }));
    fbStub('setDoc', async () => {});
    document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>';
    localStorage.clear();
    S.user = { uid: 'u1' }; S.loaded = true; S.store = EMPTY(); S.mainStore = S.store; S.aw = 'main';
    S.cfg = null; S.sub = null; S.cfgReady = true; S.subReady = true; S.offAdd = []; S.tab = 'home';
    openSheet();
    S.sh.pick = false; S.sh.kind = 'o'; S.sh.amt = '50'; S.sh.note = ''; drawSheet();
  });

  it('does not pick a category for the user', () => {
    expect(document.querySelectorAll('.md .mdcat.on').length).toBe(0);
    expect(document.getElementById('scatmsg')).toBeTruthy();
  });

  it('refuses to save before a category is chosen, and says so next to the grid', () => {
    document.getElementById('ssave').click();
    expect(S.store.e.length).toBe(0);
    expect(document.getElementById('scatmsg').textContent).toBe('اختار تصنيف المصروف الأول.');
  });

  it('does not save a quick button without a category either', () => {
    document.getElementById('sqk').click();
    expect(S.store.qk.length).toBe(0);
    expect(document.getElementById('scatmsg').textContent).toBe('اختار تصنيف المصروف الأول.');
  });

  it('saves under the category the user picks', () => {
    document.querySelector('[data-sc="move"]').click();
    expect(document.querySelectorAll('.md .mdcat.on').length).toBe(1);
    document.getElementById('ssave').click();
    expect(S.store.e.length).toBe(1);
    expect(S.store.e[0].c).toBe('move');
  });
});

describe('the subscription copy says one thing in both places', () => {
  it('shares one sentence: what the subscription opens and what stays free', () => {
    const cfg = src('core/config.js');
    expect(cfg).toMatch(/export const SUB_LINE = 'الاشتراك بيفتح التقارير المتقدمة وتصدير PDF/);
    expect(cfg).toMatch(/والتسجيل اليومي والميزانية الأساسية مجانًا للأبد\.'/);
    expect(src('views/panels.js')).toMatch(/import \{[^}]*SUB_LINE[^}]*\} from '\.\.\/core\/config\.js'/);
    expect(src('views/panels.js')).toMatch(/\$\{SUB_LINE\}/);
  });

  it('drops the list of praise from the Pro screen, and the cloud-backup promise it made', () => {
    const cfg = src('core/config.js');
    expect(cfg).not.toMatch(/✅ تقارير متقدمة/);
    expect(cfg).not.toMatch(/نسخ احتياطي سحابي تلقائي/);
  });
});

describe('the amount error sits next to the amount', () => {
  beforeEach(() => {
    fbReset();
    fbStub('runTransaction', async (db, fn) => fn({ get: async () => ({ exists: () => false, data: () => ({}) }), set: () => {}, update: () => {} }));
    fbStub('setDoc', async () => {});
    document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>';
    localStorage.clear();
    S.user = { uid: 'u1' }; S.loaded = true; S.store = EMPTY(); S.mainStore = S.store; S.aw = 'main';
    S.cfg = null; S.sub = null; S.cfgReady = true; S.subReady = true; S.offAdd = []; S.tab = 'home';
    openSheet();
    S.sh.pick = false; S.sh.kind = 'o'; S.sh.auto = false; S.sh.cat = 'food'; S.sh.amt = ''; S.sh.note = 'غدا'; drawSheet();
  });

  it('says a zero amount under the field, not at the end of the sheet', () => {
    document.getElementById('samt').value = '0';
    document.getElementById('ssave').click();
    expect(document.getElementById('samtmsg').textContent).toBe('اكتب مبلغ أكبر من صفر.');
    expect(document.getElementById('samt').classList.contains('bad')).toBe(true);
    expect(S.store.e.length).toBe(0);
  });

  it('clears the line as soon as the user types', () => {
    document.getElementById('samt').value = '0';
    document.getElementById('ssave').click();
    const i = document.getElementById('samt');
    i.value = '30';
    i.dispatchEvent(new Event('input'));
    expect(document.getElementById('samtmsg').textContent).toBe('');
    expect(i.classList.contains('bad')).toBe(false);
  });

  it('paints that line and the field red', () => {
    expect(css()).toMatch(/\.msg\.bad\{color:var\(--red\)/);
    expect(css()).toMatch(/input\.amt\.bad\{border-bottom-color:var\(--red\)/);
  });
});
