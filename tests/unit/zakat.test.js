// Gold value + zakat estimate. Pure arithmetic on top of stored gram weights,
// which is why it belongs in tests: a wrong nisab or price index is invisible.
import { describe, it, expect, beforeEach } from 'vitest';
import { zakatCalc } from '../../src/lib/gold.js';

const PRICE = { p: { 24: { b: 5000, s: 5100, n: 6 }, 21: { b: 4375, s: 4450, n: 6 }, 18: { b: 3750, s: 3800, n: 6 } }, t: Date.now(), at: new Date().toISOString() };

beforeEach(() => { localStorage.clear(); });

describe('zakatCalc', () => {
  it('waits for prices', () => {
    expect(zakatCalc(null)).toContain('استنى الأسعار تتحمل');
  });

  it('asks for weights when nothing is stored', () => {
    expect(zakatCalc(PRICE)).toContain('اكتب وزن دهبك');
  });

  it('100g of 21k clears the 85g nisab and shows 2.5%', () => {
    localStorage.setItem('fulusi_gg', JSON.stringify({ 21: 100 }));
    const html = zakatCalc(PRICE);
    expect(html).toContain('437,500');           // 100g * 4,375 buy price
    expect(html).toContain('10,938');            // 2.5% of it
    expect(html).toContain('وصلت له');
  });

  it('below the nisab says there is no zakat', () => {
    localStorage.setItem('fulusi_gg', JSON.stringify({ 21: 50 }));
    const html = zakatCalc(PRICE);
    expect(html).toContain('أقل من النصاب');
    expect(html).toContain('35.0');              // grams short of 85
  });

  it('24k is converted to the 21k equivalent', () => {
    localStorage.setItem('fulusi_gg', JSON.stringify({ 24: 100 }));
    expect(zakatCalc(PRICE)).toContain('114.3'); // 100 * 24/21
  });

  it('worn gold is reported as not zakatable', () => {
    localStorage.setItem('fulusi_gg', JSON.stringify({ 21: 100 }));
    localStorage.setItem('fulusi_gk', 'wear');
    expect(zakatCalc(PRICE)).toContain('مفيش زكاة');
  });

  it('always ends with the "estimate, not a fatwa" caveat', () => {
    localStorage.setItem('fulusi_gg', JSON.stringify({ 21: 100 }));
    expect(zakatCalc(PRICE)).toContain('مش فتوى');
  });
});
