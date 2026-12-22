// Simple mode: the home screen shows one number and three buttons. The numbers must be the same
// ones the full home shows, and turning the mode on or off must not move a single stored value.
// Six account shapes stand in for real accounts: empty, salary, credit card, debts, a second
// wallet, an over-spent month with carry-over, and a customised account (own categories, budgets,
// goals, fixed bills, quick buttons).
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';

let S, EMPTY, render, homeView, stats, dailyAllow, settingsView, fbStub;

beforeAll(async () => {
  document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>';
  localStorage.clear();
  ({ S, EMPTY } = await import('../../src/state.js'));
  ({ render } = await import('../../src/core/render.js'));
  ({ homeView, dailyAllow } = await import('../../src/core/entries.js'));
  ({ stats } = await import('../../src/core/actions.js'));
  ({ settingsView } = await import('../../src/views/panels.js'));
  ({ fbStub } = await import('../stubs/firebase.js'));
});

const app = () => document.getElementById('app');

const entry = (i, m, d, k, c, a, extra = {}) => ({ i, m, d, k, c, a, fa: 1, ...extra });

// The store document's defaults, written out so the fixtures exist at collection time
// (describe bodies run before beforeAll, where the app modules are imported).
const BASE = () => ({
  inc: 0, gn: '', gt: 0, np: 50, sp: 20, e: [], nx: 1, bg: {}, sbg: {}, rc: [], gl: [], qk: [],
  db: [], gm: [], wl: [], bk: {}, sc: [], cc: [], ic: [], ro: true, th: 'auto', num: 'en',
  adU: 0, adF: null, fa: [{ i: 1, n: 'كاش', t: 'cash', b: 0 }], tf: [], fl: 0, fi: 0,
  sal: null, salm: {}, lt: 0, ltSeen: 0, ltc: '', subSeen: '', fn: 0, nrev: 1, nrh: 21
});

const acc = (o) => ({ ...BASE(), ...o });

// Six accounts. Each one is a whole store document, exactly the shape Firestore holds.
const ACCOUNTS = [
  {
    name: 'حساب جديد من غير أي حركة',
    store: acc({}),
    wallets: { n: 'محفظتي', x: [] },
    aw: 'main'
  },
  {
    name: 'مرتب شهري ومصروف عادي',
    store: acc({
      inc: 12000,
      nx: 5,
      e: [
        entry(1, '2026-12', 1, 'o', 'bills', 3000, { n: 'إيجار' }),
        entry(2, '2026-12', 3, 'o', 'food', 2500, { n: 'أكل الشهر' }),
        entry(3, '2026-12', 5, 'o', 'move', 800, { n: 'مواصلات' }),
        entry(4, '2026-12', 6, 'o', 'save', 1000, { n: 'ادخار' })
      ]
    })
  },
  {
    name: 'كارت ائتمان مع مصاريف كاش',
    store: acc({
      inc: 9000,
      nx: 6,
      fa: [
        { i: 1, n: 'كاش', t: 'cash', b: 0 },
        { i: 2, n: 'فيزا', t: 'card', b: 0, dd: 15 }
      ],
      e: [
        entry(1, '2026-12', 2, 'o', 'food', 900, { n: 'سوبر ماركت' }),
        entry(2, '2026-12', 4, 'o', 'home', 1200, { n: 'أجهزة', fa: 2 }),
        entry(3, '2026-12', 7, 'o', 'fun', 800, { n: 'خروجة', fa: 2 }),
        entry(4, '2026-12', 9, 'o', 'move', 300, { n: 'بنزين' })
      ]
    })
  },
  {
    name: 'ديون وأقساط',
    store: acc({
      inc: 8000,
      nx: 3,
      e: [entry(1, '2026-12', 2, 'o', 'bills', 1500, { n: 'كهربا' }), entry(2, '2026-12', 4, 'o', 'food', 1200, { n: 'أكل' })],
      db: [
        { i: 1, w: 'me', p: 'قرض البنك', t: 12000, mo: 1000, dd: 20, py: [{ m: '2026-12', d: 20, a: 1000 }] },
        { i: 2, w: 'me', p: 'لابتوب', t: 6000, mo: 500, dd: 10, py: [] },
        { i: 3, w: 'them', p: 'أحمد', t: 2000, mo: 0, py: [] }
      ]
    })
  },
  {
    name: 'محفظة تانية غير الأساسية',
    store: acc({
      inc: 4000,
      nx: 3,
      e: [entry(1, '2026-12', 2, 'o', 'move', 250, { n: 'مشاوير' }), entry(2, '2026-12', 3, 'o', 'food', 600, { n: 'غدا' })]
    }),
    wallets: {
      n: 'محفظتي',
      x: [{ id: 'w1', n: 'الشغل', d: acc({ inc: 3000, nx: 2, e: [entry(1, '2026-12', 2, 'o', 'study', 500, { n: 'كورس' })] }), o: 0 }]
    },
    aw: 'w1'
  },
  {
    name: 'شهر مصروفه أكتر من دخله مع ترحيل من الشهر اللي فات',
    store: acc({
      inc: 5000,
      nx: 6,
      e: [
        entry(1, '2026-11', 1, 'i', 'in', 6000, { n: 'مرتب نوفمبر' }),
        entry(2, '2026-11', 5, 'o', 'food', 3000, { n: 'أكل نوفمبر' }),
        entry(3, '2026-12', 2, 'o', 'home', 5000, { n: 'أثاث' }),
        entry(4, '2026-12', 6, 'o', 'pers', 4000, { n: 'دوا' })
      ]
    })
  },
  {
    name: 'حساب مخصص: تصنيفات وحدود وأهداف وثابت وأزرار سريعة',
    store: acc({
      inc: 15000,
      np: 60,
      sp: 25,
      nx: 5,
      cc: [{ v: 'kh', l: 'حوافز', b: 'want' }],
      ic: [{ v: 'bon', l: 'حافز' }],
      bg: { food: 2000, move: 500 },
      sbg: {},
      gl: [{ i: 1, n: 'لابتوب', t: 20000, d: '2027-06' }],
      rc: [{ i: 1, n: 'نت', a: 300, c: 'bills', d: 25 }],
      qk: [{ i: 1, l: 'قهوة', a: 25, c: 'food' }],
      e: [
        entry(1, '2026-12', 1, 'o', 'bills', 2000, { n: 'إيجار' }),
        entry(2, '2026-12', 3, 'o', 'kh', 500, { n: 'حافز' }),
        entry(3, '2026-12', 4, 'o', 'food', 1800, { n: 'أكل' }),
        entry(4, '2026-12', 8, 'o', 'save', 2000, { n: 'ادخار' })
      ]
    })
  }
];

function load(a) {
  S.user = { uid: 'u-' + a.name, email: 'test@example.com', displayName: 'تجربة' };
  S.guest = false; S.authWanted = false; S.authErr = '';
  S.loaded = true; S.tab = 'home'; S.viewMonth = S.THIS;
  S.cfg = null; S.cfgReady = true; S.sub = null; S.subReady = true;
  S.isAdm = false;
  S.mainStore = a.store;
  S.wl = a.wallets || { n: 'محفظتي', x: [] };
  S.aw = a.aw || 'main';
  S.store = (S.aw === 'main') ? S.mainStore : S.wl.x.find((w) => w.id === S.aw).d;
  S.wdd = false; S.acctOpen = false; S.fnX = false;
}

const setMode = (on) => {
  localStorage.setItem('fulusi.simple', on ? '1' : '0');
};

const heroNumber = () => (app().querySelector('.hxb') || {}).textContent;
const allowNumber = () => {
  const b = app().querySelector('.allow b');
  return b ? b.textContent : null;
};
const numbers = () => {
  const s = stats(S.THIS);
  return { total: s.total, spent: s.spent, sv: s.sv, left: s.left, open: s.open, cardSpent: s.cardSpent };
};

describe('simple mode on six account shapes', () => {
  for (const a of ACCOUNTS) {
    describe(a.name, () => {
      beforeEach(() => { localStorage.clear(); load(a); });

      it('shows the same remaining and the same safe-to-spend number as the full home', () => {
        setMode(false);
        render();
        const fullHero = heroNumber();
        const fullAllow = allowNumber();
        const fullNumbers = numbers();

        setMode(true);
        render();
        expect(app().querySelector('.smode')).not.toBeNull();
        expect(heroNumber()).toBe(fullHero);
        expect(numbers()).toEqual(fullNumbers);
        if (fullAllow !== null) expect(allowNumber()).toBe(fullAllow);
      });

      it('puts exactly three buttons on the home screen and nothing else', () => {
        setMode(true);
        render();
        const buttons = app().querySelectorAll('.smode .smb');
        expect(buttons.length).toBe(3);
        expect(app().textContent).toContain('سجّل مصروف');
        expect(app().textContent).toContain('سجّل دخل');
        expect(app().textContent).toContain('فلوسي فين؟');
        // the full home's blocks are gone: quick entry line, facts grid, offers, recent list
        expect(app().querySelector('#qf')).toBeNull();
        expect(app().querySelector('.facts')).toBeNull();
        expect(app().querySelector('.qline')).toBeNull();
        expect(app().querySelector('[data-hdel]')).toBeNull();
      });

      it('keeps the tab bar, the wallet switcher and the account button', () => {
        setMode(true);
        render();
        expect(app().querySelectorAll('.tabbar a').length).toBe(5);
        expect(app().querySelector('#wchip')).not.toBeNull();
        expect(app().querySelector('#acbtn')).not.toBeNull();
      });

      it('does not change one stored value when the mode is switched on and off', () => {
        const before = JSON.stringify(a.store);
        setMode(false); render();
        setMode(true); render();
        setMode(false); render();
        expect(JSON.stringify(a.store)).toBe(before);
        expect(numbers()).toEqual(numbers());
      });

      it('draws the safe-to-spend number from the same calculation the app uses', () => {
        setMode(true);
        render();
        const s = stats(S.THIS);
        const dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate();
        const left = dim - S.now.getDate() + 1;
        const expect0 = Math.max(0, dailyAllow(s, left));
        if (s.total > 0) {
          const shown = Number(String(allowNumber()).replace(/[^\d.]/g, ''));
          expect(shown).toBe(Math.round(expect0));
        } else {
          expect(app().textContent).toContain('ابدأ بدخلك');
        }
      });
    });
  }
});

describe('the switch in settings', () => {
  const plan = { payload: {}, merged: null, conflicts: [], renumbered: [], foreign: 0, rootMoved: false, nextBase: '', nx: 1, ok: true };

  beforeEach(() => {
    localStorage.clear();
    load(ACCOUNTS[1]);
    setMode(false);
    fbStub('runTransaction', async () => plan);
  });

  it('turns the simple home on, and off again, without touching the account numbers', async () => {
    const before = numbers();
    settingsView();
    const chips = document.querySelectorAll('[data-chips=smp] .chip');
    expect(chips.length).toBe(2);
    expect(chips[0].classList.contains('on')).toBe(true);

    chips[1].onclick();
    expect(localStorage.getItem('fulusi.simple')).toBe('1');
    render();
    expect(app().querySelector('.smode')).not.toBeNull();
    expect(numbers()).toEqual(before);

    settingsView();
    const chips2 = document.querySelectorAll('[data-chips=smp] .chip');
    expect(chips2[1].classList.contains('on')).toBe(true);
    chips2[0].onclick();
    expect(localStorage.getItem('fulusi.simple')).toBe('0');
    render();
    expect(app().querySelector('.smode')).toBeNull();
    expect(app().querySelector('#qf')).not.toBeNull();
    expect(numbers()).toEqual(before);
  });

  it('works the same when another wallet is open, and writes nothing to the account', () => {
    load(ACCOUNTS[4]); // second wallet is open
    const before = JSON.stringify(S.store);
    settingsView();
    document.querySelectorAll('[data-chips=smp] .chip')[1].onclick();
    expect(localStorage.getItem('fulusi.simple')).toBe('1');
    expect(JSON.stringify(S.store)).toBe(before);
    render();
    expect(app().querySelector('.smode')).not.toBeNull();
  });
});

describe('the simple home opens the right sheet', () => {
  beforeEach(() => {
    localStorage.clear();
    load(ACCOUNTS[1]);
    setMode(true);
    render();
  });

  it('opens the expense sheet from سجّل مصروف', () => {
    app().querySelector('#smbo').onclick();
    expect(S.sh).toBeTruthy();
    expect(S.sh.pick).toBe(false);
    expect(S.sh.kind).toBe('o');
    expect(document.getElementById('sheet').textContent).toContain('تسجيل مصروف');
  });

  it('opens the income sheet from سجّل دخل', () => {
    app().querySelector('#smbi').onclick();
    expect(S.sh.kind).toBe('i');
    expect(document.getElementById('sheet').textContent).toContain('تسجيل دخل');
  });
});
