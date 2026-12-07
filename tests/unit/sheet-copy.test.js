// The sheet asked for a category three different ways in three places, and the income sheet
// called two different fields «مصدر». One sentence, in one place, and a name for each field.
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.hoisted(() => { document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>'; });
import { S, EMPTY } from '../../src/state.js';
import { fbReset, fbStub } from '../stubs/firebase.js';
import { openSheet, drawSheet, addIncSrc } from '../../src/core/actions.js';

vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));

const MSG = 'اختار تصنيف المصروف الأول.';
const text = () => document.getElementById('sheet').textContent;
const hits = () => text().split(MSG).length - 1;

beforeEach(() => {
  fbReset();
  fbStub('runTransaction', async (db, fn) => fn({ get: async () => ({ exists: () => false, data: () => ({}) }), set: () => {}, update: () => {} }));
  fbStub('setDoc', async () => {});
  localStorage.clear();
  S.user = { uid: 'u1' }; S.loaded = true; S.store = EMPTY(); S.mainStore = S.store; S.aw = 'main';
  S.cfg = null; S.sub = null; S.cfgReady = true; S.subReady = true; S.offAdd = []; S.tab = 'home';
  openSheet();
  S.sh.pick = false; S.sh.kind = 'o'; S.sh.amt = '50'; S.sh.note = ''; drawSheet();
});

describe('one sentence about the missing category', () => {
  it('asks for it once, under the grid', () => {
    expect(document.getElementById('scatmsg').textContent).toBe(MSG);
    expect(hits()).toBe(1);
    expect(text()).not.toContain('اختار التصنيف');
    expect(text()).not.toContain('من اللي فوق');
  });

  it('turns the same line into the refusal instead of adding a second one', () => {
    document.getElementById('ssave').click();
    const m = document.getElementById('scatmsg');
    expect(m.textContent).toBe(MSG);
    expect(m.classList.contains('bad')).toBe(true);
    expect(hits()).toBe(1);
    expect(S.store.e.length).toBe(0);
  });

  it('stops asking once a category is picked', () => {
    document.querySelector('[data-sc="move"]').click();
    expect(document.getElementById('scatmsg').textContent).toBe('');
    expect(text()).not.toContain(MSG);
  });
});

describe('the income sheet names its two fields', () => {
  it('calls the chips «نوع الدخل» and the account «دخل على أنهي مصدر؟»', () => {
    S.sh.kind = 'i'; drawSheet();
    const heads = [...document.querySelectorAll('#sheet .subhead b')].map((b) => b.textContent);
    expect(heads).toContain('نوع الدخل');
    expect(heads).toContain('دخل على أنهي مصدر؟');
    expect(heads).not.toContain('مصدر الدخل');
    expect(new Set(heads).size).toBe(heads.length);
  });

  it('uses the same words when a new income type is refused', () => {
    expect(addIncSrc('').err).toBe('اكتب اسم النوع.');
  });
});
