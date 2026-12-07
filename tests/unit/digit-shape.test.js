// «شكل الأرقام» turns digits into ١٢٣٤ across the app. Inside an email, a link or a code it
// must not: the delete confirmation and the account menu showed
// nour.adel.dec٧@fulusi.app instead of nour.adel.dec7@fulusi.app, so the address could not be
// read out or copied as it is.
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.hoisted(() => { document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>'; });
import { S, EMPTY } from '../../src/state.js';
import { fbReset } from '../stubs/firebase.js';
import { applyDigits, arDigitsIn } from '../../src/core/actions.js';
import { shell } from '../../src/core/ui-shell.js';

vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));

const MAIL = 'nour.adel.dec7@fulusi.app';

beforeEach(() => {
  fbReset();
  document.getElementById('app').innerHTML = '';
  S.user = { uid: 'u1', email: MAIL, displayName: 'نور' };
  S.loaded = true; S.aw = 'main'; S.tab = 'home'; S.acctOpen = false; S.digBusy = false;
  S.store = { ...EMPTY(), num: 'ar' };
  S.wl = { n: 'المحفظة', x: [] };
});

describe('digits inside Latin text', () => {
  it('leaves an email alone', () => {
    expect(arDigitsIn(MAIL)).toBe(MAIL);
  });

  it('leaves a link alone', () => {
    expect(arDigitsIn('https://fulusi.app/p/1234')).toBe('https://fulusi.app/p/1234');
    expect(arDigitsIn('www.fulusi.app/v2')).toBe('www.fulusi.app/v2');
  });

  it('leaves a code alone, and still converts the words around it', () => {
    expect(arDigitsIn('كود FUL-1234')).toBe('كود FUL-1234');
    expect(arDigitsIn('FUL-1234 خلص 2026')).toBe('FUL-1234 خلص ٢٠٢٦');
  });

  it('still converts money and plain numbers', () => {
    expect(arDigitsIn('1,500 ج')).toBe('١,٥٠٠ ج');
    expect(arDigitsIn('٣ حركات')).toBe('٣ حركات');
  });
});

describe('applyDigits on the page', () => {
  it('converts numbers and keeps emails and codes', () => {
    const box = document.createElement('div');
    box.innerHTML = `<p id="a">الرصيد 1,500 ج</p><p id="b">${MAIL}</p><p id="c">كود FUL-1234</p>`;
    document.body.appendChild(box);
    applyDigits();
    expect(box.querySelector('#a').textContent).toBe('الرصيد ١,٥٠٠ ج');
    expect(box.querySelector('#b').textContent).toBe(MAIL);
    expect(box.querySelector('#c').textContent).toBe('كود FUL-1234');
    box.remove();
  });

  it('keeps an email in a placeholder and converts a plain one', () => {
    const box = document.createElement('div');
    box.innerHTML = `<input id="e" placeholder="name2@example.com"><input id="n" placeholder="اكتب 1234">`;
    document.body.appendChild(box);
    applyDigits();
    expect(box.querySelector('#e').getAttribute('placeholder')).toBe('name2@example.com');
    expect(box.querySelector('#n').getAttribute('placeholder')).toBe('اكتب ١٢٣٤');
    box.remove();
  });

  it('shows the account menu email in Latin digits', () => {
    S.acctOpen = true;
    shell('<div></div>');
    applyDigits();
    const b = [...document.querySelectorAll('#app .acm b')].find((x) => x.textContent.includes('@'));
    expect(b.textContent).toBe(MAIL);
    // the address carries its own direction, so no later pass or copy flips it
    expect(b.querySelector('[dir=ltr]').textContent).toBe(MAIL);
  });
});
