// The render pipeline: renderBase and render, the install gate, the back-button layer stack, and the sheet close helpers.
import { S } from '../state.js';
import { ntSnoozeMap, ntSeen, ntGet, ntSet, ntSnooze, evDue, evOn, evHour, evDay } from './notify.js';
import { TODAY, ymd, LOADER, LOADLINES, budgetView, salaryView, homeView } from './entries.js';
import { fmt, esc } from '../lib/format.js';
import { budgetRows, drawSheet, toast, applyTheme, commit, applyDigits, closeSheet, lkShow } from './actions.js';
import { wlAvail, wlMoney } from './reports.js';
import { shell, guessCat, authView, dropGuestData, maybeTour, drawSheet0, welcomeView, partnerView } from './ui-shell.js';
import { pendingAct, actSeen } from './partner.js';
import { $, acc, app, syncCats, refreshClock, lifeOn, proView, lifeView, pushOn, pushOK, lkGet, welc, welcLocalSeen, welcOnce } from './config.js';
export function ntAlerts() {
  const out = [], sn = ntSnoozeMap(), now = Date.now();
  const t0 = new Date(TODAY + 'T12:00:00'); t0.setHours(12, 0, 0, 0);
  const diff = (a, b) => Math.round((a - b) / 86400000);
  const add = (a) => { if (sn[a.id] && sn[a.id] > now) return; out.push(a); };
  for (const x of S.store.db) {
    if (x.ty === 'lump' && x.ld) {
      const rem0 = (+x.t || 0) - (x.py || []).reduce((s2, y) => s2 + (+y.a || 0), 0); if (rem0 <= 0) continue;
      const d0 = diff(new Date(x.ld + 'T12:00:00'), t0), nm0 = String(x.n || x.p || 'دين'), m0 = fmt(rem0);
      if (d0 === 0) add({ id: 'ldue-' + x.i, t: x.w === 'me' ? 'النهارده ميعاد سداد' : 'النهارده ميعاد تستلم فلوسك', b: nm0 + ' · باقي ' + m0, act: 'pay', i: x.i });
      else if (d0 > 0 && d0 <= 3) add({ id: 'lsoon-' + x.i, t: (x.w === 'me' ? 'قبل ميعاد السداد بـ' : 'قبل ميعاد الاستلام بـ') + d0 + ' أيام', b: nm0 + ' · باقي ' + m0, act: 'pay', i: x.i });
      else if (d0 < 0) add({ id: 'llate-' + x.i, t: x.w === 'me' ? 'فات ميعاد سداد' : 'فات ميعاد استلام', b: nm0 + ' · باقي ' + m0 + ' · فات ' + Math.abs(d0) + ' يوم', act: 'pay', i: x.i });
      continue;
    }
    if (!x.mo || !x.dd) continue;
    const rem = (+x.t || 0) - (x.py || []).reduce((s2, y) => s2 + (+y.a || 0), 0);
    if (rem <= 0) continue;
    if ((x.py || []).some((y) => y.m === S.THIS)) continue;
    const due = new Date(t0.getFullYear(), t0.getMonth(), Math.min(28, +x.dd || 1), 12);
    const d = diff(due, t0), money = fmt(Math.min(+x.mo, rem));
    const nm = String(x.n || x.p || 'قسط');
    if (d === 0) add({ id: 'due-' + x.i + '-' + S.THIS, t: x.w === 'me' ? 'النهارده ميعاد قسط' : 'النهارده ميعاد تستلم قسط', b: nm + ' · ' + money, act: 'pay', i: x.i });
    else if (d > 0 && d <= 3) add({ id: 'soon-' + x.i + '-' + S.THIS, t: (x.w === 'me' ? 'قبل القسط بـ' : 'قبل ميعاد استلام القسط بـ') + d + ' أيام', b: nm + ' · ' + money, act: 'pay', i: x.i });
    else if (d < 0) add({ id: 'late-' + x.i + '-' + S.THIS, t: x.w === 'me' ? 'فات ميعاد قسط' : 'فات ميعاد استلام قسط', b: nm + ' · ' + money + ' · فات ' + Math.abs(d) + ' يوم', act: 'pay', i: x.i });
  }
  { const ld = new Date(t0.getFullYear(), t0.getMonth() + 1, 0).getDate(), dn = t0.getDate(), left = ld - dn;
    for (const x of S.store.db) {
      if (x.dd) continue;
      const rem = (+x.t || 0) - (x.py || []).reduce((s2, y) => s2 + (+y.a || 0), 0);
      if (rem <= 0 || (x.py || []).some((y) => y.m === S.THIS)) continue;
      const nm = String(x.n || x.p || 'بند'), money = fmt(x.mo ? Math.min(+x.mo, rem) : rem), mine = x.w === 'me';
      if (dn <= 3) add({ id: 'ms-' + x.i + '-' + S.THIS, t: mine ? 'أول الشهر: عليك دفع' : 'أول الشهر: ليك فلوس', b: nm + ' · ' + money + ' · لسه ما اتسجلش الشهر ده', act: 'pay', i: x.i });
      else if (left <= 3) add({ id: 'me-' + x.i + '-' + S.THIS, t: mine ? 'الشهر بيخلص: عليك دفع' : 'الشهر بيخلص: ليك فلوس', b: nm + ' · ' + money + ' · فاضل ' + (left === 0 ? 'النهارده' : left + ' أيام') + ' ولسه ما اتسجلش', act: 'pay', i: x.i });
    }
  }
  for (const r of budgetRows(S.THIS)) { const bp = Math.round(r.pct); if (bp >= 100) add({ id: 'b-' + S.THIS + '-' + r.c + '-100', t: 'عدّيت الميزانية', b: r.l + ': صرفت ' + fmt(r.used) + ' من ' + fmt(r.lim) + ' (' + bp + '٪)', act: 'none', i: 0 }); else if (bp >= 80) add({ id: 'b-' + S.THIS + '-' + r.c + '-80', t: 'قربت تخلّص الميزانية', b: r.l + ': صرفت ' + fmt(r.used) + ' من ' + fmt(r.lim) + ' (' + bp + '٪)', act: 'none', i: 0 }); }
  for (const w of wlAvail().slice(0, 2)) add({ id: 'wl-' + w.i + '-' + S.THIS, t: 'تقدر تشتري ' + String(w.n || ''), b: 'معاك ' + fmt(wlMoney()) + ' وسعره ' + fmt(w.a), act: 'buy', i: w.i });
  const seen = ntSeen();
  for (const m of S.memOwn) {
    if (!m.t || seen.indexOf(m.id) >= 0) continue;
    const it = S.store.db.find((x) => x.sid && x.sid === m.s);
    if (!it) continue;
    add({ id: 'mem-' + m.id, t: 'حد دخل على ' + String(it.n || it.p || 'بند'), b: String(m.e || m.n || 'عضو جديد'), act: 'mem', i: it.i });
  }
  // The evening nudge lives here so it reaches the التنبيهات screen and the phone through
  // the same path as every other alert, with the same "already shown" bookkeeping.
  if (evDue(new Date(), S.store.e, evOn(), evHour())) add({ id: 'ev-' + evDay(new Date()), t: 'لسه ما سجلتش مصاريف النهارده', b: 'خد دقيقة وسجّلها قبل ما اليوم يخلص.', act: 'log', i: 0 });
  return out;
}

export function ntPushOut() {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted' || !('serviceWorker' in navigator)) return;
    const sent = ntGet('sent', []), al = ntAlerts().filter((a) => sent.indexOf(a.id) < 0);
    if (!al.length) return;
    navigator.serviceWorker.ready.then((r) => { al.slice(0, 3).forEach((a) => { try { r.showNotification(a.t, { body: a.b, tag: a.id, dir: 'rtl', lang: 'ar', data: { url: './#nt' } }); sent.push(a.id); } catch (e) {} }); ntSet('sent', sent.slice(-80)); }).catch(() => {});
  } catch (e) {}
}

export function ntAgo(t) {
  const d = Date.now() - t, m = Math.floor(d / 60000), dt = new Date(t);
  const hm = dt.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo' });
  let r;
  if (m < 1) r = 'الآن'; else if (m < 60) r = m === 1 ? 'منذ دقيقة' : m === 2 ? 'منذ دقيقتين' : m <= 10 ? 'منذ ' + m + ' دقايق' : 'منذ ' + m + ' دقيقة';
  else { const h = Math.floor(m / 60); if (h < 24) r = h === 1 ? 'منذ ساعة' : h === 2 ? 'منذ ساعتين' : h <= 10 ? 'منذ ' + h + ' ساعات' : 'منذ ' + h + ' ساعة'; else { const dd = Math.floor(h / 24); r = dd === 1 ? 'أمس' : dd === 2 ? 'من يومين' : dd <= 10 ? 'منذ ' + dd + ' أيام' : dt.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short', timeZone: 'Africa/Cairo' }); } }
  return r + ' · ' + hm;
}

// The notification ask has three states, and all three need to say something: a browser
// that refused the permission will never show the prompt again, so hiding the card there
// leaves the user with no way to know why nothing arrives.
function ntPermCard() {
  try {
    if (!pushOK()) return '<div class="card"><b style="font-size:15px">التنبيهات مش مدعومة على المتصفح ده</b><p class="sub" style="font-size:13px;margin:6px 0 0">على الآيفون: ضيف فلوسي للشاشة الرئيسية الأول، وبعدها فعّل التنبيهات من هنا.</p></div>';
    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'default';
    if (perm === 'granted') return '<div class="card nok"><b style="font-size:15px">التنبيهات مفعّلة ✓</b><p class="sub" style="font-size:13px;margin:6px 0 0">هنفتكرك بالأقساط، ونقولك لما تقدر تشتري حاجة من قايمتك.</p></div>';
    if (perm === 'denied') return '<div class="card nbad"><b style="font-size:15px">التنبيهات مقفولة من إعدادات المتصفح</b><p class="sub" style="font-size:13px;margin:6px 0 8px">المتصفح مش هيسألك تاني بعد الرفض، فتغيّرها بإيدك:</p><p class="sub" style="font-size:13px;margin:0 0 6px">أندرويد وكروم: دوس على القفل أو أيقونة الإعدادات جنب عنوان الموقع، اختار الإشعارات، واسمح. بعدها اعمل تحديث للصفحة.</p><p class="sub" style="font-size:13px;margin:0">آيفون: إعدادات الجهاز، الإشعارات، فلوسي (أو Safari)، اسمح.</p></div>';
    const busy = !!S.pushBusy;
    return '<div class="card nask"><b>فعّل التنبيهات</b><p class="sub">هنفتكرك بالأقساط ونقولك لما تقدر تشتري حاجة من قايمتك.</p><button class="btn" id="ntpush" type="button"' + (busy ? ' disabled' : '') + '>' + (busy ? 'بنسأل المتصفح...' : 'فعّل') + '</button></div>';
  } catch (e) { return ''; }
}
export function ntView() {
  // The permission can change while the screen is open (the user allows it in the browser
  // settings and comes back). A message written for the old state must not sit under the
  // "التنبيهات مفعّلة" card.
  if (S.pushMsg && typeof Notification !== 'undefined' && S.pushPerm !== Notification.permission) S.pushMsg = '';
  const al = ntAlerts();
  const tsm = ntGet('ts', {}); let tch = false;
  al.forEach((a) => { if (!tsm[a.id]) { tsm[a.id] = Date.now(); tch = true; } });
  if (tch) { const ks = Object.keys(tsm); if (ks.length > 120) ks.sort((x, y) => tsm[x] - tsm[y]).slice(0, ks.length - 120).forEach((k) => delete tsm[k]); ntSet('ts', tsm); }
  shell(`<section><p class="eyebrow">من بياناتك على الجهاز</p><h2>التنبيهات</h2>
  ${al.length ? al.map((a) => `<div class="card debt"><div class="t2"><b>${esc(a.t)}</b></div><small class="sub">${esc(a.b)}</small><small class="ntt">${ntAgo(tsm[a.id] || Date.now())}</small><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${a.act === 'pay' ? `<button class="btn sec" data-ntpay="${a.i}" type="button">سجّل دفعة</button>` : ''}${a.act === 'buy' ? `<button class="btn sec" data-ntbuy="${a.i}" type="button">اشتريته</button>` : ''}${a.act === 'mem' ? `<button class="btn sec" data-ntmem="${a.i}" type="button">شوف اللي دخلوا</button>` : ''}${a.act === 'log' ? `<button class="btn sec" data-ntlog="1" type="button">سجّل مصروف</button>` : ''}<button class="btn ghost" data-ntsn="${a.id}" type="button">أجّله</button></div></div>`).join('')
    : '<div class="warn"><b>مفيش تنبيهات دلوقتي</b><br>هنقولك قبل الأقساط، ولما تقدر تشتري حاجة من قايمتك، ولما حد يدخل على بند متشارك.</div>'}
  ${ntPermCard()}
  ${S.pushMsg ? '<p class="sub" style="font-size:13px;margin:8px 0 0">' + esc(S.pushMsg) + '</p>' : ''}
  <p class="sub" style="font-size:13px">بتتحسب من بياناتك، وبتوصلك كإشعار على الموبايل لو الإشعارات مسموحة.</p></section>`);
  document.querySelectorAll('[data-ntpay]').forEach((b) => b.onclick = () => { const id = +b.dataset.ntpay; location.hash = '#debts'; setTimeout(() => { S.dOpenId = id; S.payOpen = id; S.payKeep = null; S.qsAdd = null; render(); }, 80); });
  document.querySelectorAll('[data-ntmem]').forEach((b) => b.onclick = () => { const id = +b.dataset.ntmem; location.hash = '#debts'; setTimeout(() => { S.dOpenId = id; S.shOpen = 'db:' + id; render(); }, 80); });
  document.querySelectorAll('[data-ntlog]').forEach((b) => b.onclick = () => { location.hash = '#home'; });
  document.querySelectorAll('[data-ntbuy]').forEach((b) => b.onclick = () => { const id = +b.dataset.ntbuy; const it = S.store.wl.find((x) => x.i === id); if (!it) return; S.sh = { kind: 'o', auto: true, cat: guessCat(it.n) || 'other', goal: 0, date: ymd(new Date()), amt: String(it.a), note: String(it.n || '').slice(0, 30), sub: 0, adding: false, nl: '', ng: '', wg: id }; drawSheet(); });
  document.querySelectorAll('[data-ntsn]').forEach((b) => b.onclick = () => { ntSnooze(b.dataset.ntsn, 3); toast('هنفكرك بعد 3 أيام'); render(); });
  // The browser only grants notification permission from a tap, so the ask lives on a button.
  const np1 = $('#ntpush'); if (np1) np1.onclick = () => pushOn();
  const seen = ntSeen(); S.memOwn.forEach((m) => { if (m.id && seen.indexOf(m.id) < 0) seen.push(m.id); }); ntSet('seen', seen);
}

export const gateForce = new URLSearchParams(location.search).get('ig');

export const installedMode = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

export const isIOSUA = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export const isAndroidUA = () => /Android/i.test(navigator.userAgent);

export const effIOS = () => gateForce ? gateForce === 'ios' : isIOSUA();

export const iosTipHidden = () => { try { return localStorage.getItem('fulusi_ios_tip_hide') === '1'; } catch (e) { return false; } };

export const gateNeeded = () => {
  if (installedMode() || gateForce === 'off' || effIOS()) return false;
  if (gateForce === 'android') return true;
  if (!isAndroidUA()) return false;
  try { return localStorage.getItem('fulusi_gate_skip') !== '1'; } catch (e) { return true; }
};

export const GCSS = '<style>.ggate{min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 24px;gap:14px}.ggate h1{margin:0;font-size:30px}.ggate .gsub{max-width:340px;line-height:1.9;font-size:15px;opacity:.85;margin:0}.gsteps{text-align:right;max-width:340px;line-height:2.1;font-size:15px;margin:4px 0;padding-inline-start:22px;background:var(--card,#1d1a17);border-radius:16px;padding-top:14px;padding-bottom:14px;padding-inline-end:22px;width:100%;box-sizing:border-box}.gsteps b{color:var(--acc,#5fbfa8)}.ggate .btn{min-width:220px}.ggate .gnote{font-size:13px;opacity:.6;max-width:320px;line-height:1.8}</style>';

export function gateView() {
  const ios = effIOS();
  const android = gateForce ? gateForce === 'android' : isAndroidUA();
  let steps;
  if (ios) {
    steps = '<ol class="gsteps"><li>افتح اللينك في <b>سفاري</b> (مش كروم، عشان التثبيت).</li><li>دوس زرار <b>المشاركة</b> (أيقونة المربع اللي طالع منها سهم) تحت.</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«إضافة»</b>، وبعدها افتح فلوسي من الأيقونة على شاشتك.</li></ol>';
  } else if (S.installEv) {
    steps = '<button class="btn" id="ginst" type="button">ثبّت التطبيق على موبايلك</button><p class="gnote">هيطلعلك تأكيد من المتصفح: دوس «تثبيت»، وبعدها افتح فلوسي من الأيقونة على شاشتك.</p>';
  } else if (android) {
    steps = '<ol class="gsteps"><li>من كروم، دوس قايمة <b>النقط التلاتة ⁝</b> فوق على اليمين.</li><li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«تثبيت»</b>، وبعدها افتح فلوسي من الأيقونة على شاشتك.</li></ol>';
  } else {
    steps = '<ol class="gsteps"><li>افتح اللينك ده من <b>موبايلك</b>.</li><li>أندرويد (كروم): قايمة <b>النقط التلاتة ⁝</b> ثم <b>«تثبيت التطبيق»</b>.</li><li>آيفون (سفاري): زرار <b>المشاركة</b> ثم <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>';
  }
  app.innerHTML = GCSS + '<div class="ggate"><h1>فلوسي</h1><p class="gsub">خطوة واحدة قبل ما تبدأ: <b>نزّل فلوسي على موبايلك</b>. كده هيفتح من الأيقونة زي أي تطبيق، والإشعارات هتوصلك حتى وهو مقفول.</p>' + steps + '<button class="btn ghost" id="gskip" type="button">كمّل من المتصفح</button></div>';
  const gi = document.getElementById('ginst');
  if (gi && S.installEv) gi.onclick = async () => { try { S.installEv.prompt(); await S.installEv.userChoice; } catch (e) {} S.installEv = null; if (!installedMode()) render(); };
  const gs = document.getElementById('gskip');
  if (gs) gs.onclick = () => { try { localStorage.setItem('fulusi_gate_skip', '1'); } catch (e) {} render(); };
}

// Secondary screens (settings, admin, feedback) are a separate chunk: the first
// paint should not wait for them. First visit loads the chunk and re-renders.
let LISTS = null;
function listView(name) {
  if (LISTS) { LISTS[name](); return; }
  import('../views/lists.js').then((m) => { LISTS = m; render(); }).catch((e) => console.error('LIST_LOAD_FAILED', e));
}

let PANELS = null;
function panel(name) {
  if (PANELS) { PANELS[name](); return; }
  import('../views/panels.js').then((m) => { PANELS = m; render(); }).catch((e) => console.error('PANEL_LOAD_FAILED', e));
}

// Set by the sign-out handler so the next paint lands on the sign-in screen
// instead of the create-account screen, and without an error left over from
// whatever happened before the sign-out.
export const SIGNIN_FLAG = 'fulusi.signin';

// The subscription gate is painted inside the shell, above the hero. Until the
// config and subscription snapshots land, acc() cannot say whether the gate is
// due, so painting the shell now draws the hero first and pushes the gate in on
// a later render. Hold the loader until both are known, with a ceiling so a dead
// snapshot can never keep the app on the loader.
let gateT = 0;
function armGatePaint() {
  if (gateT) return;
  gateT = setTimeout(() => { gateT = 0; S.cfgReady = true; S.subReady = true; try { render(); } catch (e) {} }, 2500);
}

function renderBase() {
  // A locked app paints nothing until the code is entered, so no number can flash on the screen
  // between the boot and the PIN pad.
  if (lkGet() && S.lkOn) { lkShow(); return; }
  if (gateNeeded()) return gateView();
  syncCats(); refreshClock();
  applyTheme();
  if (!S.user && !S.authWanted) { try { if (localStorage.getItem(SIGNIN_FLAG) === '1') { localStorage.removeItem(SIGNIN_FLAG); S.guest = false; S.authWanted = true; S.authMode = 'in'; S.authErr = ''; } } catch (e) {} }
  // Account wall (manager's decision): the app opens on the sign-up screen and there is no
  // guest mode and no "كمّل من غير حساب" escape. Any trial data an older build left on this
  // device is deleted, never merged into the account, so a new account starts empty.
  if (!S.user) { S.sh = null; drawSheet(); authView(); return; }
  dropGuestData();
  if (!S.loaded) { if (!$('.boot')) app.innerHTML = LOADER(LOADLINES[Math.floor(Math.random() * LOADLINES.length)]); return; }
  if (S.user && (!S.cfgReady || !S.subReady)) { if (!$('.boot')) app.innerHTML = LOADER(LOADLINES[Math.floor(Math.random() * LOADLINES.length)]); armGatePaint(); return; }
  if (gateT) { clearTimeout(gateT); gateT = 0; }
  if (S.user && !lifeOn() && !S.store.ltSeen && !S.lifeShown && !welc.seen && !welcLocalSeen(S.user.uid)) { S.lifeShown = true; welcOnce(S.user.uid); S.mainStore = { ...S.mainStore, ltSeen: 1 }; if (S.aw === 'main') S.store = S.mainStore; commit(['main']); if (S.tab !== 'welcome') { location.hash = '#welcome'; return; } }
  // A subscription that has just become active says so once, on the account itself.
  { const act = pendingAct(); if (act) { actSeen(act.key); commit(['main']); if (S.tab !== 'partner') { location.hash = '#partner'; return; } } }
  if (S.tab === 'shared') { location.hash = '#debts'; return; }
  if (S.tab === 'setup:gm') { S.dform.w = 'gm'; location.hash = '#debts'; return; }
  if (S.tab === 'log') { S.rtab = 'moves'; location.hash = '#reports'; return; }
  if (S.tab === 'welcome') welcomeView(); else if (S.tab === 'partner') partnerView(); else if (S.tab === 'nt') ntView(); else if (S.tab === 'budget') budgetView(); else if (S.tab === 'debts') listView('debtsView'); else if (S.tab === 'wish') listView('wishView'); else if (S.tab === 'reports') listView('reportsView'); else if (S.tab === 'salary') salaryView(); else if (S.tab === 'wallets') listView('walletsView'); else if (S.tab === 'sources') listView('sourcesView'); else if (S.tab === 'pro') proView(); else if (S.tab === 'life') lifeView(); else if (S.tab === 'admin' && S.isAdm) panel('adminView'); else if (S.tab === 'feedback') panel('feedbackView'); else if (S.tab === 'settings' || S.tab.startsWith('setup')) panel('settingsView'); else homeView();
  syncLayers();
  // The tour is a first-run guide for a new account, not a wall in front of the sign-up screen.
  if (S.user && !S.tourQueued) { S.tourQueued = 1; setTimeout(() => { try { maybeTour(); } catch (e) {} }, 500); }
  if (S.loaded && Date.now() - S.ntLast > 60000) { S.ntLast = Date.now(); ntPushOut(); }
  try { applyDigits(); } catch (e) {}
}

export function layersNow() { return layerClosers().length; }

export function syncLayers() {
  const d = layersNow();
  while (S.hdepth < d) { S.hdepth++; try { history.pushState({ fl: S.hdepth }, ''); } catch (e) {} }
  if (S.hdepth > d) { const n = S.hdepth - d; S.hdepth = d; S.skipPop++; try { history.go(-n); } catch (e) { S.skipPop--; } }
}

export function bootRetry() {
  S.bootFails = 0;
  const b = $('.boot');
  if (b) b.innerHTML = LOADER(LOADLINES[Math.floor(Math.random() * LOADLINES.length)]);
  try { if (S.user) { S.loaded = false; S.srvSeen = false; } render(); } catch (e) {}
  armBoot();
}

export function armBoot() {
  clearTimeout(S.bootT);
  S.bootT = setTimeout(() => {
    const b = $('.boot'); if (!b) return;
    if (navigator.onLine === false || S.bootFails > 0) {
      b.innerHTML = '<p class="bl">مفيش اتصال بالنت دلوقتي، ومش نقدر نحمّل أو نأكد بياناتك لحد ما النت يرجع.</p><p><button class="btn" type="button" data-bootretry="1">حاول تاني</button></p>';
    } else { armBoot(); }
  }, 9000);
}

export function XCSS() {
  return '<style>.xbtn{width:38px;height:38px;min-height:38px;padding:0;border-radius:50%;border:1px solid var(--bd);background:var(--card);color:var(--ink);font:inherit;font-size:15px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none}.xbtn:active{transform:scale(.94)}'
    + '.shx{position:sticky;top:0;z-index:9;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 0 8px;margin-bottom:2px;background:var(--card)}'
    + '.sht{font-weight:700;font-size:15px;color:var(--ink)}'
    + '.fxrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px}.fxrow>b{font-size:15px}'
    + '.fxrow .eyebrow{margin:0}</style>';
}

export function XH(t) { return '<div class="shx"><span class="sht">' + esc(t) + '</span><button type="button" class="xbtn" data-xclose="1" aria-label="إغلاق">✕</button></div>'; }

export function FXH(t) { return '<div class="fxrow"><b>' + esc(t) + '</b><button type="button" class="xbtn" data-xclose="1" aria-label="إغلاق">✕</button></div>'; }

export function layerClosers() {
  const L = [];
  if (S.wdd) L.push(() => { S.wdd = false; render(); });
  if (S.acctOpen) L.push(() => { S.acctOpen = false; render(); });
  if (S.tab === 'wish' && S.wlOpen) L.push(() => { S.wlOpen = false; render(); });
  if (S.tab === 'home' && S.catOpen) L.push(() => { S.catOpen = null; render(); });
  if (S.dAddOpen) L.push(() => { S.dAddOpen = false; render(); });
  if (S.dOpenId !== null && S.dform.w !== 'gm') L.push(() => { S.dOpenId = null; S.histOpen = null; S.hEdit = null; S.hDel = null; S.delDebt = null; render(); });
  if (S.payOpen !== null) L.push(() => { S.payOpen = null; render(); });
  if (S.sh) L.push(() => { try { closeSheet(); } catch (e) { S.sh = null; drawSheet0(); } });
  if (S.salEd) L.push(() => { S.salEd = false; render(); });
  if (S.gmForm) L.push(() => { S.gmForm = null; render(); });
  if (S.gmEdit) L.push(() => { S.gmEdit = null; render(); });
  if (S.goalEd !== null) L.push(() => { S.goalEd = null; S.goalErr = ''; render(); });
  if (S.edId) L.push(() => { S.edId = null; S.edErr = ''; S.delId = null; render(); });
  return L;
}

export function closeTop() { const L = layerClosers(); if (!L.length) return false; L[L.length - 1](); return true; }

// Render wrapper: paints, then re-syncs layered UI (was an IIFE patch in the old app.js).
export function render() {
  const v = renderBase.apply(this, arguments);
  try { syncLayers(); } catch (e) {}
  return v;
}
