// Bassam's part 1: one amount may not pass 10 million (the form refuses it and says
// «المبلغ كبير أوي»), and a typed number with piasters is saved as whole pounds with the
// rounding said out loud instead of happening silently.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fbReset, fbStub } from '../stubs/firebase.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));
import { num, bigAmt, roundNote, parseAmt, AMT_MAX, BIG_MSG } from '../../src/lib/format.js';
import { S, EMPTY } from '../../src/state.js';
import { clean } from '../../src/core/config.js';
import { openSheet, drawSheet } from '../../src/core/actions.js';
import { ymd } from '../../src/core/entries.js';

describe('what a typed amount means', () => {
  it('reads thousands marks and piasters the way a person types them', () => {
    expect(parseAmt('1,500')).toBe(1500);
    expect(parseAmt('١٢٣٤')).toBe(1234);
    expect(parseAmt('12,34')).toBe(12.34);
    expect(parseAmt('')).toBe(0);
    expect(parseAmt('كلام')).toBe(0);
  });

  it('stores whole pounds, so the row shows the number that was saved', () => {
    expect(num('12.345')).toBe(12);
    expect(num('12.6')).toBe(13);
    expect(num('1,500')).toBe(1500);
  });

  it('refuses anything above ten million', () => {
    expect(AMT_MAX).toBe(10000000);
    expect(bigAmt('10000000')).toBe(false);
    expect(bigAmt('10000001')).toBe(true);
    expect(bigAmt('99999999999999999999')).toBe(true);
  });

  it('says out loud when piasters were rounded away', () => {
    expect(roundNote('12.345')).toBe(' · اتقرب لـ 12 ج');
    expect(roundNote('12')).toBe('');
  });
});

describe('imported or older data', () => {
  it('is clamped to the same cap, so one record cannot break a screen', () => {
    const s = clean({
      inc: 2e20,
      e: [{ i: 1, m: '2026-12', d: 1, k: 'o', c: 'food', a: 2e20, n: '' }],
      db: [{ i: 1, w: 'me', p: 'x', t: 2e20, mo: 2e20, py: [{ m: '2026-12', d: 1, a: 2e20 }] }],
      gm: [{ i: 1, n: 'ج', a: 2e20, m: 10 }],
      gl: [{ i: 1, n: 'هدف', t: 2e20 }],
      wl: [{ i: 1, n: 'حاجة', a: 2e20 }],
    });
    expect(s.inc).toBe(AMT_MAX);
    expect(s.e[0].a).toBe(AMT_MAX);
    expect(s.db[0].t).toBe(AMT_MAX);
    expect(s.db[0].mo).toBe(AMT_MAX);
    expect(s.db[0].py[0].a).toBe(AMT_MAX);
    expect(s.gm[0].a).toBe(AMT_MAX);
    expect(s.gl[0].t).toBe(AMT_MAX);
    expect(s.wl[0].a).toBe(AMT_MAX);
  });
});

describe('the entry sheet', () => {
  beforeEach(() => {
    fbReset();
    fbStub('runTransaction', async (db, fn) => fn({ get: async () => ({ exists: () => false, data: () => ({}) }), set: () => {}, update: () => {} }));
    fbStub('setDoc', async () => {});
    document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>';
    localStorage.clear();
    S.user = { uid: 'u1' }; S.loaded = true; S.store = EMPTY(); S.mainStore = S.store; S.aw = 'main';
    S.cfg = null; S.sub = null; S.cfgReady = true; S.subReady = true; S.offAdd = []; S.tab = 'home';
    openSheet();
    S.sh = { kind: 'o', auto: false, cat: 'food', goal: 0, date: ymd(new Date()), amt: '', note: 'غدا', sub: 0, adding: false, nl: '', ng: '' };
    drawSheet();
  });

  it('refuses a huge amount and saves nothing', () => {
    document.getElementById('samt').value = '99999999999999999999';
    document.getElementById('ssave').click();
    expect(document.getElementById('smsg2').textContent).toBe(BIG_MSG);
    // The same sentence sits right under the amount box, where the user is looking.
    expect(document.getElementById('samtmsg').textContent).toBe(BIG_MSG);
    expect(S.store.e.length).toBe(0);
  });

  it('takes an amount right at the cap', () => {
    document.getElementById('samt').value = '10000000';
    document.getElementById('ssave').click();
    expect(S.store.e.length).toBe(1);
    expect(S.store.e[0].a).toBe(AMT_MAX);
  });

  it('saves 12.345 as 12 pounds and tells the user it was rounded', () => {
    document.getElementById('samt').value = '12.345';
    document.getElementById('ssave').click();
    expect(S.store.e.length).toBe(1);
    expect(S.store.e[0].a).toBe(12);
    expect(document.getElementById('toast').textContent).toContain('اتقرب لـ 12 ج');
  });
});
