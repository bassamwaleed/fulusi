// The weekly card's numbers. The picture is checked by eye; what the picture says is
// checked here: the seven-day window, what counts as spending, and the comparison.
import { describe, it, expect } from 'vitest';
import { weekWindow, weekStats, cardFacts, dayKey, WEEK_DAYS } from '../../src/core/weekly-card.js';

const now = new Date(2026, 11, 7, 15, 30); // Monday 7 December 2026, Cairo evening

const e = (o) => ({ i: 1, k: 'o', c: 'food', a: 100, d: 1, m: '2026-12', ...o });
const labels = { food: 'أكل وشرب', move: 'مواصلات', save: 'ادخار' };
const labelOf = (c) => labels[c] || c;

describe('weekWindow: the last seven days, today included', () => {
  it('starts six days back and ends today', () => {
    const { from, to } = weekWindow(now);
    expect(dayKey(from)).toBe('2026-12-01');
    expect(dayKey(to)).toBe('2026-12-07');
    expect(WEEK_DAYS).toBe(7);
  });

  it('crosses into the previous month without losing a day', () => {
    const { from, to } = weekWindow(new Date(2027, 0, 3, 9, 0));
    expect(dayKey(from)).toBe('2026-12-28');
    expect(dayKey(to)).toBe('2027-01-03');
  });
});

describe('weekStats', () => {
  it('adds only the seven days of the window', () => {
    const s = weekStats([
      e({ a: 100, d: 1 }), // in
      e({ a: 50, d: 7 }), // in, today
      e({ a: 999, d: 20, m: '2026-11' }), // before the window
      e({ a: 999, d: 20 }), // later this month, outside the window
    ], now, labelOf);
    expect(s.spent).toBe(150);
    expect(s.count).toBe(2);
  });

  it('leaves savings out: putting money aside is not spending', () => {
    const s = weekStats([e({ a: 100 }), e({ a: 500, c: 'save' })], now, labelOf);
    expect(s.spent).toBe(100);
    expect(s.top).toEqual({ cat: 'food', label: 'أكل وشرب', amount: 100 });
  });

  it('counts income as neither spending nor a category', () => {
    const s = weekStats([e({ a: 100 }), e({ a: 9000, k: 'i', c: 'in' })], now, labelOf);
    expect(s.spent).toBe(100);
    expect(s.top.cat).toBe('food');
  });

  it('names the top category and the biggest day', () => {
    const s = weekStats([
      e({ a: 40, c: 'food', d: 5 }),
      e({ a: 60, c: 'move', d: 5 }),
      e({ a: 300, c: 'move', d: 6 }),
      e({ a: 20, c: 'food', d: 7 }),
    ], now, labelOf);
    expect(s.top).toEqual({ cat: 'move', label: 'مواصلات', amount: 360 });
    expect(s.big.day).toBe(6);
    expect(s.big.amount).toBe(300);
  });

  it('compares with the seven days before it', () => {
    const s = weekStats([e({ a: 150, d: 7 }), e({ a: 100, d: 30, m: '2026-11' })], now, labelOf);
    expect(s.spent).toBe(150);
    expect(s.prev).toBe(100);
    expect(s.diffPct).toBe(50);
  });

  it('has no comparison when the week before was empty', () => {
    const s = weekStats([e({ a: 150, d: 7 })], now, labelOf);
    expect(s.prev).toBe(0);
    expect(s.diffPct).toBeNull();
  });

  it('survives an empty store', () => {
    const s = weekStats([], now, labelOf);
    expect(s.spent).toBe(0);
    expect(s.top).toBeNull();
    expect(s.big).toBeNull();
    expect(s.days).toHaveLength(7);
    expect(s.days.every((d) => d.v === 0)).toBe(true);
  });
});

describe('cardFacts: what the picture says under the total', () => {
  const facts = (d, left) => cardFacts(d, left);

  it('says the increase as a percentage and keeps the old week as the note', () => {
    const d = weekStats([e({ a: 150, d: 7 }), e({ a: 100, d: 30, m: '2026-11' })], now, labelOf);
    const f = facts(d, 2400)[2];
    expect(f.label).toBe('عن الأسبوع اللي فات');
    expect(f.value).toBe('زيادة 50٪');
    expect(f.sub).toBe('كان 100 ج');
    expect(f.bad).toBe(true);
  });

  it('says the drop in the positive direction, without a minus sign', () => {
    const d = weekStats([e({ a: 50, d: 7 }), e({ a: 200, d: 30, m: '2026-11' })], now, labelOf);
    expect(facts(d, 2400)[2].value).toBe('أقل بـ 75٪');
    expect(facts(d, 2400)[2].bad).toBe(false);
  });

  it('says so plainly when there is nothing to compare', () => {
    const d = weekStats([e({ a: 50, d: 7 })], now, labelOf);
    expect(facts(d, 0)[2].value).toBe('مفيش مقارنة');
  });

  it('carries the remaining money and marks a negative balance', () => {
    const d = weekStats([e({ a: 50, d: 7 })], now, labelOf);
    expect(facts(d, 2400)[3].value).toBe('2,400 ج');
    expect(facts(d, 2400)[3].bad).toBe(false);
    expect(facts(d, -30)[3].bad).toBe(true);
    expect(facts(d, -30)[3].sub).toBe('عدّيت اللي معاك');
  });

  it('shows four numbers, top category first', () => {
    const d = weekStats([e({ a: 50, d: 7 })], now, labelOf);
    const f = facts(d, 0);
    expect(f).toHaveLength(4);
    expect(f[0]).toMatchObject({ label: 'أعلى تصنيف', value: 'أكل وشرب', sub: '50 ج' });
  });
});
