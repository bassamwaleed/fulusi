// The entry model: date and money parsing, adding an entry, the boot loader, the debts and instalments helpers, and the budget view.
import { S } from '../state.js';
import { toast, defSrc, save, stats, reservedNow, subById, budgetNote, subBudgetNote, dOff, ic, srcPick, srcWarn, budgetRows, FTYPE, srcBal, fmtS, ensureSrcInit, srcTotal, reservedSplit, smsOn, goalBox, openSheet, bindGoalBox, micKill, micRec, smsGate, drawSheet, micToggle, nid, qsCreate, offNow, commit } from './actions.js';
import { isCard, cardAvail } from '../lib/card.js';
import { refreshClock, subList, catLabel, $, CATS, rowIc, rowT, offerHtml, adBannerHtml, med, N0, firebaseConfig, subOn, pfOn, featOk, lockCard } from './config.js';
import { fmt, mname, mkey, esc, num, digits, bigAmt, roundNote, BIG_MSG } from '../lib/format.js';
import { FXH, XH, XCSS, render } from './render.js';
import { shell, quickAdd, qPrev } from './ui-shell.js';
import { DCSS } from '../lib/sheet-css.js';
import { wlAlert, shSel } from './reports.js';
import { setDoc, doc, deleteDoc, onSnapshot, query, collection, where, getDoc, writeBatch, increment } from '../firebase.js';
import { gmLinkFor, gmWaText, waHref, gmSaveLink, newLinkToken } from './gmlink.js';
// A spoken "امبارح" must land on yesterday, even when yesterday was in the previous month.
export const entryDate = (back, now) => {
  const n = now || S.now || new Date();
  const b = Math.max(0, Math.min(31, +back || 0));
  const dt = b ? new Date(n.getFullYear(), n.getMonth(), n.getDate() - b) : new Date(n.getFullYear(), n.getMonth(), n.getDate());
  return { m: mkey(dt), d: dt.getDate(), dt };
};

// What is left to spend per remaining day: the month's remainder after what is held back for the
// fixed bills, instalments and savings goals, spread over the days that are left, today included.
// Spending more today lowers the share of every day after it, because it comes off that remainder.
export function dailyAllow(s, days) {
  const res = reservedSplit();
  return (s.left - (res.fx + res.sv)) / Math.max(1, days);
}

export function addEntry(p) {
  if (!S.loaded) { toast('ثانية واحدة، لسه بنحمّل بياناتك... جرّب تاني.'); return; }
  refreshClock();
  const when = entryDate(p.back);
  const e = { i: S.store.nx, m: when.m, d: when.d, k: p.kind, c: p.cat, a: p.amt, n: p.note };
  { const _fs = (p.src && S.store.fa.some((f) => f.i === p.src)) ? p.src : defSrc(); if (_fs && S.store.fa.some((f) => f.i === _fs)) e.fa = _fs; }
  if (p.kind === 'o' && p.cat !== 'save' && p.sub && subList(p.cat).some((b) => b.i === p.sub)) e.s = p.sub;
  if (p.kind === 'o' && p.cat === 'save' && S.store.gl.length) e.g = S.store.gl[0].i;
  let over = ''; if (p.kind === 'o' && p.cat !== 'save' && !(+p.back || 0) && when.m === S.THIS) { const s0 = stats(S.THIS); if (s0.total > 0) { const dim0 = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate(), left0 = dim0 - S.now.getDate() + 1, al = dailyAllow(s0, left0); if (p.amt > al) over = ' · ده أكتر من المسموح النهارده (' + fmt(Math.max(0, al)) + ')'; } }
  const sb1 = e.s ? subById(e.s) : null;
  const srcN = e.fa ? (((S.store.fa || []).find((f) => f.i === e.fa) || {}).n || '') : '';
  toast('اتسجل ✓' + (srcN ? ' على ' + srcN : '') + ': ' + fmt(p.amt) + ' · ' + (p.kind === 'i' ? 'دخل' : catLabel(p.cat) + (sb1 ? ' › ' + sb1.l : '')) + (p.note ? ' · ' + p.note : '') + (p.kind === 'o' ? budgetNote(p.cat, p.amt) + (e.s ? subBudgetNote(e.s, p.amt) : '') : '') + over);
  save({ ...S.store, e: [...S.store.e, e], nx: S.store.nx + 1, fl: e.fa || S.store.fl, fn: 1 });
}

export const LOADER = (l) => '<div class="boot"><svg class="wl" viewBox="0 0 120 110" width="132" height="121" aria-hidden="true"><defs><clipPath id="wlc"><rect x="14" y="44" width="92" height="56" rx="12"/></clipPath></defs><g class="coin c1"><circle cx="46" cy="0" r="9"/><text x="46" y="4" text-anchor="middle">£</text></g><g class="coin c2"><circle cx="64" cy="0" r="9"/><text x="64" y="4" text-anchor="middle">£</text></g><g class="coin c3"><circle cx="82" cy="0" r="9"/><text x="82" y="4" text-anchor="middle">£</text></g><rect class="wb" x="14" y="44" width="92" height="56" rx="12"/><g clip-path="url(#wlc)"><rect class="wf" x="14" y="44" width="92" height="56"/></g><path class="wfl" d="M14 56 Q14 44 26 44 H94 Q106 44 106 56" fill="none"/><rect class="wt" x="78" y="62" width="34" height="22" rx="8"/><circle class="wd" cx="92" cy="73" r="3.5"/></svg><p class="bl">'+l+'</p></div>';

export const VER = '0.2.7-pre';

export const LOADLINES = ["فلوسك في أمان، لحظة ونرتّبها لك 💚","كل جنيه بيتحسب.. ثواني ونبدأ","بنجهّز محفظتك، ثواني وتبقى جاهزة","خطوة صغيرة النهارده، راحة بالك بكرة"];

export const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

export const dparse = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? new Date(v + 'T12:00:00') : null;

export const mbetween = (a, b) => { let n = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate() && b.getDate() !== new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate()) n--; return n; };

export const dplan = (sd, ed) => { const a = dparse(sd), b = dparse(ed); if (!a || !b || b < a) return null; const n = Math.max(1, mbetween(a, b) + 1), el = Math.min(n, Math.max(0, mbetween(a, S.now) + 1)); return { a, n, el, left: n - el }; };

export const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export const autoEnd = (sd, t, mo) => { const a = dparse(sd); if (!a || !(t > 0) || !(mo > 0)) return null; const n = Math.max(1, Math.ceil(t / mo - 1e-9)), tm = new Date(a.getFullYear(), a.getMonth() + n - 1, 1, 12), dim = new Date(tm.getFullYear(), tm.getMonth() + 1, 0).getDate(); tm.setDate(Math.min(a.getDate(), dim)); const last = Math.round((t - mo * (n - 1)) * 100) / 100; return { ed: ymd(tm), n, last, small: last > 0 && last < mo - 0.005 }; };

export const dlab = (v) => new Date(v + 'T12:00:00').toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });

export function gmInfo(g) {
  const [sy, sm] = (g.fs || g.s || S.THIS).split('-').map(Number), k = Math.min(g.m, Math.max(1, (S.now.getFullYear() * 12 + S.now.getMonth() + 1) - (sy * 12 + sm) + 1));
  const over = ((S.now.getFullYear() * 12 + S.now.getMonth() + 1) - (sy * 12 + sm)) >= g.m;
  const tag = ('جمعية: ' + g.n).slice(0, 30);
  return { k, over, tag, paid: S.store.e.some((x) => x.m === S.THIS && x.n === tag && x.k === 'o'), got: S.store.e.some((x) => x.n === ('قبض ' + g.n).slice(0, 30) && x.k === 'i'), mine: k === g.t };
}

export const roHtml = (s) => {
  if (S.store.ro === false || !s.rp.length) return '';
  const sg = (v) => '\u2066' + (v < 0 ? '-' : '+') + Math.round(Math.abs(v)).toLocaleString('en-US') + '\u2069' + ' ج';
  const rows = s.rp.map((p) => `<div style="${LR}"><span>${mname(p.k)}</span><span class="sub" style="font-size:13px">دخل ${fmt(p.inc)} − مصروف ${fmt(p.sp)} − ادخار ${fmt(p.sv)}</span><b class="${p.net < 0 ? 'bad' : 'ok'}">${p.net < 0 ? '-' : ''}${fmt(Math.abs(p.net))}</b></div>`).join('');
  return `<details class="card"><summary><b>نتيجة الشهور اللي فاتت:</b> <b class="${s.open < 0 ? 'bad' : 'ok'}">${s.open < 0 ? '-' : ''}${fmt(Math.abs(s.open))}</b> · <b>فلوسك في المحافظ: ${fmtS(srcTotal())}</b></summary>
  <p class="sub" style="font-size:13px">المتبقي = دخل الشهر ${fmt(s.total)} ${sg(s.open)} (مرحّل) − مصروف ${fmt(s.spent)} − ادخار ${fmt(s.sv)} = <b>${fmt(s.left)}</b></p>${rows}
  <p class="sub" style="font-size:13px">نتيجة الشهور اللي فاتت = مجموع (دخل − مصروف − ادخار) للشهور اللي قبل، والشهور اللي فيها حركات بس. مش نفس رصيد المحافظ: «فلوسك في المحافظ» = الرصيد الافتتاحي لكل محفظة + كل الدخل − كل المصروف. بيتحدّث لوحده لو عدّلت أو نقلت حركة قديمة. تقدر توقفه من «إعدادات».</p></details>`;
};

export const gmMiss = (g) => { const tag = gmInfo(g).tag; return gmKeys(g).filter((k) => k < S.THIS && !S.store.e.some((x) => x.m === k && x.n === tag && x.k === 'o')); };

export const gmRetro = (g, nx) => { const tag = gmInfo(g).tag; return gmMiss(g).map((k, j) => ({ i: nx + j, m: k, d: Math.min(dimOf(k), gmDay(g) || (g.sd && k === g.s ? +g.sd.slice(8, 10) : 1)), k: 'o', c: 'jam', a: g.a, n: tag, nt: 'بأثر رجعي', gi: g.i })); };

export const gmOwn = (g) => { const tp = gmInfo(g).tag, tr = ('قبض ' + g.n).slice(0, 30), uniq = S.store.gm.filter((y) => gmInfo(y).tag === tp || ('قبض ' + y.n).slice(0, 30) === tr).length === 1; return S.store.e.filter((x) => x.gi === g.i || (!x.gi && uniq && ((x.n === tp && x.k === 'o') || (x.n === tr && x.k === 'i')))); };

export const gmBal = (e) => { const pv = S.store; S.store = { ...S.store, e: [...S.store.e, e] }; try { return stats(S.THIS).left; } finally { S.store = pv; } };

export const isGmE = (x) => S.store.gm.some((g) => x.n === ('جمعية: ' + g.n).slice(0, 30) || x.n === ('قبض ' + g.n).slice(0, 30));

export const addM = (sd, n) => { const a = dparse(sd); if (!a) return ''; const t = new Date(a.getFullYear(), a.getMonth() + n, 1, 12), dim = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(a.getDate(), dim)); return ymd(t); };

export const gmKeys = (g) => { const [sy, sm] = (g.fs || g.s || S.THIS).split('-').map(Number); return Array.from({ length: g.m }, (_, j) => mkey(new Date(sy, sm - 1 + j, 1, 12))); };

export const gmNextK = (g) => { const tp = gmInfo(g).tag, un = gmKeys(g).filter((k) => !S.store.e.some((x) => x.m === k && x.n === tp && x.k === 'o')), fw = un.filter((k) => k >= S.THIS); return fw.length ? fw[0] : (un.length ? un[0] : ''); };

export const mnShort = (k) => new Date(k + '-01T12:00:00').toLocaleDateString('ar-EG-u-nu-latn', { month: 'long' });

export const gmDay = (g) => g.dd || (dparse(g.sd) ? Math.min(28, dparse(g.sd).getDate()) : 0);

export const dimOf = (k) => { const [y, m] = k.split('-').map(Number); return new Date(y, m, 0).getDate(); };

export const LR = 'display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:8px 0;border-top:1px solid rgba(128,128,128,.25)';

export function gmFormHtml(g) {
  const f = S.gmForm, t0 = ymd(new Date()), t1 = dOff(1);
  return `<div class="card edit">${FXH((f.k === 'p' ? 'سجّل دفع القسط' : 'سجّل القبض') + ' · ' + g.n)}<label for="gfa">المبلغ (جنيه)</label><input id="gfa" type="text" inputmode="decimal" value="${esc(f.a)}"><div class="chips" style="margin-top:10px"><button type="button" class="chip ${f.date === t0 ? 'on' : ''}" data-gfd="0">النهارده</button><button type="button" class="chip ${f.date === t1 ? 'on' : ''}" data-gfd="1">امبارح</button></div>${f.k === 'r' && (S.store.ic || []).length ? `<label for="gfi">مصدر الدخل</label><select id="gfi"><option value="in">بدون</option>${S.store.ic.map((i) => `<option value="${i.v}" ${i.v === f.c ? 'selected' : ''}>${esc(i.l)}</option>`).join('')}</select>` : ''}${f.k === 'p' ? `<label for="gfc">التصنيف</label><select id="gfc">${CATS.filter((c) => c.v !== 'save').map((c) => `<option value="${c.v}" ${c.v === (f.c || 'jam') ? 'selected' : ''}>${esc(c.l)}</option>`).join('')}</select>` : ''}<label for="gfd">التاريخ</label><input id="gfd" type="date" min="2020-01-01" max="${new Date().getFullYear() + 1}-12-31" value="${esc(f.date)}"><div class="subhead"><b>${f.k === 'p' ? 'دفعت منين؟' : 'استلمتها فين؟'}</b><small>اختياري</small></div>${srcPick(f.fa === undefined ? defSrc() : f.fa, 'data-gfsrc', 'gm')}${f.k === 'p' ? srcWarn(f.fa === undefined ? defSrc() : f.fa, num(f.a)) : ''}<label for="gfn">ملاحظة (اختياري)</label><input id="gfn" type="text" maxlength="30" value="${esc(f.note)}"><p class="msg bad">${esc(f.err || '')}</p><div class="srow2"><button class="btn" id="gfs" type="button">حفظ</button><button class="btn ghost" id="gfx" type="button">إلغاء</button></div></div>`;
}

export function gmLog(g) {
  const tag = gmInfo(g).tag;
  const rows = gmKeys(g).map((k, j) => {
    const en = S.store.e.find((x) => x.m === k && x.n === tag && x.k === 'o'), key = g.i + ':' + k, fut = k > S.THIS, mine = j + 1 === g.t;
    const lab = `<span><b>${mname(k)}</b>${mine ? ' · دورك' : ''}</span>`;
    if (en && S.gmEdit === key) return `<div style="${LR}">${lab}<span class="srow2"><input id="gmea" type="text" inputmode="decimal" value="${en.a}" aria-label="المبلغ" style="width:90px"><input id="gmeday" type="text" inputmode="numeric" value="${en.d}" aria-label="اليوم" style="width:60px"><input id="gmen" type="text" maxlength="30" value="${esc(en.nt || '')}" aria-label="ملاحظة" placeholder="ملاحظة" style="width:120px"><button class="btn" data-gmes="${key}" type="button">حفظ</button><button class="btn ghost" data-gmec="1" type="button">إلغاء</button></span></div>`;
    if (en) return `<div style="${LR}">${lab}<span class="ok">اتدفع ${fmt(en.a)} · يوم ${en.d}${en.nt ? ' · ' + esc(en.nt) : ''}</span><span class="srow2"><button class="btn sec" data-gmedit="${key}" type="button">تعديل</button><button class="btn ghost" data-gmrm="${key}" type="button">حذف</button></span></div>`;
    return `<div style="${LR}">${lab}<span class="sub">${fut ? 'لسه' : 'مش متسجل'}</span>${fut ? '' : `<button class="btn sec" data-gmlog="${key}" type="button">سجّل</button>`}</div>`;
  }).join('');
  return `<div class="gmlog">${rows}</div>`;
}

export function limCard() {
  const st = stats(S.THIS), rows = budgetRows(S.THIS), lc = new Set(rows.map((x) => x.c));
  const nol = CATS.filter((c) => c.v !== 'save' && !lc.has(c.v)).map((c) => ({ c: c.v, l: c.l, used: st.byCat(c.v) })).filter((c) => c.used > 0).sort((a, b) => b.used - a.used);
  const head = '<p class="eyebrow">حدودك أنت</p><h2>الصرف حسب كل بند</h2>';
  if (!rows.length && !nol.length) return `<section>${head}<p class="sub">لسه ما حطيتش حدود. حط حد شهري لكل بند وهتشوف هنا صرفت قد إيه.</p><a class="btn sec" href="#setup:bg">حط حد لكل بند</a></section>`;
  const top = (x, r) => `<div class="dtop2"><b><span class="cic">${ic(x.c)}</span>${esc(x.l)}</b>${r}</div>`;
  const lim = (x) => { const rem = x.lim - x.used, over = rem < 0; return `<div class="dcard crow" data-catop="${x.c}" role="button" tabindex="0">${top(x, `<div class="drem ${over ? 'bad' : 'ok'}">${fmt(Math.abs(rem))}<small>${over ? 'عدّيت' : 'فاضل'}</small></div>`)}<div class="hb"><div class="b"><i style="width:${Math.min(100, Math.max(2, x.pct))}%${over ? ';background:#d33a45' : ''}"></i></div><div class="t"><span>صرفت ${fmt(x.used)} من ${fmt(x.lim)}</span><span>${Math.round(x.pct)}٪</span></div></div></div>`; };
  const free = (x) => `<div class="dcard crow" data-catop="${x.c}" role="button" tabindex="0">${top(x, `<div class="drem">${fmt(x.used)}<small>صرفت</small></div>`)}</div>`;
  let sheet = '';
  if (S.catOpen) {
    const L = rows.find((x) => x.c === S.catOpen), list = st.outs.filter((x) => x.c === S.catOpen).sort((a, b) => b.d - a.d || b.i - a.i), tot = list.reduce((t, x) => t + x.a, 0);
    sheet = `<div class="dsb" id="csb"></div><div class="dsheet" role="dialog" style="max-height:80vh">${XH(catLabel(S.catOpen) + ' · ' + mname(S.THIS))}<div class="csum"><span>${list.length} حركة</span><b>${fmt(tot)}${L ? ' من ' + fmt(L.lim) : ''}</b></div>${list.length ? list.map((x) => `<div class="row"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${rowT(x)}</b><small>يوم ${x.d}</small></div></div><b>${fmt(-x.a)}</b></div>`).join('') : '<p class="sub">مفيش حركات في البند ده الشهر ده.</p>'}<button class="btn ghost" id="cno" type="button" style="width:100%;margin-top:8px">قفل</button></div>`;
  }
  return `<section>${head}${rows.map(lim).join('')}${nol.map(free).join('')}<p class="sub" style="font-size:13px"><a href="#budget">كل تفاصيل الحدود</a> · <a href="#setup:bg">تعديل الحدود</a></p></section>${sheet}`;
}

export function budgetView() {
  const s = stats(S.THIS), dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate(), day = S.now.getDate(), dl = dim - day + 1;
  const rows = budgetRows(S.THIS), ls = rows.reduce((t, x) => t + x.lim, 0), us = rows.reduce((t, x) => t + x.used, 0);
  const nol = CATS.filter((c) => c.v !== 'save' && !(S.store.bg || {})[c.v]).map((c) => ({ l: c.l, v: s.byCat(c.v) })).filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  const due = S.store.db.filter((x) => x.mo > 0 && debtRem(x) > 0 && !x.py.some((p) => p.m === S.THIS)).filter((x) => !x.dd || S.now.getDate() >= x.dd - 3);
  const gdue = S.store.gm.map((g) => ({ g, ...gmInfo(g) })).filter((x) => !x.over && !x.paid);
  const card = (x) => { const rem = x.lim - x.used, over = rem < 0, pace = x.used / Math.max(1, day) * dim; return `<div class="card"><div class="hb"><div class="t"><span><b>${esc(x.l)}</b></span><b class="${over ? 'bad' : 'ok'}">${over ? 'عدّيت بـ ' + fmt(-rem) : 'فاضل ' + fmt(rem)}</b></div><div class="b"><i style="width:${Math.min(100, Math.max(2, x.pct))}%${over ? ';background:#d33a45' : ''}"></i></div><div class="t"><span>صرفت ${fmt(x.used)} من ${fmt(x.lim)}</span><span>${Math.round(x.pct)}٪</span></div></div>${!over && rem > 0 ? `<small class="sub">تقدر تصرف ${fmt(rem / dl)} في اليوم لحد آخر الشهر</small>` : ''}${!over && day >= 5 && x.used > 0 && pace > x.lim * 1.05 ? '<br><small class="sub bad">بالمعدل ده هتعدّي الحد قبل آخر الشهر</small>' : ''}</div>`; };
  shell(`<section><p class="eyebrow">${mname(S.THIS)}</p><h2>حدود الميزانية</h2>
  ${roHtml(s)}
  ${rows.length ? `<div class="facts"><div><span>مجموع حدودك</span><b>${fmt(ls)}</b></div><div><span>صرفت منها</span><b>${fmt(us)}</b></div><div><span>الفاضل</span><b>${fmt(ls - us)}</b></div></div>` : '<div class="warn"><b>لسه ما حطيتش حدود</b><br>حدد لكل نوع مصروف حد شهري وهتشوف هنا صرفت قد إيه من كل حد.</div>'}
  <p class="sub" style="font-size:13px"><a href="#setup:bg">${rows.length ? 'تعديل الحدود' : 'حط حد لكل بند'}</a></p></section>
  ${rows.length ? `<section>${rows.map(card).join('')}</section>` : ''}
  ${nol.length ? `<section><p class="eyebrow">من غير حد</p><h2>مصاريف الشهر ده</h2>${nol.map((c) => `<div class="row"><div><b>${esc(c.l)}</b></div><b>${fmt(c.v)}</b></div>`).join('')}</section>` : ''}
  ${due.length || gdue.length ? `<section><p class="eyebrow">ديون وجمعيات</p><h2>أقساط الشهر ده</h2>${due.map((x) => `<div class="row"><div><b>قسط ${x.w === 'me' ? 'عليك' : 'ليك'}: ${esc(x.p)}</b>${x.dd ? `<small>يوم ${x.dd}</small>` : ''}</div><b>${fmt(x.mo)}</b></div>`).join('')}${gdue.map((x) => `<div class="row"><div><b>جمعية ${esc(x.g.n)}</b><small>الشهر ${x.k} من ${x.g.m}${gmDay(x.g) ? ' · يوم ' + gmDay(x.g) : ''}</small></div><b>${fmt(x.g.a)}</b></div>`).join('')}<p class="sub" style="font-size:13px">${dlink([...due, ...gdue.map((x) => x.g)])}</p></section>` : ''}`);
}

export function srcCardHtml() {
  const rows = S.store.fa.map((f) => isCard(f) ? `<div class="row"><div><b>${esc(f.n)}</b><small>${FTYPE[f.t] || ''} · متاح ${fmtS(cardAvail(f, srcBal(f.i)))}${f.lim ? ' من ' + fmtS(+f.lim) : ''}</small></div><b class="${srcBal(f.i) < 0 ? 'bad' : 'ok'}">${fmtS(srcBal(f.i))}</b></div>` : `<div class="row"><div><b>${esc(f.n)}</b><small>${FTYPE[f.t] || ''}</small></div><b class="${srcBal(f.i) < 0 ? 'bad' : ''}">${fmtS(srcBal(f.i))}</b></div>`).join('');
  setTimeout(ensureSrcInit, 250);
  return `<section id="srccard"><p class="eyebrow">فلوسي فين؟</p><h2>مصادر فلوسك</h2>${rows}<div class="row"><div><b>${S.store.fa.some(isCard) ? 'صافي معاك بعد الدين' : 'الإجمالي'}</b></div><b class="${srcTotal() < 0 ? 'bad' : 'ok'}">${fmtS(srcTotal())}</b></div><a class="btn sec" href="#sources" style="display:block;text-align:center;text-decoration:none">إدارة المصادر</a></section>`;
}

export const salFaName = () => { const f = S.store.fa.find((y) => S.store.sal && y.i === S.store.sal.fa); return f ? f.n : (S.store.fa[0] || { n: 'كاش' }).n; };

export function salConfirm(a, upd, fa) {
  const d = Math.min(S.store.sal.d, S.now.getDate());
  const e = { i: S.store.nx, m: S.THIS, d, k: 'i', c: 'in', a, n: ('مرتب ' + mname(S.THIS)).slice(0, 30) };
  if (fa > 0 && S.store.fa.some((f) => f.i === fa)) e.fa = fa;
  const patch = { e: [...S.store.e, e], nx: S.store.nx + 1, salm: { ...(S.store.salm || {}), [S.THIS]: { st: 'ok', a, d, fa: e.fa || 0 } } };
  if (upd) patch.sal = { ...S.store.sal, a, fa: fa || S.store.sal.fa };
  S.salEd = false;
  toast('اتسجل المرتب ✓');
  save({ ...S.store, ...patch });
}

export const SALCSS = '<style>.salcard{background:var(--card);border:1px solid #73a89a;border-radius:18px;padding:14px 16px;margin:0 0 12px;box-shadow:0 4px 18px rgba(115,168,154,.18)}.salcard .salst{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.salcard .salst>b{font-size:22px;white-space:nowrap}.salcard .salsub{font-size:13px;color:var(--ink2)}.salcard .salbtns{display:flex;gap:8px;margin-top:10px}.salcard .salbtns .btn{flex:1;min-height:44px;padding:6px 4px;font-size:14px}.saltag{display:inline-block;background:rgba(115,168,154,.18);color:#2a7a66;font-size:13px;font-weight:700;border-radius:999px;padding:3px 10px;margin-bottom:6px}.salck{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px}.salck input{width:20px;height:20px;accent-color:#2a7a66}</style>';

export const salPending = () => S.store.sal && !(S.store.salm || {})[S.THIS] && S.now.getDate() >= S.store.sal.d;

export function salCardHtml() {
  if (!salPending()) return '';
  return `${SALCSS}<div class="salcard"><span class="saltag">تأكيد المرتب</span><div class="salst"><div><b>مرتب ${mname(S.THIS)}</b><div class="salsub">بينزل في «${esc(salFaName())}» · يوم ${S.store.sal.d}</div></div><b>${fmt(S.store.sal.a)} ج</b></div><div class="salbtns"><button class="btn" id="salok" type="button">تأكيد الاستلام</button><button class="btn sec" id="saled" type="button">تعديل المبلغ</button><button class="btn ghost" id="salskip" type="button">مش الشهر ده</button></div></div>`;
}

export function salEdSheet() {
  if (!S.salEd || !S.store.sal) return '';
  return `<div class="sdscrim" id="salcx"></div><div class="sheet" style="position:fixed;bottom:0;left:0;right:0;z-index:71;background:var(--card);border-radius:22px 22px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.18);padding:18px 18px 26px;max-width:480px;margin:0 auto">${XCSS()}${XH('تعديل مرتب ' + mname(S.THIS))}<p class="sub" style="font-size:13px">التعديل ده للشهر ده بس، المرتب الأساسي (${fmt(S.store.sal.a)}) مش هيتغير.</p><label for="slea">مبلغ الشهر ده (جنيه)</label><input id="slea" type="text" inputmode="decimal" value="${S.store.sal.a}"><label>بينزل في</label><div class="chips" data-chips="sle">${S.store.fa.map((f) => `<button type="button" class="chip ${S.salEdFa === f.i ? 'on' : ''}" data-sle="${f.i}">${esc(f.n)}</button>`).join('')}</div><label class="salck"><input type="checkbox" id="sleu"> حدّث المرتب الأساسي كمان للشهور الجاية</label><div class="srow2" style="margin-top:14px"><button class="btn" id="sleok" type="button">تأكيد</button><button class="btn ghost" id="slecx" type="button">إلغاء</button></div></div>`;
}

export function salaryView() {
  const sm0 = S.store.salm || {};
  const months = Object.keys(sm0).sort().reverse();
  shell(`${SALCSS}<a class="backl" href="#home">${ic('chev')}<span>الرئيسية</span></a>
  <section><p class="eyebrow">كل شهر بتأكده قبل ما يتحسب</p><h2>المرتب</h2>
  ${S.store.sal ? `<div class="card debt"><div class="t2"><b>المرتب الأساسي</b><b class="ok">${fmt(S.store.sal.a)} ج</b></div><small class="sub">يوم القبض: ${S.store.sal.d} من كل شهر · بينزل في «${esc(salFaName())}»</small></div>` : '<p class="sub">عرّف مرتبك مرة واحدة، وكل شهر في يوم القبض هنفتكرك تأكده أو تعدّله. لو شهر عدّى من غير تأكيد، مبيتحسبش مرتب فيه.</p>'}
  ${salPending() ? '<p class="sub" style="font-size:13px">كارت تأكيد مرتب ' + mname(S.THIS) + ' مستنيك على <a href="#home">الرئيسية</a>.</p>' : ''}
  <label for="slaa">المبلغ (جنيه)</label><input id="slaa" type="text" inputmode="decimal" value="${S.store.sal ? S.store.sal.a : (S.store.inc || '')}">
  <label for="slad">يوم القبض (من 1 لـ 28)</label><input id="slad" type="text" inputmode="decimal" value="${S.store.sal ? S.store.sal.d : 1}">
  <label>بينزل في</label><div class="chips" data-chips="slf">${S.store.fa.map((f, k) => `<button type="button" class="chip ${(S.store.sal && S.store.sal.fa ? S.store.sal.fa : (S.store.fa[0] || {}).i) === f.i ? 'on' : ''}" data-slf="${f.i}">${esc(f.n)}</button>`).join('')}</div>
  <button class="btn" id="slsave" type="button" style="margin-top:10px">${S.store.sal ? 'حفظ المرتب' : 'تفعيل المرتب'}</button>
  ${S.store.sal ? '<button class="btn ghost" id="slstop" type="button" style="margin-top:8px">إيقاف المرتب</button>' : ''}
  <p class="msg">${esc(S.slmsg)}</p></section>
  ${months.length ? `<section><p class="eyebrow">الشهور اللي فاتت</p><h2>سجل التأكيدات</h2><div class="card" style="padding:4px 14px">${months.map((k) => { const v = sm0[k]; return `<div class="row"><div><b>${mname(k)}</b></div>${v.st === 'ok' ? `<b class="ok">${fmt(v.a)} ✓</b>` : '<span class="sub">اتخطى</span>'}</div>`; }).join('')}</div><p class="sub" style="font-size:13px">التأكيد بينزّل المرتب كحركة دخل عادية في حركاتك، تقدر تعدّلها أو تمسحها من هناك برضه.</p></section>` : ''}`);
  document.querySelectorAll('[data-slf]').forEach((b) => b.onclick = () => { document.querySelectorAll('[data-slf]').forEach((o) => o.classList.toggle('on', o === b)); });
  $('#slsave').onclick = () => {
    if (bigAmt($('#slaa').value)) { S.slmsg = BIG_MSG; return render(); }
    const a = num($('#slaa').value), d = parseInt(digits($('#slad').value), 10), fa = +((document.querySelector('[data-slf].on') || {}).dataset || {}).slf || 0;
    if (!a || !(d >= 1 && d <= 28)) { S.slmsg = 'اكتب مبلغ صحيح ويوم من 1 لـ 28.'; return render(); }
    const first = !S.store.sal;
    const sal = { a, d, fa, sm: first ? S.THIS : S.store.sal.sm };
    S.slmsg = first ? (S.store.inc > 0 ? 'اتفعل المرتب ✓ الدخل الثابت القديم هيفضل محسوب للشهور اللي فاتت بس، ومن الشهر ده دخلك بييجي من تأكيد المرتب.' : 'اتفعل المرتب ✓') : 'اتحفظ المرتب ✓';
    save({ ...S.store, sal });
  };
  const st = $('#slstop'); if (st) st.onclick = () => { if (!confirm('توقف المرتب؟ تأكيدات الشهور اللي فاتت وحركاتها بتفضل زي ما هي.')) return; S.slmsg = 'اتوقف المرتب ✓'; save({ ...S.store, sal: null }); };
}

export const emptyCard = (t, d, btn) => `<div class="empty"><b>${esc(t)}</b><p>${esc(d)}</p>${btn ? `<button class="btn" type="button" data-emp="add">${esc(btn)}</button>` : ''}</div>`;

// A quiet ask for notifications on the home screen. It only shows while the browser still
// says "default", so enabling (or blocking) makes it disappear on its own.
const ntAsk = () => {
  try {
    if (!S.user || !S.store.e.length) return '';
    if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) return '';
    if (Notification.permission !== 'default') return '';
    return '<div class="card nask"><b>فعّل التنبيهات؟</b><p class="sub">هنفتكرك بالأقساط، ونقولك لما تقدر تشتري حاجة من قايمتك.</p><a class="btn" href="#nt">فعّل</a></div>';
  } catch (e) { return ''; }
};

// The first-expense nudge: one card for an account that has not logged a single expense yet.
// Closing it, or logging an expense, writes fn:1 on the account, so it is shown once and never
// again on any device. In-app only: nothing is pushed and no service is called.
const fnHasExpense = () => {
  const any = (arr) => (arr || []).some((x) => x && x.k === 'o');
  if (any(S.mainStore.e)) return true;
  return (S.wl.x || []).some((w) => w && w.d && any(w.d.e));
};

const SM_CSS = '<style>.smode{display:flex;flex-direction:column;gap:10px;margin:12px 0 0}.smb{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:62px;border:1px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);font-family:inherit;font-size:17px;font-weight:700;padding:0 16px;text-decoration:none;cursor:pointer;width:100%;text-align:start;box-sizing:border-box}.smb i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none;color:#fff;font-style:normal}.smb i svg{width:18px;height:18px}.smb.out i{background:#d33a45}.smb.inc i{background:#4f9a88}.smb.rep i{background:#2a7a66}.smb:active{transform:scale(.99)}.smnote{color:var(--ink2);font-size:13px;text-align:center;margin:14px 0 4px}</style>';

const FN_CSS = '<style>.fnc{position:relative;background:var(--tealbg);border:1px solid var(--teal);border-radius:18px;padding:14px 16px;margin:8px 0 12px}.fnc>b{display:block;font-size:16px;padding-inline-end:28px}.fnc p{margin:2px 0 0;color:var(--ink2);font-size:13.5px;line-height:1.8}.fnc .btn{display:block;width:100%;margin-top:10px;background:var(--selbg);color:var(--seltx)}.fnc .fx{position:absolute;top:0;left:0;width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--ink2);font:inherit;font-size:16px;line-height:1;cursor:pointer}</style>';

function fnCard() {
  if (!S.user || S.store.fn || S.fnX) return '';
  if (fnHasExpense()) return '';
  return FN_CSS + '<div class="fnc" id="fnc"><button type="button" class="fx" id="fnx" aria-label="إغلاق التنبيه">✕</button><b>ابدأ بأول مصروف</b><p>مصروف واحد بس، وفلوسي يقولك فلوسك راحت فين وتقدر تصرف كام النهارده.</p><button type="button" class="btn" id="fnadd">سجّل أول مصروف</button></div>';
}

function fnClose() {
  S.fnX = true;
  S.mainStore = { ...S.mainStore, fn: 1 };
  if (S.aw === 'main') S.store = S.mainStore;
  commit(['main']);
}

// Simple mode: one number and three buttons, for the people who find the full home too much.
// It is a display choice only - the same stats() and dailyAllow() calls produce the numbers here
// that the normal home shows, so nothing about what is counted or saved changes with the mode.
// The flag is a display preference, so it lives on the device (like the app-lock PIN) instead of
// the account document: the store write path rebuilds the user document from a fixed field set,
// so an extra account field would be dropped on the next snapshot and the mode would flip back.
export const SIMPLE_KEY = 'fulusi.simple';
export const simpleOn = () => { try { return localStorage.getItem(SIMPLE_KEY) === '1'; } catch (e) { return false; } };

function simpleHome() {
  const s = stats(S.THIS);
  const dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate(), left = dim - S.now.getDate() + 1;
  const todaySp = s.outs.filter((x) => x.d === S.now.getDate() && x.c !== 'save').reduce((t, x) => t + x.a, 0);
  const rs = reservedSplit(), res = rs.fx + rs.sv, allow = Math.max(0, dailyAllow(s, left));
  shell(`${SM_CSS}
  ${s.total > 0 ? `<div class="allow"><small>تقدر تصرف النهارده</small><b class="${allow > 0 ? '' : 'low'}">${fmt(allow)}</b>${allow > 0 ? '' : '<small class="lowt">وصلت لحد النهارده، خلّي الباقي للأيام الجاية</small>'}<small>صرفت النهارده ${fmt(todaySp)} · باقي ${left} يوم في الشهر</small>${res > 0 ? `<small>محجوز للفواتير والأقساط والادخار: ${fmt(res)}</small>` : ''}</div>` : ''}
  <div class="smode">
    <button class="smb out" id="smbo" type="button"><span>سجّل مصروف</span><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M5 12h14"/></svg></i></button>
    <button class="smb inc" id="smbi" type="button"><span>سجّل دخل</span><i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></i></button>
    <a class="smb rep" href="#reports"><span>فلوسي فين؟</span><i>${ic('chart')}</i></a>
  </div>
  <p class="smnote">للرجوع للوضع العادي: الإعدادات ← الوضع البسيط.</p>`);
  // Both buttons go straight to the form: the dial that asks مصروف/دخل is the noise this mode removes.
  const open = (kind) => { openSheet(); S.sh.kind = kind; S.sh.pick = false; drawSheet(); };
  const bo = $('#smbo'); if (bo) bo.onclick = () => open('o');
  const bi = $('#smbi'); if (bi) bi.onclick = () => open('i');
}

export function homeView() {
  if (simpleOn()) return simpleHome();
  const nudge = fnCard();
  const s = stats(S.THIS);
  const dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate(), left = dim - S.now.getDate() + 1;
  const todaySp = s.outs.filter((x) => x.d === S.now.getDate() && x.c !== 'save').reduce((t, x) => t + x.a, 0), rs = reservedSplit(), res = rs.fx + rs.sv, free = s.left - res, allow = Math.max(0, dailyAllow(s, left));
  const gdue = S.store.gm.map((g) => ({ g, ...gmInfo(g) })).filter((x) => !x.over && !x.paid);
  const need = s.total * S.store.np / 100, want = s.total * (100 - S.store.np - S.store.sp) / 100, sg = s.total * S.store.sp / 100;
  const r = (n, name, detail, val, good) => `<div class="row"><div><b>${n}. ${name}</b><small>${detail}</small></div><span class="${good ? 'ok' : 'bad'}">${val}</span></div>`;
  const due = S.store.db.filter((x) => x.mo > 0 && debtRem(x) > 0 && !x.py.some((p) => p.m === S.THIS)).filter((x) => !x.dd || S.now.getDate() >= x.dd - 3);
  const recent = [...s.mine].sort((a, b) => b.d - a.d || b.i - a.i).slice(0, 4);
  shell(`${DCSS}
  ${salCardHtml()}${nudge}
  ${s.total > 0 ? `<div class="allow"><small>تقدر تصرف النهارده</small><b class="${allow > 0 ? '' : 'low'}">${fmt(allow)}</b>${allow > 0 ? '' : '<small class="lowt">وصلت لحد النهارده، خلّي الباقي للأيام الجاية</small>'}<small>صرفت النهارده ${fmt(todaySp)} · باقي ${left} يوم في الشهر</small>${res > 0 ? `<small>محجوز: ${fmt(res)}${rs.sv > 0 ? ' (فواتير وأقساط وثابت ' + fmt(rs.fx) + ' · ادخار ' + fmt(rs.sv) + ')' : ' للفواتير والأقساط والثابت القادم'}</small>` : ''}${free < 0 ? '<small class="bad">المتبقي مش كفاية للثابت والأقساط اللي جاية.</small>' : ''}</div>` : ''}
  ${offerHtml()}${adBannerHtml()}
  <form class="qline" id="qf" autocomplete="off"><input id="qin" type="text" placeholder="أو اكتب: صرفت 50 مواصلات" enterkeyhint="send">${SR ? `<button type="button" class="mic" id="qmic" aria-label="سجّل بصوتك">${ic('mic')}</button>` : ''}${smsOn() ? `<button type="button" class="mic" id="qsms" aria-label="الصق رسالة البنك" title="الصق رسالة البنك">${ic('clip')}</button>` : ''}<button type="submit" class="go">سجّل</button></form><p class="qhint" id="qmsg">اكتب أو اتكلم: «50 مواصلات» · أو دوس + تحت للتسجيل بالتفاصيل</p><div id="qprev"></div>
  ${nudge ? '' : (!S.store.e.length ? emptyCard('أول يوم في فلوسي', 'لسه مفيش حركات في المحفظة دي. اكتب أول مصروف أو دخل في الخانة اللي فوق، أو دوس + تحت.', '') : (s.spent === 0 ? emptyCard('مفيش مصاريف الشهر ده', 'الدخل متسجل، بس لسه مفيش مصروف. ابدأ بأول مصروف.', 'سجّل مصروف') : ''))}
  ${S.store.qk.length ? `<div class="chips qk">${S.store.qk.map((q) => `<button type="button" class="chip" data-qk="${q.i}">${ic(q.c)}<span>${esc(q.l)} · ${fmt(q.a)}</span></button>`).join('')}</div>` : ''}
  ${ntAsk()}
  <section><h2>وضعك دلوقتي</h2>
  <div class="facts"><div><span>إجمالي الدخل</span><b>${fmt(s.total)}</b></div><div><span>مصروف</span><b>${fmt(s.spent)}</b></div>${s.cardSpent > 0 ? `<div><span>على الكارت (بيتسدد يوم السداد)</span><b>${fmt(s.cardSpent)}</b></div>` : ''}<div><span>ادخرته</span><b>${fmt(s.sv)}</b></div><div><span>المتبقي</span><b>${fmt(s.left)}</b></div>${s.total > 0 ? `<div><span>تصرف في اليوم (${left} يوم باقي)</span><b>${fmt(allow)}</b></div>` : ''}</div>
  ${roHtml(s)}
  ${srcCardHtml()}
  ${s.left < 0 ? `<div class="warn"><b>الرصيد بالسالب</b><br>مصروفك وادخارك أكتر من المتاح (دخل الشهر + المرحّل) بـ ${fmt(-s.left)}.</div>` : ''}</section>
  ${wlAlert()}
  ${(() => { const bad = budgetRows(S.THIS).filter((x) => x.pct >= 80); return bad.length ? `<div class="warn">${bad.map((x) => `<b>${x.pct >= 100 ? 'عديت' : 'قربت من'} ميزانية ${esc(x.l)}</b>: ${fmt(x.used)} من ${fmt(x.lim)} (${Math.round(x.pct)}٪)`).join('<br>')}</div>` : ''; })()}
  ${gdue.length ? `<div class="warn">${gdue.map((x) => `<b>قسط جمعية ${esc(x.g.n)}</b> ${fmt(x.g.a)} (الشهر ${x.k} من ${x.g.m})${gmNextK(x.g) ? ' · الدور على ' + mname(gmNextK(x.g)) : ''}${gmDay(x.g) ? ' · ميعاده يوم ' + gmDay(x.g) : ''}${x.mine ? ' · الشهر ده دورك تقبض ' + fmt(x.g.a * x.g.m) : ''}`).join('<br>')}<br>${dlink(gdue.map((x) => x.g))}</div>` : ''}
  ${due.length ? `<section><p class="eyebrow">أقساط مستحقة</p><h2>الشهر ده</h2>${due.map((x) => `<div class="dcard"><div class="dtop2"><b>${esc(x.p)}</b><div class="drem ${x.w === 'me' ? 'bad' : 'ok'}">${fmt(x.mo)}<small>القسط${x.dd ? ' · يوم ' + x.dd : ''}</small></div></div><div class="dtags"><span class="dtag w">${x.w === 'me' ? 'عليك' : 'ليك'}</span>${x.cg ? `<span class="dtag">${ic(x.cg)}${esc(dcatL(x.cg))}</span>` : ''}</div><button class="dpay" data-hpay="${x.i}" type="button">${x.w === 'me' ? 'سجّل دفعة' : 'سجّل استلام'}</button></div>`).join('')}</section>` : ''}
  ${recent.length ? `<section><p class="eyebrow">آخر حركاتك</p><h2>الأخيرة</h2><div class="dcard" style="padding:4px 14px">${recent.map((x) => `<div class="row"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${rowT(x)}</b><small>يوم ${x.d}</small></div></div><div style="text-align:end"><b class="${x.k === 'i' ? 'ok' : ''}">${x.k === 'i' ? '+' : '-'}${fmt(x.a)}</b><div class="hact"><button class="btn ghost" data-hedit="${x.i}" type="button">تعديل</button><button class="btn ghost" data-hdel="${x.i}" type="button">حذف</button></div></div></div>`).join('')}</div></section>` : ''}
  ${limCard()}
  ${S.store.gl.length ? `<section><p class="eyebrow">أهدافك</p><h2>الادخار</h2><div class="card">${S.store.gl.map((g, ix) => goalBox(g, ix)).join('')}</div></section>` : `<section><p class="eyebrow">أهدافك</p><h2>الادخار</h2><div class="card"><p class="sub" style="font-size:13px;margin:0 0 10px">حدّد هدف واحد صغير (موبايل، كورس، مصلحة)، وفلوسي يحسبلك تحوش كام في الشهر عشان توصله.</p><a class="btn sec" href="#settings" style="display:block;text-align:center;text-decoration:none;line-height:44px">أضف هدف</a></div></section>`}
  ${s.total > 0 && !budgetRows(S.THIS).length ? `<section><p class="eyebrow">الحدود المقترحة</p><h2>ضروريات ورغبات وادخار</h2>
  ${r(1, `ضروريات (${S.store.np}٪)`, `الحد ${fmt(need)}، صرفت ${fmt(s.bucket('need'))}`, fmt(need - s.bucket('need')), s.bucket('need') <= need)}
  ${r(2, `رغبات (${100 - S.store.np - S.store.sp}٪)`, `الحد ${fmt(want)}، صرفت ${fmt(s.bucket('want'))}`, fmt(want - s.bucket('want')), s.bucket('want') <= want)}
  ${r(3, `ادخار (${S.store.sp}٪)`, `الهدف ${fmt(sg)}، ادخرت ${fmt(s.bucket('save'))}`, fmt(s.bucket('save')), s.bucket('save') >= sg)}
  <p class="sub" style="font-size:13px">الرقم على الشمال هو المتبقي من الحد. غيّر النسب من «إعدادات».</p></section>` : ''}${salEdSheet()}`);
  { const ha = $('#heroadd'); if (ha) ha.onclick = openSheet; }
  { const fa = $('#fnadd'); if (fa) fa.onclick = () => { fnClose(); openSheet(); }; const fx = $('#fnx'); if (fx) fx.onclick = () => { fnClose(); render(); }; }
  bindGoalBox();
  document.querySelectorAll('[data-hedit]').forEach((b) => b.onclick = () => { S.pendEd = +b.dataset.hedit; location.hash = '#reports'; });
  document.querySelectorAll('[data-hdel]').forEach((b) => b.onclick = () => { const id = +b.dataset.hdel, x = S.store.e.find((y) => y.i === id); if (!x) return; if (isGmE(x)) { toast('حركة الجمعية تتعدل من تاب الجمعيات'); return; } if (!confirm('تحذف الحركة دي؟')) return; save({ ...S.store, e: S.store.e.filter((y) => y.i !== id) }); toast('اتحذفت'); });
  { const qs = $('#qsms'); if (qs) qs.setAttribute('aria-pressed', 'false'); qs.onclick = () => { try { micKill(); micRec(false); } catch (e) {} qs.classList.add('on'); qs.setAttribute('aria-pressed', 'true'); const g = smsGate(); if (!g.ok) { const m = $('#qmsg'); if (m) m.textContent = g.why; return; } S.sh = { kind: 'o', auto: true, cat: 'other', goal: 0, date: ymd(new Date()), amt: '', note: '', sub: 0, adding: false, nl: '', ng: '', smsbox: true }; drawSheet(); setTimeout(() => { const t = $('#smsta'); if (t) t.focus(); }, 80); }; }
  $('#qf').onsubmit = (ev) => { ev.preventDefault(); quickAdd($('#qin').value); };
   const mb = $('#qmic'); if (mb) mb.onclick = () => micToggle();
   const adx = $('#adx'); if (adx) adx.onclick = () => { try { localStorage.setItem('fulusi.adx', new Date().toDateString()); } catch (e) {} render(); };
  { const qi = $('#qin'); if (qi) qi.oninput = () => { S.qForce = ''; qPrev(); }; }
  document.querySelectorAll('[data-qk]').forEach((b) => b.onclick = () => { const q = S.store.qk.find((x) => x.i === +b.dataset.qk); if (!q) return; const e = { i: S.store.nx, m: S.THIS, d: S.now.getDate(), k: 'o', c: q.c, a: q.a, n: q.l.slice(0, 30) }; toast('اتسجل ' + q.l + ' ✓' + budgetNote(q.c, q.a)); save({ ...S.store, e: [...S.store.e, e], nx: S.store.nx + 1 }); });
  const sok = $('#salok'); if (sok) sok.onclick = () => salConfirm(S.store.sal.a, false, S.store.sal.fa || 0);
  const ssk = $('#salskip'); if (ssk) ssk.onclick = () => { toast('اتخطى مرتب ' + mname(S.THIS)); save({ ...S.store, salm: { ...(S.store.salm || {}), [S.THIS]: { st: 'skip' } } }); };
  const sed = $('#saled'); if (sed) sed.onclick = () => { S.salEd = true; S.salEdFa = S.store.sal.fa || (S.store.fa[0] || {}).i || 0; render(); };
  const scx = $('#salcx'); if (scx) scx.onclick = () => { S.salEd = false; render(); };
  const secx = $('#slecx'); if (secx) secx.onclick = () => { S.salEd = false; render(); };
  document.querySelectorAll('[data-sle]').forEach((b) => b.onclick = () => { S.salEdFa = +b.dataset.sle; document.querySelectorAll('[data-sle]').forEach((o) => o.classList.toggle('on', o === b)); });
  const seok = $('#sleok'); if (seok) seok.onclick = () => { if (bigAmt($('#slea').value)) { toast(BIG_MSG); return; } const a = num($('#slea').value); if (!a) return; salConfirm(a, $('#sleu').checked, S.salEdFa); };
}

export const DLEG = [['fam', 'أهل وأصحاب'], ['loan', 'قرض بنك'], ['card', 'بطاقة ائتمان'], ['dev', 'جهاز أو شراء بالتقسيط'], ['work', 'شغل وتجارة'], ['med', 'علاج'], ['edu', 'دراسة'], ['oth', 'أخرى']];

export const dcats = () => CATS.filter((c) => c.v !== 'save').map((c) => [c.v, c.l]);

export const dOpts = (cur) => dcats().concat(DLEG.filter((c) => c[0] === cur));

export const dcgOk = (k, s) => DLEG.some((c) => c[0] === k) || CATS.slice(0, N0).some((c) => c.v === k && k !== 'save') || ((s && s.cc) || []).some((c) => c.v === k);

export const dcatL = (k) => { const a = CATS.find((c) => c.v === k); if (a) return a.l; const b = DLEG.find((c) => c[0] === k); return b ? b[1] : ''; };

export const DTYPES = [['', 'أقساط'], ['lump', 'مبلغ واحد بميعاد'], ['open', 'مفتوح (براحتي)']];

export const DFORM_IDS = ['dp', 'dt', 'dm', 'dd', 'dsd', 'ded', 'dn', 'dld'];

export const dFormSnap = () => { const o = {}; DFORM_IDS.forEach((id) => { const el = $('#' + id); if (el) o[id] = el.value; }); return o; };

export const dFormRestore = (o) => { DFORM_IDS.forEach((id) => { const el = $('#' + id); if (el && o[id] !== undefined) el.value = o[id]; }); };

export const dcPick = (id, cur) => '<div class="dcgrid">' + dOpts(cur).map((c) => `<button type="button" class="mdcat ${c[0] === cur ? 'on' : ''}" data-dcp="${c[0]}" data-dci="${id}">${ic(c[0])}<span>${esc(c[1])}</span></button>`).join('') + '</div>';

export const dtyL = (x) => x.ty === 'open' ? 'مفتوح' : x.ty === 'lump' ? 'مبلغ واحد' : '';

export const catOk = (c) => CATS.some((x) => x.v === c && x.v !== 'save');

export const nextLine = (x) => {
  const rem = debtRem(x); if (rem <= 0) return { t: 'تم السداد ✓', w: 0 };
  const last = x.py.length ? [...x.py].sort((q, w) => (q.m + String(q.d).padStart(2, '0')).localeCompare(w.m + String(w.d).padStart(2, '0'))).pop() : null;
  if (x.ty === 'lump') { const d = lumpDays(x); if (d === null) return { t: 'مبلغ واحد · من غير ميعاد', w: 0 }; return d < 0 ? { t: 'فات الميعاد ' + (-d) + ' يوم', w: 1 } : d === 0 ? { t: 'الميعاد النهارده', w: 1 } : { t: 'الميعاد بعد ' + (d === 1 ? 'يوم' : d === 2 ? 'يومين' : d + ' أيام'), w: d <= 3 ? 1 : 0 }; }
  if (x.ty === 'open') return { t: last ? 'مفتوح · آخر دفعة ' + last.d + '/' + last.m.slice(5) : 'مفتوح · لسه ما اتدفعش حاجة', w: 0 };
  if (x.mo && x.dd) { const paidNow = x.py.some((y) => y.m === S.THIS), t0 = new Date(TODAY + 'T12:00:00'), mo = Math.min(x.mo, rem);
    if (!paidNow) { const due = new Date(t0.getFullYear(), t0.getMonth(), Math.min(28, x.dd), 12), d = Math.round((due - t0) / 86400000);
      if (d < 0) return { t: 'فات ميعاد القسط ' + (-d) + ' يوم · ' + fmt(mo), w: 1 }; if (d === 0) return { t: 'القسط النهارده · ' + fmt(mo), w: 1 }; return { t: 'القسط الجاي يوم ' + x.dd + ' (بعد ' + d + ' يوم) · ' + fmt(mo), w: d <= 3 ? 1 : 0 }; }
    const nx = new Date(t0.getFullYear(), t0.getMonth() + 1, 1, 12); return { t: 'القسط الجاي يوم ' + x.dd + ' ' + nx.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long' }) + ' · ' + fmt(mo), w: 0 }; }
  return { t: x.mo ? 'قسط ' + fmt(x.mo) : (last ? 'آخر دفعة ' + last.d + '/' + last.m.slice(5) : ''), w: 0 };
};

export const lumpDays = (x) => { if (x.ty !== 'lump' || !x.ld) return null; const a = new Date(x.ld + 'T12:00:00'), b = new Date(TODAY + 'T12:00:00'); return Math.round((a - b) / 86400000); };

export const debtPaid = (x) => x.py.reduce((t, p) => t + p.a, 0);

export const debtRem = (x) => Math.max(0, x.t - debtPaid(x));

export const TODAY = S.THIS + '-' + String(S.now.getDate()).padStart(2, '0');

export const payTag = (x) => ((x.w === 'me' ? 'قسط ' : 'استلام ') + x.p).slice(0, 30);

export const payCand = (x, p) => S.store.e.filter((en) => en.k === (x.w === 'me' ? 'o' : 'i') && en.n === payTag(x) && en.m === p.m && en.d === p.d && en.a === p.a);

export const payLink = (x, p) => {
  if (p.e) return S.store.e.find((en) => en.i === p.e) || null;
  const c = payCand(x, p); if (c.length !== 1) return null;
  const same = S.store.db.reduce((t, y) => t + y.py.filter((q) => payTag(y) === payTag(x) && q.m === p.m && q.d === p.d && q.a === p.a).length, 0);
  return same === 1 ? c[0] : null;
};

export const payAmb = (x, p) => !p.e && !payLink(x, p) && payCand(x, p).length > 0;

export const histHtml = (x) => {
  if (S.histOpen !== x.i) return '';
  const rows = x.py.map((p, k) => ({ p, k })).sort((a, b) => (b.p.m + String(b.p.d).padStart(2, '0')).localeCompare(a.p.m + String(a.p.d).padStart(2, '0')) || b.k - a.k);
  if (!rows.length) return '<div class="tl"><div class="it"><small>مفيش دفعات متسجلة لسه.</small></div></div>';
  return `<div class="tl">${rows.map(({ p, k }) => { const lk = payLink(x, p), ds = p.d + '/' + p.m.slice(5) + '/' + p.m.slice(0, 4), key = x.i + '_' + k;
    if (S.hEdit === key) return `<div class="card edit"><b>تعديل دفعة ${ds}</b><label for="hea">المبلغ (جنيه)</label><input id="hea" type="text" inputmode="decimal" value="${p.a}"><label for="hed">التاريخ</label><input id="hed" type="date" value="${p.m}-${String(p.d).padStart(2, '0')}" max="${TODAY}">${lk ? `<small class="sub">الحركة المرتبطة في الحركات هتتعدل معاها.</small>` : ''}<div class="srow2"><button class="btn" data-hsave="${key}" type="button">حفظ</button><button class="btn ghost" data-hno="1" type="button">إلغاء</button></div><p class="msg" id="hmsg"></p></div>`;
    return `<div class="it"><div><b><span class="dot"></span>${fmt(p.a)}</b><small>${ds}${lk ? ' · مسجلة في الحركات' : payAmb(x, p) ? ' · فيه حركة شبهها مش مؤكد إنها ليها، هتفضل زي ما هي' : ''}</small></div><div class="srow2"><button class="btn ghost" data-hedit="${key}" type="button">تعديل</button><button class="btn ghost" data-hdel="${key}" type="button">${S.hDel === key ? 'تأكيد التراجع' : 'تراجع'}</button></div></div>`; }).join('')}</div>`;
};

export function dformFields() { return `  <label for="dp">${S.dform.w === 'me' ? 'لمين؟ (اسم الشخص أو الجهة)' : 'مين عليه؟'}</label><input id="dp" type="text" maxlength="30" value="${esc(S.dKeep.dp || '')}">
  <label for="dt">المبلغ الكلي (جنيه)</label><input id="dt" type="text" inputmode="decimal" value="${esc(S.dKeep.dt || '')}">
  <label>نوع الدين</label><div class="tcs" data-chips="dty">${[['', 'أقساط', 'قسط شهري ثابت وتواريخ بداية ونهاية'], ['lump', 'مبلغ واحد بميعاد', 'تسدده كله أو على دفعات قبل الميعاد'], ['open', 'مفتوح', 'من غير ميعاد ولا قسط، سدد براحتك']].map(([v, l, d]) => `<button type="button" class="tc ${v === S.dty ? 'on' : ''}" data-v="${v}"><b>${l}</b><small>${d}</small></button>`).join('')}</div>
  <label>التصنيف (اختياري)</label>${dcPick('new', S.dcgNew)}
  ${S.dty === 'lump' ? `<label for="dld">ميعاد السداد (اختياري)</label><input id="dld" type="date" value="${esc(S.dKeep.dld || '')}">` : ''}
  <div id="dinst"${S.dty ? ' hidden' : ''}>
  <label for="dm">القسط الشهري (اختياري)</label><input id="dm" type="text" inputmode="decimal" value="${esc(S.dKeep.dm || '')}">
  <label for="dd">يوم القسط من الشهر (اختياري، 1 لـ 28)</label><input id="dd" type="text" inputmode="numeric" value="${esc(S.dKeep.dd || '')}">
  <label for="dsd">تاريخ أول قسط / البداية (اختياري)</label><input id="dsd" type="date" value="${esc(S.dKeep.dsd || '')}">
  <label for="ded">تاريخ النهاية (اختياري، لو كتبت القسط الشهري وأول قسط بيتحسب لوحده)</label><input id="ded" type="date" value="${esc(S.dKeep.ded || '')}">
  <p class="sub" id="dprev"></p>
  <div class="chips" style="margin-top:8px"><button type="button" class="chip on" id="dpast">لو البداية فاتت: اعتبر الأقساط اللي عدّت اتسددت</button></div></div>
  <label for="dn">ملاحظة (اختياري)</label><input id="dn" type="text" maxlength="40" value="${esc(S.dKeep.dn || '')}">
  <button type="button" class="dtg ${S.dsrcOn ? 'on' : ''}" id="dsrct"><span>${S.dform.w === 'me' ? 'الفلوس دخلت معاك دلوقتي؟ سجّلها كدخل' : 'الفلوس خرجت منك دلوقتي؟ سجّلها كمصروف'}</span><span class="dsw"></span></button>
  ${S.dsrcOn ? `<div class="subhead"><b>${S.dform.w === 'me' ? 'دخلت على أنهي مصدر؟' : 'خرجت من أنهي مصدر؟'}</b><small>بتتسجل حركة بنفس مبلغ الدين</small></div>${srcPick(S.dsrcFa === undefined ? defSrc() : S.dsrcFa, 'data-dsrc', 'dbt')}` : ''}
  ${shChips()}<button class="btn" id="dadd" type="button">إضافة</button><p class="msg" id="dmsg">${esc(S.dmsg)}</p>`; }

export function gmAddForm() { return `<div id="gform"><section>${FXH('إضافة جمعية')}
  <label for="gmn">اسم الجمعية</label><input id="gmn" type="text" maxlength="24">
  <label for="gma">القسط الشهري (جنيه)</label><input id="gma" type="text" inputmode="decimal">
  <label for="gmsd">تاريخ البداية (اختياري)</label><input id="gmsd" type="date">
  <label for="gmfsnow" class="sub" style="display:flex;gap:8px;align-items:center;font-size:14px;margin:8px 0"><input type="checkbox" id="gmfsnow" style="width:20px;height:20px;flex:none"> احسب من الشهر الحالي (الشهور اللي فاتت متتحسبش ومتظهرش كمتأخرة)</label>
  <label for="gmm">عدد الأشهر (عدد الأعضاء)</label><input id="gmm" type="text" inputmode="numeric">
  <label for="gmed">تاريخ النهاية (بيتحسب لوحده من البداية وعدد الأشهر)</label><input id="gmed" type="date">
  <p class="sub" id="gmprev"></p>
  <div class="chips" id="gmretrow" style="display:none"><button type="button" class="chip on" id="gmretro"></button></div>
  <label for="gmdd">يوم الدفع في الشهر</label><select id="gmdd"><option value="0">نفس يوم البداية</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')}</select>
  <label for="gmt">دورك في الشهر رقم كام</label><input id="gmt" type="text" inputmode="numeric">
  ${shChips()}<button class="btn sec" id="addgm" type="button">إضافة جمعية</button><p class="sub bad" id="smsg"></p></section></div>`; }

export const gmPayD = (g, k) => { const d0 = dparse(g.sd) || new Date(); const day = gmDay(g) || d0.getDate(); const [by, bm] = (g.fs || g.s || S.THIS).split('-').map(Number); const dt = new Date(by, bm - 1 + (k - 1), 1); const dim = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate(); return Math.min(day, dim) + '/' + (dt.getMonth() + 1); };

export const gmTurn = (g, f) => { const mine = f.mine && !f.got; const pd = gmPayD(g, f.k); return f.over ? '' : `<div style="position:absolute;left:12px;top:14px;width:70px;text-align:center;line-height:1.2;pointer-events:none"><b style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0 auto;border-radius:12px;background:${mine ? '#4d7f72' : 'rgba(115,168,154,.18)'};color:${mine ? '#fff' : '#4d7f72'};font-size:20px;font-weight:800">${f.k}</b><small style="display:block;font-size:13px;white-space:nowrap;color:#4d7f72;opacity:.9">${mine ? 'دورك' : 'الدور'} · ${pd}</small></div>`; };

export function gmCards() {
  if (!S.store.gm.length) return `<div class="warn"><b>مفيش جمعيات مسجلة</b><br>ضيف جمعية من فوق.</div>`;
  const badge = '<i style="font-style:normal;font-size:13px;padding:1px 6px;border-radius:8px;background:rgba(115,168,154,.18);color:#4d7f72;margin-inline-start:6px;vertical-align:middle">مشترك</i>';
  // A finished جمعية goes behind one row at the end, exactly like a settled debt, so the list
  // shows what is still running. Its card (history, delete) is one tap away.
  const gmDone = S.store.gm.filter((g) => gmInfo(g).over), gmLive = S.store.gm.filter((g) => !gmInfo(g).over);
  const gmDoneRow = gmDone.length ? `<button class="dsetrow" data-gmdone="1" type="button" aria-expanded="${S.gmDoneOpen ? 'true' : 'false'}"><span>الجمعيات اللي خلصت (${gmDone.length})</span><i>${S.gmDoneOpen ? '▴' : '▾'}</i></button>` : '';
  const gmList = S.gmDoneOpen ? S.store.gm : gmLive;
  return `<section>${gmList.map((g) => { const f = gmInfo(g), op = S.gmCardOpen === g.i, left = Math.max(0, g.m - f.k + 1 - (f.paid ? 1 : 0));
    return `<div class="card debt ${op ? 'open' : ''}" style="position:relative">
    ${gmTurn(g, f)}
    <div class="t2" data-gtog="${g.i}" role="button" tabindex="0"${f.over ? '' : ' style="margin-left:80px"'}><b>${esc(g.n)}${g.sh ? badge : ''}</b><span class="ok">تقبض ${fmt(g.a * g.m)}</span></div>
    <small class="sub">قسط ${fmt(g.a)} شهرياً · ${g.m} أشهر${f.over ? ' · خلصت' : ' · فاضل ' + left + ' قسط'}</small>
    <div class="hb" style="margin-inline-end:${f.over ? '0' : '80px'}"><div class="b"><i style="width:${Math.max(2, f.k / g.m * 100)}%"></i></div><div class="t"><span>${f.over ? 'خلصت' : ''}</span><span>${f.mine && !f.got ? 'دورك دلوقتي' : f.got ? 'قبضت ✓' : ''}</span></div></div>
    ${f.over ? '' : (() => { const nk = gmNextK(g); return nk ? `<div class="dnext">${ic('clock')}<span>الدور الجاي: شهر ${mnShort(nk)} · ${fmt(g.a)}</span></div>` : `<div class="dnext">${ic('clock')}<span>كل الأقساط اتسجلت ✓</span></div>`; })()}
    <div class="dbody"${op ? '' : ' hidden'}>
    ${(g.fs && g.fs !== g.s) ? `<small class="sub" style="display:block">بيتحسب من ${mname(g.fs)} · ${g.m} شهر</small>` : (g.sd ? `<small class="sub" style="display:block">من ${dlab(g.sd)} لحد ${dlab(g.ed)} · بدأت ${mname(g.s || S.THIS)}</small>` : '')}
    ${f.over ? '' : (g.fs && g.fs !== g.s ? `<div class="srow2"><button class="btn ghost" data-gmfsset="${g.i}" type="button">رجّع الحساب من تاريخ البداية</button></div>` : `<div class="srow2"><button class="btn sec" data-gmfsset="${g.i}" type="button">احسب من الشهر الحالي (الشهور الفايتة متتحسبش)</button></div>`)}
    ${f.over ? '' : `<small class="sub" style="display:block">باقي تدفع ${fmt(g.a * left)}</small>`}
    <label>يوم الدفع في الشهر</label><select data-gmdd="${g.i}" aria-label="يوم الدفع"><option value="0"${gmDay(g) ? '' : ' selected'}>لسه ما حددتش</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}"${gmDay(g) === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${f.over ? '' : `<button class="btn sec" data-gmpay="${g.i}" type="button" ${f.paid ? 'disabled' : ''}>${f.paid ? 'قسط الشهر اتسجل ✓' : 'سجّل قسط الشهر'}</button>`}${f.mine && !f.got ? `<button class="btn" data-gmrecv="${g.i}" type="button">استلمت ${fmt(g.a * g.m)}</button>` : ''}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><button class="btn ghost" data-gmlogt="${g.i}" type="button">${S.gmOpen[g.i] ? 'اقفل سجل الدفع' : 'سجل الدفع (' + gmOwn(g).length + ')'}</button><button class="btn ghost" data-gsh="${g.i}" type="button">${S.shOpen === 'gm:' + g.i ? 'اقفل المشاركة' : 'مشاركة'}</button><button class="btn ghost" data-gmdel="${g.i}" type="button">حذف</button></div>
    <button class="btn ghost" data-glink="${g.i}" type="button" style="width:100%;margin-top:8px">${S.gmLinkOpen === g.i ? 'اقفل لينك الأعضاء' : 'لينك الأعضاء على واتساب'}</button>
    ${S.gmLinkOpen === g.i ? gmLinkBox(g) : ''}
    ${S.gmOpen[g.i] ? gmLog(g) : ''}
    ${S.shOpen === 'gm:' + g.i ? shBox('gm', g) : ''}
    ${gmMiss(g).length ? `<div class="srow2"><button class="btn sec" data-gmretro="${g.i}" type="button">سجّل الأقساط الفايتة (${gmMiss(g).length} × ${fmt(g.a)})</button></div>` : ''}
    ${S.gmForm && S.gmForm.i === g.i ? gmFormHtml(g) : ''}
    </div></div>`; }).join('')}${gmDoneRow}</section>`;
}

// The member link: one public page per turn number, sent on WhatsApp. It carries the
// schedule only — no names, no email, and nothing that can be paid from it.
export function gmLinkBox(g) {
  const msg = '<p class="sub bad" id="glmsg">' + esc(S.glMsg || '') + '</p>';
  if (!g.gl || !g.gl.t) return `<div class="shbox"><p class="sub" style="margin:10px 0 6px">اعمل لينك للجمعية، وكل واحد يفتحه من غير حساب ويشوف دوره وميعاده والقسط وفاضل كام. مفيش دفع من الصفحة.</p><button class="btn" data-glmake="${g.i}" type="button">اعمل لينك الجمعية</button>${msg}</div>`;
  const rows = Array.from({ length: g.m }, (_, i) => i + 1).map((k) => {
    const nm = (g.nm && g.nm[k]) || '';
    return `<div class="row" style="align-items:center;gap:8px"><div style="flex:1"><b>الشهر ${k}${k === g.t ? ' · دورك' : ''}</b><input data-glnm="${g.i}:${k}" type="text" maxlength="20" placeholder="اسم العضو" value="${esc(nm)}" style="margin-top:6px"></div><a class="btn sec" style="white-space:nowrap;text-decoration:none;margin:0" href="${esc(waHref(gmWaText(g, k, nm)))}" target="_blank" rel="noopener">واتساب</a></div>`;
  }).join('');
  return `<div class="shbox"><p class="sub" style="margin:10px 0 6px">اللينك بيفتح من غير تسجيل. رقم الشهر في آخره هو اللي بيحدد دور العضو.</p>
  <div class="row"><div style="flex:1"><b dir="ltr" style="font-size:13px;word-break:break-all">${esc(gmLinkFor(g.gl.t, 1))}</b><small>آخر اللينك بيتغير لرقم شهر العضو</small></div><button class="btn sec" data-glcopy="${g.i}" type="button">انسخ</button></div>
  <div class="srow2"><button class="btn sec" data-glmake="${g.i}" type="button">حدّث اللينك</button><button class="btn sec" data-glnew="${g.i}" type="button">لينك جديد</button></div>
  <p class="sub" style="margin:12px 0 2px">اكتب اسم كل واحد، وبعدها ابعتله دوره على واتساب</p>${rows}${msg}</div>`;
}

export function bindGm() {
  const gprev = () => { const pl = dplan($('#gmsd').value, $('#gmed').value), el = $('#gmprev'), a = num($('#gma').value); if (!$('#gmsd').value || !$('#gmed').value) { el.textContent = ''; return; } if (!pl) { el.textContent = 'تاريخ النهاية لازم يكون بعد البداية.'; return; } if (pl.n >= 2 && pl.n <= 60) $('#gmm').value = pl.n; el.textContent = 'المدة ' + pl.n + ' شهر' + (pl.el > 0 ? ' · عدّى ' + pl.el + ' وفاضل ' + pl.left + (a ? ' · باقي تدفع ' + fmt(a * pl.left) : '') : ' · لسه ما بدأتش'); };
  const gmFromStart = () => { const m = parseInt(digits($('#gmm').value), 10); if ($('#gmsd').value && m >= 2 && m <= 60) $('#gmed').value = addM($('#gmsd').value, m - 1); gprev(); };
  const gretro = () => { const sd = dparse($('#gmsd').value), a = num($('#gma').value), m = parseInt(digits($('#gmm').value), 10), row = $('#gmretrow'); if (!sd || !a || !(m >= 2 && m <= 60)) { row.style.display = 'none'; return; } const g0 = { s: mkey(sd), sd: $('#gmsd').value, m, a, n: $('#gmn').value.trim() || 'جمعية', dd: 0 }; const n = gmKeys(g0).filter((k) => k < S.THIS).length; if (!n) { row.style.display = 'none'; return; } row.style.display = ''; $('#gmretro').textContent = 'سجّل الأقساط اللي عدّت (' + n + ' × ' + fmt(a) + ' = ' + fmt(n * a) + ') واخصمها من رصيدك'; };
  if ($('#addgm')) {
  $('#gmretro').onclick = () => $('#gmretro').classList.toggle('on');
  ['gmsd', 'gmm', 'gma', 'gmed', 'gmn'].forEach((id) => $('#' + id).addEventListener('input', gretro));
  $('#gmsd').addEventListener('input', gmFromStart); $('#gmm').addEventListener('input', gmFromStart);
  ['gmed', 'gma'].forEach((id) => $('#' + id).addEventListener('input', gprev));
  if ($('#gmprev')) $('#gmprev').dataset.orig = $('#gmprev').innerHTML;
  if ($('#gmfsnow')) $('#gmfsnow').onchange = () => {
    const on = $('#gmfsnow').checked, rr = $('#gmretrow'), pv = $('#gmprev');
    if (rr) { if (on) { rr.dataset.disp = rr.style.display || 'none'; rr.style.display = 'none'; } else if (rr.dataset.disp !== undefined) rr.style.display = rr.dataset.disp; }
    if (pv) pv.innerHTML = on ? ('بيتحسب من ' + mname(S.THIS) + ' · ' + (parseInt(digits($('#gmm').value), 10) || '') + ' شهر') : (pv.dataset.orig || pv.innerHTML);
  };
  $('#addgm').onclick = () => { const gsd = $('#gmsd').value, ged = $('#gmed').value, gpl = gsd && ged ? dplan(gsd, ged) : null; if ((gsd || ged) && !gpl) { $('#smsg').textContent = 'اكتب تاريخ البداية والنهاية صح (النهاية بعد البداية).'; return; } if (gpl && gpl.n >= 2 && gpl.n <= 60) $('#gmm').value = gpl.n; if (bigAmt($('#gma').value)) { $('#smsg').textContent = BIG_MSG; return; } const a = num($('#gma').value), m = parseInt(digits($('#gmm').value), 10), t = parseInt(digits($('#gmt').value), 10), n = $('#gmn').value.trim() || 'جمعية'; if (!a || !(m >= 2 && m <= 60) || !(t >= 1 && t <= m)) { $('#smsg').textContent = 'اكتب القسط وعدد الأشهر (2 أو أكتر) ودورك من 1 لحد عدد الأشهر.'; return; } const g1 = { i: nid(S.store.gm), n: n.slice(0, 24), a, m, t, dd: +$('#gmdd').value || (gpl ? Math.min(28, gpl.a.getDate()) : 0), s: gpl ? mkey(gpl.a) : S.THIS, sd: gpl ? gsd : '', ed: gpl ? ged : '', ...(($('#gmfsnow') && $('#gmfsnow').checked) ? { fs: S.THIS } : {}), ...(shSel() ? { sh: 1 } : {}) }; const retro = $('#gmretrow').style.display !== 'none' && $('#gmretro').classList.contains('on') ? gmRetro(g1, S.store.nx) : []; toast('اتضافت الجمعية ✓' + (retro.length ? ' · اتسجل ' + retro.length + ' قسط فات' : '')); save({ ...S.store, gm: [...S.store.gm, g1], e: [...S.store.e, ...retro], nx: S.store.nx + retro.length }); };
  }
  document.querySelectorAll('[data-gmretro]').forEach((b) => b.onclick = () => { const g = S.store.gm.find((x) => x.i === +b.dataset.gmretro); if (!g) return; const add = gmRetro(g, S.store.nx); if (!add.length) return; if (!confirm('هتسجل ' + add.length + ' قسط فات × ' + fmt(g.a) + ' = ' + fmt(add.length * g.a) + ' وتتخصم من رصيدك في شهورها. تكمّل؟')) return; toast('اتسجل ' + add.length + ' قسط ✓'); save({ ...S.store, e: [...S.store.e, ...add], nx: S.store.nx + add.length }); });
  document.querySelectorAll('[data-gmdel]').forEach((b) => b.onclick = () => { const g = S.store.gm.find((x) => x.i === +b.dataset.gmdel); if (!g) return; const own = gmOwn(g), pay = own.filter((x) => x.k === 'o').reduce((t, x) => t + x.a, 0), rec = own.filter((x) => x.k === 'i').reduce((t, x) => t + x.a, 0), ids = new Set(own.map((x) => x.i)); const msg = own.length ? 'هتحذف جمعية «' + g.n + '» و ' + own.length + ' حركة مرتبطة بيها (دفعات ' + fmt(pay) + (rec ? ' · قبض ' + fmt(rec) : '') + '). الرصيد والترحيل والتقارير هيتحدّثوا. تكمّل؟' : 'تحذف الجمعية دي؟ مفيش حركات مرتبطة بيها.'; if (!confirm(msg)) return; save({ ...S.store, gm: S.store.gm.filter((x) => x.i !== g.i), e: S.store.e.filter((x) => !ids.has(x.i)) }); });
  const gfKeep = () => { if (!S.gmForm) return; if ($('#gfa')) S.gmForm.a = $('#gfa').value; if ($('#gfn')) S.gmForm.note = $('#gfn').value; if ($('#gfc')) S.gmForm.c = $('#gfc').value; if ($('#gfi')) S.gmForm.c = $('#gfi').value; if ($('#gfd') && /^\d{4}-\d{2}-\d{2}$/.test($('#gfd').value)) S.gmForm.date = $('#gfd').value; };
  document.querySelectorAll('[data-gmpay]').forEach((b) => b.onclick = () => { const g = S.store.gm.find((x) => x.i === +b.dataset.gmpay); if (!g) return; S.gmForm = { i: g.i, k: 'p', a: String(g.a), date: ymd(new Date()), note: '', err: '' }; render(); });
  document.querySelectorAll('[data-gmrecv]').forEach((b) => b.onclick = () => { const g = S.store.gm.find((x) => x.i === +b.dataset.gmrecv); if (!g) return; S.gmForm = { i: g.i, k: 'r', a: String(g.a * g.m), date: ymd(new Date()), note: '', err: '' }; render(); });
  document.querySelectorAll('[data-gfsrc]').forEach((b) => b.onclick = () => { gfKeep(); const v = +b.dataset.gfsrc, cur = S.gmForm.fa === undefined ? defSrc() : S.gmForm.fa; S.gmForm.fa = cur === v ? 0 : v; render(); });
  document.querySelectorAll('[data-qsadd]').forEach((b) => { if (b.dataset.qsadd === 'gm') b.onclick = () => { gfKeep(); S.qsAdd = 'gm'; render(); setTimeout(() => { const q = $('#qsn'); if (q) q.focus(); }, 50); }; });
  if (S.gmForm && $('#qsno')) $('#qsno').onclick = () => { gfKeep(); S.qsAdd = null; render(); };
  if (S.gmForm && $('#qsok')) $('#qsok').onclick = () => { gfKeep(); const f = qsCreate(); if (!f) return; S.gmForm.fa = f.i; S.qsAdd = null; save({ ...S.store, fa: [...S.store.fa, f] }); };
  document.querySelectorAll('[data-gfd]').forEach((b) => b.onclick = () => { gfKeep(); S.gmForm.date = dOff(+b.dataset.gfd); render(); });
  if ($('#gfd')) $('#gfd').onchange = () => { gfKeep(); render(); };
  if ($('#gfx')) $('#gfx').onclick = () => { S.gmForm = null; render(); };
  if ($('#gfs')) $('#gfs').onclick = () => { gfKeep(); const f = S.gmForm, g = S.store.gm.find((x) => x.i === f.i); if (!g) { S.gmForm = null; return render(); } if (bigAmt(f.a)) { f.err = BIG_MSG; return render(); } const a = num(f.a); if (!a) { f.err = 'اكتب مبلغ صحيح.'; return render(); } const rn = roundNote(f.a); if (!dparse(f.date)) { f.err = 'اكتب تاريخ صحيح.'; return render(); } const m = f.date.slice(0, 7), tag = gmInfo(g).tag; if (f.k === 'p' && S.store.e.some((x) => x.m === m && x.n === tag && x.k === 'o')) { f.err = 'القسط ده متسجل قبل كده في شهر ' + mname(m) + '. عدّله من سجل الدفع.'; return render(); } const e = f.k === 'p' ? { i: S.store.nx, m, d: +f.date.slice(8, 10), k: 'o', c: CATS.some((x) => x.v === f.c && x.v !== 'save') ? f.c : 'jam', a, n: tag } : { i: S.store.nx, m, d: +f.date.slice(8, 10), k: 'i', c: (S.store.ic || []).some((x) => x.v === f.c) ? f.c : 'in', a, n: ('قبض ' + g.n).slice(0, 30) }; const nt = (f.note || '').trim().slice(0, 30); if (nt) e.nt = nt; e.gi = g.i; { const fs = f.fa === undefined ? defSrc() : f.fa; if (fs && S.store.fa.some((y) => y.i === fs)) e.fa = fs; } const fl2 = e.fa || 0; S.qsAdd = null; S.gmForm = null; toast((f.k === 'p' ? 'اتسجل الدفع ✓' : 'اتسجل القبض ✓') + ' · المتبقي ' + fmt(gmBal(e)) + rn); save({ ...S.store, fl: fl2 || S.store.fl, e: [...S.store.e, e], nx: S.store.nx + 1 }); };
  document.querySelectorAll('[data-gmlogt]').forEach((b) => b.onclick = () => { const i = +b.dataset.gmlogt; S.gmOpen[i] = !S.gmOpen[i]; S.gmEdit = null; render(); });
  document.querySelectorAll('[data-gmfsset]').forEach((b) => b.onclick = () => { const g = S.store.gm.find((x) => x.i === +b.dataset.gmfsset); if (!g) return; const on = !(g.fs && g.fs !== g.s); if (on && !confirm('هيبدأ الحساب من الشهر الحالي؟ الشهور اللي فاتت مش هتتحسب ومش هتظهر متأخرة.')) return; save({ ...S.store, gm: S.store.gm.map((x) => { if (x.i !== g.i) return x; const y = { ...x }; if (on) y.fs = S.THIS; else delete y.fs; return y; }) }); toast(on ? 'الحساب بقى من ' + mname(S.THIS) : 'رجع من تاريخ البداية'); });
  document.querySelectorAll('[data-gmdd]').forEach((b) => b.onchange = () => { const i = +b.dataset.gmdd, v = +b.value || 0; save({ ...S.store, gm: S.store.gm.map((g) => g.i === i ? { ...g, dd: v } : g) }); });
  const gmFind = (key) => { const [gi, k] = key.split(':'), g = S.store.gm.find((x) => x.i === +gi); return g && gmKeys(g).includes(k) ? { g, k, tag: gmInfo(g).tag } : null; };
  document.querySelectorAll('[data-gmlog]').forEach((b) => b.onclick = () => { const r = gmFind(b.dataset.gmlog); if (!r || r.k > S.THIS || S.store.e.some((x) => x.m === r.k && x.n === r.tag && x.k === 'o')) return; const e = { i: S.store.nx, m: r.k, d: Math.min(dimOf(r.k), gmDay(r.g) || (r.k === S.THIS ? S.now.getDate() : 1)), k: 'o', c: 'jam', a: r.g.a, n: r.tag, gi: r.g.i }; toast('اتسجل ✓'); save({ ...S.store, e: [...S.store.e, e], nx: S.store.nx + 1 }); });
  document.querySelectorAll('[data-gmedit]').forEach((b) => b.onclick = () => { S.gmEdit = b.dataset.gmedit; render(); });
  document.querySelectorAll('[data-gmec]').forEach((b) => b.onclick = () => { S.gmEdit = null; render(); });
  document.querySelectorAll('[data-gmes]').forEach((b) => b.onclick = () => { const r = gmFind(b.dataset.gmes); if (!r) return; if (bigAmt($('#gmea').value)) { toast(BIG_MSG); return; } const a = num($('#gmea').value), d = parseInt(digits($('#gmeday').value), 10); if (!a || !(d >= 1 && d <= dimOf(r.k))) { toast('اكتب مبلغ ويوم صح'); return; } const en = S.store.e.find((x) => x.m === r.k && x.n === r.tag && x.k === 'o'); if (!en) return; S.gmEdit = null; toast('اتعدل ✓'); const nt = ($('#gmen') ? $('#gmen').value.trim().slice(0, 30) : ''); save({ ...S.store, e: S.store.e.map((x) => { if (x !== en) return x; const y = { ...x, a, d }; if (nt) y.nt = nt; else delete y.nt; return y; }) }); });
  document.querySelectorAll('[data-gmrm]').forEach((b) => b.onclick = () => { const r = gmFind(b.dataset.gmrm); if (!r) return; const en = S.store.e.find((x) => x.m === r.k && x.n === r.tag && x.k === 'o'); if (!en) return; if (!confirm('تمسح دفعة شهر ' + mname(r.k) + '؟ هتتشال من مصروف الشهر ده كمان.')) return; S.gmEdit = null; save({ ...S.store, e: S.store.e.filter((x) => x !== en) }); });

  document.querySelectorAll('[data-glink]').forEach((b) => b.onclick = () => { const i = +b.dataset.glink; S.gmLinkOpen = S.gmLinkOpen === i ? null : i; S.glMsg = ''; render(); });
  document.querySelectorAll('[data-glmake]').forEach((b) => b.onclick = async () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.glmake); if (!g) return;
    S.glMsg = ''; render();
    const r = await gmSaveLink(g);
    if (!r.ok) { S.glMsg = r.err || 'مقدرناش نجهّز اللينك.'; return render(); }
    toast('اللينك جاهز ✓');
    save({ ...S.store, gm: S.store.gm.map((x) => x.i === g.i ? { ...x, gl: { t: r.token } } : x) });
  });
  document.querySelectorAll('[data-glnew]').forEach((b) => b.onclick = async () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.glnew); if (!g) return;
    if (!confirm('اللينك القديم هيبوظ، واللي معاه هيلاقي رسالة إنه اتغيّر. تكمّل؟')) return;
    const next = { ...g, gl: { t: newLinkToken() } };
    const r = await gmSaveLink(next);
    if (!r.ok) { S.glMsg = r.err || 'مقدرناش نجهّز اللينك.'; return render(); }
    save({ ...S.store, gm: S.store.gm.map((x) => x.i === g.i ? next : x) });
  });
  document.querySelectorAll('[data-glcopy]').forEach((b) => b.onclick = async () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.glcopy); if (!g || !g.gl) return;
    try { await navigator.clipboard.writeText(gmLinkFor(g.gl.t, 1)); toast('اتنسخ ✓'); } catch (e) { toast('انسخه بإيدك'); }
  });
  document.querySelectorAll('[data-glnm]').forEach((el) => el.onchange = () => {
    const [gi, k] = el.dataset.glnm.split(':');
    const g = S.store.gm.find((x) => x.i === +gi); if (!g) return;
    const nm = { ...(g.nm || {}) };
    const v = el.value.trim().slice(0, 20);
    if (v) nm[+k] = v; else delete nm[+k];
    save({ ...S.store, gm: S.store.gm.map((x) => x.i === g.i ? { ...x, nm } : x) });
  });
}

export function shClean(x) {
  const o = {};
  if (typeof x.sid === 'string' && /^[A-Za-z0-9]{6,40}$/.test(x.sid)) o.sid = x.sid;
  if (x.cd && typeof x.cd.c === 'string' && /^[A-Z2-9]{8}([A-Z2-9]{8})?$/.test(x.cd.c)) o.cd = { c: x.cd.c, l: +x.cd.l === 1 ? 1 : 0 };
  return o;
}

export const newSid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return 's' + [...a].map((b) => (b % 36).toString(36)).join(''); };

export const newCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint8Array(8); crypto.getRandomValues(a); return [...a].map((b) => A[b % 32]).join(''); };

export const fmtCode = (c) => c.match(/.{4}/g).join('-');

export function shPayloads() {
  const out = new Map();
  for (const st of [S.mainStore, ...S.wl.x.map((w) => w.d)]) {
    const pv = S.store; S.store = st;
    try {
      for (const g of st.gm) if (g.sid && g.cd) {
        const own = gmOwn(g);
        out.set(g.sid, { k: 'gm', d: { n: g.n, a: g.a, m: g.m, t: g.t, s: g.s || '', sd: g.sd || '', ed: g.ed || '', dd: g.dd || 0, paid: own.filter((x) => x.k === 'o').map((x) => x.m).sort(), got: own.filter((x) => x.k === 'i').map((x) => x.m).sort() } });
      }
      for (const x of st.db) if (x.sid && x.cd) out.set(x.sid, { k: 'db', d: { w: x.w, p: x.p, t: x.t, mo: x.mo, dd: x.dd || 0, sd: x.sd || '', ed: x.ed || '', py: x.py.slice(-60).map((y) => ({ m: y.m, d: y.d, a: y.a })) } });
    } finally { S.store = pv; }
  }
  return out;
}

export async function syncShares() {
  if (!S.user || offNow() || S.shOwn === null) return;
  if (S.shBusy) { S.shAgain = true; return; }
  S.shBusy = true;
  try {
    const want = shPayloads();
    for (const [id, p] of want) {
      const key = JSON.stringify(p); if (S.shLast.get(id) === key && S.shOwn.has(id)) continue;
      await setDoc(doc(S.db, 'shares', id), { o: S.user.uid, oe: S.user.email || '', k: p.k, d: p.d, u: Date.now() }); S.shLast.set(id, key); S.shOwn.add(id);
    }
    for (const id of [...S.shOwn]) if (!want.has(id)) { for (const m of S.memOwn.filter((m2) => m2.s === id)) await deleteDoc(doc(S.db, 'mem', m.id)); await deleteDoc(doc(S.db, 'shares', id)); S.shOwn.delete(id); S.shLast.delete(id); }
  } catch (e) {}
  S.shBusy = false; if (S.shAgain) { S.shAgain = false; syncShares(); }
}

export function subShares() {
  if (!S.user || S.shAttached) return; const u = S.user; S.shAttached = true;
  S.subUns.push(onSnapshot(query(collection(S.db, 'shares'), where('o', '==', u.uid)), (sn) => { if (sn.metadata.fromCache) return; S.shOwn = new Set(sn.docs.map((d) => d.id)); syncShares(); }, (e) => { S.shOwn = null; }));
  S.subUns.push(onSnapshot(query(collection(S.db, 'codes'), where('o', '==', u.uid)), (sn) => { if (sn.metadata.fromCache) return; S.codeSt = new Map(sn.docs.map((d) => [d.id, d.data()])); if (S.tab === 'debts') render(); }, (e) => { }));
  S.subUns.push(onSnapshot(query(collection(S.db, 'mem'), where('o', '==', u.uid)), (sn) => { if (sn.metadata.fromCache) return; S.memOwn = sn.docs.map((d) => ({ id: d.id, ...d.data() })); if (S.tab === 'debts') render(); }, (e) => { }));
}

export function fsVal(v) { if (!v) return null; if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return +v.integerValue; if ('doubleValue' in v) return v.doubleValue; if ('booleanValue' in v) return v.booleanValue; if (v.arrayValue) return (v.arrayValue.values || []).map(fsVal); if (v.mapValue) { const o = {}; for (const k in (v.mapValue.fields || {})) o[k] = fsVal(v.mapValue.fields[k]); return o; } return null; }

export const fsBase = () => 'https://firestore.googleapis.com/v1/projects/' + firebaseConfig.projectId + '/databases/(default)/documents';

export async function loadOwnShareData(force) {
  if (!S.user) return;
  if (!force && Date.now() - S.ownAt < 20000) return; S.ownAt = Date.now();
  const uid = S.user.uid;
  try {
    const tok = await S.user.getIdToken(), H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
    const q = async (coll) => {
      const r = await fetch(fsBase() + ':runQuery', { method: 'POST', cache: 'no-store', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: 'o' }, op: 'EQUAL', value: { stringValue: uid } } }, limit: 200 } }) });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      return (j || []).filter((x) => x.document).map((x) => { const o = {}; const f = x.document.fields || {}; for (const k in f) o[k] = fsVal(f[k]); return { id: x.document.name.split('/').pop(), ...o }; });
    };
    const [cs, ms] = await Promise.all([q('codes'), q('mem')]);
    if (!S.user || S.user.uid !== uid) return;
    S.codeSt = new Map(cs.map((d) => [d.id, d])); S.memOwn = ms;
    if (S.tab === 'debts' || S.tab === 'nt') render();
  } catch (e) { }
}

export async function loadInShares(force) {
  if (!S.user) return;
  if (!force && Date.now() - S.inAt < 30000) return; S.inAt = Date.now();
  const before = JSON.stringify([S.inShares, S.inState]);
  try {
    const tok = await S.user.getIdToken(), H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
    const r = await fetch(fsBase() + ':runQuery', { method: 'POST', cache: 'no-store', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'mem' }], where: { fieldFilter: { field: { fieldPath: 'u' }, op: 'EQUAL', value: { stringValue: S.user.uid } } }, limit: 50 } }) });
    if (!r.ok) throw new Error(String(r.status));
    const mems = (await r.json()).filter((x) => x.document).map((x) => { const f = x.document.fields || {}, o = {}; for (const k in f) o[k] = fsVal(f[k]); return o; });
    const out = [];
    for (const m of mems) { try { const g = await fetch(fsBase() + '/shares/' + encodeURIComponent(m.s), { cache: 'no-store', headers: H }); if (!g.ok) continue; const j = await g.json(), f = j.fields || {}, o = {}; for (const k in f) o[k] = fsVal(f[k]); out.push(o); } catch (e2) {} }
    S.inShares = out; S.inState = 'ok';
  } catch (e) { S.inState = 'err'; }
  if (JSON.stringify([S.inShares, S.inState]) !== before && S.tab === 'debts') render();
}

export function inCard(s) {
  const d = s.d || {}, who = esc(s.oe || '');
  if (s.k === 'gm') { const paid = (d.paid || []).length, m = d.m || 1; return `<div class="card debt"><div class="t2"><b>${esc(d.n)}</b><span class="ok">من ${who}</span></div><small class="sub">قسط ${fmt(d.a)} شهرياً · ${m} أشهر · دور صاحبها الشهر ${d.t}${d.sd ? ' · من ' + dlab(d.sd) + ' لحد ' + dlab(d.ed) : ''}</small><div class="hb"><div class="b"><i style="width:${Math.max(2, Math.min(100, paid / m * 100))}%"></i></div><div class="t"><span>اتدفع ${paid} من ${m}</span><span>${(d.got || []).length ? 'قبض ✓' : ''}</span></div></div></div>`; }
  const py = d.py || [], pd = py.reduce((t, y) => t + (+y.a || 0), 0), rem = Math.max(0, (d.t || 0) - pd);
  return `<div class="card debt"><div class="t2"><b>${esc(d.p)}</b><span class="${d.w === 'me' ? 'bad' : 'ok'}">${rem ? 'باقي ' + fmt(rem) : 'تم السداد ✓'}</span></div><small class="sub">${d.w === 'me' ? 'على' : 'لـ'} ${who} · الإجمالي ${fmt(d.t)}${d.mo ? ' · قسط ' + fmt(d.mo) : ''}${d.sd ? ' · من ' + dlab(d.sd) + ' لحد ' + dlab(d.ed) : ''}</small><div class="hb"><div class="b"><i style="width:${Math.max(2, Math.min(100, d.t ? pd / d.t * 100 : 0))}%"></i></div><div class="t"><span>اتسدد ${fmt(pd)}</span><span>${py.length} دفعة</span></div></div></div>`;
}

export function inSharesHtml() {
  if (!S.user) return '';
  return `<section><p class="eyebrow">اتشارك معاك (عرض فقط)</p><h2>عندك كود؟</h2><label for="jc">اكتب الكود اللي جالك</label><input id="jc" type="text" dir="ltr" autocomplete="off" autocapitalize="characters" maxlength="24" placeholder="XXXX-XXXX"><button class="btn" id="jgo" type="button">ادخل</button><p class="sub ${S.shCodeMsg.startsWith('✓') ? '' : 'bad'}" id="jmsg">${esc(S.shCodeMsg)}</p>${S.inShares.length ? S.inShares.map(inCard).join('') : ''}${S.inShares.length ? '<p class="sub" style="font-size:13px"><button class="link" id="inref" type="button">حدّث</button></p>' : ''}</section>`;
}

export const shBox = (kind, it) => {
  if (subOn() && pfOn('share') && !featOk('share')) return lockCard('share');
  const key = kind + ':' + it.i, c = it.cd && it.cd.c, st = c && S.codeSt.get(c), mem = it.sid ? S.memOwn.filter((m) => m.s === it.sid) : [];
  let h = `<div class="shbox"><p class="sub" style="margin:10px 0 4px">المشاركة بكود (اللي بيدخل بيشوف بس)</p>`;
  if (c) h += `<div class="row"><div><b dir="ltr" style="letter-spacing:1px;font-size:17px" id="shcode">${fmtCode(c)}</b><small>${st ? (st.act ? (st.lim ? (st.n >= st.lim ? 'الكود اتستخدم' : 'كود لشخص واحد') : 'كود مفتوح (أي حد معاه الكود)') : 'الكود موقوف') : 'بيتجهز...'}${st ? ' · دخلوا ' + st.n : ''}</small></div><button class="btn sec" data-shcopy="${c}" type="button">انسخ</button></div><div class="srow2"><button class="btn sec" data-shnew="${key}" type="button">كود جديد</button>${st && st.act ? `<button class="btn sec" data-shoff="${key}" type="button">وقف الكود</button>` : ''}<button class="btn sec" data-shopenb="${key}" type="button">${it.cd.l ? 'خلّيه مفتوح' : 'خلّيه لشخص واحد'}</button></div>`;
  else h += `<button class="btn" data-shgen="${key}" type="button">اعمل كود مشاركة</button>`;
  h += mem.length ? `<p class="sub" style="margin:10px 0 4px">اللي دخلوا</p>` + mem.map((m) => `<div class="row"><div><b>${esc(m.n || m.e)}</b><small>${esc(m.e)}</small></div><button class="btn sec" data-shrm="${m.id}" type="button">شيله</button></div>`).join('') : (c ? '<small class="sub">لسه محدّش دخل.</small>' : '');
  return h + `<p class="sub bad" id="sumsg">${esc(S.shMsg)}</p></div>`;
};

export function shUpdate(key, fn) { const [kind, id] = key.split(':'); const L = kind === 'gm' ? 'gm' : 'db'; return save({ ...S.store, [L]: S.store[L].map((x) => x.i === +id ? fn(x) : x) }); }

export const shItem = (key) => { const [k, id] = key.split(':'); return (k === 'gm' ? S.store.gm : S.store.db).find((x) => x.i === +id); };

export async function shMakeCode(key, single) {
  const it = shItem(key); if (!it || !S.user) return;
  const sid = it.sid || newSid(), c = newCode(), old = it.cd && it.cd.c;
  try {
    await setDoc(doc(S.db, 'codes', c), { s: sid, o: S.user.uid, lim: single ? 1 : 0, n: 0, act: true });
    if (old) { try { await deleteDoc(doc(S.db, 'codes', old)); } catch (e) {} }
    S.shMsg = ''; shUpdate(key, (x) => ({ ...x, sid, cd: { c, l: single ? 1 : 0 }, sh: 1 }));
  } catch (e) { S.shMsg = 'مقدرتش أعمل الكود دلوقتي. تأكد إنك أونلاين وجرب تاني.'; render(); }
}

export function bindShare() {
  document.querySelectorAll('[data-shgen]').forEach((b) => b.onclick = () => shMakeCode(b.dataset.shgen, true));
  document.querySelectorAll('[data-shnew]').forEach((b) => b.onclick = () => { if (!confirm('الكود القديم هيبطل. اللي دخلوا قبل كده هيفضلوا شايفين.')) return; const it = shItem(b.dataset.shnew); shMakeCode(b.dataset.shnew, !!(it && it.cd && it.cd.l)); });
  document.querySelectorAll('[data-shopenb]').forEach((b) => b.onclick = () => { const it = shItem(b.dataset.shopenb); if (it && it.cd) shMakeCode(b.dataset.shopenb, !it.cd.l); });
  document.querySelectorAll('[data-shoff]').forEach((b) => b.onclick = async () => { const it = shItem(b.dataset.shoff); if (!it || !it.cd) return; const st = S.codeSt.get(it.cd.c); if (!st) return; try { await setDoc(doc(S.db, 'codes', it.cd.c), { ...st, act: false }); toast('الكود اتوقف'); } catch (e) { toast('مقدرتش أوقفه دلوقتي'); } });
  document.querySelectorAll('[data-shcopy]').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(fmtCode(b.dataset.shcopy)); toast('اتنسخ ✓'); } catch (e) { toast('انسخه بإيدك'); } });
  document.querySelectorAll('[data-shrm]').forEach((b) => b.onclick = async () => { if (!confirm('تشيل الشخص ده؟ مش هيشوف أي تحديثات بعد كده.')) return; try { await deleteDoc(doc(S.db, 'mem', b.dataset.shrm)); toast('اتشال'); } catch (e) { toast('مقدرتش أشيله دلوقتي'); } });
  const jg = $('#jgo'); if (jg) jg.onclick = async () => {
    const c = ($('#jc').value || '').toUpperCase().replace(/[^A-Z2-9]/g, ''), say = (t) => { S.shCodeMsg = t; const m = $('#jmsg'); if (m) { m.textContent = t; m.className = 'sub ' + (t.startsWith('✓') ? '' : 'bad'); } };
    if (c.length !== 8 && c.length !== 16) { say('الكود 8 حروف وأرقام. راجعه.'); return; }
    if (!S.user) return; say('لحظة...');
    try {
      const cs = await getDoc(doc(S.db, 'codes', c));
      if (!cs.exists()) { say('الكود ده مش صح.'); return; }
      const k = cs.data();
      if (k.o === S.user.uid) { say('ده كودك أنت.'); return; }
      if (!k.act) { say('الكود ده موقوف.'); return; }
      if (k.lim && k.n >= k.lim) { say('الكود ده اتستخدم قبل كده.'); return; }
      const mid = k.s + '_' + S.user.uid, b = writeBatch(S.db);
      b.set(doc(S.db, 'mem', mid), { s: k.s, u: S.user.uid, o: k.o, e: S.user.email || '', n: String(S.user.displayName || '').slice(0, 40), t: Date.now(), c });
      b.update(doc(S.db, 'codes', c), { n: increment(1) });
      await b.commit(); say('✓ دخلت'); S.inAt = 0; await loadInShares(true); render();
    } catch (e) { say('مقدرتش أدخل بالكود. ممكن يكون اتستخدم أو اتوقف، أو فيه مشكلة اتصال.'); }
  };
  const rf = $('#inref'); if (rf) rf.onclick = () => loadInShares(true);
}

export const dlink = (arr) => arr && arr.length ? '<a href="#debts">افتح الديون</a>' : '';

export const isShV = () => false;

export const shChips = () => `<p class="sub" style="margin:10px 0 4px">النوع</p><div class="chips">${[['0', 'خاص بيّ'], ['1', 'مشترك']].map(([v, l]) => `<button type="button" class="chip ${(isShV() ? '1' : '0') === v ? 'on' : ''}" data-shv="${v}">${l}</button>`).join('')}</div>`;
