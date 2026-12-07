// Part 2 (account and login): the tour copy is a feature showcase that ends in «ابدأ»,
// «دخلي الشهري» reads the month's recorded income, the auth screen explains the app and puts
// Google first, and the welcome/lifetime screen is remembered per account and per device.
import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TOUR, tourCta, AUTH_TAGLINE } from '../../src/core/ui-shell.js';
import { monthIncomeSummary } from '../../src/core/actions.js';
import { welc, welcLocalSeen, welcLocalMark, welcOnce, clean } from '../../src/core/config.js';

const src = (f) => fs.readFileSync(path.join(process.cwd(), 'src', f), 'utf8');

describe('tour: feature showcase that ends in signup', () => {
  it('has five steps, each with an icon, a title and a pitch', () => {
    expect(TOUR).toHaveLength(5);
    for (const [icon, title, desc] of TOUR) {
      expect(String(icon).length).toBeGreaterThan(1);
      expect(String(title).length).toBeGreaterThan(6);
      expect(String(desc).length).toBeGreaterThan(30);
    }
  });
  it('ends with «ابدأ» and everything before it is «التالي»', () => {
    expect(tourCta(TOUR.length - 1)).toBe('ابدأ');
    expect(tourCta(0)).toBe('التالي');
    expect(tourCta(TOUR.length - 2)).toBe('التالي');
  });
  it('«ابدأ» switches the auth screen to signup instead of only closing', () => {
    const code = src('core/ui-shell.js');
    expect(code).toMatch(/if \(toSignup && !S\.user\) \{ S\.authMode = 'up'/);
    expect(code).toMatch(/last\) done\(true\)/);
  });
});

describe('auth screen: says what the app does and puts Google first', () => {
  it('has a tagline about expenses and income', () => {
    expect(AUTH_TAGLINE).toMatch(/مصروفك/);
    expect(AUTH_TAGLINE).toMatch(/دخلك/);
    expect(AUTH_TAGLINE.length).toBeGreaterThan(40);
  });
  it('renders the Google button above the email form', () => {
    const code = src('core/ui-shell.js');
    const g = code.indexOf('id="gbtn"');
    const f = code.indexOf('<form id="af"');
    expect(g).toBeGreaterThan(0);
    expect(f).toBeGreaterThan(0);
    expect(g).toBeLessThan(f);
    expect(code).toMatch(/جوجل أسهل طريق/);
  });
});

describe('«دخلي الشهري» reads the recorded income', () => {
  const m = '2026-12';
  it('is the recorded income when the user recorded some', () => {
    const store = { inc: 0, sal: null, salm: {}, e: [{ i: 1, a: 5000, m, d: 7, c: 'inc', k: 'i', n: 'مرتب' }] };
    const s = monthIncomeSummary(store, m);
    expect(s.total).toBe(5000);
    expect(s.recorded).toBe(true);
  });
  it('falls back to the fixed income when nothing is recorded', () => {
    const s = monthIncomeSummary({ inc: 7000, sal: null, salm: {}, e: [] }, m);
    expect(s.total).toBe(7000);
    expect(s.recorded).toBe(false);
  });
  it('adds a recorded bonus on top of the fixed income', () => {
    const store = { inc: 7000, sal: null, salm: {}, e: [{ i: 1, a: 800, m, d: 9, c: 'inc', k: 'i', n: 'بونص' }] };
    expect(monthIncomeSummary(store, m).total).toBe(7800);
  });
  it('the settings row shows that figure, not only the static income', () => {
    const code = src('views/panels.js');
    expect(code).toMatch(/monthIncomeSummary\(S\.store, S\.THIS\)/);
    expect(code).toMatch(/incSum\.total > 0 \?/);
    expect(code).toMatch(/دخل الشهر ده من اللي سجلته/);
  });
});

describe('welcome and lifetime offer show once', () => {
  beforeEach(() => { welc.seen = false; localStorage.clear(); });
  it('remembers the account on the device', () => {
    expect(welcLocalSeen('u1')).toBe(false);
    welcLocalMark('u1');
    expect(welcLocalSeen('u1')).toBe(true);
    expect(welcLocalSeen('u2')).toBe(false); // another account on the same device still sees it
  });
  it('a snapshot cannot reset the flag once the screen was shown', () => {
    welcOnce('u1');
    expect(welc.seen).toBe(true);
    expect(clean({ inc: 0, ltSeen: 0 }).ltSeen).toBe(1);
    expect(clean({ inc: 0, ltSeen: 1 }).ltSeen).toBe(1);
  });
  it('the gate checks both the session flag and the device copy', () => {
    const code = src('core/render.js');
    expect(code).toMatch(/!welc\.seen && !welcLocalSeen\(S\.user\.uid\)/);
    expect(code).toMatch(/welcOnce\(S\.user\.uid\)/);
  });
});
