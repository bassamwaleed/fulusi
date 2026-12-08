// Split mode (emig=1, every account since v101): an entry recorded while offline is written as
// its own document. The entries waiting for the server lived in memory only (S.entPend), so
// closing the app while offline dropped them: on the next open the entries snapshot replaced the
// local list with the server's, the entry was gone, and the status said متزامن ✓.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fbStub, fbReset } from '../stubs/firebase.js';
import { S, EMPTY } from '../../src/state.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));
import { writeEntryDiff, entApplyPend, pendLoad, pendKey, entSig, clean } from '../../src/core/config.js';

const e = (i, a, n, k = 'o') => ({ i, m: '2026-12', d: 8, k, c: k === 'i' ? 'in' : 'food', a, n });

let srv;
const wire = (fail) => {
  fbStub('doc', (db, ...parts) => ({ id: String(parts[parts.length - 1]) }));
  fbStub('runTransaction', async (db, fn) => {
    if (fail) throw Object.assign(new Error('offline'), { code: 'unavailable' });
    return fn({
      get: async (ref) => ({ exists: () => srv.has(ref.id), data: () => srv.get(ref.id) }),
      set: (ref, data) => { srv.set(ref.id, data); },
      delete: (ref) => { srv.delete(ref.id); },
    });
  });
};

beforeEach(() => {
  fbReset();
  localStorage.clear();
  S.user = { uid: 'u1' }; S.db = {}; S.aw = 'main'; S.loaded = true; S.emig = true;
  S.wl = { n: 'محفظتي', x: [] }; S.THIS = '2026-12'; S.now = new Date(2026, 11, 8);
  S.offPending = false; S.offAdd = []; S.entPend = new Map(); S.entsReady = false;
  srv = new Map([['1', e(1, 40, 'أكل')]]);
  S.entSnap = new Map([['1', entSig(e(1, 40, 'أكل'))]]);
  S.mainStore = clean({ ...EMPTY(), e: [e(1, 40, 'أكل'), e(2, 500, '', 'i')], nx: 3 });
  S.store = S.mainStore;
});

describe('split mode: an entry recorded offline survives closing the app', () => {
  it('is kept on the device and written after the reopen', async () => {
    wire(true);
    await writeEntryDiff().catch(() => {});
    expect(S.offPending).toBe(true);
    expect(JSON.parse(localStorage.getItem(pendKey('u1'))).map((x) => x.a)).toEqual([500]);

    // the app is closed and opened again: memory is empty, the server has no entry 2 yet
    S.entPend = new Map(); S.entSnap = new Map(); S.offPending = false; S.entsReady = false;
    S.mainStore = clean({ ...EMPTY(), e: [], nx: 1 }); S.store = S.mainStore;

    expect(pendLoad()).toBe(1);
    expect(S.offPending).toBe(true);

    // the entries snapshot lands: the server list replaces the local one, the pending entry is put back
    const shown = entApplyPend([e(1, 40, 'أكل')]);
    expect(shown.map((x) => x.a).sort((a, b) => a - b)).toEqual([40, 500]);
    S.mainStore = { ...S.mainStore, e: shown };
    S.entsReady = true;

    // and it reaches the server, which clears the device copy
    wire(false);
    await writeEntryDiff();
    expect(srv.get('2')).toBeTruthy();
    expect(srv.get('2').a).toBe(500);
    expect(JSON.parse(localStorage.getItem(pendKey('u1')))).toEqual([]);
    expect(S.offPending).toBe(false);
  });

  it('does not resurrect an entry the server already has', async () => {
    S.mainStore = clean({ ...EMPTY(), e: [e(1, 40, 'أكل')], nx: 2 });
    S.store = S.mainStore;
    wire(false);
    await writeEntryDiff();
    expect(srv.get('1').a).toBe(40);
    expect(srv.size).toBe(1);
    expect(JSON.parse(localStorage.getItem(pendKey('u1')))).toEqual([]);
  });

  it('does not keep a pending edit, so it can never land twice', async () => {
    S.mainStore = clean({ ...EMPTY(), e: [e(1, 90, 'أكل')], nx: 2 });
    S.store = S.mainStore;
    wire(true);
    await writeEntryDiff().catch(() => {});
    expect(JSON.parse(localStorage.getItem(pendKey('u1')))).toEqual([]);
  });
});
