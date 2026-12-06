// The quick-add / voice parser: the thing that silently turns speech into the
// wrong amount or category.
import { describe, it, expect, beforeEach } from 'vitest';
import { parseQuick, parseAll, guessCat } from '../../src/core/ui-shell.js';

beforeEach(() => { localStorage.clear(); });

describe('parseQuick: one entry', () => {
  it('expense with a transport keyword', () => {
    expect(parseQuick('صرفت 50 مواصلات')).toMatchObject({ kind: 'o', cat: 'move', amt: 50 });
  });

  it('expense with a food keyword', () => {
    expect(parseQuick('دفعت 120 أكل')).toMatchObject({ kind: 'o', cat: 'food', amt: 120 });
  });

  it('bare item and amount', () => {
    expect(parseQuick('قهوة 35')).toMatchObject({ kind: 'o', cat: 'food', amt: 35 });
  });

  it('bills keyword', () => {
    expect(parseQuick('دفعت 300 فاتورة كهرباء')).toMatchObject({ kind: 'o', cat: 'bills', amt: 300 });
  });

  it('income is detected from the verb', () => {
    expect(parseQuick('استلمت 3000 مرتب')).toMatchObject({ kind: 'i', cat: 'in', amt: 3000 });
  });

  it('saving is its own category', () => {
    expect(parseQuick('حولت 500 ادخار')).toMatchObject({ kind: 'o', cat: 'save', amt: 500 });
  });

  it('decimal amounts survive', () => {
    expect(parseQuick('صرفت 12.5 مواصلات').amt).toBe(12.5);
  });

  it('no amount gives the guided error', () => {
    expect(parseQuick('صرفت')).toEqual({ err: 'ما لقيتش مبلغ. اكتب مثلاً: صرفت 50 مواصلات' });
  });

  it('empty input gives the first error', () => {
    expect(parseQuick('')).toEqual({ err: 'اكتب أو اتكلم الأول.' });
  });
});

describe('parseAll: several entries in one line', () => {
  it('splits two amounts into two entries', () => {
    const r = parseAll('50 أكل و 100 مواصلات');
    expect(r.list).toHaveLength(2);
    expect(r.list[0]).toMatchObject({ kind: 'o', cat: 'food', amt: 50, note: '' });
    expect(r.list[1]).toMatchObject({ kind: 'o', cat: 'move', amt: 100, note: '' });
  });

  it('keeps expense and income apart', () => {
    const r = parseAll('صرفت 50 مواصلات واستلمت 2000 مرتب');
    expect(r.list).toHaveLength(2);
    expect(r.list[0]).toMatchObject({ kind: 'o', amt: 50 });
    expect(r.list[1]).toMatchObject({ kind: 'i', amt: 2000 });
  });

  it('three amounts, three categories', () => {
    const r = parseAll('200 اكل 300 مواصلات 400 فواتير');
    expect(r.list.map((x) => [x.amt, x.cat])).toEqual([[200, 'food'], [300, 'move'], [400, 'bills']]);
  });

  it('connector words do not leak into notes', () => {
    expect(parseAll('50 أكل و 100 مواصلات').list.map((x) => x.note)).toEqual(['', '']);
  });
});

describe('guessCat', () => {
  it('names the category of a bare phrase', () => {
    expect(guessCat('تاكسي')).toBe('move');
    expect(guessCat('')).toBe('');
  });
});
