// Finding #4: "صرفت 50 أكل امبارح" recorded the amount and category but always dated it today,
// because the time words were in the parser's skip list and thrown away.
import { describe, it, expect } from 'vitest';
import { parseQuick, parseAll, backOf } from '../../src/core/ui-shell.js';
import { entryDate } from '../../src/core/entries.js';

describe('backOf', () => {
  it('reads yesterday', () => {
    expect(backOf('صرفت 50 أكل امبارح')).toBe(1);
    expect(backOf('صرفت 50 اكل امس')).toBe(1);
  });

  it('reads the day before yesterday', () => {
    expect(backOf('صرفت 50 أكل أول أمس')).toBe(2);
    expect(backOf('صرفت 50 أكل اول امس')).toBe(2);
  });

  it('is zero when nothing says otherwise', () => {
    expect(backOf('صرفت 50 أكل')).toBe(0);
    expect(backOf('صرفت 50 النهارده')).toBe(0);
  });
});

describe('the parser carries the day through', () => {
  it('yesterday is attached to the parsed entry', () => {
    expect(parseQuick('صرفت 50 أكل امبارح')).toMatchObject({ kind: 'o', cat: 'food', amt: 50, back: 1 });
  });

  it('every entry in a multi-entry phrase gets it', () => {
    const r = parseAll('صرفت 50 أكل و 30 مواصلات امبارح');
    expect(r.list.length).toBeGreaterThan(1);
    r.list.forEach((x) => expect(x.back).toBe(1));
  });

  it('a phrase with no amount keeps the day too', () => {
    expect(parseAll('أكل امبارح').needAmt.back).toBe(1);
  });
});

describe('entryDate', () => {
  const now = new Date(2026, 11, 6);   // 6 December 2026

  it('keeps today for back = 0', () => {
    expect(entryDate(0, now)).toMatchObject({ m: '2026-12', d: 6 });
  });

  it('gives yesterday', () => {
    expect(entryDate(1, now)).toMatchObject({ m: '2026-12', d: 5 });
  });

  it('rolls into the previous month on the 1st', () => {
    expect(entryDate(1, new Date(2026, 11, 1))).toMatchObject({ m: '2026-11', d: 30 });
  });

  it('rolls into the previous year on 1 January', () => {
    expect(entryDate(1, new Date(2026, 0, 1))).toMatchObject({ m: '2025-12', d: 31 });
  });
});
