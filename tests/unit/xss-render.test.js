// Real XSS test: put the payloads in the fields a user (or another user) controls,
// build the HTML with the app's own builders, and look at the DOM jsdom produces.
// The check is comparative: the same builder runs once with a harmless string and
// once with the payload, and the DOM shape has to be identical. If a value reaches
// the HTML without esc(), the payload's own tags show up as extra elements.
import { describe, it, expect, beforeEach } from 'vitest';
import { S } from '../../src/state.js';
import { mdHtml, incHtml, smsHtml, srcPick, srcWarn } from '../../src/core/actions.js';
import { rowT } from '../../src/core/config.js';
import { chipsHtml, qChipHtml } from '../../src/core/ui-shell.js';
import { XH, FXH } from '../../src/core/render.js';
import { inCard } from '../../src/core/entries.js';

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

const BUILDERS = {
  'entry note': (v) => rowT({ i: 1, k: 'o', c: 'food', a: 50, d: 3, m: '2026-12', n: v }),
  'saving goal note': (v) => rowT({ i: 2, k: 'o', c: 'save', a: 10, d: 1, m: '2026-12', n: v, g: 1 }),
  'custom category': (v) => { S.store.cc = [{ v: 'cx1', l: v, b: 'want' }]; return mdHtml(); },
  'income source': (v) => { S.store.ic = [{ v: 'ix1', l: v }]; S.sh.kind = 'i'; return incHtml(); },
  'wallet name': (v) => { S.store.fa = [{ i: 1, n: v, t: 'cash', b: 0 }]; return srcPick(1, 'data-fsrc', 'sheet'); },
  'person and note in a shared debt': (v) => inCard({ k: 'db', oe: v, d: { p: v, w: 'me', t: 100, py: [] } }),
  'share code message': (v) => { S.shCodeMsg = v; return incHtml(); },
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
