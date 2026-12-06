import { describe, it, expect } from 'vitest';
import { dpld } from '../../src/core02.js';

describe('typed dates', () => {
  it('refuses dates that do not exist', () => {
    expect(dpld('31/02/2026')).toBeNull();
    expect(dpld('32/01/2026')).toBeNull();
    expect(dpld('00/05/2026')).toBeNull();
  });
  it('refuses words and ISO strings it does not accept', () => {
    expect(dpld('الاثنين')).toBeNull();
    expect(dpld('2026-02-03')).toBeNull();
  });
  it('reads the day/month/year form he types', () => {
    expect(dpld('3/2/2026')).toBe('2026-02-03');
    expect(dpld('29/02/2024')).toBe('2024-02-29');
    expect(dpld('1-12-26')).toBe('2026-12-01');
  });
});
