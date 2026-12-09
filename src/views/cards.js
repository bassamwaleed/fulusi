// The card screens: the card row on the accounts page, its edit form, the fields it adds to
// "مصدر جديد", and paying it off. All the maths lives in lib/card.js; this file only draws it and
// wires the buttons.
import { S } from '../state.js';
import { $, refreshClock } from '../core/config.js';
import { render, XH } from '../core/render.js';
import { ic, srcBal, cardOf, nid } from '../core/actions.js';
import { esc, fmt, num, digits, mname } from '../lib/format.js';
import { isCard, accountsSummary, r2 } from '../lib/card.js';

const FT_LBL = 'كارت ائتمان';

// «15 ديسمبر» in the current year, «15 ديسمبر ٢٠٢٧» when the date crosses into another one.
const dayLabel = (s) => {
  const d = String(s || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return '';
  const same = d.slice(0, 4) === String(S.now.getFullYear());
  const mo = new Date(d.slice(0, 7) + '-01T12:00:00').toLocaleDateString('ar-EG', same ? { month: 'long' } : { month: 'long', year: 'numeric' });
  return (+d.slice(8, 10)) + ' ' + mo;
};

const balMap = () => { const m = {}; S.store.fa.forEach((f) => { m[f.i] = srcBal(f.i); }); return m; };

// «صافي معاك بعد الدين»: what is in the accounts minus what the cards still owe.
export function accountsSummaryHtml() {
  const fa = S.store.fa;
  if (!fa.some(isCard)) return '';
  const s = accountsSummary(fa, balMap());
  return `<div class="facts"><div><span>الكاش والحسابات</span><b>${fmt(s.cash)}</b></div><div><span>مستحق على الكروت</span><b class="${s.owed > 0 ? 'bad' : 'ok'}">${fmt(s.owed)}</b></div><div><span>صافي معاك بعد الدين</span><b class="${s.net < 0 ? 'bad' : 'ok'}">${fmt(s.net)}</b></div></div>${s.credit > 0 ? `<small class="sub">فيه ${fmt(s.credit)} رصيد داين لك على الكروت (سداد زيادة).</small>` : ''}`;
}

// One card: available credit, what is owed, what this statement asks for, and this month's spending.
export function cardBlock(f) {
  const st = cardOf(f.i); if (!st) return '';
  const pay = S.cardPay === f.i;
  const dueLine = st.due > 0
    ? `<div class="dnext warn">${ic('clock')}<span>مطلوب سداده ${fmt(st.due)}${st.dueOn ? ' · قبل ' + dayLabel(st.dueOn) : ''}${st.left !== null ? (st.left > 1 ? ' (باقي ' + st.left + ' أيام)' : st.left === 1 ? ' (باقي يوم)' : st.left === 0 ? ' (النهارده آخر يوم)' : ' (متأخر ' + Math.abs(st.left) + ' يوم)') : ''}</span></div>`
    : `<div class="dnext"><span>${st.credit > 0 ? 'الكارت داين لك ' + fmt(st.credit) : 'مفيش مطلوب سداده دلوقتي'}</span></div>`;
  const others = S.store.fa.filter((x) => x.i !== f.i && !isCard(x));
  // Pay from the account that can actually cover it, not simply the first one on the list.
  const from = others.slice().sort((a, b) => srcBal(b.i) - srcBal(a.i))[0];
  const fromId = from ? from.i : 0;
  const dueAmt = st.due > 0 ? st.due : st.owed;
  return `<div class="card debt cardacct">
  <div class="t2"><b>${esc(f.n)}</b><span class="sub">${FT_LBL}${st.lim > 0 ? ' · الحد ' + fmt(st.lim) : ''}</span></div>
  <div class="facts" style="margin:6px 0 2px"><div><span>متاح</span><b class="${st.avail > 0 ? 'ok' : 'bad'}">${fmt(st.avail)}</b></div><div><span>مستحق</span><b class="${st.owed > 0 ? 'bad' : 'ok'}">${fmt(st.owed)}</b></div></div>
  ${st.lim > 0 ? `<div class="hb"><div class="b"><i style="width:${Math.max(2, st.usedPct)}%;background:${st.usedPct >= 100 ? '#d33a45' : '#73a89a'}"></i></div><div class="t"><span>مستخدم ${Math.round(st.usedPct)}٪ من الحد</span><span>${fmt(st.owed)} من ${fmt(st.lim)}</span></div></div>` : ''}
  <small class="sub" style="display:block;line-height:1.7">صرفت عليه ${fmt(st.spent)} الشهر ده</small>
  ${(+f.sd || +f.dd) ? `<small class="sub" style="display:block;line-height:1.7">${[+f.sd ? 'الكشف يوم ' + (+f.sd) : '', +f.dd ? 'الاستحقاق يوم ' + (+f.dd) : ''].filter(Boolean).join(' · ')}</small>` : ''}
  ${dueLine}
  ${!pay ? `<div class="cbtns"><button class="btn sec" data-cpay="${f.i}" type="button">سدّد الكارت</button><button class="btn ghost" data-fed="${f.i}" type="button">تعديل</button>${S.store.fa.length > 1 ? (S.fdel === f.i ? `<button class="btn" data-fdel2="${f.i}" type="button" style="background:#b3402f;color:#fff">أكيد احذف</button>` : `<button class="btn ghost" data-fdel="${f.i}" type="button">حذف</button>`) : ''}</div>` : ''}
  ${S.fdel === f.i ? '<p class="sub" style="font-size:13px">الحركات اللي على الكارت هتفضل ومش هتتحسب على أي حساب.</p>' : ''}
  ${pay ? `<div style="margin-top:12px;padding:14px;border:1px solid var(--bd);border-radius:14px;background:var(--sand)">
    <b>سداد «${esc(f.n)}»</b>
    <p class="sub" style="font-size:13px;margin:6px 0 10px;line-height:1.7">السداد تحويل من حسابك للكارت: بيقلل المستحق ومش بيتحسب مصروف جديد.</p>
    <label for="cpa">المبلغ (جنيه)</label><input id="cpa" type="text" inputmode="decimal" value="${dueAmt ? dueAmt : ''}" placeholder="0">
    <div class="chips"><button type="button" class="chip" data-cqamt="${dueAmt || ''}">المطلوب ${fmt(dueAmt)}</button>${st.owed > 0 && st.owed !== dueAmt ? `<button type="button" class="chip" data-cqamt="${st.owed}">المستحق كله ${fmt(st.owed)}</button>` : ''}${st.owed > 1 ? `<button type="button" class="chip" data-cqamt="${r2(st.owed / 2)}">النص ${fmt(r2(st.owed / 2))}</button>` : ''}</div>
    <label>من أنهي حساب</label>
    ${others.length ? `<div class="chips">${others.map((x) => `<button type="button" class="chip ${x.i === fromId ? 'on' : ''}" data-cpf="${x.i}">${esc(x.n)} · ${fmt(srcBal(x.i))}</button>`).join('')}</div>` : '<p class="msg bad">محتاج حساب تاني (بنك أو كاش) تسدد منه.</p>'}
    <div class="srow2" style="margin-top:12px"><button class="btn" id="cpgo" type="button" style="flex:1">سجّل السداد</button><button class="btn ghost" id="cpx" type="button" style="flex:0 0 96px">إلغاء</button></div>
  </div>` : ''}
  </div>`;
}
// Editing a card: limit, statement day, due day, and a correction of what is owed right now.
export function cardEditBlock(f) {
  const st = cardOf(f.i) || { owed: 0, lim: 0 };
  return `<div class="card debt">
  <label for="fen">الاسم</label><input id="fen" type="text" maxlength="20" value="${esc(f.n)}">
  <label for="fnl">الحد الائتماني</label><input id="fnl" type="text" inputmode="decimal" value="${st.lim || ''}" placeholder="0">
  <label for="fns">يوم الكشف (١-٢٨)</label><input id="fns" type="text" inputmode="numeric" value="${+f.sd || ''}" placeholder="مثلاً 25">
  <label for="fnd">يوم الاستحقاق (١-٢٨)</label><input id="fnd" type="text" inputmode="numeric" value="${+f.dd || ''}" placeholder="مثلاً 15">
  <label for="fec">المستحق على الكارت دلوقتي (تصحيح)</label><input id="fec" type="text" inputmode="decimal" value="${st.owed || ''}" placeholder="0">
  <small class="sub" style="font-size:13px">لو المستحق الحقيقي مختلف، اكتبه هنا وبيتسجّل كتسوية من غير ما يتحسب مصروف.</small>
  <div class="srow2"><button class="btn" data-csv="${f.i}" type="button">حفظ</button><button class="btn ghost" id="fecx" type="button">إلغاء</button></div>
  </div>`;
}

// The extra fields the «مصدر جديد» form shows when the type is a card.
export function cardAddFields() {
  return `<label for="fnb">المستحق على الكارت دلوقتي (اختياري)</label><input id="fnb" type="text" inputmode="decimal" placeholder="0">
  <label for="fnl">الحد الائتماني</label><input id="fnl" type="text" inputmode="decimal" placeholder="مثلاً 20000">
  <label for="fns">يوم الكشف (١-٢٨)</label><input id="fns" type="text" inputmode="numeric" placeholder="مثلاً 25">
  <label for="fnd">يوم الاستحقاق (١-٢٨)</label><input id="fnd" type="text" inputmode="numeric" placeholder="مثلاً 15">
  <small class="sub" style="font-size:13px">المستحق بيتخصم من المتاح على الكارت، ومش بيتحسب من فلوسك في البنك. لما تسدد، ده تحويل بين حسابين.</small>`;
}

const numOf = (sel) => { const el = $(sel); return el ? parseFloat(String(digits(el.value || '')).replace(/[^0-9.\-]/g, '')) : NaN; };
const dayOf = (sel) => { const v = numOf(sel); return Number.isFinite(v) ? Math.max(0, Math.min(28, Math.round(v))) : 0; };

// Reads the add form into a source object. Returns { f } or { err }.
export function newCardFromForm(name) {
  const owed = numOf('#fnb');
  const lim = numOf('#fnl');
  const sd = dayOf('#fns'), dd = dayOf('#fnd');
  if (!(sd > 0)) return { err: 'اكتب يوم الكشف (١-٢٨).' };
  if (!(dd > 0)) return { err: 'اكتب يوم الاستحقاق (١-٢٨).' };
  return { f: { i: nid(S.store.fa), n: name, t: 'card', b: Number.isFinite(owed) ? -r2(Math.abs(owed)) : 0, lim: Number.isFinite(lim) ? r2(Math.abs(lim)) : 0, sd, dd } };
}

// Reads the card edit form into a patch for one source.
export function cardEditPatch(f) {
  const name = $('#fen').value.replace(/[<>&"'`]/g, '').trim().slice(0, 20);
  if (!name) return { err: 'اكتب اسم.' };
  const lim = numOf('#fnl'), owed = numOf('#fec');
  const sd = dayOf('#fns'), dd = dayOf('#fnd');
  const o = { ...f, n: name, lim: Number.isFinite(lim) ? r2(Math.abs(lim)) : 0, sd, dd };
  if (Number.isFinite(owed)) {
    const base = srcBal(f.i) - (+f.adj || 0);
    const aj = r2(-Math.abs(owed) - base);
    if (aj) o.adj = aj; else delete o.adj;
  }
  return { o };
}

// Wires the card buttons on the accounts page. `sv` is the page's save helper.
export function bindCards(sv) {
  document.querySelectorAll('[data-cpay]').forEach((b) => { b.onclick = () => { S.cardPay = S.cardPay === +b.dataset.cpay ? null : +b.dataset.cpay; render(); }; });
  const cx = $('#cpx'); if (cx) cx.onclick = () => { S.cardPay = null; render(); };
  document.querySelectorAll('[data-cqamt]').forEach((b) => { b.onclick = () => { const i = $('#cpa'); if (i) i.value = b.dataset.cqamt || ''; }; });
  document.querySelectorAll('[data-cpf]').forEach((b) => { b.onclick = () => { document.querySelectorAll('[data-cpf]').forEach((o) => o.classList.toggle('on', o === b)); }; });
  document.querySelectorAll('[data-csv]').forEach((b) => {
    b.onclick = () => {
      const id = +b.dataset.csv; const f = S.store.fa.find((y) => y.i === id); if (!f) return;
      const p = cardEditPatch(f); if (p.err) { S.fmsg = p.err; S.fed = 0; return render(); }
      S.fed = 0;
      sv({ fa: S.store.fa.map((y) => y.i === id ? p.o : y) }, 'اتحفظ ✓');
    };
  });
  const go = $('#cpgo');
  if (go) go.onclick = () => {
    const id = S.cardPay; const f = S.store.fa.find((y) => y.i === id); if (!f) return;
    const a = num($('#cpa') ? $('#cpa').value : '');
    if (!a) { S.fmsg = 'اكتب مبلغ السداد.'; return render(); }
    const fb = document.querySelector('[data-cpf].on');
    const from = fb ? +fb.dataset.cpf : 0;
    if (!from || from === id || !S.store.fa.some((y) => y.i === from)) { S.fmsg = 'اختار من أنهي حساب هتسدد.'; return render(); }
    refreshClock();
    const st = cardOf(id);
    S.cardPay = null;
    sv({ tf: [...S.store.tf, { i: nid(S.store.tf), m: S.THIS, d: S.now.getDate(), f: from, t: id, a: r2(a) }] }, st && a >= st.owed ? 'اتسجل السداد ✓ الكارت اتسدد بالكامل' : 'اتسجل السداد ✓ باقي ' + fmt(r2((st ? st.owed : 0) - a)));
  };
}
