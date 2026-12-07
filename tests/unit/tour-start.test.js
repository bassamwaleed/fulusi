// «شوف جولة التطبيق» has to start at the first screen. A forced open used to return early when an
// overlay was already in the page, so the button did nothing and the step that was on screen —
// often the last one — stayed put. The dots also grew the active one inside a centred row, so the
// whole row shifted on every step.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

vi.hoisted(() => { document.body.innerHTML = '<div id="app"></div><div id="sheet"></div><div id="toast"></div>'; });
import { S, EMPTY } from '../../src/state.js';
import { fbReset } from '../stubs/firebase.js';
import { TOUR, maybeTour, tourCta } from '../../src/core/ui-shell.js';

vi.mock('../../src/core/render.js', async (importOriginal) => ({ ...(await importOriginal()), render: () => {} }));

const t = () => document.getElementById('tour');
const title = () => t().querySelector('h2').textContent;
const cta = () => t().querySelector('#tgo').textContent;
const on = () => [...t().querySelectorAll('.tr-dots i')].findIndex((d) => d.classList.contains('on'));

beforeEach(() => {
  fbReset();
  localStorage.clear();
  const o = t(); if (o) o.remove();
  S.user = { uid: 'u1', email: 'a@b.c' }; S.store = { ...EMPTY(), num: 'en' }; S.loaded = true;
});

describe('the tour opens on the first screen', () => {
  it('starts at the first step, whatever the flag says', () => {
    localStorage.setItem('fls.tour', '1');
    maybeTour(true);
    expect(title()).toBe(TOUR[0][1]);
    expect(cta()).toBe('التالي');
    expect(on()).toBe(0);
    expect(t().querySelector('.tr-dots').getAttribute('aria-valuenow')).toBe('1');
  });

  it('clears an overlay left on the last step instead of keeping it', () => {
    maybeTour(true);
    for (let i = 1; i < TOUR.length; i++) t().querySelector('#tgo').click();
    expect(title()).toBe(TOUR[TOUR.length - 1][1]);
    expect(cta()).toBe('ابدأ');
    // asked for again while it is still open: it restarts at the top
    maybeTour(true);
    expect(document.querySelectorAll('#tour').length).toBe(1);
    expect(title()).toBe(TOUR[0][1]);
    expect(cta()).toBe('التالي');
    expect(on()).toBe(0);
  });

  it('leaves an open tour alone when it was not asked for', () => {
    maybeTour(true);
    t().querySelector('#tgo').click();
    const before = title();
    maybeTour();
    expect(title()).toBe(before);
  });

  it('walks to the last step and labels its button', () => {
    maybeTour(true);
    for (let i = 1; i < TOUR.length; i++) {
      t().querySelector('#tgo').click();
      expect(on()).toBe(i);
      expect(cta()).toBe(tourCta(i));
      expect(t().querySelector('.tr-dots').getAttribute('aria-valuenow')).toBe(String(i + 1));
    }
    expect(title()).toBe(TOUR[TOUR.length - 1][1]);
    expect(t().querySelectorAll('.tr-dots i[aria-current="step"]').length).toBe(1);
  });

  it('keeps the dot row the same width on every step', () => {
    const app = fs.readFileSync(path.join(process.cwd(), 'src/app.js'), 'utf8');
    const row = app.match(/#tour \.tr-dots\{[^}]*\}/)[0];
    expect(row).toContain('direction:rtl');
    // every dot keeps a fixed slot, so the row does not move as the active one grows
    expect(app).toMatch(/#tour \.tr-dots i\{width:24px/);
    expect(app).toMatch(/#tour \.tr-dots i:before\{[^}]*width:8px/);
    expect(app).toMatch(/#tour \.tr-dots i\.on:before\{width:24px/);
    expect(app).not.toMatch(/#tour \.tr-dots i\.on\{width:24px/);
  });
});
