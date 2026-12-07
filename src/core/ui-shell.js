// The app shell: the entry sheet, the auth screen, the tour, the guest screen and guest import, the shell with the hero and the tab bar, and the quick-add parser tables.
import { S } from '../state.js';
import { $, fb, subList, refreshClock, app, auth, catLabel, cleanE, lifeOn, curName, subBar, tms, CATS, PRESETS } from './config.js';
import { closeSheet, drawSheet, save, smsHtml, mdHtml, incHtml, srcPick, defSrc, srcWarn, dOff, dfld, smsWire, keepSheet, qsCreate, addIncSrc, addCustomCat, nid, toast, dpld, ic, budgetNote, subBudgetNote, applyDigits, micToggle, checkAdmin, stats, applyRecurring, openSheet, subById, micSay } from './actions.js';
import { XCSS, XH, render, ntAlerts, installedMode, SIGNIN_FLAG } from './render.js';
import { esc, num, fmt, mname, digits } from '../lib/format.js';
import { dparse, SR, ymd, addEntry, entryDate } from './entries.js';
import { signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail, createUserWithEmailAndPassword, sendEmailVerification, signInWithEmailAndPassword, waitForPendingWrites, signOut, getDocs, collection, setDoc, doc, serverTimestamp } from '../firebase.js';
import { wlAvail, switchW } from './reports.js';
export function drawSheet0() {
  const el = $('#sheet'); if (!el) return;
  if (!S.sh) { el.innerHTML = ''; document.body.classList.remove('lock'); return; }
  document.body.classList.add('lock');
  if (S.sh.pick) {
    const fb = $('#fab'), fr = fb ? fb.getBoundingClientRect() : null, cx = fr ? Math.round(fr.left + fr.width / 2) : Math.round(innerWidth / 2), bt = fr ? Math.round(innerHeight - fr.top + 12) : 100;
    const svg = (p) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"><path d="${p}"/></svg>`;
    el.innerHTML = `<style>.sdscrim{position:fixed;inset:0;background:rgba(20,28,25,.24);z-index:70;animation:sdf .2s ease both}.sddial{position:fixed;transform:translateX(-50%);z-index:71;display:flex;flex-direction:column;align-items:stretch;gap:10px;width:156px}.sdb{display:flex;align-items:center;gap:12px;height:50px;border:0;border-radius:25px;padding:0 8px;background:var(--card);color:var(--ink);font-family:inherit;font-size:16px;font-weight:700;box-shadow:0 10px 28px rgba(0,0,0,.2),0 1px 3px rgba(0,0,0,.12);cursor:pointer;opacity:0;transform-origin:50% 100%;transform:translateY(34px) scale(.5);animation:sdp .34s cubic-bezier(.22,1.25,.36,1) forwards}.sdb.inc{animation-delay:.03s}.sdb.out{animation-delay:.09s}.sdb:active{transform:scale(.97)}.sdb span{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;flex:none}.sdb b{flex:1;text-align:center;padding-inline-end:26px}.sdb.out span{background:#d33a45}.sdb.inc span{background:#4f9a88}@keyframes sdp{to{opacity:1;transform:none}}@keyframes sdf{from{opacity:0}}</style><div class="sdscrim" id="scrim"></div><div class="sddial" style="left:${cx}px;bottom:${bt}px"><button type="button" class="sdb inc" data-pk="i"><span>${svg('M12 5v14M5 12h14')}</span><b>دخل</b></button><button type="button" class="sdb out" data-pk="o"><span>${svg('M5 12h14')}</span><b>مصروف</b></button></div>`;
    // The dial floats above the tab bar and can land on the empty card's own
    // "سجّل أول حركة" button. Lift it just clear of that button instead of hiding it.
    { const dl = el.querySelector('.sddial'), cta = document.querySelector('[data-emp="add"]');
      if (dl && cta) { const d = dl.getBoundingClientRect(), c = cta.getBoundingClientRect();
        const need = Math.round(d.bottom - c.top + 12);
        if (need > 0 && d.top - need > 56) dl.style.bottom = (bt + need) + 'px'; } }
    $('#scrim').onclick = closeSheet;
    document.querySelectorAll('[data-pk]').forEach((b) => b.onclick = () => { S.sh.kind = b.dataset.pk; S.sh.pick = false; drawSheet(); });
    return;
  }
  const goalChips = S.sh.kind === 'o' && S.sh.cat === 'save' && S.store.gl.length ? `<label>على أنهي هدف؟</label>${chipsHtml('sgoal', S.store.gl.map((g) => [g.i, g.n]), S.sh.goal || S.store.gl[0].i)}` : '';
  el.innerHTML = `<div class="scrim" id="scrim"></div><div class="sheet" role="dialog" aria-label="تسجيل حركة"><div class="grab"></div>${XCSS()}${XH(S.sh.kind === 'i' ? 'تسجيل دخل' : (S.sh.cat === 'save' ? 'تسجيل ادخار' : 'تسجيل مصروف'))}
  ${smsHtml()}
  ${S.sh.wg ? '' : `<div class="chips" style="margin:0 0 6px"><span class="dtag w" style="font-weight:700">${S.sh.kind === 'i' ? 'دخل' : 'مصروف'}</span><button type="button" class="chip" data-sk="${S.sh.kind === 'i' ? 'o' : 'i'}">غيّر لـ ${S.sh.kind === 'i' ? 'مصروف' : 'دخل'}</button></div>`}
  <div class="amtbox"><input id="samt" class="amt" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(S.sh.amt)}"><span>جنيه</span></div>
  <div class="chips qamt">${[10, 20, 50, 100, 200].map((v) => `<button type="button" class="chip ${String(S.sh.amt) === String(v) ? 'on' : ''}" data-qamt="${v}">${v}</button>`).join('')}</div>
  ${S.sh.kind === 'o' ? mdHtml() : incHtml()}
  ${goalChips}
  <div class="subhead"><b>${S.sh.kind === 'i' ? 'دخل على أنهي مصدر؟' : 'دفعت منين؟'}</b><small>اختياري</small></div>${srcPick(S.sh.fa === undefined ? defSrc() : S.sh.fa, 'data-fsrc', 'sheet')}<div id="swarn">${S.sh.kind === 'o' ? srcWarn(S.sh.fa === undefined ? defSrc() : S.sh.fa, num(S.sh.amt)) : ''}</div>
  <input id="snote" type="text" maxlength="30" autocomplete="off" placeholder="${S.sh.kind === 'o' ? 'اسم المصروف (مثلا: غاز) والتصنيف يتحدد لوحده' : 'ملاحظة (اختياري)'}" value="${esc(S.sh.note)}">
  ${S.sh.kind === 'o' && S.sh.cat !== 'save' ? `<p class="sub" style="font-size:13px;margin:4px 0">${S.sh.auto ? 'التصنيف بيتحدد لوحده من الاسم. تقدر تغيّره لو عايز.' : 'التصنيف اللي اخترته.'}</p>` : ''}
  <div class="chips" style="margin-top:10px"><button type="button" class="chip ${S.sh.date === dOff(0) ? 'on' : ''}" data-sd="0">النهارده</button><button type="button" class="chip ${S.sh.date === dOff(1) ? 'on' : ''}" data-sd="1">امبارح</button></div><label for="sdate" class="sub" style="font-size:13px">تاريخ الحركة (يوم/شهر/سنة)</label><input id="sdate" type="text" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="10" placeholder="يوم/شهر/سنة" value="${esc(dfld(S.sh.date))}">
  <p class="msg bad" id="smsg2"></p>
  <div class="sheetfoot"><button class="btn big2" id="ssave" type="button">سجّل ${S.sh.kind === 'i' ? 'الدخل' : S.sh.cat === 'save' ? 'الادخار' : 'المصروف'}</button>
  <div class="srow">${S.sh.kind === 'o' && S.sh.cat !== 'save' ? '<button class="btn ghost" id="sqk" type="button">احفظه كزر سريع</button>' : '<span></span>'}<button class="btn ghost" id="sx" type="button">إلغاء</button></div></div>
  </div>`;
  $('#scrim').onclick = closeSheet; $('#sx').onclick = closeSheet; smsWire();
  document.querySelectorAll('[data-fsrc]').forEach((b) => b.onclick = () => { keepSheet(); const v = +b.dataset.fsrc, cur = S.sh.fa === undefined ? defSrc() : S.sh.fa; S.sh.fa = cur === v ? 0 : v; drawSheet(); });
  document.querySelectorAll('[data-qsadd]').forEach((b) => b.onclick = () => { keepSheet(); S.qsAdd = 'sheet'; drawSheet(); setTimeout(() => { const q = $('#qsn'); if (q) q.focus(); }, 50); });
  if ($('#qsno')) $('#qsno').onclick = () => { keepSheet(); S.qsAdd = null; drawSheet(); };
  if ($('#qsok')) $('#qsok').onclick = () => { keepSheet(); const f = qsCreate(); if (!f) return; S.sh.fa = f.i; S.qsAdd = null; save({ ...S.store, fa: [...S.store.fa, f] }); drawSheet(); };
  if ($('#samt')) $('#samt').addEventListener('input', () => { const w = $('#swarn'); if (w && S.sh && S.sh.kind === 'o') w.innerHTML = srcWarn(S.sh.fa === undefined ? defSrc() : S.sh.fa, num($('#samt').value)); });
  document.querySelectorAll('[data-sk]').forEach((b) => b.onclick = () => { keepSheet(); S.sh.kind = b.dataset.sk; drawSheet(); });
  document.querySelectorAll('[data-sc]').forEach((b) => b.onclick = () => { keepSheet(); S.sh.cat = b.dataset.sc; S.sh.auto = false; S.sh.sub = 0; S.sh.adding = false; drawSheet(); });
  const sn2 = $('#snote'); if (sn2) sn2.addEventListener('input', () => { if (!S.sh || !S.sh.auto || S.sh.kind !== 'o' || S.sh.cat === 'save') return; const g = guessCat(sn2.value); if (g && g !== S.sh.cat) { const v = sn2.value, c0 = sn2.selectionStart; keepSheet(); S.sh.cat = g; S.sh.sub = 0; drawSheet(); const n = $('#snote'); if (n) { n.focus(); try { n.setSelectionRange(c0, c0); } catch (e) {} } } });
  document.querySelectorAll('[data-sub]').forEach((b) => b.onclick = () => { keepSheet(); const v = +b.dataset.sub; S.sh.sub = S.sh.sub === v ? 0 : v; drawSheet(); });
  const sn = $('#snew'); if (sn) sn.onclick = () => { keepSheet(); S.sh.adding = true; drawSheet(); setTimeout(() => { const i = $('#snl'); if (i) i.focus(); }, 60); };
  document.querySelectorAll('[data-isrc]').forEach((b) => b.onclick = () => { keepSheet(); S.sh.isrc = S.sh.isrc === b.dataset.isrc ? '' : b.dataset.isrc; drawSheet(); });
  const ni = $('#newinc'); if (ni) ni.onclick = () => { keepSheet(); S.sh.addi = true; drawSheet(); setTimeout(() => { const i = $('#inn'); if (i) i.focus(); }, 60); };
  const icx = $('#icx'); if (icx) icx.onclick = () => { keepSheet(); S.sh.addi = false; drawSheet(); };
  const iadd = $('#iadd'); if (iadd) iadd.onclick = () => { keepSheet(); const r = addIncSrc($('#inn').value); if (!r.ok) { $('#smsg2').textContent = r.err; return; } S.sh.isrc = r.v; S.sh.addi = false; S.sh.inn = ''; drawSheet(); save(r.next); };
  const nc = $('#newcat'); if (nc) nc.onclick = () => { keepSheet(); S.sh.addc = true; drawSheet(); setTimeout(() => { const i = $('#cnn'); if (i) i.focus(); }, 60); };
  const ccx = $('#ccx'); if (ccx) ccx.onclick = () => { keepSheet(); S.sh.addc = false; drawSheet(); };
  document.querySelectorAll('[data-cbk]').forEach((b) => b.onclick = () => { keepSheet(); S.sh.cn = $('#cnn').value; S.sh.cb = b.dataset.cbk; drawSheet(); });
  const cadd = $('#cadd'); if (cadd) cadd.onclick = () => { keepSheet(); const r = addCustomCat($('#cnn').value, S.sh.cb); if (!r.ok) { $('#smsg2').textContent = r.err; return; } S.sh.cat = r.v; S.sh.sub = 0; S.sh.addc = false; S.sh.cn = ''; drawSheet(); save(r.next); };
  const sx2 = $('#sacx'); if (sx2) sx2.onclick = () => { keepSheet(); S.sh.adding = false; drawSheet(); };
  document.querySelectorAll('[data-sg]').forEach((b) => b.onclick = () => { keepSheet(); S.sh.nl = $('#snl').value; S.sh.ng = S.sh.ng === b.dataset.sg ? '' : b.dataset.sg; drawSheet(); });
  const sa = $('#sadd'); if (sa) sa.onclick = () => { keepSheet(); const l = $('#snl').value.trim().slice(0, 20); if (!l) { $('#smsg2').textContent = 'اكتب اسم الفرع.'; return; } const ex = subList(S.sh.cat).find((b) => b.l === l); if (ex && ex.i >= 100000) { S.sh.sub = ex.i; S.sh.adding = false; drawSheet(); return; } const id = ex ? ex.i : nid(S.store.sc); S.sh.sub = id; S.sh.adding = false; S.sh.nl = ''; const g = S.sh.ng; S.sh.ng = ''; drawSheet(); if (!ex) save({ ...S.store, sc: [...S.store.sc, { i: id, c: S.sh.cat, l, g }] }); };
  document.querySelectorAll('[data-qamt]').forEach((b) => b.onclick = () => { keepSheet(); S.sh.amt = b.dataset.qamt; drawSheet(); });
  document.querySelectorAll('[data-sd]').forEach((b) => b.onclick = () => { keepSheet(); S.sh.date = dOff(+b.dataset.sd); drawSheet(); });
  document.querySelectorAll('[data-chips=sgoal] .chip').forEach((b) => b.onclick = () => { keepSheet(); S.sh.goal = +b.dataset.v; drawSheet(); });
  const q = $('#sqk'); if (q) q.onclick = () => { keepSheet(); const a = num(S.sh.amt), n = S.sh.note.trim().slice(0, 20); if (!a || !n) { $('#smsg2').textContent = 'اكتب المبلغ واسم في الملاحظة الأول.'; return; } const c = S.sh.cat; S.sh = null; drawSheet(); toast('اتحفظ زر سريع: ' + n); save({ ...S.store, qk: [...S.store.qk, { i: nid(S.store.qk), l: n, c, a }] }); };
  $('#sdate').onchange = () => { const el = $('#sdate'); if (el && String(el.value || '').trim() && !dpld(el.value)) toast('التاريخ كده: يوم/شهر/سنة'); keepSheet(); drawSheet(); };
  $('#ssave').onclick = () => {
    keepSheet(); if (S.sh.kind === 'o' && S.sh.auto && S.sh.cat !== 'save') { const g = guessCat(S.sh.note); if (g) S.sh.cat = g; }
    refreshClock(); const a = num(S.sh.amt); if (!a) { $('#smsg2').textContent = 'اكتب مبلغ أكبر من صفر.'; return; }
    if (!dparse(S.sh.date)) { $('#smsg2').textContent = 'اكتب تاريخ صحيح.'; return; } const m = S.sh.date.slice(0, 7), d = +S.sh.date.slice(8, 10);
    const e = { i: S.store.nx, m, d, k: S.sh.kind, c: S.sh.kind === 'i' ? ((S.store.ic || []).some((i) => i.v === S.sh.isrc) ? S.sh.isrc : 'in') : S.sh.cat, a, n: S.sh.note.trim().slice(0, 30) };
    if (S.sh.kind === 'o' && S.sh.cat !== 'save' && S.sh.sub && subList(S.sh.cat).some((b) => b.i === S.sh.sub)) e.s = S.sh.sub;
    if (S.sh.kind === 'o' && S.sh.cat === 'save' && S.store.gl.length) e.g = S.store.gl.some((g) => g.i === S.sh.goal) ? S.sh.goal : S.store.gl[0].i;
    try { if (e.k === 'o') localStorage.setItem('fulusi.lc', e.c); } catch (er) {}
    const fsel = S.sh.fa === undefined ? defSrc() : S.sh.fa; if (fsel && S.store.fa.some((f) => f.i === fsel)) e.fa = fsel;
    if (S.qEditFrom) { vqLog('edit', S.qEditFrom.raw, { amt: a, cat: e.c, sub: e.s || 0, note: e.n }); S.qEditFrom = null; }
    const wg0 = S.sh.wg || 0; toast((wg0 ? 'مبروك ✓ ' : '') + 'اتسجل ✓' + (e.k === 'o' ? budgetNote(e.c, a) + (e.s ? subBudgetNote(e.s, a) : '') : '')); S.sh = null; drawSheet();
    save({ ...S.store, fl: e.fa || 0, e: [...S.store.e, e], nx: S.store.nx + 1, wl: wg0 ? S.store.wl.map((x) => x.i === wg0 ? { ...x, got: 1 } : x) : S.store.wl });
  };
  try { applyDigits(); } catch (e) {}
}

export function authView() {
  const up = S.authMode === 'up';
  app.innerHTML = `<div class="auth auth2"><style>.auth2{padding:18px 20px 18px;text-align:center}.a2-logo{width:64px;height:64px;margin:0 auto 10px;border-radius:20px;display:flex;align-items:center;justify-content:center}.auth2 h1{margin:0}.auth2>.sub{margin:4px 0 14px}.a2-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px 16px 12px;text-align:start;box-shadow:0 6px 24px rgba(37,31,33,.05)}.a2-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:0!important;border-radius:12px;min-height:48px}.a2-or{display:flex;align-items:center;gap:10px;color:var(--ink3);font-size:13px;margin:12px 0 2px}.a2-or:before,.a2-or:after{content:"";flex:1;height:1px;background:var(--line)}.a2-card label{margin:10px 0 4px}.a2-card input{border-radius:12px;min-height:48px}.a2-g{margin-top:0}.a2-card .btn[type=submit]{border-radius:12px;min-height:48px;margin-top:12px;width:100%}.a2-card .msg{text-align:center;min-height:24px;line-height:24px;margin:6px 0 0;font-size:14px}.a2-links{margin:8px 0 0;display:flex;flex-direction:column;align-items:center}.auth2 .note{border:0;background:var(--sand);border-radius:12px;padding:10px 14px;margin:10px 0 0;font-size:13px;text-align:center;color:var(--ink2)}.a2-card .btn[type=submit]{background:#2a7a66;color:#fff}.a2-card .btn[type=submit]:disabled{background:#6f676a;color:#fff;opacity:1;cursor:not-allowed}.a2-card .btn[type=submit]:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.a2-g{height:48px;min-height:48px;padding:0 16px}.a2-links{gap:8px;width:100%}.a2-links .lnk{width:100%;min-height:44px;padding:0 16px;display:flex;align-items:center;justify-content:center;border:1px solid var(--bdin);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:600;text-decoration:none;cursor:pointer}.a2-links .lnk:focus-visible,.a2-links .link:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.a2-fp{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:0 4px;margin:10px 0 0;font-size:13px}.a2-fp a{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:10px 8px;margin:-10px 0;line-height:24px;color:var(--ink2);text-decoration:underline}.vh{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}@media(max-width:420px){.auth2{padding:12px 16px 8px}.auth2>.sub{margin:4px 0 10px}.a2-card{padding:14px 16px 6px}.a2-links{gap:6px}.auth2 .note{padding:8px 12px}}</style><div class="a2-logo"><img src="icon.png" width="64" height="64" alt="فلوسي" style="border-radius:20px;display:block"></div><h1>فلوسي</h1><p class="sub">${up ? 'اعمل حساب عشان بياناتك تتحفظ وتتزامن على كل أجهزتك.' : 'سجّل دخولك عشان تشوف فلوسك.'}</p><div class="a2-card"><form id="af" novalidate><label for="em">الإيميل</label><input id="em" name="email" lang="en" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="name@example.com" required><label for="pw">كلمة السر ${up ? '(6 حروف على الأقل)' : ''}</label><input id="pw" name="password" lang="en" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" dir="ltr"${up ? ' minlength="6"' : ''} required><button class="btn" type="submit" aria-describedby="ahint">${up ? 'إنشاء الحساب' : 'دخول'}</button><span class="vh" id="ahint">الزرار بيتفعّل لما تكتب الإيميل وكلمة السر.</span></form><div class="a2-or"><span>أو</span></div><button class="btn sec a2-g" id="gbtn" type="button"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg><span>دخول بحساب جوجل</span></button><p class="msg bad" id="aerr" role="alert" aria-live="polite">${esc(S.authErr)}</p></div><div class="a2-links"><button class="lnk" id="swap" type="button">${up ? 'عندي حساب، دخول' : 'معنديش حساب، إنشاء حساب'}</button>${up ? '' : '<button class="link" id="reset" type="button">نسيت كلمة السر</button>'}</div><div class="note">🔒 بياناتك مرتبطة بحسابك أنت بس، ومحدش تاني يقدر يشوفها.</div><div class="a2-fp"><a href="about.html">من نحن</a><a href="blog.html">مقالات</a><a href="privacy.html">الخصوصية</a><a href="terms.html">الشروط</a><a href="refund.html">الاسترجاع</a><a href="contact.html">تواصل معنا</a><a class="fbi" href="https://www.facebook.com/Felousi/" target="_blank" rel="noopener" aria-label="فلوسي على فيسبوك" title="فلوسي على فيسبوك"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.21 10.44 22v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.44 2.91h-2.34V22C18.34 21.21 22 17.08 22 12.06z"/></svg>فيسبوك</a></div></div>`;
  // One place for the inline message: it also owns aria-invalid / aria-describedby so a
  // screen reader hears which field is wrong, and clears them as soon as the error goes.
  const aerr = $('#aerr');
  const setErr = (msg, field) => {
    aerr.className = msg ? 'msg bad' : 'msg';
    aerr.textContent = msg;
    ['#em', '#pw'].forEach((sel) => { const el = $(sel); if (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); } });
    if (msg && field) { const el = $(field); if (el) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', 'aerr'); } }
  };
  // The wait belongs inside the button that is waiting, so the message line stays for errors only.
  const sBtn = $('#af button[type=submit]'), sLabel = sBtn.textContent.trim(), sWait = up ? 'جاري الإنشاء...' : 'جاري الدخول...';
  let sending = false;
  const ready = () => !!($('#em').value.trim() && $('#pw').value);
  const syncBtn = () => { const off = sending || !ready(); sBtn.disabled = off; sBtn.setAttribute('aria-disabled', off ? 'true' : 'false'); };
  const busy = (on) => { sending = on; sBtn.textContent = on ? sWait : sLabel; sBtn.setAttribute('aria-busy', on ? 'true' : 'false'); syncBtn(); };
  $('#em').addEventListener('input', syncBtn);
  $('#pw').addEventListener('input', syncBtn);
  syncBtn();
  const gb = $('#gbtn'), gs = gb.querySelector('span'), gLabel = gs.textContent;
  gb.onclick = async () => {
    if (gb.disabled) return;
    setErr(''); gb.disabled = true; gb.setAttribute('aria-busy', 'true'); gs.textContent = 'لحظة...';
    try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { S.authErr = ((e && e.code) || '').includes('popup-closed') ? 'قفلت نافذة جوجل قبل ما تكمّل.' : authMsg(e); setErr(S.authErr); }
    finally { gs.textContent = gLabel; gb.disabled = false; gb.setAttribute('aria-busy', 'false'); }
  };
  $('#swap').onclick = () => { S.authMode = up ? 'in' : 'up'; S.authErr = ''; authView(); };
  const r = $('#reset'); if (r) r.onclick = async () => {
    const em = $('#em').value.trim(); if (!em) { setErr('اكتب الإيميل الأول.', '#em'); return; }
    try { await sendPasswordResetEmail(auth, em); setErr(''); toast('بعتنالك رسالة على الإيميل لتغيير كلمة السر.'); } catch (e) { setErr(authMsg(e)); }
  };
  $('#af').onsubmit = async (ev) => {
    ev.preventDefault();
    const em = $('#em').value.trim(), pw = $('#pw').value;
    if (!em) { setErr('اكتب الإيميل الأول.', '#em'); return; }
    if (!pw) { setErr('اكتب كلمة السر.', '#pw'); return; }
    // the length rule is answered here first so a short password is refused instantly,
    // not after a round trip; the server check stays exactly as it was
    if (up && pw.length < 6) { setErr('كلمة السر لازم 6 حروف على الأقل.', '#pw'); return; }
    setErr(''); busy(true);
    try { if (up) { const cr = await createUserWithEmailAndPassword(auth, em, pw); try { await sendEmailVerification(cr.user); } catch (e2) {} } else await signInWithEmailAndPassword(auth, em, pw); }
    catch (e) { S.authErr = authMsg(e); setErr(S.authErr); }
    finally { busy(false); }
  };
}

export async function shareWeek() {
  refreshClock();
  const days = []; for (let k = 6; k >= 0; k--) { const d = new Date(S.now.getFullYear(), S.now.getMonth(), S.now.getDate() - k, 12); const m = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); days.push({ d, v: S.store.e.filter((x) => x.m === m && x.d === d.getDate() && x.k === 'o' && x.c !== 'save').reduce((t, x) => t + x.a, 0) }); }
  const tot = days.reduce((t, x) => t + x.v, 0);
  if (!(tot > 0)) { toast('سجّل مصاريف الأسبوع الأول وبعدين شاركها.'); return; }
  try { await Promise.race([document.fonts.load('700 40px Cairo'), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.direction = 'rtl'; g.textAlign = 'center';
  const F = (w, z) => w + ' ' + z + 'px Cairo, Tahoma, sans-serif';
  g.fillStyle = '#fcfaf7'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2a6f5c'; g.fillRect(0, 0, W, 14);
  try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'icon.png'; }); g.save(); g.beginPath(); g.roundRect(W / 2 - 60, 70, 120, 120, 34); g.clip(); g.drawImage(im, W / 2 - 60, 70, 120, 120); g.restore(); } catch (e) {}
  g.fillStyle = '#251f21'; g.font = F('700', 64); g.fillText('مصروفي الأسبوع', W / 2, 300);
  const f1 = days[0].d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' }), f2 = days[6].d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
  g.fillStyle = '#7a6f70'; g.font = F('400', 38); g.fillText('من ' + f1 + ' إلى ' + f2, W / 2, 365);
  g.fillStyle = '#2a6f5c'; g.font = F('700', 150); g.fillText(Math.round(tot).toLocaleString('en-US') + ' ج', W / 2, 560);
  const mx = Math.max(...days.map((x) => x.v)), bw = 96, gap = 32, x0 = (W - (7 * bw + 6 * gap)) / 2, base = 1040, hmax = 340;
  days.forEach((x, k) => { const h = Math.max(x.v > 0 ? 14 : 6, x.v / mx * hmax), xx = x0 + (6 - k) * (bw + gap); g.fillStyle = x.v === mx ? '#2a6f5c' : '#b9d3ca'; g.beginPath(); g.roundRect(xx, base - h, bw, h, 18); g.fill(); g.fillStyle = '#7a6f70'; g.font = F('400', 30); g.fillText(x.d.toLocaleDateString('ar-EG', { weekday: 'short' }), xx + bw / 2, base + 52); });
  g.fillStyle = '#251f21'; g.font = F('700', 56); g.fillText('فلوسي', W / 2, 1200);
  g.fillStyle = '#7a6f70'; g.font = F('400', 36); g.fillText('اعرف فلوسك راحت فين', W / 2, 1255);
  g.direction = 'ltr'; g.fillStyle = '#2a6f5c'; g.font = '600 38px Cairo, Tahoma, sans-serif'; g.fillText('fulusiii.vercel.app', W / 2, 1310);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  if (!blob) { toast('معرفناش نجهز الصورة، جرّب تاني.'); return; }
  const file = new File([blob], 'fulusi-week.png', { type: 'image/png' }), txt = 'مصروفي الأسبوع على فلوسي 👇 https://fulusiii.vercel.app';
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'fulusi-week.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('نزّلنا الصورة، ابعتها على واتساب أو الستوري.');
}

export const TOUR = [
  ['mic', 'سجّل مصروفك بصوتك', 'اضغط المايك وقول «50 مواصلات»، والتطبيق يفهمك ويسجّلها.'],
  ['clip', 'الصق رسالة البنك', 'انسخ رسالة البنك والصقها، والتطبيق يطلّع المبلغ والتاريخ. الرسالة نفسها مبتتخزنش.'],
  ['wallet', 'سجل الديون', 'اللي ليك واللي عليك في مكان واحد: سجّل كل دين وقسط وتابع المتبقي وتواريخ السداد.'],
  ['clock', 'الجمعية', 'سجّل جمعيتك وتابع الأقساط المتبقية والدور بتاعك كل شهر.'],
  ['chart', 'شارك مصروفك الأسبوع', 'اعمل صورة بمصروف أسبوعك وابعتها على واتساب أو الستوري.']
];

export function maybeTour(force) {
  if (document.getElementById('tour')) return;
  if (!force) { if (S.user) return; try { if (localStorage.getItem('fls.tour')) return; } catch (e) { return; } }
  let n = 0; const o = document.createElement('div'); o.id = 'tour';
  const done = () => { try { localStorage.setItem('fls.tour', '1'); } catch (e) {} o.remove(); };
  const draw = () => {
    const [i, t, d] = TOUR[n], last = n === TOUR.length - 1;
    o.innerHTML = '<div class="tr-b"><button type="button" class="tr-skip" id="tskip">تخطي</button><div class="tr-ic">' + ic(i) + '</div><h2>' + esc(t) + '</h2><p>' + esc(d) + '</p><div class="tr-dots">' + TOUR.map((_, k) => '<i' + (k === n ? ' class="on"' : '') + '></i>').join('') + '</div><button type="button" class="btn tr-go" id="tgo">' + (last ? 'ابدأ' : 'التالي') + '</button></div>';
    $('#tskip').onclick = done; $('#tgo').onclick = () => { if (last) done(); else { n++; draw(); } };
  };
  o.style.cssText = 'position:fixed;inset:0;z-index:200;background:var(--page);display:flex;align-items:center;justify-content:center;padding:24px';
document.body.appendChild(o); draw();
}


export async function guestImport() {
  if (S.gImp || !S.user || !S.loaded || S.aw !== 'main') return;
  let raw = null; try { raw = localStorage.getItem('fulusi.guest'); } catch (e) { return; }
  if (!raw) return;
  if (S.emig && !S.entsReady) return;
  let G = null; try { G = JSON.parse(raw); } catch (e) { G = null; }
  if (!G || typeof G !== 'object') { try { localStorage.removeItem('fulusi.guest'); } catch (e) {} return; }
  const g = cleanE(G.e || []);
  const LISTS = ['gm', 'db', 'gl', 'wl', 'qk', 'rc', 'cc', 'sc'];
  const listsIn = LISTS.filter((k) => Array.isArray(G[k]) && G[k].length > 0);
  const miscIn = !!(G.inc > 0 || (G.sal && G.sal.a > 0) || (G.bg && Object.keys(G.bg).length) || (G.sbg && Object.keys(G.sbg).length) || (G.gn && String(G.gn).trim()));
  if (!g.length && !listsIn.length && !miscIn) { try { localStorage.removeItem('fulusi.guest'); } catch (e) {} return; }
  S.gImp = true;
  try {
    const st = { ...S.store };
    const base = st.nx || 1;
    const ne = g.map((x, k) => { const o = { ...x, i: base + k }; delete o.g; return o; });
    st.e = [...(st.e || []), ...ne];
    st.nx = base + ne.length;
    let moved = 0;
    LISTS.forEach((k) => {
      const srcl = Array.isArray(G[k]) ? G[k] : []; if (!srcl.length) return;
      const cur = Array.isArray(st[k]) ? st[k].slice() : [];
      let mx = cur.reduce((m, x) => Math.max(m, +((x && x.i) || 0)), 0);
      srcl.forEach((x) => { if (!x || typeof x !== 'object') return; cur.push({ ...x, i: ++mx }); moved++; });
      st[k] = cur;
    });
    ['bg', 'sbg'].forEach((k) => { if (G[k] && typeof G[k] === 'object') { const t = { ...(st[k] || {}) }; Object.keys(G[k]).forEach((kk) => { if (!(kk in t)) t[kk] = G[k][kk]; }); st[k] = t; } });
    if (!(st.inc > 0) && G.inc > 0) st.inc = G.inc;
    if (!(st.sal && st.sal.a > 0) && G.sal && G.sal.a > 0) st.sal = G.sal;
    if (!(st.gn && String(st.gn).trim()) && G.gn) { st.gn = G.gn; st.gt = G.gt || 0; if (G.gd) st.gd = G.gd; }
    if (Array.isArray(G.ic) && G.ic.length && !(Array.isArray(st.ic) && st.ic.length)) st.ic = G.ic;
    const freshAcct = !(st.e || []).some((x) => !ne.includes(x)) && !(Array.isArray(st.tf) && st.tf.length) && (Array.isArray(st.fa) ? st.fa.length <= 1 && !(+((st.fa[0] || {}).b) || 0) : true);
    if (freshAcct && Array.isArray(G.fa) && G.fa.length) {
      st.fa = G.fa.map((f) => ({ ...f }));
      st.tf = Array.isArray(G.tf) ? G.tf.map((x) => ({ ...x })) : [];
      if (G.fl) st.fl = G.fl;
      st.fi = 1;
    }
    if (!(st.np > 0) && G.np > 0) st.np = G.np;
    if (!(st.sp > 0) && G.sp > 0) st.sp = G.sp;
    const ok = await save(st);
    if (ok !== false) {
      try { localStorage.removeItem('fulusi.guest'); } catch (e) {}
      const bits = [];
      if (ne.length) bits.push(ne.length + ' حركة');
      if (moved) bits.push(moved + ' عنصر');
      toast(bits.length ? 'نقلنا ' + bits.join(' و') + ' من تجربتك لحسابك ✓' : 'نقلنا بيانات تجربتك لحسابك ✓');
    } else if (S.gTry++ < 5) setTimeout(() => { S.gImp = false; guestImport(); }, 4000);
  } catch (e) { if (S.gTry++ < 5) setTimeout(() => { S.gImp = false; guestImport(); }, 4000); }
  S.gImp = false;
}

export function authMsg(e) {
  const c = (e && e.code) || '';
  if (c.includes('invalid-email')) return 'الإيميل مش مكتوب صح.';
  if (c.includes('weak-password')) return 'كلمة السر ضعيفة، لازم 6 حروف على الأقل.';
  if (c.includes('email-already-in-use')) return 'الإيميل ده عليه حساب بالفعل، جرب دخول.';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'الإيميل أو كلمة السر غلط.';
  if (c.includes('too-many')) return 'محاولات كتير، استنى شوية وجرب تاني.';
  if (c.includes('network')) return 'مفيش إنترنت.';
  return 'حصلت مشكلة، جرب تاني.';
}

export const TABS = [['home', 'الرئيسية', 'home'], ['debts', 'الديون', 'wallet'], ['wish', 'المؤجلة', 'bag'], ['reports', 'التقارير', 'chart'], ['settings', 'الإعدادات', 'sliders']];

export function shell(body) {
  if (S.cfg && S.cfg.maint && S.cfg.maint.on && !S.isAdm && S.user) { app.innerHTML = '<div class="wrap"><div class="banner" style="margin:24px 0"><b>صيانة مؤقتة</b><span>' + esc((S.cfg.maint && S.cfg.maint.msg) || 'التطبيق تحت الصيانة، نرجع بعد شوية إن شاء الله.') + '</span></div></div>'; checkAdmin(); return; }
  const s = stats(S.THIS);
  const na = ntAlerts().length, ini = esc(String(S.user ? (S.user.displayName || S.user.email || 'ف') : 'ض').trim().charAt(0).toUpperCase()), ish = S.tab === 'home';
  const mname0 = mname(S.THIS);
  const wAll = [{ id: 'main', n: S.wl.n }, ...S.wl.x];
  const lifeBadge = lifeOn() ? '<span style="display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:700;line-height:1;padding:4px 9px;border-radius:999px;background:var(--tealbg);color:var(--teald);white-space:nowrap">مدى الحياة ✓</span>' : '';
  const wchip = `<span class="hxw${S.wdd ? ' op' : ''}"><button class="hxp" id="wchip" type="button" aria-haspopup="menu" aria-expanded="${S.wdd}">${esc(curName())} ${S.wdd ? '▴' : '▾'}</button>${S.wdd ? `<div class="wdd" role="menu">${wAll.map((w) => `<button class="wdi${w.id === S.aw ? ' cur' : ''}" type="button" role="menuitem" data-wd="${w.id}"><span>${esc(w.n)}</span>${w.id === S.aw ? '<i>✓</i>' : ''}</button>`).join('')}${S.wl.x.length < 4 ? '<a class="wdi wnew" href="#wallets" role="menuitem"><span>+ إنشاء محفظة</span></a>' : ''}<a class="wdi wmg" href="#wallets"><span>إدارة المحافظ</span><small>›</small></a></div>` : ''}</span>`;
  const hero = ish ? (s.total > 0 ? `<div class="hx"><div class="hxm"><span>${mname0}</span><span style="display:inline-flex;align-items:center;gap:6px">${wchip}${lifeBadge}</span></div><div class="hxb ${s.left < 0 ? 'neg' : ''}">${fmt(s.left)}</div><div class="hxm"><small>المتبقي</small><span><i class="hxd"></i><span id="status">${esc(S.syncState)}</span></span></div></div>` : `<div class="hx"><div class="hxm"><span>${mname0}</span><span style="display:inline-flex;align-items:center;gap:6px">${wchip}${lifeBadge}</span></div><div class="hxb" style="font-size:20px">ابدأ بدخلك الشهري</div><div class="hxm"><a class="btn sec" href="#settings" style="padding:8px 16px;min-height:0">اكتب دخلك</a><span><i class="hxd"></i><span id="status">${esc(S.syncState)}</span></span></div></div>`) : '';
  const wscrim = S.wdd ? '<div class="sdscrim" id="wdsc"></div>' : '';
  const menu = wscrim + (S.acctOpen ? `<div class="sdscrim" id="acsc"></div><div class="acm" role="menu"><div class="acr"><b>${S.user ? esc(S.user.email) : 'وضع التجربة'}</b><small>${S.user ? 'حسابك' : 'بياناتك على جهازك بس'}</small></div><a class="acr" href="#wallets"><span>المحافظ (${esc(curName())})</span><small>›</small></a><a class="acr" href="#sources"><span>مصادر الفلوس</span><small>›</small></a><a class="acr" href="#salary"><span>المرتب</span><small>›</small></a><a class="acr" href="#settings"><span>الإعدادات</span><small>›</small></a><div class="acr acl"><a href="about.html">من نحن</a><a href="blog.html">مقالات</a><a href="privacy.html">الخصوصية</a><a href="terms.html">الشروط</a><a href="refund.html">الاسترجاع</a><a href="contact.html">تواصل معنا</a></div>${S.user ? '<a class="acr" href="delete-account.html"><span>حذف الحساب والبيانات</span><small>›</small></a><button class="acr acx" id="out" type="button">' + ic('logout') + '<span>تسجيل الخروج</span></button>' : '<button class="acr acx" data-gup type="button"><span>إنشاء حساب</span></button>'}</div>` : '');
  app.innerHTML = `<style>.hxw{position:relative;display:inline-block}.hxw.op{z-index:72}.wdd{position:absolute;top:calc(100% + 6px);left:0;right:auto;min-width:190px;max-width:70vw;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.22);padding:4px 12px;z-index:72}.wdi{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;padding:11px 0;border:0;border-bottom:1px solid var(--line);background:none;font-family:inherit;font-size:15px;color:var(--ink);text-decoration:none;text-align:start;cursor:pointer}.wdi:last-child{border-bottom:0}.wdi.cur{font-weight:800;color:#2a7a66}.wdi i{font-style:normal}.wdi.wnew{color:#2a7a66;font-weight:700}.wdi.wmg{color:var(--ink2);font-size:13px}.ntt{display:block;margin-top:4px;color:var(--ink2);font-size:13px}.hd{display:flex;align-items:center;justify-content:space-between;padding:6px 0 10px}.brand{display:flex;align-items:center;gap:8px;font-weight:800;font-size:22px}.brand img{width:30px;height:30px;border-radius:9px}.brand small{display:block;font-size:13px;font-weight:600;color:var(--ink2)}.acts{display:flex;gap:10px;align-items:center}.ib{position:relative;width:44px;height:44px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;color:var(--ink);text-decoration:none;font-family:inherit;padding:0;cursor:pointer}.ib b{position:absolute;top:-3px;inset-inline-start:-3px;min-width:18px;height:18px;border-radius:9px;background:#d33a45;color:#fff;font-size:13px;display:grid;place-items:center}.ib.av{background:#2a7a66;color:#fff;font-weight:700;font-size:17px;border:0}.hx{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;margin:2px 0 12px}.hx small{color:var(--ink2)}.hxb{font-size:34px;font-weight:800;margin:2px 0}.hxb.neg{color:#d33a45}.hxm{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--ink2)}.hxp{padding:5px 12px;border-radius:999px;background:rgba(115,168,154,.2);font-size:13px;font-weight:600;color:var(--ink);text-decoration:none;white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis}.hxd{display:inline-block;width:8px;height:8px;border-radius:50%;background:#4f9a88;margin-inline-end:5px}.sdscrim{position:fixed;inset:0;background:rgba(20,28,25,.24);z-index:70}.acm{position:fixed;top:64px;inset-inline-start:16px;width:min(300px,calc(100vw - 32px));z-index:71;background:var(--card);border-radius:18px;box-shadow:0 12px 34px rgba(0,0,0,.22);padding:4px 14px}.acr{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 0;border:0;border-bottom:1px solid var(--line);background:none;font-family:inherit;font-size:15px;color:var(--ink);text-decoration:none;width:100%;text-align:start}.acr small{color:var(--ink2)}.acr b{font-size:13px;word-break:break-all}.acl{flex-wrap:wrap;justify-content:flex-start;gap:6px 12px;font-size:13px}.acl a{color:var(--ink2)}.acx{color:#d33a45;border:0;justify-content:flex-start;gap:8px;cursor:pointer}</style><div class="wrap"><div class="hd"><div class="brand"><img src="icon.png" alt="">${ish ? '<span>فلوسي</span>' : `<span>فلوسي<small>${esc(curName())}</small></span>`}</div><div class="acts"><a class="ib" href="#nt" aria-label="تنبيهات"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5zM10 20h4"/></svg>${na ? `<b>${na}</b>` : ''}</a><button class="ib av" id="acbtn" type="button" aria-label="حسابك">${ini}</button></div></div>${subBar()}${hero}${body}</div>
    <nav class="tabbar">${TABS.map(([k, l, i], n) => (n === 2 ? `<span class="tabadd"><button id="fab" type="button" aria-label="سجّل حركة">${ic('plus')}</button><small>سجّل</small></span>` : '') + `<a href="#${k}" class="${(S.tab.startsWith('setup') ? 'home' : S.tab) === k ? 'on' : ''}"><i class="tic">${ic(i)}</i><span>${l}${k === 'wish' && wlAvail().length ? ' •' : ''}</span></a>`).join('')}</nav>${menu}`;
  if ($('#out')) $('#out').onclick = async () => {
    const outBtn = $('#out'); if (outBtn && outBtn.dataset.busy) return; if (outBtn) outBtn.dataset.busy = '1';
    // Signing out must always land on the sign-in screen. A dead network used to leave the
    // page sitting on the start screen, so every wait here is bounded and a watchdog
    // navigates even if the SDK never answers.
    let gone = false;
    const leave = () => {
      if (gone) return; gone = true;
      // Land on the sign-in screen, not the create-account screen, and drop any
      // error text left over from before the sign-out.
      S.authErr = ''; S.authMode = 'in'; S.authWanted = true; S.guest = false;
      try { localStorage.setItem(SIGNIN_FLAG, '1'); } catch (e) {}
      try { location.replace('./'); } catch (e) {}
    };
    const watchdog = setTimeout(leave, 8000);
    try { await Promise.race([waitForPendingWrites(S.db), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
    if (!navigator.onLine && !confirm('النت واقف. لو سجلت خروج دلوقتي، أي حاجة لسه ما اتحفظتش على حسابك ممكن تضيع. تحب تكمل؟')) { clearTimeout(watchdog); if (outBtn) delete outBtn.dataset.busy; return; }
    try { await Promise.race([signOut(auth), new Promise((r) => setTimeout(r, 4000))]); } catch (e) {}
    // Clear only this account's copy and its notification counters. The guest copy, the theme
    // and the tour flag belong to the device: wiping them lost data and reset the theme, and
    // deleting the Firestore IndexedDB while it was open blocked the next boot.
    try {
      const keep = /^(fulusi\.guest|fulusi\.th|fulusi\.pt|fls\.)/;
      Object.keys(localStorage).forEach((k) => { if (/^fulusi/.test(k) && !keep.test(k) && !/^fulusi\.nt\.x/.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
    try { Object.keys(sessionStorage).forEach((k) => { if (/^fulusi/.test(k) && !/^(fulusi\.guest|fulusi\.th)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) {}
    clearTimeout(watchdog);
    leave();
  };
  if ($('#acbtn')) $('#acbtn').onclick = () => { S.acctOpen = true; render(); };
  if ($('#wchip')) $('#wchip').onclick = () => { S.wdd = !S.wdd; render(); };
  if ($('#wdsc')) $('#wdsc').onclick = () => { S.wdd = false; render(); };
  document.querySelectorAll('[data-wd]').forEach((b) => b.onclick = () => { const id = b.dataset.wd; S.wdd = false; if (id !== S.aw) { switchW(id); applyRecurring(); } render(); });
  if ($('#acsc')) $('#acsc').onclick = () => { S.acctOpen = false; render(); };
  if ($('#fab')) $('#fab').onclick = openSheet;
}

// First screen a brand-new account sees. It carries the lifetime offer itself: the old flow
// dropped the user straight onto the subscription screen with no welcome at all.
export function welcomeView() {
  shell(`<section>
  <div class="card lockdark" style="border-color:#7bbf9a;background:#f2faf5">
    <h2 style="margin:0 0 6px">أهلاً بيك في فلوسي</h2>
    <p class="sub" style="font-size:14px;line-height:1.9;margin:0">سجّل أول حركة، وفلوسي يقولك تقدر تصرف كام النهارده، ويحسبلك حدودك الشهرية لوحده.<br>بياناتك على حسابك، وبتتزامن على كل أجهزتك.</p>
  </div>
  <button class="btn big2" id="wstart" type="button">سجّل أول حركة</button>
  <div class="card lockdark" style="border-color:#d9b56b;background:#fdf8ec;margin-top:14px">
    <b style="font-size:15px">فعّل اشتراكك مدى الحياة مجانًا</b>
    <p class="sub" style="font-size:13px;margin:6px 0 10px">كل مميزات فلوسي Pro مفتوحة على حسابك — من غير إعلانات ومن غير حدود، وبدون أي دفع.</p>
    <a class="btn" href="#life" style="display:block;text-align:center;text-decoration:none">فعّل مدى الحياة</a>
    <a class="btn ghost" href="#home" style="display:block;text-align:center;text-decoration:none;margin-top:8px;min-height:44px;padding:12px">كمّل من غير تفعيل</a>
  </div>
  </section>`);
  const b = $('#wstart'); if (b) b.onclick = () => openSheet();
}

export const chipsHtml = (name, opts, val) => `<div class="chips" data-chips="${name}">${opts.map(([v, l]) => `<button type="button" class="chip ${v === val ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>`;

export function monthPicker() {
  const ms = Array.from(new Set([S.THIS, ...S.store.e.map((x) => x.m)])).sort().reverse().slice(0, 6);
  if (ms.length < 2) return '';
  return `<label>الشهر</label>${chipsHtml('month', ms.map((m) => [m, mname(m)]), S.viewMonth)}`;
}

export function bindMonth() { document.querySelectorAll('[data-chips=month] .chip').forEach((b) => b.onclick = () => { S.viewMonth = b.dataset.v; render(); }); }

export const nrm = (t) => digits(String(t)).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْ]/g, '').trim();

export const KW = {
  food: 'اكل اكلت غدا غداء فطار فطور عشا عشاء قهوه شاي مطعم سوبر ماركت هايبر بقاله بقال عصير ساندوتش سندوتش وجبه وجبات طلبات شاورما كشري فول طعميه فلافل بيتزا برجر حلويات خضار خضروات فاكهه لحمه لحم فراخ دجاج سمك ارز مكرونه زيت سكر لبن جبنه جبن عيش خبز بيض شيبسي بسكوت شيكولاته ايسكريم مشروب مشروبات بيبسي كولا دليفري كفته كباب فطيره عسل نسكافيه كابتشينو تمر مكسرات فسيخ رمضان سحور',
  move: 'مواصلات موصلات مواصله مواصلت تاكسي اوبر مترو ميكروباص بنزين بنزينه سولار ركوب توك توكتوك كريم اتوبيس باص موتوسيكل سواق اجره تذكره تذاكر قطر قطار طياره ملاكي جراج ركنه ديزل عربيه ميكانيكي كاوتش بنشر سكوتر ديدي انديرايف انديرايف',
  bills: 'فاتوره فواتير كهرباء كهربا نت انترنت ايجار غاز مياه ميه موبايل رصيد اشتراك اشتراكات تليفون شحن واي فاي قسط وي فودافون اورنج اتصالات باقه يوتيوب سبوتيفاي انغامي رسوم تامين',
  study: 'كورس كورسات تعليم مدرسه جامعه كتب كتاب دروس درس دراسه سنتر مذاكره دراسيه امتحان امتحانات شهاده اكاديميه ملزمه ملازم طباعه برنت دبلومه ماجستير محاضره محاضرات مدرس',
  fun: 'سينما ترفيه لعب العاب خروجه فسحه نتفليكس كافيه بلايستيشن رحله هدايا هديه مسرح حفله فرح عزومه كوره ماتش بلاي بابجي ببجي لعبه جيمز نادي سهره شيشه بولينج ملاهي مول بحر مصيف اجازه فيلم',
  home: 'بيت منزل صيانه سباك سباكه نجار نضافه منظفات ادوات مطبخ عفش دهان كهربائي تنظيف خدامه شغاله بوتجاز ثلاجه غساله سجاد ستاير مفروشات مكنسه لمبه قفل بواب',
  jam: 'جمعيه جمعيات',
  pers: 'حلاقه حلاق لبس هدوم ملابس جيم عطر كوافير جزمه حذاء نضاره دوا دواء ادويه دكتور صيدليه علاج كشف تحاليل تحليل اشعه مستشفي عياده فيتامين فيتامينات مكياج شنطه ساعه قصه صالون اسنان تقويم بدله قميص بنطلون تيشرت فستان حجاب',
};

export const IN_KW = 'استلمت قبضت جالي دخل مرتب مرتبي راتب اتحول كسبت زياده بونص حافز عيديه استلام قبض'.split(' ').map(nrm);

export const IN_KW2 = 'عموله ارباح ربح استرداد مرتجع فريلانس مكافاه'.split(' ');

export const INSRC = [[['مرتب', 'مرتبي', 'راتب'], 'مرتب'], [['بونص', 'حافز', 'مكافاه'], 'مكافأة'], [['عيديه'], 'عيدية'], [['اتحول'], 'تحويل'], [['عموله'], 'عمولة'], [['ارباح', 'ربح'], 'أرباح'], [['هديه', 'هدايا'], 'هدية'], [['فريلانس'], 'شغل إضافي'], [['استرداد', 'مرتجع'], 'استرداد']].map(([k, l]) => [k.map(nrm), l]);

export const SAVE_KW = 'ادخرت حوشت حوّشت ادخار حوش'.split(' ').map(nrm);

export const NW = { عشره: 10, عشرين: 20, تلاتين: 30, ثلاثين: 30, اربعين: 40, خمسين: 50, ستين: 60, سبعين: 70, تمانين: 80, ثمانين: 80, تسعين: 90, ميه: 100, ميت: 100, مايه: 100, ميتين: 200, ميتان: 200, تلتميه: 300, ربعميه: 400, خمسميه: 500, الف: 1000, الفين: 2000 };

export const VRKEY = 'fulusi.vrules.v1', VRTTL = 864e5;

export async function loadVRules(force) {
  if (S.vrBusy) return;
  if (!force && S.vrAt && Date.now() - S.vrAt < VRTTL) return;
  S.vrBusy = true;
  try {
    const sn = await getDocs(collection(S.db, 'vrules'));
    S.vRules = sn.docs.map((x) => ({ id: x.id, ...x.data() }));
    S.vrAt = Date.now();
    try { const j = JSON.stringify({ t: S.vrAt, r: S.vRules }); if (j.length < 200000) localStorage.setItem(VRKEY, j); } catch (e) {}
  } catch (e) {} finally { S.vrBusy = false; }
}

export async function loadVQ() { try { const sn = await getDocs(collection(S.db, 'vq')); S.vqList = sn.docs.map((x) => ({ id: x.id, ...x.data() })).sort((a, b) => tms(b.ts) - tms(a.ts)); } catch (e) {} }

export function vqLog(why, raw, parsed) {
  try {
    const t = String(raw || '').trim().slice(0, 120); if (!t || !S.user) return;
    const key = why + '|' + nrm(t); if (S.vqSent[key]) return; S.vqSent[key] = 1;
    setDoc(doc(collection(S.db, 'vq')), { t, why, f: parsed ? { amt: +parsed.amt || 0, cat: parsed.cat || '', sub: +parsed.sub || 0, note: String(parsed.note || '').slice(0, 30) } : null, ts: serverTimestamp(), uid: S.user.uid, em: String(S.user.email || '').slice(0, 60) }).catch(() => {});
  } catch (e) {}
}

export function vrMatch(raw) {
  try {
    const t = nrm(raw); if (!t || !S.vRules.length) return null;
    for (const r of S.vRules) {
      if (!r || !r.t) continue;
      const pat = nrm(r.t);
      if (!pat) continue;
      if (t !== pat && !(pat.length > 3 && t.includes(pat))) continue;
      const amt = +r.amt; if (!(amt > 0) || amt > 1e9) continue;
      const cat = String(r.cat || '');
      if (cat !== 'in' && !CATS.some((c) => c.v === cat)) continue;
      const kind = cat === 'in' ? 'i' : 'o';
      let sub = +r.sub || 0;
      if (sub && kind === 'o' && !subList(cat).some((b) => b.i === sub)) sub = 0;
      if (sub && kind === 'i') sub = 0;
      return [{ h: true, kind, cat: kind === 'i' ? 'in' : cat, amt, note: String(r.note || '').slice(0, 30), sub: S.sub }];
    }
  } catch (e) {}
  return null;
}

export const NWU = {
  واحد: 1, واحده: 1, اتنين: 2, اثنين: 2, تلاته: 3, تلات: 3, ثلاثه: 3, اربعه: 4, اربع: 4, خمسه: 5, خمس: 5, سته: 6, سبعه: 7, سبع: 7, تمانيه: 8, ثمانيه: 8, تمن: 8, تسعه: 9, تسع: 9,
  حداشر: 11, احداشر: 11, اتناشر: 12, اثناشر: 12, تلتاشر: 13, ثلاثتاشر: 13, اربعتاشر: 14, خمستاشر: 15, ستاشر: 16, سبعتاشر: 17, تمنتاشر: 18, تسعتاشر: 19,
  ميه: 100, ميت: 100, مايه: 100, مئه: 100, ميتين: 200, ميتان: 200, تلتميه: 300, تلاتميه: 300, ثلاثميه: 300, ربعميه: 400, اربعميه: 400, خمسميه: 500, خمسمية: 500, خمسميت: 500, ستميه: 600, سبعميه: 700, تمنميه: 800, تسعميه: 900, تسعمية: 900,
  الف: 1000, الفين: 2000, الاف: 1000, تلاف: 1000, مليون: 1e6, مليونين: 2e6, ملايين: 1e6, مليار: 1e9,
  نص: 0.5, ربع: 0.25 };

export const BIGW = { الف: 1000, الاف: 1000, تلاف: 1000, k: 1000, مليون: 1e6, مليونين: 2e6, ملايين: 1e6, مليار: 1e9 };

export const PREF = /^(وب|ول|بال|لل|كال|فال|ال|و|ف|ب|ل)/;

export const nwVal = (w) => { const k = String(w).replace(PREF, ''); return NW[k] || NWU[k] || NW[w] || 0; };

export const numSpan = (words, i) => {
  let cur = 0, total = 0, j = i, any = false;
  while (j < words.length) {
    const v = nwVal(words[j]);
    if (!v) break;
    if (v >= 1000) { total += (cur || 1) * v; cur = 0; } else cur += v;
    any = true; j++;
  }
  if (!any) return null;
  const amt = Math.round((total + cur) * 100) / 100;
  return amt > 0 ? { amt, start: i, end: j } : null;
};

export function scanAmounts(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/^و/, '');
    const dm = w.match(/^(\d+(?:[.,]\d+)?)(k|الف|مليون|مليونين)?$/);
    if (dm) {
      let a = parseFloat(dm[1].replace(',', '.'));
      let j = i + 1;
      const suf = dm[2] || '';
      if (suf && BIGW[suf]) a *= BIGW[suf];
      else { while (j < words.length) { const mv = BIGW[words[j].replace(/^و/, '')]; if (!mv) break; a *= mv; j++; } }
      out.push({ amt: Math.round(a * 100) / 100, start: i, end: j });
      i = j - 1; continue;
    }
    const sp = numSpan(words, i);
    if (sp) { out.push(sp); i = sp.end - 1; }
  }
  return out;
}

export function segParse(seg, amt) {
  const words = seg.filter(Boolean);
  let kind = 'o', cat = 'other', hit = '';
  if (words.some((w) => IN_KW.includes(w) || IN_KW2.includes(w))) kind = 'i';
  else if (words.some((w) => SAVE_KW.includes(w))) cat = 'save';
  else for (const c of Object.keys(KW)) { const ks = KW[c].split(' '); const h = words.find((w) => ks.includes(w.replace(PREF, '')) || ks.includes(w)); if (h) { cat = c; hit = h; break; } }
  if (kind === 'o' && cat === 'bills' && words.some((w) => /^(ال|ل|ب)?(بيت|منزل)$/.test(w))) cat = 'home';
  if (kind === 'o' && cat === 'other' && !hit) {
    const near = (a, b) => { if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1); };
    outer: for (const c of Object.keys(KW)) { const ks = KW[c].split(' '); for (const w of words) { const w2 = w.replace(PREF, ''); if (ks.some((k) => near(k, w2) || near(k, w) || (k.length >= 3 && w2.length > k.length && w2.startsWith(k)))) { cat = c; hit = w; break outer; } } }
  }
  let sub = 0;
  if (kind === 'o' && cat !== 'save') {
    const tw = words.map((w) => w.replace(PREF, '')).filter((w) => w.length > 1 && !/^\d/.test(w));
    const STP = ['في', 'علي', 'من', 'عن', 'مع', 'و', 'على'];
    let best = null, bs = 0;
    const all = [];
    for (const c0 of Object.keys(PRESETS)) for (const b of subList(c0)) all.push(b);
    for (const b of (S.store && S.store.sc) || []) all.push(b);
    for (const b of all) {
      const bt = nrm(b.l).split(/\s+/).map((w) => w.replace(PREF, '')).filter((w) => w.length > 1 && !STP.includes(w));
      const sc0 = bt.filter((w) => tw.includes(w) || tw.some((t) => t.length > 1 && w.includes(t) && w.length > t.length)).length;
      if (sc0 > bs || (sc0 === bs && sc0 > 0 && best && b.l.length > best.l.length)) { bs = sc0; best = b; }
    }
    if (best && bs > 0 && (best.c === cat || cat === 'other' || bs >= 2)) { sub = best.i; if (cat === 'other' || bs >= 2) { cat = best.c; hit = best.l; } }
  }
  if (typeof S.qForce !== 'undefined' && S.qForce && kind === 'o') { cat = S.qForce; hit = S.qForce; }
  const skip = new Set(['صرفت', 'دفعت', 'دفعنا', 'جبت', 'اشتريت', 'حجزت', 'سددت', 'سلفت', 'حولت', 'علي', 'على', 'في', 'ب', 'بـ', 'جنيه', 'ج', 'جنيها', 'لل', 'من', 'ال', 'مصروف', 'مبلغ', 'كمان', 'برضه', 'النهارده', 'النهاردة', 'امبارح', 'اليوم', 'دلوقتي', 'حالا', 'امس', 'بس', 'يعني', 'ومسحت', ...IN_KW, ...IN_KW2, ...INSRC.flatMap(([k]) => k), ...SAVE_KW].map(nrm));
  const src = kind === 'i' ? (INSRC.find(([ks]) => words.some((w) => ks.includes(w))) || [0, ''])[1] : '';
  const catKw = (kind === 'o' && KW[cat]) ? KW[cat].split(' ') : [];
  const bare = (w) => { const b = w.replace(PREF, ''); return b.length > 1 && b.startsWith('و') && skip.has(b.slice(1)) ? b.slice(1) : b; };
  let note = words.filter((w) => { const b = bare(w); return !!b && b !== 'و' && w !== 'و' && !skip.has(b) && !skip.has(w) && !/^\d/.test(b) && nwVal(b) === 0 && !catKw.includes(b) && b !== hit && w !== hit; }).join(' ').slice(0, 30);
  if (src) note = (src + (note && note !== src ? ' ' + note : '')).slice(0, 30);
  if (sub) { const sbx = subById(sub); if (sbx && note === nrm(sbx.l)) note = ''; }
  if (kind === 'o' && note === nrm(catLabel(cat))) note = '';
  return { h: !!hit, kind, cat: kind === 'i' ? 'in' : cat, amt, note, sub: kind === 'o' ? sub : 0 };
}

export function vclean(t) {
  return String(t).replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff\u0640]/g, '').replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/(\d)\s*[.,٫]\s*(?=\d)/g, '$1\u0001').replace(/[.,،؛;:!?؟"'()\[\]{}\-_\/\\*+=]/g, ' ').replace(/\u0001/g, '.')
    .replace(/(\d)([^\d\s.])/g, '$1 $2').replace(/(^|\s)(و)(\d)/g, '$1\u0002$3').replace(/([^\d\s.\u0002])(\d)/g, '$1 $2').replace(/\u0002/g, 'و').replace(/\s+/g, ' ').trim();
}

// "امبارح" and "أول أمس" were in the skip list, so they were thrown away and the entry always
// landed on today. back = how many days ago the user actually said.
export function backOf(text) {
  const w = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);
  for (let i = 0; i + 1 < w.length; i++) if (/^(اول|أول)$/.test(w[i]) && /^(امس|أمس)$/.test(w[i + 1])) return 2;
  if (w.some((x) => /^(امبارح|امبارحه|امس|أمس)$/.test(x))) return 1;
  return 0;
}

export function parseAll(raw) {
  const hitR = vrMatch(raw); if (hitR) return { list: hitR.map((x) => ({ ...x, back: backOf(raw) })) };
  const t = vclean(nrm(String(raw).replace(/([\d٠-٩])[,٬]([\d٠-٩]{3})(?![\d٠-٩])/g, '$1$2'))).replace(/(\d),(\d{3})(?!\d)/g, '$1$2'); if (!t) return { err: 'اكتب أو اتكلم الأول.' };
  const words = t.split(/\s+/);
  const back = backOf(t);
  const spans = scanAmounts(words);
  if (!spans.length) return { needAmt: { ...segParse(words, 0), back } };
  const list = spans.map((sp, k) => {
    const prevEnd = k === 0 ? 0 : spans[k - 1].end;
    const nextStart = k + 1 < spans.length ? spans[k + 1].start : words.length;
    const seg = (k === 0 ? words.slice(0, sp.start) : []).concat(words.slice(sp.end, nextStart));
    return { ...segParse(seg, sp.amt), back };
  });
  return { list };
}

export function parseQuick(raw) {
  const r = parseAll(raw);
  if (r.err) return { err: r.err };
  if (r.needAmt) return { err: 'ما لقيتش مبلغ. اكتب مثلاً: صرفت 50 مواصلات' };
  return r.list[0];
}

export function guessCat(text) { const t = String(text || '').trim(); if (!t) return ''; const p = parseQuick('1 ' + t); return p && !p.err && p.kind === 'o' && p.h && p.cat && p.cat !== 'save' && p.cat !== 'other' ? p.cat : ''; }

export function qChipHtml(e, k) {
  let lab = e.kind === 'i' ? 'دخل' : catLabel(e.cat);
  if (e.kind === 'o' && e.sub) { const sb0 = subById(e.sub); if (sb0) lab += ' › ' + sb0.l; }
  return '<button type="button" class="qpv qpc" data-qe="' + k + '"><b>هسجّل:</b> ' + esc(fmt(e.amt)) + ' · ' + esc(lab) + (e.note ? ' · ' + esc(e.note) : '') + ' <span class="qpe">تعديل</span></button>';
}

export function qPrev() {
  const el = $('#qprev'), q = $('#qin'); if (!el || !q) return;
  const raw = q.value.trim(); if (!raw) { el.innerHTML = ''; S.qPending = []; return; }
  const r = parseAll(raw);
  if (r.err || r.needAmt) { el.innerHTML = ''; S.qPending = []; return; }
  S.qPending = r.list;
  let html = r.list.map((e, k) => qChipHtml(e, k)).join('');
  if (r.list.length === 1 && r.list[0].kind === 'o' && !r.list[0].h && r.list[0].cat === 'other' && !r.list[0].note) html += '<div class="qpv">على إيه؟ اختار تصنيف:</div>';
  if (r.list.length === 1 && (r.list[0].cat === 'other' || r.list[0].h)) html += '<div class="chips">' + CATS.map((c) => '<button type="button" class="chip ' + (c.v === r.list[0].cat ? 'on' : '') + '" data-qc="' + c.v + '">' + esc(c.l) + '</button>').join('') + '</div>';
  el.innerHTML = html;
  el.querySelectorAll('[data-qc]').forEach((b) => b.onclick = () => { S.qForce = b.dataset.qc; qPrev(); });
  el.querySelectorAll('[data-qe]').forEach((b) => b.onclick = () => {
    const e = S.qPending[+b.dataset.qe]; if (!e) return;
    S.qEditFrom = { raw: String(q.value || ''), parsed: e };
    S.sh = { kind: e.kind, auto: true, cat: e.cat, goal: 0, date: ymd(entryDate(e.back).dt), amt: String(e.amt), note: String(e.note || ''), sub: e.sub || 0, adding: false, nl: '', ng: '' };
    const q2 = $('#qin'); if (q2) q2.value = ''; const pv = $('#qprev'); if (pv) pv.innerHTML = ''; S.qPending = [];
    drawSheet();
  });
}

export const AMT_CHIPS = [10, 20, 50, 100, 200, 500];

export function qAsk(pend, mode, amt) {
  const el = $('#qprev'); if (!el) return;
  if (mode === 'amt') {
    el.innerHTML = '<div class="qpv"><b>' + esc(pend.note || (pend.kind === 'i' ? 'دخل' : catLabel(pend.cat))) + '</b> كام؟</div><div class="chips">' + AMT_CHIPS.map((v) => '<button type="button" class="chip" data-qamt="' + v + '">' + v + ' ج</button>').join('') + '</div><form class="qline" id="qaf"><input id="qai" type="text" inputmode="decimal" placeholder="مبلغ تاني"><button type="submit" class="go">سجّل</button></form>';
    const done = (a) => { el.innerHTML = ''; const q = $('#qin'); if (q) q.value = ''; addEntry({ ...pend, amt: a }); };
    el.querySelectorAll('[data-qamt]').forEach((b) => b.onclick = () => done(+b.dataset.qamt));
    const f = $('#qaf'); f.onsubmit = (ev) => { ev.preventDefault(); const a = num($('#qai').value); if (!(a > 0)) { micSay('اكتب المبلغ بالأرقام.'); return; } done(a); };
    $('#qai').focus(); micSay('فهمت «' + (pend.note || catLabel(pend.cat)) + '». كام المبلغ؟');
  } else {
    el.innerHTML = '<div class="qpv"><b>' + esc(fmt(amt)) + '</b> على إيه؟</div><div class="chips">' + CATS.map((c) => '<button type="button" class="chip" data-qa="' + c.v + '">' + esc(c.l) + '</button>').join('') + '<button type="button" class="chip" data-qa="in">دخل</button></div>';
    el.querySelectorAll('[data-qa]').forEach((b) => b.onclick = () => { const c = b.dataset.qa; el.innerHTML = ''; const q = $('#qin'); if (q) q.value = ''; addEntry(c === 'in' ? { kind: 'i', cat: 'in', amt, note: '' } : { kind: 'o', cat: c, amt, note: '' }); });
    micSay('مش عارف ده صرف على إيه. اختار:');
  }
}

export function quickAdd(raw) {
  const msg = $('#qmsg'); S.qForce = ''; const pv0 = $('#qprev'); if (pv0) pv0.innerHTML = ''; S.qPending = [];
  const t0 = String(raw || '').trim();
  if (!t0) { if (msg) msg.textContent = 'اكتب أو اتكلم الأول، مثلا: 50 مواصلات.'; return; }
  const r = parseAll(t0);
  if (r.err) { vqLog('fail', t0, null); if (msg) msg.textContent = 'مفهمتش «' + t0.slice(0, 20) + '». اكتب المبلغ مع الكلمة، مثلا: 50 مواصلات.'; return; }
  if (r.needAmt) { const p = r.needAmt; if (p && (p.h || p.kind === 'i')) { vqLog('fail', t0, p); return qAsk({ kind: p.kind, cat: p.cat, note: p.note, back: p.back }, 'amt'); } if (msg) msg.textContent = 'مفهمتش «' + t0.slice(0, 20) + '». اكتب المبلغ مع الكلمة، مثلا: 50 مواصلات.'; return; }
  const list = r.list;
  if (list.length === 1 && list[0].kind === 'o' && list[0].cat === 'other' && !list[0].h && !list[0].note) return qAsk({ back: list[0].back }, 'cat', list[0].amt);
  if (list.length === 1) { const q = $('#qin'); if (q) q.value = ''; addEntry(list[0]); return; }
  const q = $('#qin'); if (q) q.value = '';
  let n = 0; list.forEach((e, k) => { setTimeout(() => addEntry(e), k * 260); n++; });
  if (msg) msg.textContent = 'هسجّل ' + n + ' حركات...';
}

