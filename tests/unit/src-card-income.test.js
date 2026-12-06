// The manager's QA4 flow: a fresh wallet, monthly income 12,500 in settings, then the salary
// recorded as a normal income entry (12,500) and a bonus (800). The home total is right (13,300),
// but the "مصادر فلوسك" card showed 25,800. Cause: ensureSrcInit() bakes the month's *forecast*
// income (the fixed number in settings) into the wallet's opening balance, so the money is in the
// wallet before it was ever received and the recorded income adds on top of it.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fbStub, fbReset } from '../stubs/firebase.js';
import { S, EMPTY } from '../../src/state.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));
import { ensureSrcInit, srcTotal, save } from '../../src/core/actions.js';
import { eBaseOf, clean } from '../../src/core/config.js';

const ref = { path: 'users/u1' };
let docData = null;
const fakeServer = () => fbStub('runTransaction', async (db, fn) => fn({
  get: async () => ({ exists: () => docData !== null, data: () => docData }),
  set: (r, payload) => { docData = payload; },
  update: (r, payload) => { docData = payload; },
}));
const tick = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  fbReset();
  S.user = { uid: 'u1' }; S.db = {}; S.aw = 'main'; S.rootBase = ''; S.loaded = true;
  S.srvSeen = true; S.srvRev = 0; S.offPending = false;
  S.THIS = '2026-12'; S.now = new Date(2026, 11, 6);
  docData = clean({ ...EMPTY(), inc: 12500 });
  S.eBase = eBaseOf([]);
  S.mainStore = clean({ ...EMPTY(), inc: 12500 });
  S.store = S.mainStore;
  fakeServer();
});

describe('مصادر فلوسك after recording the salary as an entry', () => {
  it('shows the recorded money only, not the forecast income on top of it', async () => {
    // the sources card renders on the home screen, which runs ensureSrcInit after 250ms
    ensureSrcInit();
    await tick();
    expect(S.store.fa[0].b).toBe(0);          // no money received yet, so no opening balance

    // "دخل 12500 راتب" then "دخل 800 بونص", both on the default cash source
    const fa = S.store.fa[0].i;
    const add = async (a, n) => {
      await save({ ...S.store, e: [...S.store.e, { i: S.store.nx, m: '2026-12', d: 6, k: 'i', c: 'other', a, n, fa }], nx: S.store.nx + 1 });
    };
    await add(12500, 'راتب');
    await add(800, 'بونص');

    expect(srcTotal()).toBe(13300);
  });
});
