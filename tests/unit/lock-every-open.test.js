// Bassam's part 1: the app lock must ask for the code on every open, including a full reload,
// and nothing may be painted behind the pad. The lock is a device setting, so signing out must
// not throw it away.
import { describe, it, expect, beforeAll } from 'vitest';

let S, render, lkUnlock, LK_KEEP, lockDue, LK;
const app = () => document.getElementById('app');
const lock = () => document.getElementById('lkov');

beforeAll(async () => {
  document.body.innerHTML = '<div id="app"></div><div id="sheet"></div>';
  localStorage.clear();
  ({ S } = await import('../../src/state.js'));
  ({ render } = await import('../../src/core/render.js'));
  ({ lkUnlock, LK_KEEP, lockDue, LK } = await import('../../src/core/config.js'));
});

const signedOut = () => {
  S.user = null; S.guest = true; S.authWanted = false; S.authErr = '';
  S.loaded = true; S.tab = 'home'; S.cfg = null; S.sub = null;
};

describe('a locked app', () => {
  it('paints nothing and shows the pad after a reload', () => {
    localStorage.setItem(LK, JSON.stringify({ s: 'AAAA', h: 'BBBB', n: 4 }));
    signedOut();
    S.lkOn = true;
    render();
    expect(lock()).not.toBeNull();
    expect(app().innerHTML).toBe('');
    expect(app().getAttribute('inert')).not.toBeNull();
  });

  it('paints the sign-in screen once the code is entered', () => {
    lkUnlock();
    render();
    expect(lock()).toBeNull();
    expect(app().querySelector('#em')).not.toBeNull();
    expect(app().getAttribute('inert')).toBeNull();
    localStorage.removeItem(LK);
  });
});

describe('the lock is kept by the device, not by the account', () => {
  it('survives signing out', () => {
    expect(LK_KEEP.test('fulusi.lk')).toBe(true);
    expect(LK_KEEP.test('fulusi.guest')).toBe(true);
    expect(LK_KEEP.test('fulusi.th')).toBe(true);
    expect(LK_KEEP.test('fulusi.9f3.cache')).toBe(false);
    expect(LK_KEEP.test('fulusi.pt')).toBe(true);
  });

  it('comes back when the app has been in the background', () => {
    expect(lockDue(3000)).toBe(false);
    expect(lockDue(30000)).toBe(true);
    expect(lockDue(Infinity)).toBe(true);
  });
});
