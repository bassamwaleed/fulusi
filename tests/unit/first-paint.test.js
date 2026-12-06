// Two first-paint defects: the subscription gate was painted after the hero
// (the gate state arrived one render late), and signing out landed on the
// create-account screen with whatever error was left over.
import { describe, it, expect, beforeAll } from 'vitest';

let S, render, EMPTY;

beforeAll(async () => {
  document.body.innerHTML = '<div id="app"></div>';
  localStorage.clear();
  ({ S } = await import('../../src/state.js'));
  ({ EMPTY } = await import('../../src/state.js'));
  ({ render } = await import('../../src/core/render.js'));
});

const app = () => document.getElementById('app');
const signedIn = () => {
  S.user = { uid: 'u1', email: 'a@b.c' };
  S.guest = false; S.authWanted = false; S.authErr = '';
  S.loaded = true; S.tab = 'home';
  S.store = EMPTY(); S.mainStore = EMPTY();
  S.wl = { n: 'محفظتي', x: [] }; S.aw = 'main';
};

describe('first paint with the subscription gate on', () => {
  it('paints the loader, not the hero, until the gate state is known', () => {
    signedIn();
    S.cfg = { sub: true, trial: 14 }; S.cfgReady = false;
    S.sub = { plan: 'trial', start: Date.now() - 40 * 864e5, ext: 0 }; S.subReady = false;
    render();
    expect(app().querySelector('.boot')).not.toBeNull();
    expect(app().querySelector('.hx')).toBeNull();
  });

  it('paints the gate and the hero in the same frame once the state is known', () => {
    signedIn();
    S.cfg = { sub: true, trial: 14 }; S.cfgReady = true;
    S.sub = { plan: 'trial', start: Date.now() - 40 * 864e5, ext: 0 }; S.subReady = true;
    render();
    expect(app().querySelector('.boot')).toBeNull();
    expect(app().querySelector('.hx')).not.toBeNull();
    const banner = app().querySelector('.banner');
    expect(banner).not.toBeNull();
    expect(banner.textContent).toContain('التجربة المجانية خلصت');
    // The gate sits above the hero in document order.
    const gateAt = app().innerHTML.indexOf('التجربة المجانية خلصت');
    const heroAt = app().innerHTML.indexOf('class="hx"');
    expect(gateAt).toBeGreaterThan(-1);
    expect(gateAt).toBeLessThan(heroAt);
  });

  it('does not wait at all when the subscription feature is off', () => {
    signedIn();
    S.cfg = null; S.cfgReady = true; S.sub = null; S.subReady = true;
    render();
    expect(app().querySelector('.boot')).toBeNull();
    expect(app().querySelector('.hx')).not.toBeNull();
    expect(app().querySelector('.banner')).toBeNull();
  });
});

describe('sign out lands on the sign-in screen', () => {
  it('shows the email form, not the create-account screen, with no stale error', () => {
    S.user = null; S.guest = true; S.authWanted = false;
    S.authErr = 'الإيميل أو كلمة السر غلط.';
    localStorage.setItem('fulusi.signin', '1');
    render();
    expect(app().querySelector('#em')).not.toBeNull();
    expect(app().querySelector('#qf')).toBeNull();
    expect(app().querySelector('#aerr').textContent).toBe('');
    expect(localStorage.getItem('fulusi.signin')).toBeNull();
  });

  // Account wall (manager's decision): a plain visit is no longer left on the guest screen.
  it('leaves a plain visit on the sign-up screen, with no guest escape', () => {
    S.user = null; S.guest = true; S.authWanted = false; S.authErr = '';
    render();
    expect(app().querySelector('#em')).not.toBeNull();
    expect(app().querySelector('#qf')).toBeNull();
    expect(/من غير حساب/.test(app().innerHTML)).toBe(false);
  });
});
