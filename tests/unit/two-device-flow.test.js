// The manager's two-device walkthrough at the write level, against a fake server document that
// keeps its state between writes. `queued` models Firestore's persistent local cache: an offline
// write is replayed against the server on reconnect, before any of our code runs.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fbStub, fbReset } from '../stubs/firebase.js';
import { S } from '../../src/state.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));
import { writeMain } from '../../src/core/actions.js';
import { eBaseOf } from '../../src/core/config.js';

const e = (i, a, n) => ({ i, m: '2026-12', d: 1, k: 'o', c: 'food', a, n });
const ref = { path: 'users/u1' };
const setOnline = (v) => Object.defineProperty(navigator, 'onLine', { value: v, configurable: true });

let docData = null;
let queued = null;

const fakeServer = () => fbStub('runTransaction', async (db, fn) => fn({
  get: async () => ({ exists: () => docData !== null, data: () => docData }),
  set: (r, payload) => { docData = payload; },
  update: (r, payload) => { docData = payload; },
}));
// whatever an offline save wrote to the local cache, captured so the reconnect can replay it
const fakeCache = () => fbStub('updateDoc', (r, payload) => { queued = payload; });
const reconnect = () => { if (queued) { docData = { ...docData, ...queued }; queued = null; } };

const base = [e(1, 40, 'أكل'), e(4, 25, 'أكل'), e(5, 55, 'مواصلات')]; // 120 + 22 from B = 142
const serverBase = eBaseOf(base);

beforeEach(() => {
  fbReset();
  S.user = { uid: 'u1' };
  S.db = {};
  S.aw = 'main';
  S.rootBase = '';
  S.offPending = false;
  docData = { e: base.slice(), nx: 6, th: 'light' };
  queued = null;
  fakeServer();
  fakeCache();
  setOnline(true);
});

describe('two devices, both offline', () => {
  it('keeps both entries and writes nothing to the array while offline', async () => {
    // device A, offline, adds 11 with local id 6
    setOnline(false);
    S.eBase = serverBase; S.offPending = false;
    S.mainStore = { e: [...base, e(6, 11, 'مواصلات')], nx: 7 };
    const a1 = await writeMain(ref, {}, 1000);
    expect(a1.offline).toBe(true);
    expect(S.offPending).toBe(true);
    expect(queued).toBe(null);                 // nothing queued for replay
    expect(docData.e.length).toBe(3);

    // device A back online
    setOnline(true);
    reconnect();
    const a2 = await writeMain(ref, {}, 2000);
    expect(a2.ok).toBe(true);
    expect(docData.e.some((x) => x.a === 11)).toBe(true);

    // device B, still offline, stale base, its own id 6 for a different entry (22)
    setOnline(false);
    S.eBase = serverBase; S.offPending = false;
    S.mainStore = { e: [...base, e(6, 22, 'أكل')], nx: 7 };
    const b1 = await writeMain(ref, {}, 3000);
    expect(b1.offline).toBe(true);
    expect(queued).toBe(null);

    // device B back online: both entries survive
    setOnline(true);
    reconnect();
    const b2 = await writeMain(ref, {}, 4000);
    expect(b2.ok).toBe(true);
    expect(b2.renumbered).toHaveLength(1);
    expect(docData.e.map((x) => x.a).sort((x, y) => x - y)).toEqual([11, 22, 25, 40, 55]);
    expect(docData.e.reduce((s, x) => s + x.a, 0)).toBe(153);
  });
});
