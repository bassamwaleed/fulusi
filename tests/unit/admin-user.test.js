// The admin's account-detail numbers: salary, balance, total spent and the expense log, computed
// from that user's own document and entries. These are the figures the admin reads to check a
// user's account is adding up, so each one is pinned here.
import { describe, it, expect } from 'vitest';
import { userDetail, storesOf, srcBalOf, balanceOf, catName } from '../../src/core/admin-user.js';

const udoc = () => ({
  wn: 'محفظتي',
  inc: 8000,
  sal: { a: 9000, d: 5, fa: 1 },
  fa: [{ i: 1, n: 'كاش', t: 'cash', b: 500 }, { i: 2, n: 'بنك', t: 'bank', b: 1000 }],
  tf: [{ f: 1, t: 2, a: 200 }],
  e: [
    { i: 1, m: '2026-11', d: 3, k: 'i', c: 'in', a: 9000, fa: 1 },
    { i: 2, m: '2026-11', d: 4, k: 'o', c: 'food', a: 150, fa: 1, n: 'غدا' },
    { i: 3, m: '2026-12', d: 1, k: 'o', c: 'move', a: 50, fa: 2 },
    { i: 4, m: '2026-12', d: 2, k: 'o', c: 'save', a: 300, fa: 1 },
    { i: 5, m: '2026-12', d: 3, k: 'o', c: 'custom1', a: 100 }
  ],
  cc: [{ v: 'custom1', l: 'حوافز', b: 'want' }],
  wx: { w1: { n: 'الشغل', d: { fa: [{ i: 9, b: 100 }], e: [{ i: 1, m: '2026-12', d: 5, k: 'o', c: 'food', a: 40, fa: 9 }] } } }
});

describe('one source balance', () => {
  it('adds the opening balance, its entries and the transfers in and out', () => {
    const d = udoc();
    expect(srcBalOf(d.fa[0], d.e, d.tf)).toBe(8850); // 500 + 9000 - 150 - 300 - 200 out
    expect(srcBalOf(d.fa[1], d.e, d.tf)).toBe(1150); // 1000 - 50 + 200 in
  });

  it('ignores an entry with no source, the way the app does', () => {
    const d = udoc();
    const total = balanceOf(storesOf(d, []));
    expect(total).toBe(10060); // 8850 + 1150 + the work wallet's 60
  });
});

describe('the account detail', () => {
  it('takes the salary from the salary setting and the fixed income separately', () => {
    const v = userDetail(udoc(), []);
    expect(v.salary).toEqual({ a: 9000, d: 5 });
    expect(v.inc).toBe(8000);
  });

  it('counts every wallet in the current balance', () => {
    const v = userDetail(udoc(), []);
    expect(v.stores).toBe(2);
    expect(v.balance).toBe(10060);
  });

  it('totals what was spent without counting savings as spending', () => {
    const v = userDetail(udoc(), []);
    expect(v.spent).toBe(340); // 150 + 50 + 100 in the main wallet + 40 in the work wallet
    expect(v.saved).toBe(300);
    expect(v.income).toBe(9000);
  });

  it('counts entries in every wallet', () => {
    expect(userDetail(udoc(), []).count).toBe(6);
  });

  it('lists the expenses newest first with their date, category and wallet', () => {
    const v = userDetail(udoc(), []);
    expect(v.log.map((x) => x.date)).toEqual(['2026-12-05', '2026-12-03', '2026-12-02', '2026-12-01', '2026-11-04']);
    expect(v.log[0].wallet).toBe('الشغل');
    expect(v.log[0].cat).toBe('أكل وشرب');
    expect(v.log[1].cat).toBe('حوافز'); // the user's own category name, not a generic label
    expect(v.log[4].note).toBe('غدا');
    expect(v.last).toBe('2026-12-05');
  });

  it('keeps savings out of the category breakdown', () => {
    const v = userDetail(udoc(), []);
    expect(v.byCat.map((c) => c.c)).toEqual(['food', 'custom1', 'move']);
    expect(v.byCat[0].a).toBe(190); // 150 main + 40 in the work wallet
    expect(Math.round(v.byCat[0].pct)).toBe(56); // 190 of 340
  });
});

describe('an account that moved to the split', () => {
  it('reads the entries subcollection, not the leftover array in the document', () => {
    const d = { ...udoc(), emig: 1, e: [{ i: 99, m: '2026-10', d: 9, k: 'o', c: 'food', a: 9999, fa: 1 }] };
    const v = userDetail(d, [{ i: 1, m: '2026-12', d: 7, k: 'o', c: 'food', a: 25, fa: 1 }]);
    expect(v.spent).toBe(65); // 25 from the subcollection + 40 from the work wallet, no 9999
    expect(v.count).toBe(2);
    expect(v.migrated).toBe(true);
  });

  it('shows an empty account as zero rather than breaking', () => {
    const v = userDetail({ emig: 1 }, []);
    expect(v.balance).toBe(0);
    expect(v.spent).toBe(0);
    expect(v.log).toEqual([]);
    expect(v.salary).toBe(null);
  });
});

describe('category names', () => {
  it('prefers the user own category, then the built-in one, then a fallback', () => {
    expect(catName('custom1', [{ v: 'custom1', l: 'حوافز' }])).toBe('حوافز');
    expect(catName('food', [])).toBe('أكل وشرب');
    expect(catName('weird', [])).toBe('أخرى');
  });
});
