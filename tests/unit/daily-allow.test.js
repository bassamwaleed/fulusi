// «تقدر تصرف النهارده» is the month's remainder spread over the days that are left. It used to
// add today's spending back, divide, and subtract today's spending again — which is neither the
// remainder nor the day's share (31,430 ج over 25 days read 710 instead of 1,257).
import { describe, it, expect, beforeEach, vi } from 'vitest';

// config.js grabs #app when it loads, so the shell needs the node before the imports run.
vi.hoisted(() => { document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>'; });
import { S, EMPTY } from '../../src/state.js';
import { fbReset, fbStub } from '../stubs/firebase.js';
import { homeView, dailyAllow, addEntry } from '../../src/core/entries.js';
import { stats } from '../../src/core/actions.js';

vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));

const day = (d, a, c = 'food') => ({ i: d, m: '2026-12', d, k: 'o', c, a });

beforeEach(() => {
  fbReset();
  fbStub('runTransaction', async (db, fn) => fn({ get: async () => ({ exists: () => false, data: () => ({}) }), set: () => {}, update: () => {} }));
  fbStub('setDoc', async () => {});
  document.getElementById('app').innerHTML = '';
  document.getElementById('sheet').innerHTML = '';
  document.getElementById('toast').textContent = '';
  localStorage.clear();
  S.user = { uid: 'u1', email: 'a@b.c' }; S.loaded = true; S.aw = 'main'; S.tab = 'home';
  S.cfg = null; S.sub = null; S.cfgReady = true; S.subReady = true; S.offAdd = [];
  S.now = new Date(2026, 11, 7, 12); S.THIS = '2026-12';
});

const card = () => document.querySelector('.allow b').textContent;
const setup = (e) => { S.store = { ...EMPTY(), inc: 31430, e }; S.mainStore = S.store; };

describe('the daily figure comes from what is left', () => {
  it('spreads the whole remainder over the 25 days left', () => {
    setup([]);
    homeView();
    expect(card()).toBe('1,257 ج');
  });

  it('takes today\'s spending off the remainder instead of adding it back', () => {
    setup([day(7, 570)]);
    homeView();
    expect(card()).toBe('1,234 ج');
    expect(card()).not.toBe('687 ج'); // what the old formula produced
  });

  it('a heavier day lowers the share of every day after it', () => {
    setup([day(7, 570)]); homeView(); const light = card();
    setup([day(7, 2570)]); homeView(); const heavy = card();
    expect(parseFloat(heavy.replace(/,/g, ''))).toBeLessThan(parseFloat(light.replace(/,/g, '')));
  });

  it('holds back what the fixed bills, instalments and goals still need', () => {
    setup([]);
    const before = dailyAllow(stats(S.THIS), 25);
    expect(before).toBeCloseTo(31430 / 25, 5);
    S.store = { ...S.store, rc: [{ i: 1, c: 'bills', a: 1000, n: 'نت', d: 28 }] };
    const after = dailyAllow(stats(S.THIS), 25);
    expect(after).toBeLessThan(before);
    expect(after).toBeCloseTo((31430 - 1000) / 25, 5);
  });

  it('warns about an amount over the day\'s share, using the same number as the card', () => {
    setup([]);
    homeView();
    const shown = parseFloat(card().replace(/,/g, ''));
    addEntry({ kind: 'o', cat: 'food', amt: shown + 100, note: 'غدا' });
    expect(document.getElementById('toast').textContent).toMatch(/أكتر من المسموح النهارده/);
    expect(document.getElementById('toast').textContent).toContain(shown.toLocaleString('en-US'));
  });
});
