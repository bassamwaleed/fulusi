// The CSV export: the statement column repeated the category that the category
// column already carries, and it carried HTML-escaped text into the spreadsheet.
import { describe, it, expect, beforeEach } from 'vitest';
import { S } from '../../src/state.js';
import { csvStatement } from '../../src/core/reports.js';
import { catLabel } from '../../src/core/config.js';

beforeEach(() => {
  S.store = { ic: [{ v: 'ix1', l: 'مرتب' }], sc: [{ i: 77, c: 'food', l: 'سوبر ماركت', g: '' }] };
});

describe('csvStatement: the البيان column', () => {
  it('does not repeat the category when the row has no note', () => {
    const x = { i: 1, k: 'o', c: 'food', a: 50, d: 3, m: '2026-12' };
    expect(catLabel('food')).toBeTruthy();
    expect(csvStatement(x)).toBe('');
    expect(csvStatement(x)).not.toContain(catLabel('food'));
  });

  it('carries the note alone, without the category in front of it', () => {
    const x = { i: 2, k: 'o', c: 'food', a: 50, d: 3, m: '2026-12', n: 'غاز' };
    expect(csvStatement(x)).toBe('غاز');
  });

  it('keeps the sub-category and the note, in that order', () => {
    const x = { i: 3, k: 'o', c: 'food', a: 50, d: 3, m: '2026-12', n: 'طلبات', s: 77 };
    expect(csvStatement(x)).toBe('سوبر ماركت · طلبات');
  });

  it('keeps the income source, which the category column does not show', () => {
    const x = { i: 4, k: 'i', c: 'ix1', a: 9000, d: 1, m: '2026-12', n: 'شهر 12' };
    expect(csvStatement(x)).toBe('مرتب · شهر 12');
  });

  it('writes plain text, not HTML-escaped text', () => {
    const x = { i: 5, k: 'o', c: 'food', a: 5, d: 3, m: '2026-12', n: 'خضار & فاكهة <طازة>' };
    expect(csvStatement(x)).toBe('خضار & فاكهة <طازة>');
    expect(csvStatement(x)).not.toContain('&amp;');
  });
});
