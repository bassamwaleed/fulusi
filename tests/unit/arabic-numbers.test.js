import { describe, it, expect } from 'vitest';
import { parseQuick } from '../../src/core03.js';

const amt = (t) => { const r = parseQuick(t); return r && r.amt; };

describe('Egyptian numbers he actually types', () => {
  it('reads halves against the last unit', () => {
    expect(amt('ميتين ونص اكل')).toBe(250);
    expect(amt('خمسميه ونص مواصلات')).toBe(550);
    expect(amt('الف ونص ايجار')).toBe(1500);
    expect(amt('خمسين ونص كافيه')).toBe(55);
    expect(amt('مية ونص فطار')).toBe(150);
  });
  it('reads the Egyptian hundred forms', () => {
    expect(amt('خمسميتين مواصلات')).toBe(500);
    expect(amt('تلاتميت اكل')).toBe(300);
    expect(amt('ربعميت فطار')).toBe(400);
    expect(amt('سبعميتين كافيه')).toBe(700);
  });
  it('keeps the forms that already worked', () => {
    expect(amt('تلاتين فطار')).toBe(30);
    expect(amt('مية وعشرين كافيه')).toBe(120);
    expect(amt('الف جنيه ايجار')).toBe(1000);
    expect(amt('٢٥٠ كافيه')).toBe(250);
    expect(amt('250.5 كافيه')).toBe(250.5);
    expect(amt('ميتين اكل')).toBe(200);
  });
});
