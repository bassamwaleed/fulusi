// The subscription notice and the «شريك النجاح» badge: who gets them, when the notice is due
// exactly once per activation, and that the badge and the screen stay on the theme's colours.
import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { S, EMPTY } from '../../src/state.js';
import { actOf, pendingAct, actSeen, badgeHtml, partnerScreen, partnerOn, PARTNER } from '../../src/core/partner.js';
import { clean, FEATS, subBar } from '../../src/core/config.js';
import { buildUpd } from '../../src/core/actions.js';

const src = (f) => fs.readFileSync(path.join(process.cwd(), 'src', f), 'utf8');
const css = () => src('style.css');
const DAY = 864e5;

const reset = () => {
  S.user = { uid: 'u1', email: 'b@example.com' };
  S.loaded = true;
  S.aw = 'main';
  S.mainStore = EMPTY();
  S.store = S.mainStore;
  S.sub = null;
  S.actShown = '';
  S.sh = null;
  S.lkOn = false;
  S.authWanted = false;
};

describe('which activation the account has', () => {
  const now = Date.UTC(2026, 11, 7, 12);

  it('reads a lifetime account first, even when a paid subscription sits beside it', () => {
    const a = actOf({ lt: 1700000000000 }, { plan: 'active', until: now + DAY }, now);
    expect(a.kind).toBe('lt');
    expect(a.key).toBe('lt:1700000000000');
  });

  it('reads a paid subscription that still has time on it', () => {
    const a = actOf({}, { plan: 'active', until: now + 20 * DAY }, now);
    expect(a).toEqual({ kind: 'paid', key: 'paid:' + (now + 20 * DAY), until: now + 20 * DAY });
  });

  it('treats an open-ended paid plan (no end date) as active', () => {
    expect(actOf({}, { plan: 'active', until: 0 }, now).key).toBe('paid:0');
  });

  it('says nothing for a trial, a free plan, or a subscription that ran out', () => {
    expect(actOf({}, { plan: 'trial', start: now - DAY }, now)).toBeNull();
    expect(actOf({}, { plan: 'free' }, now)).toBeNull();
    expect(actOf({}, { plan: 'active', until: now - DAY }, now)).toBeNull();
    expect(actOf({}, null, now)).toBeNull();
    expect(actOf(null, null, now)).toBeNull();
  });
});

describe('the notice is due once per activation', () => {
  const now = Date.now();

  beforeEach(reset);

  it('is due on a lifetime account that has not seen it', () => {
    S.mainStore = { ...EMPTY(), lt: 1700000000000 };
    S.store = S.mainStore;
    expect(pendingAct().key).toBe('lt:1700000000000');
  });

  it('is due for a paid subscription', () => {
    S.sub = { plan: 'active', until: now + 30 * DAY };
    expect(pendingAct().kind).toBe('paid');
  });

  it('stays quiet once this activation is recorded on the account', () => {
    S.mainStore = { ...EMPTY(), lt: 1700000000000, subSeen: 'lt:1700000000000' };
    S.store = S.mainStore;
    expect(pendingAct()).toBeNull();
  });

  it('comes back for a new activation, so a renewal gets its own notice', () => {
    S.sub = { plan: 'active', until: now + 30 * DAY };
    actSeen(pendingAct().key);
    expect(pendingAct()).toBeNull();
    S.sub = { plan: 'active', until: now + 60 * DAY };
    expect(pendingAct().key).toBe('paid:' + (now + 60 * DAY));
  });

  it('is marked on the account, not on the device', () => {
    S.mainStore = { ...EMPTY(), lt: 1700000000000 };
    S.store = S.mainStore;
    const k = pendingAct().key;
    actSeen(k);
    expect(S.mainStore.subSeen).toBe(k);
    expect(pendingAct()).toBeNull();
    // the same account on another device reads the key back from the server copy
    S.actShown = '';
    S.mainStore = clean({ ...S.mainStore, subSeen: k });
    S.store = S.mainStore;
    expect(pendingAct()).toBeNull();
    // and the key rides along with the next write of the user document
    expect(buildUpd(['main']).subSeen).toBe(k);
  });

  it('never cuts into a sheet the user is filling, or the PIN pad', () => {
    S.mainStore = { ...EMPTY(), lt: 1700000000000 };
    S.store = S.mainStore;
    S.sh = { kind: 'o' };
    expect(pendingAct()).toBeNull();
    S.sh = null;
    S.lkOn = true;
    expect(pendingAct()).toBeNull();
  });

  it('waits for the account and the data to be there', () => {
    S.mainStore = { ...EMPTY(), lt: 1700000000000 };
    S.store = S.mainStore;
    S.user = null;
    expect(pendingAct()).toBeNull();
    S.user = { uid: 'u1' };
    S.loaded = false;
    expect(pendingAct()).toBeNull();
  });

  it('keeps the flag through a clean() of the user document', () => {
    expect(clean({ subSeen: 'lt:1700000000000' }).subSeen).toBe('lt:1700000000000');
    expect(clean({ subSeen: 'x'.repeat(80) }).subSeen.length).toBe(40);
    expect(clean({}).subSeen).toBe('');
    expect(clean({ subSeen: 12 }).subSeen).toBe('');
  });
});

describe('the badge is a seal, not an emoji', () => {
  it('draws a stamped mark with the partner name and a readable label', () => {
    const html = badgeHtml();
    expect(html).toContain(PARTNER);
    expect(html).toContain('class="pb"');
    expect(html).toContain('<svg');
    expect(html).toContain('class="pbr"');
    expect(html).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('has a size for the account line, the hero and the notice', () => {
    expect(badgeHtml('md')).toContain('class="pb md"');
    expect(badgeHtml('lg')).toContain('class="pb lg"');
    expect(badgeHtml('xl')).toContain('class="pb xl"');
  });

  it('takes every colour from the theme, so it reads in the light and the dark', () => {
    expect(badgeHtml()).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    const c = css();
    expect(c).toMatch(/\.pb\{[^}]*background:var\(--tealbg\);color:var\(--teald\)/);
    expect(c).toMatch(/\.pb \.pbr\{fill:none;stroke:currentColor/);
    expect(c).toMatch(/\.pb \.pbc\{fill:none;stroke:currentColor/);
  });

  it('stays inside a 375px screen: it shrinks its own label instead of pushing the row', () => {
    const c = css();
    expect(c).toMatch(/\.pb\{[^}]*white-space:nowrap;max-width:100%/);
    expect(c).toMatch(/\.pb \.pbt\{overflow:hidden;text-overflow:ellipsis\}/);
  });

  it('leaves no plan countdown above the seal for a partner', () => {
    reset();
    S.cfg = { sub: true };
    S.sub = { plan: 'active', until: Date.now() + 20 * DAY };
    expect(subBar()).not.toBe('');
    S.mainStore = { ...EMPTY(), lt: 1 };
    S.store = S.mainStore;
    expect(subBar()).toBe('');
  });

  it('only appears for a lifetime partner', () => {
    reset();
    expect(partnerOn()).toBe(false);
    S.mainStore = { ...EMPTY(), lt: 1700000000000 };
    expect(partnerOn()).toBe(true);
    S.mainStore = EMPTY();
    S.sub = { plan: 'active', until: Date.now() + 30 * DAY };
    expect(partnerOn()).toBe(false);
  });
});

describe('the notice screen', () => {
  const now = Date.now();

  it('names the lifetime subscription, its features and says thank you', () => {
    const html = partnerScreen({ kind: 'lt', key: 'lt:1', until: 0 }, FEATS);
    expect(html).toContain('اشتراك مدى الحياة');
    expect(html).toContain(PARTNER);
    expect(html).toContain('شكرًا');
    for (const [, l] of FEATS) expect(html).toContain(l);
    expect(html).toContain('id="pbdone"');
  });

  it('names a paid subscription and the day it runs to, in Latin digits', () => {
    const html = partnerScreen({ kind: 'paid', key: 'paid:1', until: now + 30 * DAY }, FEATS);
    expect(html).toContain('اشتراك مدفوع');
    expect(html).toContain('مفعّل على حسابك لحد');
    expect(html).not.toMatch(/[٠-٩]/);
    expect(html).not.toContain(PARTNER);
  });

  it('has no fixed colours, so the dark screen is the same screen', () => {
    for (const a of [{ kind: 'lt', key: 'lt:1', until: 0 }, { kind: 'paid', key: 'paid:1', until: now + DAY }]) {
      expect(partnerScreen(a, FEATS)).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    }
    expect(partnerScreen(null, FEATS)).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it('says plainly when there is nothing to show', () => {
    expect(partnerScreen(null, FEATS)).toContain('مفيش اشتراك مفعّل');
  });
});

describe('the notice and the badge are wired into the app', () => {
  it('asks for the notice on every paint and routes to its screen', () => {
    const code = src('core/render.js');
    expect(code).toMatch(/const act = pendingAct\(\)/);
    expect(code).toMatch(/actSeen\(act\.key\);\s*commit\(\['main'\]\)/);
    expect(code).toMatch(/S\.tab !== 'partner'\) \{ location\.hash = '#partner'; return; \}/);
    expect(code).toMatch(/S\.tab === 'partner'\) partnerView\(\)/);
  });

  it('shows the seal next to the account name and on the home hero', () => {
    const code = src('core/ui-shell.js');
    expect(code).toMatch(/class="acr acwho"/);
    expect(code).toMatch(/\$\{partnerOn\(\) \? `<div class="acpb">\$\{badgeHtml\('sm'\)\}<\/div>` : ''\}/);
    expect(code).toMatch(/const lifeBadge = partnerOn\(\) \? badgeHtml\('md'\) : ''/);
  });

  it('gives the wallet name less room so the seal never overlaps it', () => {
    expect(src('core/ui-shell.js')).toMatch(/const heroCls = 'hx' \+ \(partnerOn\(\) \? ' pb-on' : ''\)/);
    expect(css()).toMatch(/\.hx\.pb-on \.hxp\{max-width:118px\}/);
    expect(css()).toMatch(/\.pb\{display:inline-flex;flex:none/);
  });

  it('keeps the badge on the settings screen', () => {
    expect(src('views/panels.js')).toMatch(/\$\{partnerOn\(\) \? `<div style="margin:2px 0 8px">\$\{badgeHtml\('md'\)\}<\/div>` : ''\}/);
  });

  it('gives the partner his own Pro screen instead of selling him what he has', () => {
    const code = src('core/config.js');
    const i = code.indexOf('if (lifeOn() && !(S.pvAs && S.isAdm)) {');
    expect(i).toBeGreaterThan(0);
    const branch = code.slice(i, code.indexOf('const a = acc();', i));
    expect(branch).toContain('أنت شريك نجاح في فلوسي');
    expect(branch).toContain('badgeHtml(\'lg\')');
    expect(branch).toContain('return;');
    expect(branch).not.toContain('probuy');
  });

  it('marks the notice as seen through the same document the account syncs', () => {
    expect(src('core/partner.js')).toMatch(/S\.actShown = String\(key \|\| ''\)\.slice\(0, 40\)/);
    expect(src('core/partner.js')).toMatch(/S\.mainStore = \{ \.\.\.S\.mainStore, subSeen: S\.actShown \}/);
    expect(src('core/config.js')).toMatch(/s\.subSeen = typeof p\.subSeen === 'string' \? p\.subSeen\.slice\(0, 40\) : ''/);
  });
});
