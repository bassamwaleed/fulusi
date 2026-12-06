// Real XSS test: put the payloads in the fields a user (or another user) controls,
// build the HTML with the app's own builders, and look at the DOM jsdom produces.
// The check is comparative: the same builder runs once with a harmless string and
// once with the payload, and the DOM shape has to be identical. If a value reaches
// the HTML without esc(), the payload's own tags show up as extra elements.
import { describe, it, expect, beforeEach, vi } from 'vitest';
const { appNode } = vi.hoisted(() => {
  const appNode = document.createElement('div'); appNode.id = 'app';
  document.body.appendChild(appNode);
  return { appNode };
});
import { S, EMPTY } from '../../src/state.js';
import { mdHtml, incHtml, smsHtml, srcPick, srcWarn } from '../../src/core/actions.js';
import { rowT } from '../../src/core/config.js';
import { chipsHtml, qChipHtml } from '../../src/core/ui-shell.js';
import { XH, FXH } from '../../src/core/render.js';
import { inCard, inSharesHtml, shBox, shItem, gmCards, gmLog, gmFormHtml, gmTurn, histHtml } from '../../src/core/entries.js';
import { shell } from '../../src/core/ui-shell.js';
import { logView } from '../../src/core/reports.js';

const PAYLOADS = [
  '<img src=x onerror=alert(1)>',
  '</script><svg onload=1>',
  "' onfocus='x",
  '"><b>x</b>',
];
const SAFE = 'نص عادي';

function mount(html) {
  const box = document.createElement('div');
  box.innerHTML = html;
  document.body.appendChild(box);
  return box;
}

const shape = (box) => [...box.querySelectorAll('*')].map((e) => e.tagName).sort().join(',');

function assertSameShapeWithPayload(build, payload) {
  const control = mount(build(SAFE));
  const box = mount(build(payload));
  expect(shape(box), 'the payload changed the DOM: it was not escaped').toBe(shape(control));
  for (const el of box.querySelectorAll('*')) {
    for (const a of el.attributes) expect(a.name.startsWith('on'), `an ${a.name} attribute was created`).toBe(false);
  }
}

// For the builders that actually print the value, the payload must be readable text.
function assertShowsText(build, payload) {
  expect(mount(build(payload)).textContent, 'the payload should still be readable as text').toContain(payload);
}

const THIS = '2026-12';
const gmFix = (name) => ({ i: 1, n: name, a: 1000, m: 5, t: 2, s: THIS, sd: '2026-12-01', ed: '2027-04-01' });
const debtFix = (person) => ({ i: 1, d: { p: person, w: 'me', t: 500, py: [] }, oe: 'أنا', sid: 'sid1', cd: { c: 'ABC-123', l: false } });

const BUILDERS = {
  'entry note': (v) => rowT({ i: 1, k: 'o', c: 'food', a: 50, d: 3, m: '2026-12', n: v }),
  'saving goal note': (v) => rowT({ i: 2, k: 'o', c: 'save', a: 10, d: 1, m: '2026-12', n: v, g: 1 }),
  'custom category': (v) => { S.store.cc = [{ v: 'cx1', l: v, b: 'want' }]; return mdHtml(); },
  'income source': (v) => { S.store.ic = [{ v: 'ix1', l: v }]; S.sh.kind = 'i'; return incHtml(); },
  'wallet name': (v) => { S.store.fa = [{ i: 1, n: v, t: 'cash', b: 0 }]; return srcPick(1, 'data-fsrc', 'sheet'); },
  'person and note in a shared debt': (v) => inCard({ k: 'db', oe: v, d: { p: v, w: 'me', t: 100, py: [] } }),
  'share code message': (v) => { S.shCodeMsg = v; return inSharesHtml(); },
  'shared jam3iya card': (v) => inCard({ k: 'gm', oe: v, d: { n: 'جمعية الشغل', a: 500, m: 5, t: 2, paid: [], got: [] } }),
  'jam3iya name on its card': (v) => { S.store.gm = [gmFix(v)]; return gmCards(); },
  'member name in the share list': (v) => { S.memOwn = [{ id: 'm1', s: 'sid1', n: v, e: 'x@y.z' }]; S.store.db = [debtFix('شخص')]; return shBox('db', shItem('db:1')); },
  'member email in the share list': (v) => { S.memOwn = [{ id: 'm1', s: 'sid1', n: 'اسم', e: v }]; S.store.db = [debtFix('شخص')]; return shBox('db', shItem('db:1')); },
  'share box message': (v) => { S.shMsg = v; S.store.db = [debtFix('شخص')]; return shBox('db', shItem('db:1')); },
  'payment note in the jam3iya log': (v) => { S.gmOpen = { 1: true }; S.store.e = [{ i: 9, m: THIS, d: 3, k: 'o', c: 'jam', a: 1000, n: 'جمعية: جمعية الشغل', nt: v }]; return gmLog(gmFix('جمعية الشغل')); },
  'jam3iya form note': (v) => { S.gmForm = { i: 1, k: 'p', a: '500', date: '2026-12-06', note: v, err: '' }; return gmFormHtml(gmFix('جمعية الشغل')); },
  'turn badge': (v) => gmTurn(gmFix(v), { k: 2, mine: false, got: false }),
  'sheet title': (v) => XH(v),
  'quick-add chip': (v) => qChipHtml({ kind: 'o', cat: 'food', amt: 50, note: v }, 0),
  'pasted bank message': (v) => { S.sh.smst = v; return smsHtml(); },
};

beforeEach(() => {
  document.body.innerHTML = '';
  S.store = {
    ic: [{ v: 'ix1', l: 'مرتب' }],
    sc: [{ i: 77, c: 'food', l: 'سوبر ماركت', g: '' }],
    fa: [{ i: 1, n: 'كاش', t: 'cash', b: 500 }],
    gl: [{ i: 1, n: 'هدف', t: 1000 }],
    cc: [],
    e: [],
    tf: [],
  };
  S.sh = { kind: 'o', cat: 'food', amt: '50', note: '', fa: 1, sub: 0, adding: false, nl: '', ng: '', cb: 'want', isrc: '', inn: '', smst: '', smsw: [] };
  S.shCodeMsg = '';
  S.THIS = THIS;
  S.now = new Date('2026-12-06T12:00:00');
  S.cfg = { sub: false };
  S.gmOpen = {};
  S.gmCardOpen = null;
  S.gmEdit = null;
  S.gmForm = null;
  S.shOpen = null;
  S.memOwn = [];
  S.inShares = [];
  S.inState = '';
  S.codeSt = new Map([['ABC-123', { act: true, lim: 0, n: 1 }]]);
  S.histOpen = null;
  S.hEdit = null;
  S.hDel = null;
});

describe('user text never becomes markup', () => {
  for (const [name, build] of Object.entries(BUILDERS)) {
    for (const payload of PAYLOADS) {
      it(`${name}: ${payload.slice(0, 20)}`, () => {
        assertSameShapeWithPayload(build, payload);
      });
    }
  }

  it('the builders that print the value show it as text', () => {
    for (const payload of PAYLOADS) {
      for (const name of ['entry note', 'saving goal note', 'person and note in a shared debt', 'sheet title', 'quick-add chip', 'wallet name']) {
        assertShowsText(BUILDERS[name], payload);
      }
    }
  });

  it('FXH title is escaped too', () => {
    assertSameShapeWithPayload((v) => FXH(v), PAYLOADS[0]);
  });

  it('a chip label built from constants still renders', () => {
    const box = mount(chipsHtml('sgoal', [[1, 'هدف'], [2, 'هدفين']], 1));
    expect(box.querySelectorAll('button').length).toBe(2);
  });

  it('the source warning shows the wallet name as text', () => {
    const box = mount(srcWarn(1, 900));
    expect(box.querySelector('img')).toBeNull();
    expect(box.textContent).toContain('كاش');
  });
});

describe('the builders that show another user data', () => {
  it('shBox shows the member name and email as text, never as markup', () => {
    for (const payload of PAYLOADS) {
      S.memOwn = [{ id: 'm1', s: 'sid1', n: payload, e: payload }];
      S.store.db = [debtFix('شخص')];
      const box = mount(shBox('db', shItem('db:1')));
      expect(box.querySelector('img')).toBeNull();
      expect(box.textContent).toContain(payload);
      for (const el of box.querySelectorAll('*')) for (const a of el.attributes) expect(a.name.startsWith('on')).toBe(false);
    }
  });

  it('the jam3iya card and log print the group name and the payment note as text', () => {
    for (const payload of PAYLOADS) {
      S.store.gm = [gmFix(payload)];
      const card = mount(gmCards());
      expect(card.querySelector('img')).toBeNull();
      S.gmOpen = { 1: true };
      S.store.e = [{ i: 9, m: THIS, d: 3, k: 'o', c: 'jam', a: 1000, n: ('جمعية: ' + payload).slice(0, 30), nt: payload }];
      const log = mount(gmLog(gmFix(payload)));
      expect(log.querySelector('img')).toBeNull();
      expect(log.textContent).toContain(payload);
    }
  });

  it('the payment history renders the amount and the date', () => {
    S.histOpen = 1;
    const x = { i: 1, py: [{ a: 100, m: '2026-12', d: 4 }] };
    const box = mount(histHtml(x));
    expect(box.querySelector('.tl')).not.toBeNull();
    expect(box.textContent).toContain('100');
  });

  it('shItem finds the shared item by its key', () => {
    S.store.db = [debtFix('شخص')];
    S.store.gm = [gmFix('جمعية')];
    expect(shItem('db:1').i).toBe(1);
    expect(shItem('gm:1').i).toBe(1);
    expect(shItem('db:99')).toBeUndefined();
  });
});

describe('the two full-page renderers', () => {
  function renderPage(value, isLog) {
    document.body.replaceChildren(appNode);
    appNode.replaceChildren();
    S.user = { uid: 'u1', email: value, displayName: 'اسم' };
    S.tab = isLog ? 'log' : 'home';
    S.wl = { n: value, x: [] };
    S.viewMonth = THIS;
    S.lc = 'all'; S.lq = isLog ? value : '';
    S.lfOpen = false; S.rowOpen = null; S.delId = null; S.edId = null; S.edErr = '';
    S.store = { ...EMPTY(), e: isLog ? [{ i: 1, m: THIS, d: 4, k: 'o', c: 'food', a: 50, n: value, nt: value }] : [] };
    if (isLog) logView(); else shell('<div></div>');
    return appNode;
  }

  for (const isLog of [false, true]) {
    for (const payload of PAYLOADS) {
      it(`${isLog ? 'logView search and note' : 'shell wallet and email'}: ${payload}`, () => {
        const normalShape = shape(renderPage(SAFE, isLog));
        const result = renderPage(payload, isLog);
        expect(shape(result)).toBe(normalShape);
        expect(result.textContent).toContain(payload);
        for (const el of result.querySelectorAll('*')) {
          for (const a of el.attributes) expect(a.name.startsWith('on')).toBe(false);
        }
        if (isLog) expect(result.querySelector('#lq').value).toBe(payload);
      });
    }
  }
});
