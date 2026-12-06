// The write path of the main document, tested without Firebase: what it sends when
// another device moved a field, what it does when the connection is gone, and how
// it behaves on two saves in a row from the same device.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fbStub, fbReset, fbCalls } from '../stubs/firebase.js';
import { S, EMPTY } from '../../src/state.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));
import { commit, writeMain } from '../../src/core/actions.js';
import { eBaseOf, rootSig, mergeEntries } from '../../src/core/config.js';

const e = (i, a, n) => ({ i, m: '2026-12', d: 1, k: 'o', c: 'food', a, n });
const ref = { path: 'users/u1' };
const setOnline = (v) => Object.defineProperty(navigator, 'onLine', { value: v, configurable: true });
const serverHas = (data, seen) => fbStub('runTransaction', async (db, fn) => fn({
  get: async () => ({ exists: () => true, data: () => data }),
  set: (r, payload) => { seen.push(payload); },
  update: (r, payload) => { seen.push(payload); },
}));

beforeEach(() => {
  fbReset();
  S.user = { uid: 'u1' };
  S.db = {};
  S.mainStore = { e: [e(1, 50, 'base')], nx: 2, th: 'dark' };
  S.store = S.mainStore;
  S.aw = 'main';
  S.eBase = eBaseOf([e(1, 50, 'base')]);
  S.rootBase = '';
  setOnline(true);
});

describe('writeMain', () => {
  it('writes only the entries when another device moved a non-entry field', async () => {
    const seen = [];
    S.rootBase = rootSig({ e: [e(1, 50, 'base')], th: 'dark', nx: 2 });
    serverHas({ e: [e(1, 50, 'base')], th: 'light' }, seen);
    const out = await writeMain(ref, { th: 'dark', e: [e(1, 50, 'base')] }, 1000);
    expect(out.rootMoved).toBe(true);
    expect(Object.keys(seen[0]).sort()).toEqual(['e', 'nx', 'updatedAt']);
    expect(seen[0].th).toBeUndefined();
  });

  it('writes the whole update when nothing else moved', async () => {
    const seen = [];
    S.rootBase = rootSig({ e: [e(1, 50, 'base')], th: 'dark', nx: 2 });
    serverHas({ e: [e(1, 50, 'base')], th: 'dark' }, seen);
    const out = await writeMain(ref, { th: 'dark', e: [e(1, 50, 'base')] }, 1000);
    expect(out.rootMoved).toBe(false);
    expect(seen[0].th).toBe('dark');
  });

  it('does not report a move on two saves in a row from one device', async () => {
    const seen = [];
    S.rootBase = rootSig({ e: [e(1, 50, 'base')], th: 'dark', nx: 2 });
    serverHas({ e: [e(1, 50, 'base')], th: 'dark' }, seen);
    const a = await writeMain(ref, { th: 'dark' }, 1000);
    S.rootBase = a.nextBase;
    S.mainStore = { ...S.mainStore, e: a.merged };
    S.eBase = eBaseOf(a.merged);
    const b = await writeMain(ref, { th: 'dark' }, 2000);
    expect(b.rootMoved).toBe(false);
  });

  // Two devices lost an entry because the offline save wrote the whole entries array, and
  // Firestore replayed that write on reconnect over whatever the other device had saved.
  it('writes nothing at all while offline, and marks the state as pending', async () => {
    setOnline(false);
    const seen = [];
    fbStub('updateDoc', (r, payload) => { seen.push(payload); });
    S.offPending = false;
    const out = await writeMain(ref, { th: 'dark' }, 1000);
    expect(out.offline).toBe(true);
    expect(out.ok).toBe(true);
    expect(seen.length).toBe(0);
    expect(S.offPending).toBe(true);
    expect(fbCalls().some((c) => c.name === 'runTransaction')).toBe(false);
  });

  it('writes nothing when the transaction says unavailable', async () => {
    const seen = [];
    fbStub('runTransaction', async () => { const err = new Error('offline'); err.code = 'unavailable'; throw err; });
    fbStub('updateDoc', (r, payload) => { seen.push(payload); });
    S.offPending = false;
    const out = await writeMain(ref, { th: 'dark' }, 1000);
    expect(out.offline).toBe(true);
    expect(seen.length).toBe(0);
    expect(S.offPending).toBe(true);
  });

  // Finding #2: refusing the write here dropped the entry without a trace on the device.
  it('keeps both entries and renumbers ours when two devices clashed on a new id', async () => {
    const seen = [];
    S.eBase = eBaseOf([]);
    S.mainStore = { e: [e(2, 222, 'B')], nx: 3 };
    serverHas({ e: [e(2, 111, 'A')] }, seen);
    const out = await writeMain(ref, {}, 1000);
    expect(out.ok).toBe(true);
    expect(out.renumbered).toEqual([{ from: 2, to: 3 }]);
    expect(seen.length).toBe(1);
    expect(seen[0].e.map((x) => x.a)).toEqual([111, 222]);
    expect(out.merged.map((x) => x.i)).toEqual([2, 3]);
    expect(out.nx).toBe(4);
  });

  it('reports a denied write instead of throwing', async () => {
    fbStub('runTransaction', async () => { const err = new Error('no'); err.code = 'permission-denied'; throw err; });
    const out = await writeMain(ref, {}, 1000);
    expect(out.denied).toBe(true);
    expect(out.ok).toBe(false);
  });
});

describe('the entry base comes from the server, not from the local cache', () => {
  it('a cached root does not set eBase, so unsynced entries survive the first merge', async () => {
    const { loadRoot } = await import('../../src/core/config.js');
    S.user = { uid: 'u1' };
    S.wl = { n: 'محفظتي', x: [] };
    S.eBase = eBaseOf([]);
    loadRoot({ e: [e(1, 50, 'base')], nx: 2, th: 'dark' }, true);
    expect(S.eBase.size).toBe(0);
    expect(mergeEntries([], S.mainStore.e, S.eBase).merged.map((x) => x.i)).toEqual([1]);
    loadRoot({ e: [e(1, 50, 'base')], nx: 2, th: 'dark' }, false);
    expect(S.eBase.size).toBe(1);
  });
});


describe('commit rejects failed writes without advancing the revision', () => {
  for (const code of ['permission-denied', 'ENTRY_ID_CLASH']) {
    it(`reloads and returns false for ${code}`, async () => {
      S.mainStore = { ...EMPTY(), e: [e(1, 50, 'local')], nx: 2 };
      S.store = S.mainStore; S.wl = { n: 'محفظتي', x: [] };
      S.emig = false; S.shOwn = null; S.srvRev = 42; S.srvSeen = true;
      S.srvAt = 0;
      fbStub('runTransaction', async () => { throw Object.assign(new Error(code), { code }); });
      const server = { ...EMPTY(), e: [e(1, 20, 'server')], nx: 2, updatedAt: 42 };
      fbStub('getDocFromServer', async () => ({ exists: () => true, data: () => server }));
      const ok = await commit(['main']);
      expect(ok).toBe(false);
      expect(S.srvRev).toBe(42);
      expect(S.mainStore.e[0].n).toBe('server');
      expect(JSON.parse(localStorage.getItem('fulusi.v1.u1')).e[0].n).toBe('server');
      expect(S.syncState).not.toContain('✓');
      expect(fbCalls().filter((c) => c.name === 'getDocFromServer')).toHaveLength(1);
    });
  }
});
