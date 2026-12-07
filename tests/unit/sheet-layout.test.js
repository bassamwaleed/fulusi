// The entry sheet is taller than a phone screen. The date used to sit under the pinned save bar
// with nothing on screen saying the sheet scrolls, and the last row of categories was cut by that
// bar. The date now comes right under the amount, and the bar carries a fade that says more is
// below it, with the sheet's scroll padding keeping any field it scrolls to clear of the bar.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { S, EMPTY } from '../../src/state.js';
import { fbReset, fbStub } from '../stubs/firebase.js';
import { openSheet, drawSheet } from '../../src/core/actions.js';

vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));

const css = () => fs.readFileSync(path.join(process.cwd(), 'src/style.css'), 'utf8');

beforeEach(() => {
  fbReset();
  fbStub('runTransaction', async (db, fn) => fn({ get: async () => ({ exists: () => false, data: () => ({}) }), set: () => {}, update: () => {} }));
  fbStub('setDoc', async () => {});
  document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>';
  localStorage.clear();
  S.user = { uid: 'u1' }; S.loaded = true; S.store = EMPTY(); S.mainStore = S.store; S.aw = 'main';
  S.cfg = null; S.sub = null; S.cfgReady = true; S.subReady = true; S.offAdd = []; S.tab = 'home';
  openSheet(); S.sh.pick = false; S.sh.kind = 'o'; S.sh.cat = ''; drawSheet();
});

const at = (sel) => document.querySelector('#sheet ' + sel);
const html = () => document.getElementById('sheet').innerHTML;

describe('the date is on screen when the sheet opens', () => {
  it('puts the date row right under the amount, before the category grid', () => {
    expect(at('#sdate')).toBeTruthy();
    expect(html().indexOf('id="sdate"')).toBeLessThan(html().indexOf('class="md"'));
    expect(html().indexOf('data-sd="0"')).toBeLessThan(html().indexOf('class="md"'));
  });

  it('keeps the date above the payment source and the note too', () => {
    const h = html();
    expect(h.indexOf('id="sdate"')).toBeLessThan(h.indexOf('data-fsrc'));
    expect(h.indexOf('id="sdate"')).toBeLessThan(h.indexOf('id="snote"'));
  });

  it('keeps the save bar last, so it is the last thing in the sheet', () => {
    const h = html();
    expect(h.indexOf('class="sheetfoot"')).toBeGreaterThan(h.indexOf('id="snote"'));
    expect(h.indexOf('id="ssave"')).toBeGreaterThan(h.indexOf('class="md"'));
  });
});

describe('the save bar says the sheet goes on', () => {
  it('carries a fade above it instead of a hard cut', () => {
    expect(css()).toMatch(/\.sheetfoot::before\{[^}]*linear-gradient\(to top,var\(--card\),transparent\)/);
  });

  it('scrolls its body inside the sheet instead of under the bar', () => {
    expect(css()).toMatch(/\.sheet\.esheet\{display:flex;flex-direction:column;overflow:hidden/);
    expect(css()).toMatch(/\.esheet \.sheetbody\{[^}]*overflow-y:auto/);
    expect(css()).toMatch(/\.esheet \.sheetfoot\{position:relative;flex:none/);
    expect(css()).not.toMatch(/\.esheet \.sheetfoot\{[^}]*position:sticky/);
  });

  it('wraps the fields in that scrolling body and keeps the bar outside it', () => {
    const h = html();
    expect(h.indexOf('class="sheetbody"')).toBeGreaterThan(0);
    expect(h.indexOf('class="sheetbody"')).toBeLessThan(h.indexOf('id="samt"'));
    // the bar is a sibling of the scroll area, not part of it
    const foot = document.querySelector('.esheet .sheetfoot');
    expect(foot.parentElement.classList.contains('esheet')).toBe(true);
    expect(document.querySelector('.esheet .sheetbody .sheetfoot')).toBe(null);
  });

  it('leaves the amount and its error line at the top, above the date', () => {
    const h = html();
    expect(h.indexOf('id="samtmsg"')).toBeLessThan(h.indexOf('id="sdate"'));
    expect(h.indexOf('id="samt"')).toBeLessThan(h.indexOf('id="sdate"'));
  });
});

describe('the date reads in the same digits as the rest of the app', () => {
  it('shows the date in Arabic-Indic digits', () => {
    const v = at('#sdate').value;
    expect(v).toMatch(/^[٠-٩]{2}\/[٠-٩]{2}\/[٠-٩]{4}$/);
  });

  it('keeps the stored date the same ISO value when the field is Arabic-Indic', () => {
    const before = S.sh.date;
    at('#sdate').value = '٠٥/١٢/٢٠٢٦';
    at('#sdate').onchange();
    expect(S.sh.date).toBe('2026-12-05');
    expect(S.sh.date).not.toBe(before);
  });

  it('still accepts Latin digits typed on a keyboard', () => {
    at('#sdate').value = '05/12/2026';
    at('#sdate').onchange();
    expect(S.sh.date).toBe('2026-12-05');
  });
});
