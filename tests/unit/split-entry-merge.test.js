// The production path: with the split on, entries live in users/{uid}/entries and each one is
// written on its own. Two offline devices both picked id 2, and the second write replaced the
// first device's entry (250 + 150 became 250 + 75). An entry another device created must never be
// overwritten or deleted by a device that never saw it.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fbStub, fbReset } from '../stubs/firebase.js';
import { S, EMPTY } from '../../src/state.js';
vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));
import { writeEntryDiff, entSig } from '../../src/core/config.js';

const e = (i, a, n) => ({ i, m: '2026-12', d: 1, k: 'o', c: 'food', a, n });
let srv = {};
beforeEach(() => {
  fbReset();
  S.user = { uid: 'u1' }; S.db = {}; S.aw = 'main'; S.mainStore = { ...EMPTY(), e: [], nx: 1 }; S.store = S.mainStore;
  srv = {};
  fbStub('doc', (...args) => ({ path: args.slice(1).join('/') }));
  fbStub('runTransaction', async (db, fn) => fn({
    get: async (ref) => ({ exists: () => ref.path in srv, data: () => srv[ref.path] }),
    set: (ref, data) => { srv[ref.path] = data; },
    delete: (ref) => { delete srv[ref.path]; },
  }));
});

describe('entries in users/{uid}/entries', () => {
  it('renumbers our offline entry instead of replacing the other device entry', async () => {
    srv['users/u1/entries/1'] = e(1, 250, 'اكل');
    srv['users/u1/entries/2'] = e(2, 150, 'مواصلات');      // device A wrote this while we were offline
    S.mainStore.e = [e(1, 250, 'اكل'), e(2, 75, 'اكل')];     // ours reused id 2
    S.entSnap = new Map([['1', entSig(e(1, 250, 'اكل'))]]);  // the last copy we actually saw

    const ren = await writeEntryDiff();

    expect(srv['users/u1/entries/2'].a).toBe(150);           // A's entry is untouched
    expect(srv['users/u1/entries/3'].a).toBe(75);            // ours got a new id
    expect(ren).toEqual([{ from: 2, to: 3 }]);
    expect(S.mainStore.e.map((x) => x.i).sort()).toEqual([1, 3]);
  });

  it('does not delete an entry another device edited', async () => {
    srv['users/u1/entries/1'] = e(1, 250, 'اكل');
    srv['users/u1/entries/5'] = e(5, 99, 'قهوة');            // edited elsewhere
    S.mainStore.e = [e(1, 250, 'اكل')];                      // we think 5 was deleted
    S.entSnap = new Map([['1', entSig(e(1, 250, 'اكل'))], ['5', entSig(e(5, 60, 'قهوة'))]]);
    await writeEntryDiff();
    expect(srv['users/u1/entries/5'].a).toBe(99);
  });

  it('still deletes an entry nobody touched', async () => {
    srv['users/u1/entries/1'] = e(1, 250, 'اكل');
    srv['users/u1/entries/5'] = e(5, 60, 'قهوة');
    S.mainStore.e = [e(1, 250, 'اكل')];
    S.entSnap = new Map([['1', entSig(e(1, 250, 'اكل'))], ['5', entSig(e(5, 60, 'قهوة'))]]);
    await writeEntryDiff();
    expect('users/u1/entries/5' in srv).toBe(false);
  });
});

describe('a server snapshot keeps the entries this device has not written yet', () => {
  it('moves our pending entry to a new id when the server already uses that id', async () => {
    const { entApplyPend } = await import('../../src/core/config.js');
    const ours = e(2, 75, 'اكل'), theirs = e(2, 150, 'مواصلات');
    S.mainStore.e = [e(1, 250, 'اكل'), ours];
    S.entPend = new Map([['2', ours]]);
    const out = entApplyPend([e(1, 250, 'اكل'), theirs]);
    expect(out.map((x) => x.a).sort((a, b) => a - b)).toEqual([75, 150, 250]);
    expect(S.mainStore.e.map((x) => x.a).sort((a, b) => a - b)).toEqual([75, 250]);
    expect([...S.entPend.keys()]).toEqual(['3']);
  });
  it('keeps a pending entry the server does not have', async () => {
    const { entApplyPend } = await import('../../src/core/config.js');
    const ours = e(2, 150, 'مواصلات');
    S.mainStore.e = [e(1, 250, 'اكل'), ours];
    S.entPend = new Map([['2', ours]]);
    const out = entApplyPend([e(1, 250, 'اكل')]);
    expect(out.map((x) => x.a).sort((a, b) => a - b)).toEqual([150, 250]);
  });
});
