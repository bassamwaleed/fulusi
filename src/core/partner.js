// The subscription notice and the «شريك النجاح» badge.
//
// A subscription that has just become active (lifetime or paid) is announced once on the
// account: a screen says what the user has and what it actually opens, and a key saved on
// users/{uid} remembers that this activation was already shown, so a second device never
// shows it again. The badge belongs to lifetime partners only.
import { S } from '../state.js';
import { esc } from '../lib/format.js';

export const PARTNER = 'شريك النجاح';

// A lifetime partner: the flag that really counts lives on the account (users/{uid}.lt).
export const partnerOn = () => !!((S.store && +S.store.lt > 0) || (S.mainStore && +S.mainStore.lt > 0));

// What the account has right now. A trial is not an activation, so it returns null; a paid
// subscription that ran out is not one either. The key names the activation itself, so a
// renewal (a new `until`) is a new activation and gets its own notice.
export function actOf(store, sub, now) {
  const t = now || Date.now();
  const lt = +((store && store.lt) || 0);
  if (lt > 0) return { kind: 'lt', key: 'lt:' + lt, until: 0 };
  if (!sub || sub.plan !== 'active') return null;
  const until = +sub.until || 0;
  if (until && until <= t) return null;
  return { kind: 'paid', key: 'paid:' + until, until };
}

// The notice is due when an activation exists and its key is not the one already seen.
// It never cuts into a sheet the user is filling or the PIN pad, and the session keeps the
// key it showed so a snapshot landing before the write cannot open it twice (a different
// activation, a new key, still opens it).
export function pendingAct() {
  if (!S.user || !S.loaded) return null;
  if (S.sh || S.lkOn || S.authWanted) return null;
  const a = actOf(S.mainStore, S.sub, Date.now());
  if (!a) return null;
  if (S.actShown === a.key) return null;
  const seen = String((S.mainStore && S.mainStore.subSeen) || '');
  return seen === a.key ? null : a;
}

export function actSeen(key) {
  S.actShown = String(key || '').slice(0, 40);
  S.mainStore = { ...S.mainStore, subSeen: S.actShown };
  if (S.aw === 'main') S.store = S.mainStore;
}

const SEAL = '<svg class="pbs" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle class="pbr" cx="16" cy="16" r="14"/><circle class="pbr pbq" cx="16" cy="16" r="13.1"/><circle class="pbi" cx="16" cy="16" r="10.2"/><path class="pbc" d="M11.1 16.5l3.3 3.3 6.6-7.2"/></svg>';

// A stamped seal, not an emoji: the ring, the dashed edge and the check are drawn from
// currentColor, so the badge takes its colour from the theme in both modes.
export function badgeHtml(size) {
  const s = size === 'xl' ? ' xl' : size === 'lg' ? ' lg' : size === 'md' ? ' md' : '';
  return '<span class="pb' + s + '">' + SEAL + '<span class="pbt">' + PARTNER + '</span></span>';
}

const arDate = (t) => new Date(t).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

// The one-time screen. `feats` is the list the app really opens ([key, name, line]).
export function partnerScreen(act, feats) {
  if (!act) {
    return `<section><p class="eyebrow">اشتراكك</p><h2>مفيش اشتراك مفعّل على حسابك</h2><p class="sub">لما اشتراكك يتفعّل هتلاقي هنا نوعه والمميزات اللي فتحها لك.</p><a class="btn" href="#home" style="display:block;text-align:center;text-decoration:none">ارجع للرئيسية</a></section>`;
  }
  const lt = act.kind === 'lt';
  const list = (feats || []).map(([, l, d]) => `<div class="pbf"><i>✓</i><div>${esc(l)}${d ? `<small>${esc(d)}</small>` : ''}</div></div>`).join('');
  const typeLine = lt ? 'مفعّل على حسابك مدى الحياة، وبيتزامن معاك على أي جهاز تدخل منه.' : (act.until ? 'مفعّل على حسابك لحد ' + arDate(act.until) + '.' : 'مفعّل على حسابك.');
  return `<section class="pbhero">
    ${lt ? badgeHtml('xl') : '<div class="pbmed">✓</div>'}
    <p class="eyebrow">اشتراكك اتفعّل</p>
    <h2>${lt ? 'بقيت شريك نجاح في فلوسي' : 'اشتراكك شغّال على حسابك'}</h2>
    <p class="sub" style="font-size:14px;line-height:1.9">${lt ? 'شكرًا إنك من أول الناس اللي بنوا فلوسي معانا. حسابك بقى من شركاء النجاح، وكل المميزات مفتوحة ليك على طول — من غير دفع ومن غير إعلانات.' : 'شكرًا ليك. كل مميزات فلوسي Pro مفتوحة على حسابك دلوقتي.'}</p>
  </section>
  <div class="card"><p class="eyebrow">نوع اشتراكك</p><b style="font-size:15px">${lt ? 'اشتراك مدى الحياة' : 'اشتراك مدفوع'}</b><div class="sub" style="font-size:13px">${typeLine}</div></div>
  <div class="card"><p class="eyebrow">المميزات المفتوحة على حسابك</p>${list || '<div class="sub" style="font-size:13px">كل حاجة في فلوسي مفتوحة.</div>'}</div>
  ${lt ? '<p class="sub" style="font-size:13px;text-align:center">شارتك ظاهرة جنب اسمك في حسابك وعلى الرئيسية.</p>' : ''}
  <button class="btn big2" id="pbdone" type="button">يلا نبدأ</button>`;
}
