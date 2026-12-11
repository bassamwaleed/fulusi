// Everything the user presses: the app lock and PIN, the mic, push notifications, the admin checks, the error log, and the save/commit path that writes an entry.
import { S } from '../state.js';
import { lkClose, LKCSS, lkKey, auth, LK, lkUnlock, lkGet, app, lkCheck, lkSetPin, lkSaveEm, $, myTok, pushOff, pushOn, fb, migrate, msumOf, cacheLocal, loadRoot, writeEntryDiff, rootRaw, bOf, catLabel, PRESETS, subList, refreshClock, CATS, SUBIC, mergeEntries, planMerge, eBaseOf, rootSig, cleanE, offSave } from './config.js';
import { render, FXH, syncLayers } from './render.js';
import { reauthenticateWithCredential, EmailAuthProvider, reauthenticateWithPopup, GoogleAuthProvider, getDoc, doc, getDocs, collection, setDoc, serverTimestamp, deleteField, getDocFromServer, updateDoc, runTransaction } from '../firebase.js';
import { SR, syncShares, gmInfo, debtRem, ymd } from './entries.js';
import { syncGlinks } from './gmlink.js';
import { parseQuick, qPrev, loadVQ, loadVRules, guessCat, drawSheet0 } from './ui-shell.js';
import { esc, fmt, digits, mname, num, bigAmt, roundNote, BIG_MSG } from '../lib/format.js';
import { IC } from '../lib/icons.js';
import { parseBankSms } from '../lib/sms.js';
import { isCard, cardAvail, cardState } from '../lib/card.js';
import { evHtml, bindEv } from './notify.js';
export function lkPad(o) {
  lkClose(); S.lkPress = null;
  if (!document.getElementById('lkcss')) { const st = document.createElement('style'); st.id = 'lkcss'; st.textContent = LKCSS; document.head.appendChild(st); }
  const len = o.len || 4; let buf = '', busy = false;
  const ov = document.createElement('div'); ov.id = 'lkov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', o.title);
  ov.innerHTML = '<h2></h2><p class="lks"></p><div class="lkd">' + '<i></i>'.repeat(len) + '</div><p class="lkm" aria-live="polite"></p><div class="lkg">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<button type="button" data-k="' + n + '">' + n + '</button>').join('') + '<button type="button" class="lkx" data-k="" disabled aria-hidden="true"></button><button type="button" data-k="0">0</button><button type="button" class="lkx" data-k="b" aria-label="مسح">⌫</button></div>' + (o.forgot ? '<button type="button" class="lkl" id="lkforgot">نسيت الرمز؟</button>' : '') + (o.cancel ? '<button type="button" class="lkl" id="lkcancel">إلغاء</button>' : '');
  ov.querySelector('h2').textContent = o.title; ov.querySelector('.lks').textContent = o.sub || '';
  document.body.appendChild(ov);
  const dots = [...ov.querySelectorAll('.lkd i')], msg = ov.querySelector('.lkm'), dd = ov.querySelector('.lkd');
  const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < buf.length));
  const press = async (k) => {
    if (busy) return; msg.textContent = '';
    if (k === 'b') { buf = buf.slice(0, -1); paint(); return; }
    if (buf.length >= len) return; buf += k; paint();
    if (buf.length < len) return;
    busy = true; const pin = buf; let r; try { r = await o.onPin(pin); } catch (e) { r = { msg: 'حصل خطأ، جرّب تاني.' }; } busy = false;
    if (r && r.done) return;
    buf = ''; paint(); dd.classList.remove('sh'); void dd.offsetWidth; dd.classList.add('sh'); msg.textContent = (r && r.msg) || '';
  };
  S.lkPress = press; document.addEventListener('keydown', lkKey, true);
  ov.querySelectorAll('[data-k]').forEach((b) => { if (b.dataset.k) b.onclick = () => press(b.dataset.k); });
  const c = ov.querySelector('#lkcancel'); if (c) c.onclick = () => { lkClose(); S.lkPress = null; };
  const f = ov.querySelector('#lkforgot'); if (f) f.onclick = () => {
    const u = auth.currentUser;
    if (!u) { msg.textContent = 'مش لاقي حساب مسجّل على الجهاز ده.'; return; }
    const prov = (u.providerData || []).map((p) => p.providerId);
    const done = () => { localStorage.removeItem(LK); lkUnlock(); toast('تمام، اتأكدنا إنه حسابك'); lkAskNew(() => { toast('الرمز الجديد اتفعّل ✓'); render(); }); };
    const errTxt = (e) => { const c = (e && e.code) || ''; return /wrong-password|invalid-credential|invalid-login/.test(c) ? 'الباسورد غلط.' : /too-many/.test(c) ? 'محاولات كتير، استنى شوية وجرّب.' : /popup-closed|cancelled/.test(c) ? 'اتلغى.' : /network/.test(c) ? 'مفيش نت دلوقتي.' : 'مقدرناش نتأكد دلوقتي.'; };
    if (prov.includes('password') && u.email) {
      f.style.display = 'none';
      const box = document.createElement('div'); box.className = 'lkrv'; box.style.cssText = 'display:flex;gap:8px;margin:10px 0;align-items:center;justify-content:center';
      box.innerHTML = '<input id="lkpw" type="password" autocomplete="current-password" placeholder="باسورد الحساب" aria-label="باسورد الحساب" style="flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid var(--line,#ccc);font:inherit"><button type="button" id="lkpwgo" style="padding:10px 14px;border-radius:10px;border:0;background:var(--brand,#0a7);color:#fff;font:inherit">تأكيد</button>';
      msg.parentNode.insertBefore(box, msg.nextSibling);
      const go = box.querySelector('#lkpwgo'), inp = box.querySelector('#lkpw'); inp.focus();
      const run = async () => {
        const pw = inp.value; if (!pw) return; go.disabled = true; msg.style.color = 'var(--ink2)'; msg.textContent = 'بنتأكد...';
        try { await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, pw)); inp.value = ''; done(); }
        catch (e) { msg.style.color = ''; msg.textContent = errTxt(e); go.disabled = false; }
      };
      go.onclick = run; inp.onkeydown = (e) => { if (e.key === 'Enter') run(); };
    } else if (prov.includes('google.com')) {
      msg.style.color = 'var(--ink2)'; msg.textContent = 'اختار حساب جوجل بتاعك...'; f.disabled = true;
      reauthenticateWithPopup(u, new GoogleAuthProvider()).then(done).catch((e) => { msg.style.color = ''; msg.textContent = errTxt(e); f.disabled = false; });
    } else { msg.textContent = 'مقدرناش نتأكد من الحساب ده. سجّل خروج وادخل تاني من الإعدادات.'; }
  };
}

export function lkShow() {
  const r = lkGet(); if (!r) return;
  S.lkOn = true; if (app) { app.setAttribute('inert', ''); app.setAttribute('aria-hidden', 'true'); }
  if (document.getElementById('lkov')) return;
  lkPad({ title: 'فلوسي مقفول', sub: 'اكتب الرمز عشان تفتح', len: r.n || 4, forgot: true, onPin: async (pin) => {
    if (Date.now() < S.lkUntil) return { msg: 'استنى ' + Math.ceil((S.lkUntil - Date.now()) / 1000) + ' ثانية وجرّب.' };
    if (await lkCheck(pin)) { lkUnlock(); render(); return { done: true }; }
    S.lkFail++; if (S.lkFail >= 5) { S.lkUntil = Date.now() + 30000; S.lkFail = 0; return { msg: 'محاولات كتير. استنى 30 ثانية.' }; } return { msg: 'الرمز غلط.' };
  } });
}

export function lkAskNew(done) {
  lkPad({ title: 'اختار رمز', sub: '4 أرقام', len: 4, cancel: true, onPin: async (p1) => { lkPad({ title: 'اكتب الرمز تاني', sub: 'للتأكيد', len: 4, cancel: true, onPin: async (p2) => { if (p2 !== p1) { setTimeout(() => lkAskNew(done), 700); return { msg: 'الرمزين مش زي بعض.' }; } try { await lkSetPin(p1); } catch (e) { return { msg: 'الجهاز مش بيدعم القفل.' }; } lkClose(); S.lkPress = null; done(); return { done: true }; } }); return { done: true }; } });
}

export function lkAskCur(title, done) {
  const r = lkGet(); if (!r) return done();
  lkPad({ title, sub: 'اكتب الرمز الحالي', len: r.n || 4, cancel: true, onPin: async (p) => { if (!(await lkCheck(p))) return { msg: 'الرمز غلط.' }; lkClose(); S.lkPress = null; done(); return { done: true }; } });
}

export function lockHtml() {
  if (!lkGet()) return '<section class="ps m"><p class="eyebrow">الأمان</p><h2>قفل التطبيق</h2><p class="sub" style="font-size:13px">رمز من 4 أرقام بيتطلب كل ما تفتح التطبيق. على الجهاز ده بس.</p><button class="btn" id="lkon" type="button">تفعيل القفل</button></section>';
  return '<section class="ps m"><p class="eyebrow">الأمان</p><h2>قفل التطبيق</h2><p class="sub" style="font-size:13px"><b class="ok">القفل شغّال ✓</b></p><div class="chips" style="margin-top:6px"><button class="btn sec" id="lkch" type="button">غيّر الرمز</button><button class="btn ghost" id="lkoff" type="button">إيقاف القفل</button></div></section>';
}

export function bindLock() {
  lkSaveEm();
  const on = document.getElementById('lkon'); if (on) on.onclick = () => lkAskNew(() => { toast('القفل اتفعّل ✓'); render(); });
  const ch = document.getElementById('lkch'); if (ch) ch.onclick = () => lkAskCur('غيّر الرمز', () => lkAskNew(() => { toast('الرمز اتغيّر ✓'); render(); }));
  const off = document.getElementById('lkoff'); if (off) off.onclick = () => lkAskCur('إيقاف القفل', () => { localStorage.removeItem(LK); toast('القفل اتقفل ✓'); render(); });
}

export function micKill() { clearTimeout(S.recTO); clearTimeout(S.recWD); clearTimeout(S.recGo); S.recId++; const r = S.recog; S.recog = null; if (r) { r.onresult = r.onerror = r.onend = r.onstart = null; try { r.abort(); } catch (e) {} try { r.stop(); } catch (e) {} S.recEnd = Date.now(); } micRec(false); }

export function micSay(t) { const el = $('#qmsg'); if (el) el.textContent = t; }

export function micRec(on) { const b = $('#qmic'); if (b) b.classList.toggle('rec', on); }

export const MICHINT = ' تقدر تضغط على خانة الكتابة وتستخدم ميكروفون كيبورد موبايلك.';

export function micToggle() {
  if (S.recGo) { clearTimeout(S.recGo); S.recGo = 0; micRec(false); micSay(''); return; }
  if (S.recog) { const r = S.recog; try { r.stop(); } catch (e) {} clearTimeout(S.recWD); S.recWD = setTimeout(() => { if (S.recog === r) micKill(); }, 1500); micSay('بوقف...'); return; }
  const wait = Math.max(300, 700 - (Date.now() - S.recEnd));
  micRec(true); micSay('ثواني...');
  S.recGo = setTimeout(() => { S.recGo = 0; micGo(['ar-EG', 'ar-SA'], 0); }, wait);
}

export function micGo(langs, tries) {
  let got = '', err = '', r;
  try { r = new SR(); } catch (e) { micRec(false); micSay('الميكروفون مش متاح على الجهاز ده.' + MICHINT); return; }
  S.recTxt = ''; const my = ++S.recId; const live = () => S.recog === r && S.recId === my;
  S.recog = r; clearTimeout(S.recTO); S.recTO = setTimeout(() => { if (!live()) return; try { r.stop(); } catch (e) {} clearTimeout(S.recWD); S.recWD = setTimeout(() => { if (live()) micKill(); }, 1500); }, 15000); r.lang = langs[0]; r.interimResults = true; r.continuous = false; r.maxAlternatives = 5;
  micRec(true); micSay('بسمعك... اتكلم دلوقتي (اضغط تاني للإيقاف)');
  clearTimeout(S.recWD); S.recWD = setTimeout(() => { if (live() && !got && !r._st) { micKill(); micSay('المايك ما بدأش. جرّب تضغط تاني.' + MICHINT); } }, 6000);
  r.onstart = () => { r._st = 1; };
  r.onresult = (ev) => { if (!live()) return; let t = ''; for (let k = 0; k < ev.results.length; k++) { let best = ev.results[k][0].transcript, bs = -1; if (ev.results[k].isFinal) for (let a = 0; a < ev.results[k].length; a++) { const tr = ev.results[k][a].transcript, p = parseQuick(tr); const sc = p && !p.err ? 2 + (p.cat !== 'other' || p.kind === 'i' ? 1 : 0) : 0; if (sc > bs) { bs = sc; best = tr; } } t += best + ' '; } got = t.trim(); S.recTxt = got; const q = $('#qin'); if (q && got) { q.value = got; S.qForce = ''; qPrev(); } micSay(got ? 'سمعت: «' + got + '». اضغط سجّل.' : 'بسمعك...'); };
  r.onerror = (ev) => { if (live()) err = (ev && ev.error) || 'x'; };
  r.onend = () => {
    if (!live()) return;
    S.recog = null; clearTimeout(S.recTO); clearTimeout(S.recWD); S.recEnd = Date.now(); micRec(false);
    if (got) return;
    if (err === 'not-allowed' || err === 'service-not-allowed') return micSay('المتصفح مش مدّي الميكروفون إذن. فعّله من إعدادات الموقع.' + MICHINT);
    if (err === 'aborted') return;
    if ((err === 'language-not-supported' || err === '') && langs.length > 1) { micRec(true); S.recGo = setTimeout(() => { S.recGo = 0; micGo(langs.slice(1), tries); }, 600); return; }
    if ((err === 'audio-capture' || err === 'x') && tries < 1) { micRec(true); S.recGo = setTimeout(() => { S.recGo = 0; micGo(langs, tries + 1); }, 800); return; }
    if (err === 'no-speech') return micSay('ما سمعتش صوت، قرّب من الميكروفون واضغط تاني.');
    if (err === 'network') return micSay('خدمة الصوت محتاجة نت.' + MICHINT);
    micSay('سمعت صوت بس ما قدرتش أحوّله لكلام (كود: ' + (err || 'مفيش') + ').' + MICHINT);
  };
  try { r.start(); } catch (e) { S.recog = null; clearTimeout(S.recWD); micRec(false); micSay('الميكروفون مش متاح دلوقتي، جرّب تاني بعد ثانية.' + MICHINT); }
}

export function pushSection() {
  const on = !!myTok() && typeof Notification !== 'undefined' && Notification.permission === 'granted';
  return `<section><p class="eyebrow">تنبيهات على جهازك</p><h2>الإشعارات</h2>
  <p class="sub" style="font-size:13px">بتوصلك حتى لو التطبيق مقفول. على الآيفون لازم تضيف التطبيق للشاشة الرئيسية الأول.</p>
  <div class="row"><div><b>${on ? 'شغالة على الجهاز ده' : 'مقفولة'}</b></div><button class="btn ${on ? 'ghost' : ''}" id="ptog" type="button">${on ? 'اقفلها' : 'فعّلها'}</button></div>
  ${evHtml()}
  <p class="sub" style="font-size:13px">${esc(S.pushMsg)}</p>
  <button class="btn ghost" id="pdiagb" type="button">افحص الإشعارات</button>${S.pdiag.length ? '<ul class="sub" style="font-size:13px;line-height:1.9;padding-inline-start:18px">' + S.pdiag.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : ''}</section>`;
}

export async function runPdiag() {
  const o = []; S.pdiag = ['بنفحص...']; render();
  try {
    o.push('إذن الإشعارات: ' + (typeof Notification === 'undefined' ? 'مش مدعوم' : ({ granted: 'مسموح ✓', denied: 'مرفوض ✗', default: 'لسه ما اتطلبش' }[Notification.permission] || Notification.permission)));
    o.push('مفتوح كتطبيق من الشاشة الرئيسية: ' + ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? 'أيوه ✓' : 'لأ (افتحه من أيقونة الشاشة الرئيسية)'));
    o.push('الموقع: ' + location.host);
    let reg = null; try { reg = await navigator.serviceWorker.getRegistration(); } catch (e) {}
    o.push('خدمة الخلفية: ' + (reg && reg.active ? 'شغالة ✓' : 'مش شغالة ✗'));
    let sb = null; try { sb = reg && (await reg.pushManager.getSubscription()); } catch (e) {}
    o.push('اشتراك الجهاز: ' + (sb ? 'موجود ✓' : 'مفيش ✗'));
    const t = myTok(); o.push('توكن محفوظ على الجهاز: ' + (t ? 'أيوه ✓' : 'لأ ✗'));
    if (S.user) { try { const sn = await getDoc(doc(S.db, 'push', S.user.uid)); const tk = sn.exists() && Array.isArray(sn.data().tokens) ? sn.data().tokens : []; o.push('الأجهزة المسجلة لحسابك: ' + tk.length); o.push('الجهاز ده من ضمنها: ' + (t && tk.includes(t) ? 'أيوه ✓' : 'لأ ✗ (فعّل الإشعارات من جديد)')); } catch (e) { o.push('معرفتش أقرا الأجهزة المسجلة.'); } }
  } catch (e) { o.push('حصل خطأ في الفحص.'); }
  S.pdiag = o; render();
}

export function bindPush() {
  const pd = $('#pdiagb'); if (pd) pd.onclick = runPdiag;
  const b = $('#ptog'); if (b) b.onclick = () => { const on = !!myTok() && Notification.permission === 'granted'; if (on) pushOff(); else pushOn(); };
  bindEv();
}

export async function admLoad() {
  const grab = async (name, key) => { try { const sn = await getDocs(collection(S.db, name)); S.admX[key] = sn.docs.map((x) => ({ id: x.id, ...x.data() })); } catch (e) {} };
  await Promise.all([grab('push', 'push'), grab('bc', 'bc'), grab('stats', 'stats'), grab('feedback', 'fb'), grab('admlog', 'log'), grab('presence', 'pres'), grab('banned', 'banned'), grab('errlog', 'err'), grab('life', 'life'), grab('lifereq', 'req'), grab('users', 'users')]);
  await loadVQ(); await loadVRules(true);
}

export const ADKEY = 'fulusi.adm.v1';

export async function checkAdmin() {
  loadVRules();
  if (!S.user || S.isAdm) return;
  const now = Date.now();
  if (S.admNo && now - S.admNo < 864e5) return;
  if (now - S.admChk < 60000) return;
  S.admChk = now;
  try {
    const sn = await getDocs(collection(S.db, 'subs'));
    if (sn.metadata.fromCache || S.isAdm) return;
    S.isAdm = true; S.admNo = 0; S.allSubs = sn.docs.map((x) => ({ id: x.id, ...x.data() })); await admLoad(); render();
  } catch (e) {
    S.admNo = now; try { localStorage.setItem(ADKEY, JSON.stringify({ no: now })); } catch (x) {}
  }
}

export const ERR_OPS = { commit: 1, promise: 1, migrate: 1, general: 1 };

export const ERR_CODES = { 'permission-denied': 1, 'unavailable': 1, 'not-found': 1, 'unauthenticated': 1, 'already-exists': 1, 'resource-exhausted': 1, 'failed-precondition': 1, 'aborted': 1, 'invalid-argument': 1, 'deadline-exceeded': 1, 'cancelled': 1, 'internal': 1, 'script-error': 1, 'unknown': 1 };

export const APPVER = (() => { try { return typeof __APPVER__ === 'string' ? __APPVER__ : 'dev'; } catch (e) { return 'dev'; } })();

// Where the error came from: prefer the real event fields, fall back to the
// first frame of the stack, so the log names a file and a line instead of "unknown".
function errWhere(raw) {
  const ev = raw && raw.ev;
  const stack = String((raw && (raw.stack || (raw.error && raw.error.stack))) || (ev && ev.error && ev.error.stack) || '');
  const hit = stack.match(/(?:https?:\/\/[^\s)]+\/)?([\w.-]+\.js):(\d+):(\d+)/);
  const file = String((ev && ev.filename) || (raw && raw.file) || (hit && hit[1]) || '').slice(-80);
  const line = +((ev && ev.lineno) || (raw && raw.line) || (hit && hit[2]) || 0) || 0;
  return { file, line };
}

export function logErr(op, raw) {
  if (!S.user || S.errLogged >= 3) return;
  const o = ERR_OPS[op] ? op : 'general';
  let c = String((raw && raw.code) || '').replace(/^[a-z-]+\//, '');
  if (!c) c = /script error/i.test(String((raw && (raw.message || (raw.ev && raw.ev.message))) || raw || '')) ? 'script-error' : 'unknown';
  if (!ERR_CODES[c]) c = 'unknown';
  S.errLogged++;
  const w = errWhere(raw);
  const shortFile = w.file ? w.file.split('/').pop() : '';
  const msg = (o + ':' + c + (shortFile ? ' @' + shortFile + ':' + w.line : '') + ' v' + APPVER).slice(0, 200);
  try {
    setDoc(doc(collection(S.db, 'errlog')), { by: S.user.uid, msg, ver: APPVER, file: w.file, line: w.line, at: serverTimestamp() })
      .catch((e) => { try { console.warn('ERRLOG_WRITE_FAILED', ((e && e.code) || e) + '', msg); } catch (x) {} });
  } catch (e) {}
}

export async function save(next) {
  S.store = next; if (S.aw === 'main') S.mainStore = next; else { const w = S.wl.x.find((y) => y.id === S.aw); if (w) w.d = next; }
  return commit([S.aw === 'main' ? 'main' : 'w:' + S.aw]);
}

export function buildUpd(kinds) {
  const u = {};
  for (const k of kinds) {
    if (k === 'main') { Object.assign(u, S.mainStore); if (u.adF == null) delete u.adF; if (S.emig) { delete u.e; u['msum.main'] = msumOf(S.mainStore.e); } }
    else if (k === 'meta') u.wn = S.wl.n;
    else if (k.startsWith('w:')) { const w = S.wl.x.find((y) => y.id === k.slice(2)); if (w) u['wx.' + w.id] = { n: w.n, d: w.d, o: w.o }; }
    else if (k.startsWith('x:')) u['wx.' + k.slice(2)] = deleteField();
  }
  if (S.wlegacy) { u.ws = deleteField(); S.wl.x.forEach((w) => { u['wx.' + w.id] = { n: w.n, d: w.d, o: w.o }; }); }
  return u;
}

// One write of the main document. Returns flags instead of touching the UI so the
// caller decides what the user sees, and so the merge path can be tested on its own.
export async function writeMain(ref, upd, ts) {
  const localE = (S.mainStore.e || []).slice();
  const baseE = new Map(S.eBase);
  const nxMin = S.mainStore.nx || 1;
  const out = { merged: null, conflicts: [], renumbered: [], foreign: 0, rootMoved: false, nextBase: '', offline: false, clash: false, denied: false, ok: false };
  // Offline we must NOT write the entries array: Firestore replays this write when the connection
  // returns, and it would overwrite whatever another device saved in the meantime. That replay is
  // how an entry disappeared between two devices. The local copy is already persisted by
  // cacheLocal(); the next online commit merges it properly through planMerge.
  const queue = async () => {
    S.offPending = true;
    S.offAdd = localE.filter((x) => !baseE.has(String(x.i)));
    try { cacheLocal(); offSave(); } catch (e) {}
    out.offline = true; out.ok = true;
  };
  if (offNow()) { await queue(); return out; }
  try {
    const res = await runTransaction(S.db, async (tx) => {
      const sn = await tx.get(ref);
      const plan = planMerge({ srvData: sn.exists() ? sn.data() : {}, localE, baseE, upd, ts, rootBase: S.rootBase, nxMin, pending: new Set((S.offAdd || []).map((y) => String(y.i))) });
      // update() writes a dotted key as a nested path; set(..., {merge:true}) writes the
      // literal field name "msum.main" instead (proved on the emulator, see the PR body).
      if (sn.exists()) tx.update(ref, plan.payload); else tx.set(ref, plan.payload);
      return plan;
    });
    Object.assign(out, { merged: res.merged, conflicts: res.conflicts, renumbered: res.renumbered || [], foreign: res.foreign, rootMoved: res.rootMoved, nextBase: res.nextBase, nx: res.nx, ok: true });
    return out;
  } catch (e) {
    const code = e && e.code;
    if (code === 'ENTRY_ID_CLASH') { out.clash = true; return out; }
    if (code === 'permission-denied') { out.denied = true; return out; }
    if (code === 'unavailable' || code === 'failed-precondition' || offNow()) { await queue(); return out; }
    throw e;
  }
}

export async function commit(kinds) {
  cacheLocal(); render();
  if (!S.user) return true;
  // pending entries keep the flag set until a write is actually accepted
  if (!offNow()) S.offPending = (S.offAdd || []).length > 0;
  if (S.emig && !S.entsReady && (kinds || ['main']).includes('main')) { S.syncState = 'بنحمّل حركاتك... جرب تاني بعد ثواني'; paintStatus(); return false; }
  const upd = buildUpd(kinds || ['main']);
  S.syncState = offNow() ? 'أوفلاين: اتحفظ على جهازك وهيتزامن لما النت يرجع' : 'جاري الحفظ...'; paintStatus();
  const ref = doc(S.db, 'users', S.user.uid);
  let ok = false, wrote = false;
  let offlineNow = false, mergedNote = false, conflictNote = false, rootNote = false, clashNote = false, deniedNote = false, renumNote = 0;
  try {
    const ts = Date.now();
    const isMain = (kinds || ['main']).includes('main');
    if (S.emig && isMain) {
      const ren = await writeEntryDiff();
      if (ren && ren.length) renumNote = ren.length;
    }
    if (!S.emig && isMain && S.user) {
      const res = await writeMain(ref, upd, ts);
      if (res.ok) {
        if (res.merged) {
          S.mainStore = { ...S.mainStore, e: res.merged, nx: Math.max(S.mainStore.nx || 1, res.nx || 1) };
          if (S.aw === 'main') S.store = S.mainStore;
          S.eBase = eBaseOf(res.merged);
        }
        if (res.nextBase) S.rootBase = res.nextBase;
        offlineNow = res.offline;
        wrote = !res.offline;
        mergedNote = res.foreign > 0;
        conflictNote = res.conflicts.length > 0;
        renumNote = (res.renumbered || []).length;
        rootNote = res.rootMoved;
      } else if (res.clash) clashNote = true;
      else if (res.denied) deniedNote = true;
    } else {
      try { await updateDoc(ref, { ...upd, updatedAt: ts }); wrote = true; }
      catch (e) {
        if (e && (e.code === 'not-found' || e.code === 'permission-denied')) { await setDoc(ref, { ...rootRaw(), updatedAt: ts }); wrote = true; }
        else if (e && (e.code === 'unavailable' || offNow())) { await setDoc(ref, { ...upd, updatedAt: ts }, { merge: true }); offlineNow = true; }
        else throw e;
      }
    }
    // only a write the server accepted moves the revision forward
    if (wrote) {
      S.srvRev = ts; S.srvSeen = true; S.srvAt = Date.now();
      S.wlegacy = false; S.syncState = 'تم الحفظ ومتزامن ✓'; ok = true;
      S.offPending = false; S.offAdd = []; try { offSave(); } catch (e) {}
    } else if (offlineNow) {
      S.syncState = 'أوفلاين: اتحفظ على جهازك وهيتزامن لما النت يرجع'; ok = true;
    }
    if (clashNote) {
      S.syncState = 'جهاز تاني سجّل في نفس اللحظة — محتاج تكتب حركتك تاني';
      try { const sn3 = await getDocFromServer(ref); if (sn3.exists()) { loadRoot(sn3.data()); S.rootBase = rootSig(sn3.data()); cacheLocal(); } } catch (e) {}
      toast('جهاز تاني سجّل في نفس اللحظة، حدّثنا الصفحة واكتب حركتك تاني');
    }
    if (deniedNote) {
      // the write never reached the server: take the server copy so the two sides agree
      S.syncState = 'مش قادر أحفظ التعديل ده';
      try { const sn4 = await getDocFromServer(ref); if (sn4.exists()) { loadRoot(sn4.data()); S.rootBase = rootSig(sn4.data()); cacheLocal(); } } catch (e) {}
      toast('مش قادر أحفظ التعديل ده — يمكن عدّيت حد الخطة المجانية');
    }
    if (rootNote) {
      try { const sn2 = await getDocFromServer(ref); if (sn2.exists()) { loadRoot(sn2.data()); S.rootBase = rootSig(sn2.data()); cacheLocal(); } } catch (e) {}
      toast('جهاز تاني عدّل بيانات تانية، حدّثنا الصفحة، راجع آخر تعديل واكتبه تاني لو ضاع');
    }
    if (mergedNote) toast('جهاز تاني سجّل في نفس الوقت — اتحفظت حركتك وحركته ✓');
    if (renumNote) toast(renumNote === 1 ? 'جهازين سجلوا حركة في نفس اللحظة — الحركتين اتحفظوا ✓' : renumNote + ' حركات اتسجلت في نفس اللحظة — كلها اتحفظت ✓');
    if (conflictNote) toast('جهاز تاني مسح حركة كنت بتعدلها — حفظنا تعديلك ✓');
  } catch (e) {
    S.syncState = 'مش متزامن لسه (هيتحفظ لما الإنترنت يرجع)';
    // keep the flag so flushOffline retries the write once the connection is back
    if (offNow() || (e && (e.code === 'unavailable' || e.code === 'failed-precondition'))) S.offPending = true;
    if (!offNow() && e && e.code !== 'unavailable') logErr('commit', e);
  }
  paintStatus(); syncShares(); syncGlinks(); return ok;
}

export function paintStatus() { const el = $('#status'); if (el) el.textContent = S.syncState; }

// The fixed monthly income is only a stand-in for a month whose income did not arrive as a
// confirmed salary entry. Counting both is what doubled December (12,500 setting + 12,500 salary).
// A month with a confirmed salary record (salm[mm].st === 'ok') never adds the fixed income,
// and once the salary feature is on, every month from the month it started behaves the same way.
export const incOfMonth = (store, mm) => {
  const st = store || {};
  const sal = st.sal;
  const sm = sal && /^\d{4}-\d{2}$/.test(String(sal.sm || '')) ? String(sal.sm) : '';
  const rec = st.salm && st.salm[mm];
  if (rec && rec.st === 'ok') return 0;
  if (sm && mm >= sm) return 0;
  return Math.max(0, +st.inc || 0);
};

// A salary the user recorded as a normal income entry ("دخل 12500 راتب", note "مرتب") is the same
// money as the fixed income in settings, so the fixed number must not be added on top of it.
// A bonus or a second income has a different note and still adds.
export const isSalaryEntry = (x) => !!x && x.k === 'i' && /^\s*(مرتب|راتب|مرتبي)/.test(String(x.n || ''));
export const monthIncome = (store, mm) => {
  const mi = (store.e || []).filter((x) => x.m === mm);
  const ex = mi.filter((x) => x.k === 'i').reduce((s, x) => s + x.a, 0);
  const sal = mi.some(isSalaryEntry);
  return { extra: ex, base: sal ? 0 : incOfMonth(store, mm) };
};

// The figure «دخلي الشهري» shows: the month's real income (the base plus what the user actually
// recorded this month), so the row never says "لسه ما حددتش" while the home screen shows money.
export const monthIncomeSummary = (store, mm) => {
  const mi = monthIncome(store, mm);
  const total = mi.base + mi.extra;
  return { base: mi.base, extra: mi.extra, total, recorded: mi.extra > 0 };
};

export function stats(m) {
  const mine = S.store.e.filter((x) => x.m === m);
  const inc = monthIncome(S.store, m);
  const extra = inc.extra;
  const outs = mine.filter((x) => x.k === 'o');
  // Spending on a card is not cash leaving: it only raises what the card owes, and the money moves on
  // the payment day when he confirms it. So it stays out of المتبقي and تقدر تصرف النهارده.
  const cardIds = new Set((S.store.fa || []).filter(isCard).map((f) => f.i));
  const onCard = (x) => !!x.fa && cardIds.has(x.fa);
  const cashOuts = outs.filter((x) => !onCard(x));
  const incBase = (mm) => monthIncome(S.store, mm).base;
  const total = incBase(m) + extra;
  const sv = cashOuts.filter((x) => x.c === 'save').reduce((s, x) => s + x.a, 0);
  const spent = cashOuts.filter((x) => x.c !== 'save').reduce((s, x) => s + x.a, 0);
  const cardSpent = outs.filter((x) => x.c !== 'save' && onCard(x)).reduce((s, x) => s + x.a, 0);
  const bucket = (b) => outs.filter((x) => bOf(x.c) === b).reduce((s, x) => s + x.a, 0);
  const byCat = (c) => outs.filter((x) => x.c === c).reduce((t, x) => t + x.a, 0);
  const rp = S.store.ro === false ? [] : [...new Set(S.store.e.map((x) => x.m))].filter((k) => k < m).sort().map((k) => { const mi = S.store.e.filter((x) => x.m === k), ex = mi.filter((x) => x.k === 'i').reduce((t, x) => t + x.a, 0), o2 = mi.filter((x) => x.k === 'o' && !onCard(x)), sp2 = o2.filter((x) => x.c !== 'save').reduce((t, x) => t + x.a, 0), sv2 = o2.filter((x) => x.c === 'save').reduce((t, x) => t + x.a, 0); return { k, inc: incBase(k) + ex, sp: sp2, sv: sv2, net: incBase(k) + ex - sp2 - sv2 }; });
  const open = rp.reduce((t, p) => t + p.net, 0);
  return { mine, outs, total, sv, spent, cardSpent, open, rp, left: total + open - spent - sv, bucket, byCat };
}

export function reservedSplit() {
  const s = stats(S.THIS), t = S.now.getDate(); let fx = 0, sv = 0;
  S.store.rc.forEach((x) => { if (!(x.sm && x.sm > S.THIS) && x.d > t && !s.mine.some((e) => e.r === x.i)) fx += x.a; });
  S.store.gm.map((g) => ({ g, ...gmInfo(g) })).forEach((x) => { if (!x.over && !x.paid) fx += +x.g.a || 0; });
  S.store.db.forEach((x) => { if (x.w === 'me' && x.mo > 0 && debtRem(x) > 0 && !x.py.some((p) => p.m === S.THIS)) fx += Math.min(x.mo, debtRem(x)); });
  S.store.gl.forEach((g, ix) => {
    if (!g.d || !(g.t > 0)) return;
    const done = s.mine.filter((x) => x.k === 'o' && x.c === 'save' && (x.g === g.i || (!x.g && ix === 0))).reduce((q, x) => q + x.a, 0), rem = g.t - goalSaved(g, ix);
    if (rem <= 0) return;
    const ml = (+g.d.slice(0, 4) - +S.THIS.slice(0, 4)) * 12 + (+g.d.slice(5) - +S.THIS.slice(5));
    if (ml < 0) return;
    sv += Math.max(0, Math.ceil((rem + done) / (ml + 1)) - done);
  });
  return { fx, sv };
}

export function reservedNow() { const r = reservedSplit(); return r.fx + r.sv; }

export const FTYPE = { bank: 'بنك', cash: 'كاش', wallet: 'محفظة موبايل', card: 'كارت ائتمان', other: 'تانية' };

export function srcBal(id) {
  const f = S.store.fa.find((y) => y.i === id); if (!f) return 0;
  let v = (+f.b || 0) + (+f.adj || 0);
  S.store.e.forEach((x) => { if (x.fa === id) v += x.k === 'i' ? x.a : -x.a; });
  S.store.tf.forEach((x) => { if (x.t === id) v += x.a; if (x.f === id) v -= x.a; });
  return v;
}

export const srcTotal = () => S.store.fa.reduce((t, f) => t + srcBal(f.i), 0);

// The card screen's numbers, straight from the pure model in lib/card.js.
export const cardOf = (id) => { const f = S.store.fa.find((y) => y.i === id); return f && isCard(f) ? cardState(f, S.store.e, S.store.tf, ymd(S.now), S.THIS) : null; };

export const allSave = () => S.store.e.filter((x) => x.k === 'o' && x.c === 'save').reduce((t, x) => t + x.a, 0);

export const srcGrand = () => stats(S.THIS).left + allSave();

export function ensureSrcInit() {
  if (!S.srvSeen) return;
  if (S.store.fi) return;
  if (!(S.store.fa.length === 1 && S.store.fa[0].t === 'cash' && !(+S.store.fa[0].b))) return;
  const att = S.store.e.filter((x) => x.fa && x.m === S.THIS).reduce((t, x) => t + (x.k === 'i' ? x.a : -x.a), 0);
  // The fixed income in settings is a forecast, not money in the wallet: baking it into the opening
  // balance showed 25,800 in "مصادر فلوسك" (12,500 guessed + 12,500 salary entry + 800 bonus).
  const g = srcGrand() - monthIncome(S.store, S.THIS).base - att; if (!(g > 0)) return;
  save({ ...S.store, fa: [{ ...S.store.fa[0], b: Math.round(g * 100) / 100 }], fi: 1 });
}

export const fmtS = (n) => fmt(n);

export const srcLbl = (f) => isCard(f) ? 'متاح ' + fmtS(cardAvail(f, srcBal(f.i))) : fmtS(srcBal(f.i));

export const srcChipsHtml = (sel, attr) => `<div class="chips">${S.store.fa.map((f) => `<button type="button" class="chip ${f.i === sel ? 'on' : ''}" ${attr}="${f.i}">${esc(f.n)} · ${srcLbl(f)}</button>`).join('')}</div>`;

export const nid = (arr) => arr.reduce((m, x) => Math.max(m, x.i), 0) + 1;

export const defSrc = () => (S.store.fa.some((f) => f.i === (S.store.fl || 0)) ? S.store.fl : (S.store.fa[0] ? S.store.fa[0].i : 0));

export const srcGuess = (n) => /فودافون|اتصالات|اورنج|انستا|وي باي|محفظة|wallet|vodafone|orange|etisalat|instapay|we pay/i.test(n) ? 'wallet' : /كاش|نقد|cash/i.test(n) ? 'cash' : 'bank';

// Which source the words point at. A source name in the sentence wins (the longest name first, so
// «ماستر كارد» beats «كارد»); a card word (كارت/فيزا/كريديت) means the card when there is only one
// card to mean. 0 when the words name nothing, and then the caller keeps the default source.
const normSrcTxt = (x) => String(x || '').toLowerCase()
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[\u064B-\u0652\u0640]/g, '').trim();

export const srcFromText = (raw) => {
  const t = normSrcTxt(raw); if (!t) return 0;
  const named = (S.store.fa || []).filter((f) => { const n = normSrcTxt(f.n); return n.length >= 2 && t.includes(n); })
    .sort((x, y) => normSrcTxt(y.n).length - normSrcTxt(x.n).length)[0];
  if (named) return named.i;
  if (/كارت|فيزا|كريديت|card|credit/.test(t)) { const cards = (S.store.fa || []).filter(isCard); if (cards.length === 1) return cards[0].i; }
  return 0;
};

export const srcPick = (sel, attr, ctx) => `<div class="chips">${S.store.fa.map((f) => `<button type="button" class="chip ${f.i === sel ? 'on' : ''}" ${attr}="${f.i}">${esc(f.n)} · ${srcLbl(f)}</button>`).join('')}${S.store.fa.length < 8 && S.qsAdd !== ctx ? `<button type="button" class="chip qsc" data-qsadd="${ctx}">＋ ضيف مصدر</button>` : ''}</div>${S.qsAdd === ctx ? `<div class="qsbox"><input id="qsn" type="text" maxlength="20" placeholder="اسم المصدر (مثلاً: CIB، كاش، فودافون كاش)" autocomplete="off"><input id="qsb" type="text" inputmode="decimal" placeholder="الرصيد الحالي (اختياري)" autocomplete="off"><div class="srow2"><button class="btn sec" id="qsok" type="button">إضافة المصدر</button><button class="btn ghost" id="qsno" type="button">إلغاء</button></div></div>` : ''}`;

export const srcWarn = (id, amt) => { if (!id || !(amt > 0)) return ''; const f = S.store.fa.find((y) => y.i === id); if (!f) return ''; const b = srcBal(id); if (isCard(f)) { const av = cardAvail(f, b); if (av >= amt) return ''; return `<p class="srcwarn">⚠️ المتاح على «${esc(f.n)}» ${fmtS(av)} وأقل من ${fmt(amt)}. هتعدّي الحد الائتماني بـ ${fmtS(amt - av)}. تقدر تكمّل، أو اختار مصدر تاني.</p>`; } if (b >= amt) return ''; return `<p class="srcwarn">⚠️ رصيد «${esc(f.n)}» ${fmtS(b)} وأقل من ${fmt(amt)}. تقدر تكمّل والرصيد هيبقى ${fmtS(b - amt)}، أو اختار مصدر تاني.</p>`; };

export function qsCreate() { const n = ($('#qsn').value || '').replace(/[<>&"'`]/g, '').trim().slice(0, 20); if (!n) { $('#qsn').focus(); return 0; } const bv = parseFloat(String(digits($('#qsb').value || '')).replace(/[^0-9.\-]/g, '')); const id = nid(S.store.fa); return { i: id, n, t: srcGuess(n), b: Number.isFinite(bv) ? Math.round(bv * 100) / 100 : 0 }; }

export const goalNote = (g, sv) => { const rem = g.t - sv; if (rem <= 0) return 'الهدف اتحقق ✓'; if (!g.d) return 'باقي ' + fmt(rem); const ml = (+g.d.slice(0, 4) - +S.THIS.slice(0, 4)) * 12 + (+g.d.slice(5) - +S.THIS.slice(5)); return ml < 0 ? 'باقي ' + fmt(rem) + ' · الميعاد (' + mname(g.d) + ') عدّى' : 'باقي ' + fmt(rem) + ' · لحد ' + mname(g.d) + ' محتاج تحوّش ' + fmt(Math.ceil(rem / Math.max(1, ml))) + ' في الشهر'; };

export const goalSaved = (g, idx) => S.store.e.filter((x) => x.k === 'o' && x.c === 'save' && (x.g === g.i || (!x.g && idx === 0))).reduce((t, x) => t + x.a, 0);

export const goalBox = (g, ix) => {
  const sv = goalSaved(g, ix), p = Math.min(100, sv / g.t * 100), ed = S.goalEd === g.i;
  return `<div class="hb"><div class="t"><span>${esc(g.n)}</span><b>${fmt(sv)} / ${fmt(g.t)} (${Math.round(p)}٪)</b></div><div class="b"><i style="width:${Math.max(2, p)}%"></i></div><small class="sub">${goalNote(g, sv)}</small>${ed
    ? `<div class="gedit">${FXH('تعديل الهدف')}<label for="ge_n">اسم الهدف</label><input id="ge_n" type="text" maxlength="40" value="${esc(g.n)}"><label for="ge_t">المبلغ المطلوب (جنيه)</label><input id="ge_t" type="text" inputmode="decimal" value="${g.t}"><label for="ge_d">عايز تخلصه في شهر؟ (اختياري)</label><input id="ge_d" type="month" min="${S.THIS}" value="${g.d || ''}"><div class="srow2"><button class="btn" id="ge_sv" type="button">حفظ التعديل</button><button class="btn ghost" id="ge_cx" type="button">إلغاء</button></div><p class="msg">${esc(S.goalErr)}</p></div>`
    : `<div class="srow2"><button class="btn sec" data-gedit="${g.i}" type="button">تعديل</button><button class="btn ghost" data-gdel="${g.i}" type="button">حذف</button></div>`}</div>`;
};

export function bindGoalBox() {
  document.querySelectorAll('[data-gedit]').forEach((b) => b.onclick = () => { S.goalEd = +b.dataset.gedit; S.goalErr = ''; render(); });
  document.querySelectorAll('[data-gdel]').forEach((b) => b.onclick = () => { if (!confirm('تحذف الهدف ده؟ الادخار المسجل مش هيتمسح.')) return; S.goalEd = null; save({ ...S.store, gl: S.store.gl.filter((g) => g.i !== +b.dataset.gdel) }); toast('اتحذف الهدف'); });
  if ($('#ge_cx')) $('#ge_cx').onclick = () => { S.goalEd = null; S.goalErr = ''; render(); };
  if ($('#ge_sv')) $('#ge_sv').onclick = () => {
    const g = S.store.gl.find((x) => x.i === S.goalEd); if (!g) { S.goalEd = null; return render(); }
    if (bigAmt($('#ge_t').value)) { S.goalErr = BIG_MSG; return render(); }
    const n = $('#ge_n').value.trim().slice(0, 40), t = num($('#ge_t').value), gd = $('#ge_d').value;
    if (!n) { S.goalErr = 'اكتب اسم للهدف.'; return render(); }
    if (!t) { S.goalErr = 'اكتب مبلغ صحيح.'; return render(); }
    if (gd && (!/^\d{4}-\d{2}$/.test(gd) || gd < S.THIS)) { S.goalErr = 'اختار شهر من الشهر ده أو بعده.'; return render(); }
    const ng = { ...g, n, t }; if (gd) ng.d = gd; else delete ng.d;
    S.goalEd = null; S.goalErr = ''; save({ ...S.store, gl: S.store.gl.map((x) => x.i === g.i ? ng : x) }); toast('اتعدل الهدف ✓' + roundNote($('#ge_t').value));
  };
}

export function budgetRows(m) {
  const s = stats(m);
  return Object.keys(S.store.bg).map((c) => ({ c, l: catLabel(c), lim: S.store.bg[c], used: s.byCat(c) })).map((r) => ({ ...r, pct: r.used / r.lim * 100 })).sort((a, b) => b.pct - a.pct);
}

export const subById = (id) => { for (const c of Object.keys(PRESETS)) { const b = subList(c).find((x) => x.i === +id); if (b) return b; } return (S.store.sc || []).find((x) => x.i === +id) || null; };

export const subUsage = (m) => { const o = {}; S.store.e.forEach((x) => { if (x.m === m && x.k === 'o' && x.s) o[x.s] = (o[x.s] || 0) + x.a; }); return o; };

export const subBudgetNote = (sid, add) => { const lim = S.store.sbg && S.store.sbg[sid]; if (!lim) return ''; const b = subById(sid); const used = (subUsage(S.THIS)[sid] || 0) + (+add || 0); const pct = used / lim * 100; const nm = b ? b.l : 'فرع'; return pct >= 100 ? ' · عديت حد فرع ' + nm + ' (' + fmt(used) + ' من ' + fmt(lim) + ')' : pct >= 80 ? ' · قربت من حد فرع ' + nm + ' (' + Math.round(pct) + '٪)' : ''; };

export const budgetNote = (c, add) => { const r0 = budgetRows(S.THIS).find((x) => x.c === c); if (!r0) return ''; const r = { ...r0, used: r0.used + (+add || 0) }; r.pct = r.used / r.lim * 100; return r.pct >= 100 ? ' · عديت ميزانية ' + r.l + ' (' + fmt(r.used) + ' من ' + fmt(r.lim) + ')' : r.pct >= 80 ? ' · قربت من ميزانية ' + r.l + ' (' + Math.round(r.pct) + '٪)' : ''; };

export function applyRecurring() {
  refreshClock();
  const dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate();
  const add = [];
  for (const r of S.store.rc) {
    if (r.sm && r.sm > S.THIS) continue;
    if (S.now.getDate() < Math.min(r.d, dim)) continue;
    if (S.store.e.some((x) => x.r === r.i && x.m === S.THIS)) continue;
    add.push({ i: S.store.nx + add.length, m: S.THIS, d: Math.min(r.d, dim), k: 'o', c: r.c, a: r.a, n: r.n || 'متكرر', r: r.i });
  }
  if (add.length) save({ ...S.store, e: [...S.store.e, ...add], nx: S.store.nx + add.length });
}

export function warmCache() { if (!('serviceWorker' in navigator)) return; navigator.serviceWorker.ready.then((reg) => { const urls = [...new Set([...performance.getEntriesByType('resource').map((x) => x.name), location.href.split('#')[0], new URL('index.html', location.href).href, new URL('manifest.webmanifest', location.href).href])].filter((x) => /^https:/.test(x) && !/firestore|googleapis\.com\/(identitytoolkit|v1)|securetoken|firebaseinstallations|fcm/.test(x)); const w = reg.active || navigator.serviceWorker.controller; if (w) w.postMessage({ t: 'warm', urls }); }).catch(() => {}); }

export const offNow = () => navigator.onLine === false;

// Called when the connection comes back and after boot: push whatever was saved offline through
// the normal merge path, so entries another device added meanwhile are kept.
export async function flushOffline() {
  if (!S.user || !S.loaded || !S.offPending || offNow()) return false;
  return commit(['main']);
}

export const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || (/^cx/.test(n) ? IC.tag : IC.other)}</svg>`;

export function toast(t) { const el = $('#toast'); if (!el) return; el.textContent = t; el.className = 'toast show'; clearTimeout(S.toastT); S.toastT = setTimeout(() => { el.className = 'toast'; }, 3200); }

export function applyTheme() {
  const t = S.store.th || 'auto';
  try { localStorage.setItem('fulusi.th', t); } catch (e) {}
  document.documentElement.setAttribute('data-theme', t);
}

export const ARD = '٠١٢٣٤٥٦٧٨٩';

export const toArD = (v) => String(v).replace(/[0-9]/g, (d) => ARD[+d]);

// An email, a link and a code are Latin text: their digits stay Latin so they can be copied,
// read out and matched as they are. Everything else on screen follows «شكل الأرقام».
const ADDR = /@|:\/\/|www\./i;
const codeTok = (tk) => /[A-Za-z]/.test(tk) && /[0-9]/.test(tk);
export const arDigitsIn = (v) => (ADDR.test(v) ? String(v) : String(v).split(/(\s+)/).map((tk) => (codeTok(tk) ? tk : toArD(tk))).join(''));

export function applyDigits() {
  if ((S.store && S.store.num || 'en') !== 'ar') return;
  if (S.digBusy) return; S.digBusy = true;
  try {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    const ns = []; let n; while ((n = w.nextNode())) ns.push(n);
    for (const t of ns) {
      const p = t.parentNode; if (!p) continue;
      const tg = p.nodeName; if (tg === 'SCRIPT' || tg === 'STYLE' || tg === 'TEXTAREA' || tg === 'INPUT') continue;
      if (p.closest && p.closest('[dir=ltr]')) continue;
      if (/[0-9]/.test(t.nodeValue)) t.nodeValue = arDigitsIn(t.nodeValue);
    }
    document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach((el) => { const ph = el.getAttribute('placeholder'); if (ph && /[0-9]/.test(ph)) el.setAttribute('placeholder', arDigitsIn(ph)); });
  } catch (e) {}
  S.digBusy = false;
}

export function openSheet() { S.qsAdd = null;
  // The picker dial always opens; drawSheet0 lifts it above the empty card's own
  // "سجّل أول حركة" button so it never covers it.
  // No autofocus on the amount: it opened the keyboard over the save bar before the user asked.
  // No category is picked for the user: the sheet opens with none and saving asks for one, so
  // an old choice is never saved under a new expense by accident.
  S.sh = { pick: true, kind: 'o', auto: true, cat: '', goal: 0, date: ymd(new Date()),  amt: '', note: '', sub: 0, adding: false, nl: '', ng: '' }; drawSheet(); }

export function closeSheet() { S.sh = null; drawSheet(); try { const b = $('#qsms'); if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } } catch (e) {} }

export const FEATURES = { sms_paste: { on: true, freeMonthly: 0 /* 0 = unlimited. Set a number later to cap free pastes per month. */ } };

export const smsOn = () => !!(FEATURES.sms_paste && FEATURES.sms_paste.on);

export function smsGate() { /* Pro hook: return {ok:false, why:'...'} here later. Currently free and open. */
  const f = FEATURES.sms_paste; if (!f || !f.on) return { ok: false, why: 'الميزة مقفولة.' };
  if (f.freeMonthly > 0) { let n = 0; try { const o = JSON.parse(localStorage.getItem('fulusi.smsn') || '{}'); if (o.m === ymd(new Date()).slice(0, 7)) n = o.n || 0; } catch (e) {} if (n >= f.freeMonthly) return { ok: false, why: 'خلصت اللصقات المجانية للشهر ده.' }; }
  return { ok: true };
}

export function smsCount() { try { const m = ymd(new Date()).slice(0, 7); const o = JSON.parse(localStorage.getItem('fulusi.smsn') || '{}'); localStorage.setItem('fulusi.smsn', JSON.stringify({ m, n: (o.m === m ? o.n || 0 : 0) + 1 })); } catch (e) {} }

export { SMS_MON } from '../lib/sms.js';

export const SMS_BR = [['food', 'carrefour|كارفور|spinneys|سبينيس|metro|مترو ماركت|seoudi|سعودي|خير زمان|kheir zaman|hyper|هايبر|talabat|طلبات|breadfast|بريد فاست|mcdonald|ماك|kfc|كنتاكي|elmenus|المنيو|starbucks|ستاربكس|cilantro|سيلانترو|costa|كوستا|dunkin|pizza|بيتزا|restaurant|مطعم|cafe|كافيه|bim|بيم|oscar|اوسكار|gourmet|جورميه'], ['move', 'uber|اوبر|careem|كريم|swvl|سويفل|indrive|inDrive|total|توتال|mobil|موبيل|wataniya|وطنيه|chillout|شيل اوت|cooperation|تعاون|ola|bus|petrol|بنزين|gas station|محطه'], ['bills', 'vodafone|فودافون|orange|اورنج|etisalat|اتصالات|telecom|المصريه للاتصالات|we |electric|كهرباء|gas|غاز|water|مياه|fawry|فوري|internet|انترنت'], ['fun', 'netflix|نتفليكس|shahid|شاهد|spotify|سبوتيفاي|cinema|سينما|vox|فوكس|playstation|steam|anghami|انغامي|youtube'], ['pers', 'pharmacy|صيدليه|seif|سيف|el ezaby|العزبي|ezaby|hospital|مستشفي|clinic|عياده|lab|معمل|zara|زارا|h&m|defacto|ديفاكتو|lc waikiki|nike|adidas|gym|جيم'], ['study', 'course|كورس|udemy|school|مدرسه|university|جامعه|book|كتب']];

export function smsCat(m) { const t = String(m || '').toLowerCase().replace(/[إأآ]/g, 'ا'); if (!t) return ''; for (const [c, re] of SMS_BR) if (new RegExp('(^|[^a-z])(' + re.toLowerCase() + ')', 'i').test(t)) return c; return ''; }

export function smsHtml() {
  if (!smsOn() || !S.sh || S.sh.wg) return '';
  const ban = S.sh.sms ? `<div class="qpv" style="margin:6px 0"><b>جاية من رسالة البنك.</b> راجع البيانات وأكّد قبل التسجيل. النوع والفئة مقترحين وتقدر تعدّلهم.${(S.sh.smsw || []).map((w) => '<br>• ' + esc(w)).join('')}</div>` : '';
  if (!S.sh.smsbox) return ban + `<div class="chips" style="margin:0 0 6px"><button type="button" class="chip" id="ssms">الصق رسالة البنك</button></div>`;
  return `<div class="subadd" id="smsbox"><label for="smsta" class="sub" style="font-size:13px">الصق رسالة البنك أو المحفظة هنا</label><textarea id="smsta" dir="auto" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" style="font:15px/22px inherit;font-family:inherit;direction:rtl;text-align:right" placeholder="مثال: تم خصم 250 جنيه من بطاقتك لدى كارفور بتاريخ 04/12/2026">${esc(S.sh.smst || '')}</textarea><div class="srow2"><button class="btn" id="smsgo" type="button">فهّم الرسالة</button><button class="btn ghost" id="smsx" type="button">إلغاء</button></div><p class="msg bad" id="smsmsg" role="status"></p></div>`;
}

export function smsWire() {
  const b0 = $('#ssms'); if (b0) b0.onclick = () => { const g = smsGate(); if (!g.ok) { $('#smsg2').textContent = g.why; return; } keepSheet(); S.sh.smsbox = true; drawSheet(); setTimeout(() => { const t = $('#smsta'); if (t) t.focus(); }, 60); };
  const x = $('#smsx'); if (x) x.onclick = () => { keepSheet(); S.sh.smsbox = false; S.sh.smst = ''; drawSheet(); };
  const go = $('#smsgo'); if (!go) return;
  go.onclick = () => {
    const ta = $('#smsta'), msg = $('#smsmsg'); const txt = ta.value; S.sh.smst = txt;
    const g = smsGate(); if (!g.ok) { msg.textContent = g.why; return; }
    const r = parseBankSms(txt);
    if (!r.ok) { msg.textContent = r.why === 'own' ? 'دي شكلها تحويل بين حساباتك، مش مصروف ولا دخل، فمسجلتهاش. ' : r.why === 'cur' ? 'مقدرتش أفهم الرسالة (العملة مش جنيه). ممكن تسجّلها بإيدك. ' : 'مقدرتش أفهم الرسالة. ممكن تسجّلها بإيدك. '; const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'chip'; bt.textContent = 'سجّل يدوي'; bt.onclick = () => { keepSheet(); S.sh.smsbox = false; S.sh.smst = ''; drawSheet(); }; msg.appendChild(bt); return; }
    keepSheet(); smsCount();
    let note = r.merchant || (r.transfer ? (r.kind === 'i' ? 'تحويل وارد' : 'تحويل') : ''); note = note.slice(0, 30);
    let cat = 'other'; if (r.kind === 'o' && !r.transfer) { cat = smsCat(r.merchant) || guessCat(r.merchant) || 'other'; }
    S.sh.kind = r.kind; S.sh.amt = String(r.amt); S.sh.note = note; S.sh.cat = cat; S.sh.auto = true; S.sh.sub = 0; if (r.date) S.sh.date = r.date; S.sh.smsbox = false; S.sh.smst = ''; S.sh.sms = true; S.sh.smsw = [];
    if (!r.date) S.sh.smsw.push('الرسالة مفيهاش تاريخ، فحطيت تاريخ النهارده. راجعه.');
    if (r.transfer) S.sh.smsw.push('ده تحويل، واتسجل ' + (r.kind === 'i' ? 'دخل' : 'مصروف') + ' كاقتراح. لو التحويل بين حساباتك إنت، متسجلهوش.');
    ta.value = '';
    drawSheet();
  };
}

export function keepSheet() { if (!S.sh) return; const a = $('#samt'), n = $('#snote'), dt = $('#sdate'); if (a) S.sh.amt = a.value; if (n) S.sh.note = n.value; if (dt) { const v = dpld(dt.value); if (v) S.sh.date = v; } }

export const dOff = (k) => ymd(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - k));

export const dfld = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '');

export const dpld = (txt) => { const m = digits(txt).trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/); if (!m) return null; const y0 = +m[3], y = y0 < 100 ? 2000 + y0 : y0, mo = +m[2], d = +m[1]; if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; const dt = new Date(y, mo - 1, d); if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null; return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); };

export function incHtml() {
  const chips = (S.store.ic || []).map((i) => `<button type="button" class="chip ${S.sh.isrc === i.v ? 'on' : ''}" data-isrc="${i.v}">${esc(i.l)}</button>`).join('');
  const box = S.sh.addi ? `<div class="subadd"><input id="inn" type="text" maxlength="20" autocomplete="off" placeholder="اسم النوع (مثلا: حوافز)" value="${esc(S.sh.inn || '')}"><div class="srow2"><button class="btn" id="iadd" type="button">أضف النوع</button><button class="btn ghost" id="icx" type="button">إلغاء</button></div></div>` : '';
  return `<div class="subhead"><b>نوع الدخل</b><small>اختياري</small></div><div class="chips">${chips}<button type="button" class="chip" id="newinc">+ نوع جديد</button></div>${box}`;
}

export function addIncSrc(name) {
  const l = String(name || '').replace(/[<>&"'`]/g, '').trim().slice(0, 20); if (!l) return { ok: false, err: 'اكتب اسم النوع.' };
  if ((S.store.ic || []).some((i) => i.l === l)) return { ok: false, err: 'النوع ده موجود.' };
  if ((S.store.ic || []).length >= 30) return { ok: false, err: 'وصلت الحد الأقصى.' };
  const v = 'ix' + ((S.store.ic || []).reduce((m, c) => Math.max(m, +c.v.slice(2) || 0), 0) + 1);
  return { ok: true, v, next: { ...S.store, ic: [...(S.store.ic || []), { v, l }] } };
}

export function addCustomCat(name, b) {
  const l = String(name || '').replace(/[<>&"'`]/g, '').trim().slice(0, 20); if (!l) return { ok: false, err: 'اكتب اسم التصنيف.' };
  if (CATS.some((c) => c.l === l)) return { ok: false, err: 'التصنيف ده موجود.' };
  if ((S.store.cc || []).length >= 30) return { ok: false, err: 'وصلت الحد الأقصى للتصنيفات.' };
  const v = 'cx' + ((S.store.cc || []).reduce((m, c) => Math.max(m, +c.v.slice(2) || 0), 0) + 1), bb = b === 'need' ? 'need' : 'want';
  return { ok: true, v, next: { ...S.store, cc: [...(S.store.cc || []), { v, l, b: bb }] } };
}

export function mdHtml() {
  const cats = CATS.map((c) => `<button type="button" class="mdcat ${c.v === S.sh.cat ? 'on' : ''}" data-sc="${c.v}">${ic(c.v)}<span>${esc(c.l)}</span></button>`).join('') + '<button type="button" class="mdcat" id="newcat">' + ic('plus') + '<span>تصنيف جديد</span></button>';
  let det = '';
  // The one line that asks for a category lives under the grid (#scatmsg), so this block stays empty.
  if (!S.sh.cat) det = '';
  else if (S.sh.cat === 'save') det = '<div class="mdhint">ادخار بدون فروع. اختار الهدف تحت.</div>';
  else {
    const bs = subList(S.sh.cat);
    det = `<div class="subhead"><b>${esc(catLabel(S.sh.cat))}</b><small>فرع (اختياري)</small></div><div class="mdb">` + bs.map((b) => `<button type="button" class="sbtn ${b.i === S.sh.sub ? 'on' : ''}" data-sub="${b.i}">${ic(b.g || S.sh.cat)}<span>${esc(b.l)}</span></button>`).join('') + `<button type="button" class="sbtn snew" id="snew">${ic('plus')}<span>فرع جديد</span></button></div>`;
  }
  const add = S.sh.adding && S.sh.cat !== 'save' ? `<div class="subadd"><input id="snl" type="text" maxlength="20" autocomplete="off" placeholder="اسم الفرع (مثلا: إنترنت)" value="${esc(S.sh.nl)}"><div class="chips">${SUBIC.map((g) => `<button type="button" class="chip sic ${S.sh.ng === g ? 'on' : ''}" data-sg="${g}" aria-label="${g}">${ic(g)}</button>`).join('')}</div><div class="srow2"><button class="btn" id="sadd" type="button">أضف الفرع</button><button class="btn ghost" id="sacx" type="button">إلغاء</button></div></div>` : '';
  const addc = S.sh.addc ? `<div class="subadd"><input id="cnn" type="text" maxlength="20" autocomplete="off" placeholder="اسم التصنيف (مثلا: حوافز)" value="${esc(S.sh.cn || '')}"><div class="chips"><button type="button" class="chip ${S.sh.cb === 'need' ? 'on' : ''}" data-cbk="need">ضرورة</button><button type="button" class="chip ${S.sh.cb !== 'need' ? 'on' : ''}" data-cbk="want">رغبة</button></div><div class="srow2"><button class="btn" id="cadd" type="button">أضف التصنيف</button><button class="btn ghost" id="ccx" type="button">إلغاء</button></div></div>` : '';
  return `<div class="md"><div class="mdc">${cats}</div>${det}</div>${add}${addc}`;
}

export function drawSheet() { drawSheet0(); syncLayers(); }

