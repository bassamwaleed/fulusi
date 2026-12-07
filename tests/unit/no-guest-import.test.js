// Bassam's decision (7 Dec 2026): a new account must start empty and sync only its own records.
// Trial data an older build left on the device is deleted, never merged into the account.
import { describe, it, expect, beforeEach } from 'vitest';
import { dropGuestData } from '../../src/core/ui-shell.js';
import { S, EMPTY } from '../../src/state.js';

const blob = JSON.stringify({
  inc: 0,
  e: [{ i: 1, m: '2026-12', d: 6, k: 'o', c: 'move', a: 50, n: '' }],
  db: [{ i: 1, w: 'me', p: 'أحمد', t: 3000, mo: 500, dd: 5, py: [] }],
  gm: [{ i: 1, n: 'جمعية الشغل', a: 500, m: 10 }],
  gl: [],
  wl: [],
  qk: [],
  rc: [],
});

describe('trial data left on the device', () => {
  beforeEach(() => {
    localStorage.clear();
    S.user = { uid: 'u1' };
    S.loaded = true;
    S.aw = 'main';
    S.gImp = false;
    S.store = EMPTY();
    S.mainStore = S.store;
  });

  it('is deleted instead of merged into the account', () => {
    localStorage.setItem('fulusi.guest', blob);
    const before = JSON.stringify(S.store);
    dropGuestData();
    expect(localStorage.getItem('fulusi.guest')).toBe(null);
    expect(JSON.stringify(S.store)).toBe(before);
    expect(S.store.db.length).toBe(0);
    expect(S.store.gm.length).toBe(0);
    expect(S.store.e.length).toBe(0);
  });

  it('is left alone until the account has finished loading', () => {
    localStorage.setItem('fulusi.guest', blob);
    S.loaded = false;
    dropGuestData();
    expect(localStorage.getItem('fulusi.guest')).not.toBe(null);
  });

  it('does nothing while signed out', () => {
    localStorage.setItem('fulusi.guest', blob);
    S.user = null;
    dropGuestData();
    expect(localStorage.getItem('fulusi.guest')).not.toBe(null);
  });
});
