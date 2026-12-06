// The manager's two-device test, the half that batch 2 missed: the entry saved while offline is
// dropped by the first snapshot that arrives on reconnect. loadRoot(server) replaces the store with
// the server document, which does not have the offline entry yet, so by the time flushOffline runs
// 800ms later there is nothing left to merge - and the status says متزامن ✓.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fbStub, fbReset } from '../stubs/firebase.js';
import { S, EMPTY } from '../../src/state.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));
import { writeMain, flushOffline } from '../../src/core/actions.js';
import { eBaseOf, loadRoot, clean } from '../../src/core/config.js';

const e = (i, a, n) => ({ i, m: '2026-12', d: 1, k: 'o', c: 'food', a, n });
const ref = { path: 'users/u1' };
const setOnline = (v) => Object.defineProperty(navigator, 'onLine', { value: v, configurable: true });
let docData = null;
const fakeServer = () => fbStub('runTransaction', async (db, fn) => fn({
  get: async () => ({ exists: () => docData !== null, data: () => docData }),
  set: (r, payload) => { docData = payload; },
  update: (r, payload) => { docData = payload; },
}));

beforeEach(() => {
  fbReset();
  localStorage.clear();
  S.user = { uid: 'u1' }; S.db = {}; S.aw = 'main'; S.rootBase = ''; S.loaded = true;
  S.srvSeen = true; S.srvRev = 0; S.offPending = false; S.wl = { n: 'محفظتي', x: [] };
  S.THIS = '2026-12'; S.now = new Date(2026, 11, 6);
  docData = clean({ ...EMPTY(), e: [e(1, 40, 'أكل'), e(4, 25, 'أكل'), e(5, 55, 'مواصلات')], nx: 6 });
  S.eBase = eBaseOf(docData.e);
  S.mainStore = clean({ ...docData, e: [...docData.e, e(6, 11, 'مواصلات')], nx: 7 });
  S.store = S.mainStore;
  fakeServer();
  setOnline(true);
});

describe('an entry saved offline survives the reconnect', () => {
  it('keeps the pending entry when the server snapshot arrives, and merges it', async () => {
    setOnline(false);
    const r1 = await writeMain(ref, {}, 1000);
    expect(r1.offline).toBe(true);
    expect(S.offPending).toBe(true);

    // connection back: the listener delivers the server document before any flush runs
    setOnline(true);
    loadRoot(docData);
    expect(S.mainStore.e.some((x) => x.i === 6)).toBe(true);

    await flushOffline();
    expect(docData.e.some((x) => x.i === 6)).toBe(true);
    expect(docData.e.length).toBe(4);
  });
});
