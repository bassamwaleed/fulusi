// The manager's finding #1: the fixed monthly income in settings was added on top of the
// salary entries, so December showed 25,000 instead of 12,500. incOfMonth is the single
// place that decides whether the fixed number still applies to a given month.
import { describe, it, expect } from 'vitest';
import { incOfMonth } from '../../src/core/actions.js';

const store = (o) => ({ inc: 12500, sal: null, salm: {}, e: [], ...o });

describe('incOfMonth', () => {
  it('counts the fixed income for a month with no salary at all', () => {
    expect(incOfMonth(store({}), '2026-12')).toBe(12500);
  });

  it('does not add the fixed income to a month confirmed by a salary entry (the doubled December)', () => {
    const s = store({ salm: { '2026-12': { st: 'ok', a: 12500 } } });
    expect(incOfMonth(s, '2026-12')).toBe(0);
  });

  it('does not add it for months after the salary started, confirmed or not yet', () => {
    const s = store({ sal: { a: 12500, d: 1, fa: 0, sm: '2026-11' }, salm: { '2026-11': { st: 'ok', a: 12500 } } });
    expect(incOfMonth(s, '2026-11')).toBe(0);
    expect(incOfMonth(s, '2026-12')).toBe(0);
    expect(incOfMonth(s, '2027-01')).toBe(0);
  });

  it('keeps the fixed income for months before the salary started', () => {
    const s = store({ sal: { a: 12500, d: 1, fa: 0, sm: '2026-11' } });
    expect(incOfMonth(s, '2026-10')).toBe(12500);
  });

  it('still suppresses a confirmed month after the salary feature is switched off', () => {
    const s = store({ sal: null, salm: { '2026-11': { st: 'ok', a: 12000 } } });
    expect(incOfMonth(s, '2026-11')).toBe(0);
    expect(incOfMonth(s, '2026-12')).toBe(12500);
  });

  it('survives a broken salary state with no start month', () => {
    const s = store({ sal: { a: 12500, d: 1, fa: 0, sm: '' }, salm: { '2026-12': { st: 'ok', a: 12500 } } });
    expect(incOfMonth(s, '2026-12')).toBe(0);
    expect(incOfMonth(s, '2026-10')).toBe(12500);
  });

  it('treats a skipped month as no salary, so no fixed income either', () => {
    const s = store({ sal: { a: 12500, d: 1, fa: 0, sm: '2026-10' }, salm: { '2026-11': { st: 'skip' } } });
    expect(incOfMonth(s, '2026-11')).toBe(0);
  });
});

// The same rule through the real report function, on the exact state the manager saw:
// a 12,500 setting plus a confirmed 12,500 salary entry in December.
import { S } from '../../src/state.js';
import { stats } from '../../src/core/actions.js';

describe('stats() income for December', () => {
  // The manager's walkthrough on the live preview: settings income 12,500, then from home
  // "دخل 12500 راتب" which records an income entry noted "مرتب". Total stayed 25,000.
  it('a recorded salary entry replaces the fixed income (settings 12,500 + entry 12,500 = 12,500)', () => {
    S.store = {
      inc: 12500, sal: null, salm: {}, ro: true,
      e: [{ i: 1, m: '2026-12', d: 6, k: 'i', c: 'in', a: 12500, n: 'مرتب' }],
    };
    const s = stats('2026-12');
    expect(s.total).toBe(12500);
    expect(s.left).toBe(12500);
  });

  it('a bonus entry still adds on top of the fixed income', () => {
    S.store = {
      inc: 12500, sal: null, salm: {}, ro: true,
      e: [{ i: 1, m: '2026-12', d: 6, k: 'i', c: 'in', a: 800, n: 'بونص' }],
    };
    expect(stats('2026-12').total).toBe(13300);
  });

  it('salary entry plus a bonus: fixed income drops out, both entries stay', () => {
    S.store = {
      inc: 12500, sal: null, salm: {}, ro: true,
      e: [
        { i: 1, m: '2026-12', d: 1, k: 'i', c: 'in', a: 12500, n: 'مرتب' },
        { i: 2, m: '2026-12', d: 9, k: 'i', c: 'in', a: 800, n: 'بونص' },
      ],
    };
    expect(stats('2026-12').total).toBe(13300);
  });

  it('reports 12,500 once, not 25,000', () => {
    S.store = {
      inc: 12500, sal: { a: 12500, d: 1, fa: 0, sm: '' }, salm: { '2026-12': { st: 'ok', a: 12500 } },
      ro: true, e: [{ i: 1, m: '2026-12', d: 1, k: 'i', c: 'in', a: 12500, n: 'مرتب ديسمبر' }],
    };
    const s = stats('2026-12');
    expect(s.total).toBe(12500);
    expect(s.left).toBe(12500);
  });

  it('still adds real extra income on top', () => {
    S.store = {
      inc: 12500, sal: { a: 12500, d: 1, fa: 0, sm: '' }, salm: { '2026-12': { st: 'ok', a: 12500 } },
      ro: true, e: [
        { i: 1, m: '2026-12', d: 1, k: 'i', c: 'in', a: 12500, n: 'مرتب ديسمبر' },
        { i: 2, m: '2026-12', d: 4, k: 'i', c: 'in', a: 800, n: 'شغل إضافي' },
      ],
    };
    expect(stats('2026-12').total).toBe(13300);
  });
});
