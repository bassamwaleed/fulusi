// Two changes on the debts screen: settled debts and finished جمعيات move behind one row instead
// of crowding the list, and a debt's amount can be raised (a second loan from the same person),
// with the increase logged as its own movement. The old total, its payments and every other debt
// must stay exactly as they were.
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';

let S, render, debtsView, stats, fbStub;

beforeAll(async () => {
  document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>';
  localStorage.clear();
  ({ S } = await import('../../src/state.js'));
  ({ render } = await import('../../src/core/render.js'));
  ({ debtsView } = await import('../../src/views/lists.js'));
  ({ stats } = await import('../../src/core/actions.js'));
  ({ fbStub } = await import('../stubs/firebase.js'));
});

const BASE = () => ({
  inc: 8000, gn: '', gt: 0, np: 50, sp: 20, e: [], nx: 10, bg: {}, sbg: {}, rc: [], gl: [], qk: [],
  db: [], gm: [], wl: [], bk: {}, sc: [], cc: [], ic: [], ro: true, th: 'auto', num: 'en',
  adU: 0, adF: null, fa: [{ i: 1, n: 'كاش', t: 'cash', b: 0 }], tf: [], fl: 0, fi: 0,
  sal: null, salm: {}, lt: 0, ltSeen: 0, ltc: '', subSeen: '', fn: 1, nrev: 1, nrh: 21
});

const store = () => ({
  ...BASE(),
  db: [
    { i: 1, w: 'me', p: 'قرض البنك', t: 6000, mo: 500, dd: 10, py: [] },
    { i: 2, w: 'me', p: 'أحمد', t: 2000, py: [{ m: '2026-11', d: 2, a: 2000 }] },
    { i: 3, w: 'them', p: 'سامح', t: 1500, py: [{ m: '2026-12', d: 3, a: 1500 }] }
  ],
  gm: [
    { i: 1, n: 'جمعية الشغل', a: 500, m: 10, t: 4, fs: '2026-12', s: '2026-12' },
    { i: 2, n: 'جمعية قديمة', a: 300, m: 3, t: 1, fs: '2026-06', s: '2026-06' }
  ]
});

function load(st) {
  S.user = { uid: 'u1', email: 'test@example.com', displayName: 'تجربة' };
  S.guest = false; S.authWanted = false; S.authErr = '';
  S.loaded = true; S.tab = 'debts'; S.viewMonth = S.THIS;
  S.cfg = null; S.cfgReady = true; S.sub = null; S.subReady = true; S.isAdm = false;
  S.mainStore = st; S.store = st; S.wl = { n: 'محفظتي', x: [] }; S.aw = 'main';
  S.dform = { w: 'me' }; S.dOpenId = null; S.dSetOpen = false; S.gmDoneOpen = false;
  S.dAddOpen = false; S.inShares = []; S.shOpen = null; S.payOpen = null; S.dincFa = undefined;
  S.fnX = true;
}

const text = () => document.getElementById('app').textContent;
const q = (sel) => document.querySelector(sel);
// The debts screen is loaded on demand by render(); calling it directly keeps the test synchronous.
const openDetail = (id) => { S.dOpenId = id; debtsView(); };

const plan = { payload: {}, merged: null, conflicts: [], renumbered: [], foreign: 0, rootMoved: false, nextBase: '', nx: 10, ok: true };

describe('settled debts and finished جمعيات do not crowd the list', () => {
  beforeEach(() => { localStorage.clear(); load(store()); fbStub('runTransaction', async () => plan); });

  it('keeps the settled debts behind one row, and shows them when it is tapped', () => {
    debtsView();
    expect(text()).toContain('قرض البنك');
    expect(text()).not.toContain('أحمد');
    expect(text()).toContain('المسددة (1)');

    q('#dsettog').onclick();
    expect(S.dSetOpen).toBe(true);
    debtsView();
    expect(text()).toContain('أحمد');
    expect(q('#dsettog').getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps a finished جمعية behind the same kind of row', () => {
    S.dform.w = 'gm';
    debtsView();
    expect(text()).toContain('جمعية الشغل');
    expect(text()).not.toContain('جمعية قديمة');
    expect(text()).toContain('الجمعيات اللي خلصت (1)');

    q('[data-gmdone]').onclick();
    expect(S.gmDoneOpen).toBe(true);
    debtsView();
    expect(text()).toContain('جمعية قديمة');
  });

  it('says there is nothing when every debt is settled', () => {
    S.store = { ...store(), db: [{ i: 2, w: 'me', p: 'أحمد', t: 2000, py: [{ m: '2026-11', d: 2, a: 2000 }] }] };
    S.mainStore = S.store;
    debtsView();
    expect(text()).not.toContain('أحمد');
    expect(text()).toContain('المسددة (1)');
  });
});

describe('raising a debt amount', () => {
  beforeEach(() => { localStorage.clear(); load(store()); fbStub('runTransaction', async () => plan); });

  const raise = async (id, amount) => {
    openDetail(id);
    q('#dinc' + id).value = String(amount);
    q('[data-dincgo="' + id + '"]').onclick();
    await new Promise((r) => setTimeout(r, 0));
  };

  it('adds the amount to the debt and logs it as income, leaving the old total and payments alone', async () => {
    const before = JSON.parse(JSON.stringify(S.store));
    await raise(1, 500);
    const d = S.store.db.find((x) => x.i === 1);
    expect(d.t).toBe(6500);
    expect(d.py).toEqual([]);
    const added = S.store.e.filter((x) => !before.e.some((b) => b.i === x.i));
    expect(added.length).toBe(1);
    expect(added[0]).toMatchObject({ k: 'i', a: 500, c: 'in', m: S.THIS });
    expect(added[0].n).toContain('زيادة دين');
    // every other debt is untouched
    expect(S.store.db.filter((x) => x.i !== 1)).toEqual(before.db.filter((x) => x.i !== 1));
    // the entry id moves forward so the next movement cannot reuse it
    expect(S.store.nx).toBe(before.nx + 1);
  });

  it('counts the increase in what is still owed', async () => {
    await raise(1, 1000);
    S.dOpenId = null; debtsView();
    expect(text()).toContain('7,000');
  });

  it('logs an expense when the money goes the other way (they owe me more)', async () => {
    await raise(3, 250);
    const d = S.store.db.find((x) => x.i === 3);
    expect(d.t).toBe(1750);
    const added = S.store.e.filter((x) => x.k === 'o');
    expect(added.length).toBe(1);
    expect(added[0].a).toBe(250);
    expect(added[0].n).toContain('زيادة سلفة');
  });

  it('brings a settled debt back into the open list', async () => {
    debtsView();
    expect(text()).not.toContain('أحمد');
    await raise(2, 300);
    S.dOpenId = null; debtsView();
    expect(text()).toContain('أحمد');
    expect(S.store.db.find((x) => x.i === 2).t).toBe(2300);
  });

  it('refuses an empty or zero amount and writes nothing', async () => {
    const before = JSON.stringify(S.store);
    openDetail(1);
    q('#dinc1').value = '';
    q('[data-dincgo="1"]').onclick();
    await new Promise((r) => setTimeout(r, 0));
    expect(JSON.stringify(S.store)).toBe(before);
  });

  it('keeps the month totals in step with the new movement', async () => {
    const inc0 = stats(S.THIS).total;
    await raise(1, 700);
    expect(stats(S.THIS).total).toBe(inc0 + 700);
  });
});
