// Deleting an account: the Auth account is proved deletable before a single document is erased,
// a refused password deletes nothing and says so, and a finished delete lands on the sign-in
// screen instead of dropping the user back into settings with their data gone.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { S, EMPTY } from '../../src/state.js';
import { fbReset, fbStub, fbCalls } from '../stubs/firebase.js';
import { accDelHtml, bindAccDel, doAccDel, delErr, DEL_WORD, DEL_PART } from '../../src/core/reports.js';

vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));

const err = (code) => { const e = new Error(code); e.code = code; return e; };
const called = (n) => fbCalls().filter((c) => c.name === n).length;

beforeEach(() => {
  fbReset();
  document.body.innerHTML = '<div id="app"></div><div id="toast"></div>';
  localStorage.clear();
  S.user = { uid: 'u1', email: 'nour.adel.dec7@fulusi.app', providerData: [{ providerId: 'password' }] };
  S.store = { ...EMPTY(), inc: 5000, e: [{ i: 1, m: '2026-12', d: 1, k: 'o', c: 'food', a: 100 }] };
  S.mainStore = S.store; S.aw = 'main'; S.adel = { s: 1, msg: '', busy: false };
  S.authMode = 'up'; S.authWanted = false;
});

describe('a refused delete erases nothing', () => {
  it('stops on a wrong password and keeps every document', async () => {
    fbStub('reauthenticateWithCredential', async () => { throw err('auth/wrong-password'); });
    await doAccDel('ghalat');
    expect(called('deleteDoc')).toBe(0);
    expect(called('deleteUser')).toBe(0);
    expect(S.adel.s).toBe(1);
    expect(S.adel.busy).toBe(false);
    expect(S.adel.msg).toMatch(/الباسورد غلط/);
    expect(S.adel.msg).toMatch(/ممسحناش أي حاجة/);
    expect(S.store.e.length).toBe(1);
  });

  it('asks for the password before it asks Firebase anything', async () => {
    await doAccDel('');
    expect(called('reauthenticateWithCredential')).toBe(0);
    expect(called('deleteDoc')).toBe(0);
    expect(S.adel.msg).toMatch(/اكتب باسورد حسابك/);
  });

  it('says the same «nothing was deleted» for a dead network or a closed popup', () => {
    expect(delErr(err('auth/network-request-failed'))).toMatch(/ممسحناش أي حاجة/);
    expect(delErr(err('auth/popup-closed-by-user'))).toMatch(/ممسحناش أي حاجة/);
    expect(delErr(new Error('timeout'))).toMatch(/ممسحناش أي حاجة/);
  });

  it('keeps the form on screen with the reason, so it can be tried again', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const wrap = document.createElement('div');
    wrap.innerHTML = accDelHtml();
    document.body.appendChild(wrap);
    bindAccDel();
    document.getElementById('adelc').value = DEL_WORD;
    document.getElementById('adelpw').value = 'ghalat';
    fbStub('reauthenticateWithCredential', async () => { throw err('auth/wrong-password'); });
    document.getElementById('adel2').click();
    await new Promise((r) => setTimeout(r, 30));
    expect(document.getElementById('adel2')).toBeTruthy();
    expect(document.getElementById('adelmsg').textContent).toMatch(/الباسورد غلط/);
  });

  it('asks for the password in the confirm box for a password account', () => {
    const html = accDelHtml();
    expect(html).toMatch(/id="adelpw"[^>]*type="password"/);
    expect(html).toMatch(/id="adelmsg"[^>]*aria-live="polite"/);
  });
});

describe('a delete that goes through', () => {
  it('deletes the documents and then the Auth account, in that order', async () => {
    fbStub('reauthenticateWithCredential', async () => ({}));
    fbStub('getDocs', async () => ({ docs: [{ ref: 'r1' }, { ref: 'r2' }] }));
    await doAccDel('sahih123');
    const names = fbCalls().map((c) => c.name);
    expect(called('deleteUser')).toBe(1);
    expect(names.lastIndexOf('deleteDoc')).toBeGreaterThan(-1);
    expect(names.indexOf('deleteUser')).toBeGreaterThan(names.lastIndexOf('deleteDoc'));
    expect(called('deleteDoc')).toBeGreaterThan(0);
  });

  it('lands on the sign-in screen with the device copy cleared', async () => {
    fbStub('reauthenticateWithCredential', async () => ({}));
    fbStub('getDocs', async () => ({ docs: [] }));
    localStorage.setItem('fulusi.cache.u1', '{"e":[]}');
    await doAccDel('sahih123');
    expect(S.adel.s).toBe(0);
    expect(S.adel.msg).toBe('');
    expect(S.store.e.length).toBe(0);
    expect(S.authMode).toBe('in');
    expect(S.authWanted).toBe(true);
    expect(localStorage.getItem('fulusi.signin')).toBe('1');
    expect(localStorage.getItem('fulusi.cache.u1')).toBe(null);
  });

  it('does not pretend the data is gone when the Auth delete itself fails', async () => {
    fbStub('reauthenticateWithCredential', async () => ({}));
    fbStub('getDocs', async () => ({ docs: [] }));
    fbStub('deleteUser', async () => { throw err('auth/network-request-failed'); });
    await doAccDel('sahih123');
    expect(S.adel.s).toBe(1);
    expect(S.adel.msg).toMatch(/الحساب لسه موجود/);
    expect(S.authMode).not.toBe('in');
  });

  it('never calls deleteUser without a fresh sign-in first', async () => {
    fbStub('getDocs', async () => ({ docs: [] }));
    await doAccDel('sahih123'); // reauthenticateWithCredential is a bare stub: no error
    expect(called('reauthenticateWithCredential')).toBe(1);
    expect(fbCalls().map((c) => c.name).indexOf('reauthenticateWithCredential')).toBeLessThan(fbCalls().map((c) => c.name).indexOf('deleteUser'));
  });
});

describe('a data delete that stops partway never takes the account with it', () => {
  it('keeps the Auth account when a document delete fails', async () => {
    fbStub('reauthenticateWithCredential', async () => ({}));
    fbStub('getDocs', async () => ({ docs: [{ ref: 'r1' }, { ref: 'r2' }] }));
    fbStub('deleteDoc', async () => { throw err('permission-denied'); });
    await doAccDel('sahih123');
    expect(called('deleteUser')).toBe(0);
    expect(S.adel.s).toBe(1);
    expect(S.adel.msg).toBe(DEL_PART);
    expect(S.authMode).not.toBe('in');
  });

  it('does not claim nothing was deleted when it stopped partway', () => {
    expect(DEL_PART).toMatch(/ممسحناش حسابك/);
    expect(DEL_PART).toMatch(/جزء من بياناتك اتمسح/);
  });
});

describe('the Auth delete is retried before the account is declared left behind', () => {
  it('finishes when a retry succeeds', async () => {
    fbStub('reauthenticateWithCredential', async () => ({}));
    fbStub('getDocs', async () => ({ docs: [] }));
    let n = 0;
    fbStub('deleteUser', async () => { n += 1; if (n === 1) throw err('auth/network-request-failed'); return {}; });
    await doAccDel('sahih123');
    expect(called('deleteUser')).toBe(2);
    expect(S.adel.s).toBe(0);
    expect(S.adel.msg).toBe('');
    expect(S.authMode).toBe('in');
  });

  it('stops after three attempts and says the account is still there', async () => {
    fbStub('reauthenticateWithCredential', async () => ({}));
    fbStub('getDocs', async () => ({ docs: [] }));
    fbStub('deleteUser', async () => { throw err('auth/network-request-failed'); });
    await doAccDel('sahih123');
    expect(called('deleteUser')).toBe(3);
    expect(S.adel.s).toBe(1);
    expect(S.adel.msg).toMatch(/الحساب لسه موجود/);
  });
});
