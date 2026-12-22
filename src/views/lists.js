// List screens (debts, wish, sources, wallets, reports), loaded on demand.
import { S, EMPTY } from '../state.js';
import { isShV, debtRem, dcatL, debtPaid, nextLine, histHtml, dcPick, DTYPES, shBox, TODAY, catOk, dcats, DLEG, gmAddForm, dformFields, gmCards, inSharesHtml, bindGm, bindShare, loadInShares, loadOwnShareData, shItem, shMakeCode, payLink, dparse, dFormSnap, dFormRestore, dplan, autoEnd, dlab, ymd, emptyCard, isGmE, roHtml } from '../core/entries.js';
import { $, subOn, pfOn, featOk, openPro, clean, curName, awKey, refreshClock, acc, catLabel, CATS, subList, rowIc, hlQ, rowT, subOf, PRESETS, teaserHtml, watchAd, auth, stopSubs, stopEnts } from '../core/config.js';
import { ic, dfld, srcPick, defSrc, save, toast, srcWarn, qsCreate, dpld, nid, stats, reservedNow, drawSheet, ensureSrcInit, srcBal, fmtS, FTYPE, srcTotal, applyRecurring, commit, budgetRows, goalSaved, goalNote } from '../core/actions.js';
import { isCard } from '../lib/card.js';
import { accountsSummaryHtml, cardBlock, cardEditBlock, cardAddFields, newCardFromForm, bindCards } from './cards.js';
import { esc, fmt, num, digits, mkey, mname, bigAmt, roundNote, BIG_MSG } from '../lib/format.js';
import { XH, FXH, render } from '../core/render.js';
import { shell, chipsHtml, guessCat, monthPicker, bindMonth } from '../core/ui-shell.js';
import { shareWeeklyReport } from '../core/weekly-card.js';
import { DCSS } from '../lib/sheet-css.js';
import { getDocs, query, collection, where, deleteDoc, doc, deleteUser } from '../firebase.js';
import { shSel, wlMoney, hasData, doRestore, rbKey, switchW, logView, lineSvg, hbars, segHtml, bindSeg, monthReport, exportMonthCsv, exportAllCsv } from '../core/reports.js';

export function debtsView() {
  const me = S.store.db.filter((x) => x.w === 'me'), th = S.store.db.filter((x) => x.w === 'them');
  const sum = (a) => a.reduce((t, x) => t + debtRem(x), 0);
  const tagsOf = (x) => `<div class="dtags"><span class="dtag w">${x.w === 'me' ? 'عليك' : 'ليك'}</span><span class="dtag w">${x.ty === 'open' ? 'مفتوح' : x.ty === 'lump' ? 'مبلغ واحد' : 'أقساط'}</span>${x.cg ? `<span class="dtag">${ic(x.cg)}${esc(dcatL(x.cg))}</span>` : ''}</div>`;
  const barOf = (x) => { const pd = debtPaid(x), p = Math.min(100, pd / x.t * 100); return `<div class="hb"><div class="b"><i style="width:${Math.max(2, p)}%;background:${x.w === 'me' ? '#d33a45' : '#73a89a'}"></i></div><div class="t"><span>${x.w === 'me' ? 'اتدفع' : 'اتسدد'} ${fmt(pd)} من ${fmt(x.t)}</span><span>${Math.round(p)}٪</span></div></div>`; };
  const nextOf = (x) => { const n = nextLine(x); return n.t ? `<div class="dnext ${n.w ? 'warn' : ''}">${ic('clock')}<span>${esc(n.t)}</span></div>` : ''; };
  const payBtn = (x) => debtRem(x) > 0 ? `<button class="dpay" data-pay="${x.i}" type="button">${x.w === 'me' ? 'سجّل دفعة' : 'سجّل استلام'}</button>` : '';
  const badge = '<i style="font-style:normal;font-size:13px;padding:1px 6px;border-radius:8px;background:rgba(115,168,154,.18);color:#4d7f72;margin-inline-start:6px;vertical-align:middle">مشترك</i>';
  const card = (x) => { const rem = debtRem(x), done = rem === 0;
    return `<div class="dcard"><div class="dtop2" data-dtog="${x.i}" role="button" tabindex="0"><b>${esc(x.p)}${x.sh ? badge : ''}</b><div class="drem ${x.w === 'me' ? 'bad' : 'ok'}">${done ? 'تم السداد ✓' : fmt(rem)}${done ? '' : '<small>باقي</small>'}</div></div>${tagsOf(x)}${x.n ? `<small class="sub">${esc(x.n)}</small>` : ''}${barOf(x)}${nextOf(x)}${payBtn(x)}</div>`; };
  const detail = (x) => { const rem = debtRem(x), done = rem === 0;
    return `<section><button class="dback" data-dback="1" type="button">‹ الديون</button><h2 style="margin:4px 0">${esc(x.p)}${x.sh ? badge : ''}</h2>${tagsOf(x)}${x.n ? `<small class="sub">${esc(x.n)}</small>` : ''}
    <div class="dbig ${x.w === 'me' ? 'bad' : 'ok'}">${done ? 'تم السداد ✓' : fmt(rem)}</div>${barOf(x)}${nextOf(x)}${payBtn(x)}</section>
    <section><div class="dsec">${x.w === 'me' ? 'الدفعات' : 'الاستلامات'} (${x.py.length})</div>${histHtml(x)}</section>
    <section><div class="dsec">تعديل الدين</div><small class="sub">التصنيف</small>${dcPick(x.i, x.cg)}<small class="sub">نوع الدين</small><div class="dtyseg">${DTYPES.map((c) => `<button type="button" class="chip ${(x.ty || '') === c[0] ? 'on' : ''}" data-dtyb="${c[0]}" data-dtyi="${x.i}">${c[1]}</button>`).join('')}</div>
    ${x.ty === 'lump' ? `<label for="dld${x.i}">ميعاد السداد</label><input id="dld${x.i}" type="text" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="10" placeholder="يوم/شهر/سنة" data-dld="${x.i}" value="${esc(dfld(x.ld || ''))}">` : ''}
    <div class="dsec">زوّد المبلغ</div><small class="sub">لو استلفت من نفس الشخص تاني: الزيادة بتتضاف على الدين وبتتسجل حركة ${x.w === 'me' ? 'دخل' : 'مصروف'} — الدين القديم ودفعاته زي ما هم.</small>
    <label for="dinc${x.i}">مبلغ الزيادة (جنيه)</label><input id="dinc${x.i}" type="text" inputmode="decimal" autocomplete="off" placeholder="مثلاً 500">
    <div class="subhead"><b>${x.w === 'me' ? 'دخلت على أنهي مصدر؟' : 'خرجت من أنهي مصدر؟'}</b><small>اختياري</small></div>
    ${srcPick(S.dincFa === undefined ? defSrc() : S.dincFa, 'data-dincfa', 'dinc')}
    <button class="btn sec" data-dincgo="${x.i}" type="button" style="width:100%;margin-top:8px">زوّد المبلغ</button>
    <p class="msg bad" id="dincmsg${x.i}"></p>
    <div class="srow2" style="margin-top:12px"><button class="btn ghost" data-dsh="${x.i}" type="button">${S.shOpen === 'db:' + x.i ? 'اقفل المشاركة' : 'مشاركة'}</button><button class="btn ghost" data-ddel="${x.i}" type="button">${S.delDebt === x.i ? 'تأكيد الحذف' : 'حذف'}</button></div>${S.shOpen === 'db:' + x.i ? shBox('db', x) : ''}</section>`; };
  const sheetOf = (x) => { const on0 = !x.ty; const mo = x.mo ? Math.min(x.mo, debtRem(x)) : 0, rem = debtRem(x);
    const t1 = new Date(TODAY + 'T12:00:00'); t1.setDate(t1.getDate() - 1); const Y = t1.getFullYear() + '-' + String(t1.getMonth() + 1).padStart(2, '0') + '-' + String(t1.getDate()).padStart(2, '0');
    const catn = x.w === 'me' ? (catOk(x.cg) ? dcatL(x.cg) : 'أخرى') : 'دخل';
    return `<div class="dsb" id="psb"></div><div class="dsheet" role="dialog">${XH((x.w === 'me' ? 'تسجيل دفعة' : 'تسجيل استلام') + ' · ' + x.p)}
    <label for="pa" class="sub" style="margin:0">${x.w === 'me' ? 'المبلغ اللي دفعته' : 'المبلغ اللي استلمته'} (باقي ${fmt(rem)})</label><input id="pa" type="text" inputmode="decimal" value="${S.payKeep && S.payKeep.a !== undefined ? esc(S.payKeep.a) : ''}" placeholder="باقي ${fmt(rem)}">
    <div class="chips" data-chips="pq">${mo && mo < rem ? `<button type="button" class="chip" data-pq="${mo}">القسط ${fmt(mo)}</button>` : ''}${rem > 1 ? `<button type="button" class="chip" data-pq="${Math.round(rem / 2)}">النص ${fmt(Math.round(rem / 2))}</button>` : ''}<button type="button" class="chip" data-pq="${rem}">الباقي كله ${fmt(rem)}</button></div>
    <div class="chips" data-chips="pdc"><button type="button" class="chip on" data-pdc="${TODAY}">النهارده</button><button type="button" class="chip" data-pdc="${Y}">امبارح</button><button type="button" class="chip" data-pdc="other">تاريخ تاني</button></div>
    <input id="pdt" type="text" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="10" placeholder="يوم/شهر/سنة" value="${esc(S.payKeep && S.payKeep.dt ? S.payKeep.dt : dfld(TODAY))}" hidden style="margin-top:8px">
    <button type="button" class="dtg ${(S.payKeep && S.payKeep.log !== undefined ? S.payKeep.log : on0) ? 'on' : ''}" id="plog"><span>${x.w === 'me' ? 'سجّلها كمصروف في تصنيف: ' : 'سجّلها كدخل'}${x.w === 'me' ? '<b>' + esc(catn) + '</b>' : ''}</span><span class="dsw"></span></button>
    <div class="subhead"><b>${x.w === 'me' ? 'دفعت منين؟' : 'استلمتها فين؟'}</b><small>لو سجّلتها كحركة</small></div><div data-chips="pfa">${srcPick(S.payKeep && S.payKeep.fa !== undefined ? S.payKeep.fa : defSrc(), 'data-pfa', 'pay')}</div><div id="pwarn"></div>
    ${S.payErr ? '<div id="perr" style="color:var(--red);font-size:13px;margin:8px 0 0">' + esc(S.payErr) + '</div>' : ''}<button class="btn" id="pgo" type="button"${S.payBusy ? ' disabled' : ''}>${S.payBusy ? 'بنسجل الدفعة...' : 'تأكيد'}</button> <button class="btn ghost" id="pno" type="button">إلغاء</button></div>`; };
  const side = S.dform.w === 'me' ? me : th;
  const cgSum = dcats().concat(DLEG).map((c) => [c[0], c[1], side.filter((x) => x.cg === c[0]).reduce((t, x) => t + debtRem(x), 0), side.filter((x) => x.cg === c[0]).length]).filter((c) => c[3] > 0);
  const nocg = side.filter((x) => !x.cg);
  const cgUse = dcats().concat(DLEG).filter((c) => side.some((x) => x.cg === c[0]));
  const cgBox = cgUse.length ? `<div class="dcs"><button type="button" class="chip ${!S.dcgf ? 'on' : ''}" data-dsf="">الكل</button>${cgUse.map((c) => `<button type="button" class="chip ${S.dcgf === c[0] ? 'on' : ''}" data-dsf="${c[0]}">${ic(c[0])}${esc(c[1])}</button>`).join('')}</div>${nocg.length ? `<small class="sub">${nocg.length} من غير تصنيف · افتح الدين واختار تصنيفه</small>` : ''}` : '';
  // Settled debts do not sit in the middle of the list: they collapse into one row under the open
  // ones and come back with a tap. Nothing is hidden for good, and a settled debt that is paid off
  // again (or has its amount raised) simply moves back up.
  const shown = side.filter((x) => !S.dcgf || x.cg === S.dcgf);
  const openD = shown.filter((x) => debtRem(x) > 0), doneD = shown.filter((x) => debtRem(x) <= 0);
  const list = openD.map(card).join('');
  const doneRow = doneD.length ? `<button class="dsetrow" id="dsettog" type="button" aria-expanded="${S.dSetOpen ? 'true' : 'false'}"><span>المسددة (${doneD.length})</span><i>${S.dSetOpen ? '▴' : '▾'}</i></button>${S.dSetOpen ? doneD.map(card).join('') : ''}` : '';
  const empty = `<div class="warn"><b>${S.dform.w === 'me' ? 'مفيش ديون عليك' : 'مفيش فلوس ليك عند حد'}</b><br>ضيف ${S.dform.w === 'me' ? 'دين أو قسط' : 'حاجة حد مديونها لك'} من فوق.</div>`;
  const dx = S.dOpenId !== null && S.dform.w !== 'gm' ? S.store.db.find((y) => y.i === S.dOpenId) : null; if (dx && dx.w !== S.dform.w) S.dform.w = dx.w; if (S.dOpenId !== null && !dx && S.dform.w !== 'gm') S.dOpenId = null;
  const px = S.payOpen !== null ? S.store.db.find((y) => y.i === S.payOpen) : null;
  if (dx) S.histOpen = dx.i;
  shell(`${DCSS}${dx ? detail(dx) : `<section><p class="eyebrow">اللي عليك واللي ليك</p><h2>الديون</h2>
  <div class="facts"><div><span>باقي عليك</span><b class="${sum(me) > 0 ? 'bad' : 'muted'}">${fmt(sum(me))}</b></div><div><span>باقي ليك</span><b class="${sum(th) > 0 ? 'ok' : 'muted'}">${fmt(sum(th))}</b></div></div></section>
  <section class="dtop">${chipsHtml('dw', [['me', 'عليّ'], ['them', 'ليّا'], ['gm', 'الجمعيات']], S.dform.w)}<button class="btn" id="dtogadd" type="button">${S.dAddOpen ? 'اقفل الإضافة' : '+ إضافة ' + (S.dform.w === 'gm' ? 'جمعية' : 'دين أو قسط')}</button></section>
  ${S.dAddOpen ? (S.dform.w === 'gm' ? gmAddForm() : `<div id="dform"><section>${FXH('إضافة دين أو قسط')}${dformFields()}</section></div>`) : ''}
  ${S.dform.w === 'gm' ? '' : cgBox}
  ${S.dform.w === 'gm' ? gmCards() : ((list || (doneD.length ? '' : empty)) + doneRow)}
  <section><div class="t2" data-intog="1" role="button" tabindex="0"><b>اللي متشارك معاك</b><span class="${S.inShares.length ? 'ok' : 'sub'}">${S.inShares.length ? S.inShares.length + ' حاجة · افتح' : 'عندك كود؟'}</span></div><small class="sub">${S.inOpen ? 'اقفل' : 'دخل بكود حد شاركه معاك. الكود بتلاقيه في تفاصيل أي دين أو جمعية عند صاحبها.'}</small></section>
  ${S.inOpen ? inSharesHtml() : ''}`}${px ? sheetOf(px) : ''}`);
  bindGm();
  bindShare();
  loadInShares(false);
  loadOwnShareData(false);
  document.querySelectorAll('[data-shv]').forEach((b) => b.onclick = () => { document.querySelectorAll('[data-shv]').forEach((x) => x.classList.toggle('on', x === b)); });
  document.querySelectorAll('[data-gtog]').forEach((b) => b.onclick = () => { const id = +b.dataset.gtog; S.gmCardOpen = S.gmCardOpen === id ? null : id; render(); });
  document.querySelectorAll('[data-dsh]').forEach((b) => b.onclick = () => { const k = 'db:' + b.dataset.dsh; S.shOpen = S.shOpen === k ? null : k; S.shMsg = ''; render(); if (S.shOpen === k) { const it = shItem(k); if (it && !(it.cd && it.cd.c)) shMakeCode(k, true); } });
  document.querySelectorAll('[data-gsh]').forEach((b) => b.onclick = () => { const k = 'gm:' + b.dataset.gsh; S.shOpen = S.shOpen === k ? null : k; S.shMsg = ''; render(); if (S.shOpen === k) { const it = shItem(k); if (it && !(it.cd && it.cd.c)) shMakeCode(k, true); } });
  document.querySelectorAll('[data-intog]').forEach((b) => b.onclick = () => { S.inOpen = !S.inOpen; S.shCodeMsg = ''; render(); });
  { const st = $('#dsettog'); if (st) st.onclick = () => { S.dSetOpen = !S.dSetOpen; render(); }; }
  document.querySelectorAll('[data-gmdone]').forEach((b) => b.onclick = () => { S.gmDoneOpen = !S.gmDoneOpen; render(); });
  document.querySelectorAll('[data-dincfa]').forEach((b) => b.onclick = () => { const v = +b.dataset.dincfa; S.dincFa = S.dincFa === v ? 0 : v; render(); });
  document.querySelectorAll('[data-dincgo]').forEach((b) => b.onclick = async () => {
    const id = +b.dataset.dincgo, x = S.store.db.find((y) => y.i === id), inp = $('#dinc' + id), msg = $('#dincmsg' + id);
    if (!x || !inp) return;
    if (bigAmt(inp.value)) { if (msg) msg.textContent = BIG_MSG; return; }
    const a = num(inp.value);
    if (!(a > 0)) { if (msg) msg.textContent = 'اكتب مبلغ الزيادة الأول.'; return; }
    if (b.dataset.busy) return; b.dataset.busy = '1';
    // The increase is a real movement: money came in (I owe more) or went out (they owe me more),
    // so it lands as its own entry with its own source. The old total and its payments stay put.
    const src = document.querySelector('[data-dincfa].on'), fav = src ? +src.dataset.dincfa : 0;
    const e = { i: S.store.nx, m: S.THIS, d: S.now.getDate(), k: x.w === 'me' ? 'i' : 'o', c: x.w === 'me' ? 'in' : (catOk(x.cg) ? x.cg : 'other'), a, n: ((x.w === 'me' ? 'زيادة دين ' : 'زيادة سلفة ') + x.p).slice(0, 30) };
    if (fav && S.store.fa.some((f) => f.i === fav)) e.fa = fav;
    const db = S.store.db.map((y) => (y.i === id ? { ...y, t: (+y.t || 0) + a } : y));
    const ok = await save({ ...S.store, db, e: [...S.store.e, e], nx: S.store.nx + 1 });
    delete b.dataset.busy;
    toast(ok === false ? 'الزيادة ما اتحفظتش — جرّب تاني' : 'اتزوّد المبلغ واتسجلت حركة ✓' + roundNote(inp.value));
    render();
  });

  document.querySelectorAll('[data-chips=dw] .chip').forEach((b) => b.onclick = () => { S.dform.w = b.dataset.v; S.dmsg = ''; render(); });
  const dtg = $('#dtogadd'); if (dtg) dtg.onclick = () => { S.dAddOpen = !S.dAddOpen; S.dmsg = ''; render(); if (S.dAddOpen) setTimeout(() => { const f = $('#dp'); if (f) f.scrollIntoView({ block: 'center' }); }, 60); };
  document.querySelectorAll('[data-dtog]').forEach((b) => b.onclick = () => { const id = +b.dataset.dtog; if (S.dOpenId === id) { S.dOpenId = null; S.payOpen = null; S.histOpen = null; S.delDebt = null; } else S.dOpenId = id; render(); window.scrollTo(0, 0); });
  document.querySelectorAll('[data-dback]').forEach((b) => b.onclick = () => { S.dOpenId = null; S.payOpen = null; S.histOpen = null; S.delDebt = null; S.hEdit = null; S.hDel = null; render(); window.scrollTo(0, 0); });
  document.querySelectorAll('[data-pq]').forEach((b) => b.onclick = () => { $('#pa').value = b.dataset.pq; document.querySelectorAll('[data-pq]').forEach((x) => x.classList.toggle('on', x === b)); });
  document.querySelectorAll('[data-pdc]').forEach((b) => b.onclick = () => { const v = b.dataset.pdc; document.querySelectorAll('[data-pdc]').forEach((x) => x.classList.toggle('on', x === b)); const di = $('#pdt'); if (v === 'other') { di.hidden = false; try { di.focus(); } catch (e) {} } else { di.hidden = true; di.value = v; } });
  const psb = $('#psb'); if (psb) psb.onclick = () => { S.payOpen = null; S.payKeep = null; S.qsAdd = null; S.payErr = ''; S.payBusy = false; render(); };
  document.querySelectorAll('[data-pay]').forEach((b) => b.onclick = () => { S.payOpen = +b.dataset.pay; S.payKeep = null; S.qsAdd = null; S.payErr = ''; S.payBusy = false; render(); });
  document.querySelectorAll('[data-ddel]').forEach((b) => b.onclick = () => { const id = +b.dataset.ddel; if (S.delDebt === id) { S.delDebt = null; S.dOpenId = null; save({ ...S.store, db: S.store.db.filter((x) => x.i !== id) }); } else { S.delDebt = id; render(); } });
  document.querySelectorAll('[data-hist]').forEach((b) => b.onclick = () => { const id = +b.dataset.hist; S.histOpen = S.histOpen === id ? null : id; S.hEdit = null; S.hDel = null; render(); });
  document.querySelectorAll('[data-hedit]').forEach((b) => b.onclick = () => { S.hEdit = b.dataset.hedit; S.hDel = null; render(); });
  document.querySelectorAll('[data-hno]').forEach((b) => b.onclick = () => { S.hEdit = null; render(); });
  document.querySelectorAll('[data-hdel]').forEach((b) => b.onclick = async () => {
    const [di, k] = b.dataset.hdel.split('_').map(Number), key = b.dataset.hdel;
    if (S.hDel !== key) { S.hDel = key; S.hEdit = null; render(); return; }
    const x = S.store.db.find((y) => y.i === di); if (!x || !x.py[k]) return; const lk = payLink(x, x.py[k]);
    const db = S.store.db.map((y) => y.i === di ? { ...y, py: y.py.filter((_, j) => j !== k) } : y), e = lk ? S.store.e.filter((en) => en.i !== lk.i) : S.store.e;
    S.hDel = null;
    const ok = await save({ ...S.store, db, e });
    toast(ok === false ? 'مش قادر أتراجع عن الدفعة دلوقتي — جرّب تاني' : 'اتراجعت الدفعة ✓');
  });
  document.querySelectorAll('[data-hsave]').forEach((b) => b.onclick = async () => {
    const [di, k] = b.dataset.hsave.split('_').map(Number), x = S.store.db.find((y) => y.i === di); if (!x || !x.py[k]) return;
    if (bigAmt($('#hea').value)) { $('#hmsg').textContent = BIG_MSG; return; } const a = num($('#hea').value); let dt = $('#hed').value; if (!a) { $('#hmsg').textContent = 'اكتب مبلغ صحيح.'; return; } if (!dparse(dt) || dt > TODAY) { $('#hmsg').textContent = 'اختار تاريخ لحد النهارده.'; return; }
    const others = x.py.reduce((t, p, j) => j === k ? t : t + p.a, 0); if (others + a > x.t) { $('#hmsg').textContent = 'المجموع هيعدّي إجمالي الدين (' + fmt(x.t) + '). أقصى مبلغ ' + fmt(x.t - others) + '.'; return; }
    const old = x.py[k], lk = payLink(x, old), np = { ...old, m: dt.slice(0, 7), d: parseInt(dt.slice(8), 10), a }; if (lk) np.e = lk.i;
    const db = S.store.db.map((y) => y.i === di ? { ...y, py: y.py.map((p, j) => j === k ? np : p) } : y), e = lk ? S.store.e.map((en) => en.i === lk.i ? { ...en, a, m: np.m, d: np.d } : en) : S.store.e;
    S.hEdit = null;
    const ok = await save({ ...S.store, db, e });
    toast(ok === false ? 'التعديل ما اتحفظش — جرّب تاني' : 'اتعدلت الدفعة ✓');
  });
  const lg = $('#plog'); if (lg) lg.onclick = () => lg.classList.toggle('on');
  const pcur = () => { const pb = document.querySelector('[data-pfa].on'); return pb ? +pb.dataset.pfa : 0; };
  const pwarn = () => { const w = $('#pwarn'), x = S.store.db.find((y) => y.i === S.payOpen); if (!w || !x) return; const l = $('#plog'); w.innerHTML = x.w === 'me' && l && l.classList.contains('on') ? srcWarn(pcur(), Math.min(num($('#pa').value) || 0, debtRem(x)) || 0) : ''; };
  const pkeep = () => { S.payKeep = { a: $('#pa').value, log: $('#plog').classList.contains('on'), fa: pcur(), dt: $('#pdt').value }; };
  document.querySelectorAll('[data-pfa]').forEach((b) => b.onclick = () => { const was = b.classList.contains('on'); document.querySelectorAll('[data-pfa]').forEach((o) => o.classList.remove('on')); if (!was) { b.classList.add('on'); const l0 = $('#plog'); if (l0) l0.classList.add('on'); } pwarn(); });
  document.querySelectorAll('[data-qsadd]').forEach((b) => b.onclick = () => { pkeep(); S.qsAdd = 'pay'; render(); setTimeout(() => { const q = $('#qsn'); if (q) q.focus(); }, 50); });
  if ($('#qsno')) $('#qsno').onclick = () => { pkeep(); S.qsAdd = null; render(); };
  if ($('#qsok')) $('#qsok').onclick = () => { pkeep(); const f = qsCreate(); if (!f) return; S.payKeep.fa = f.i; S.qsAdd = null; save({ ...S.store, fa: [...S.store.fa, f] }); };
  if ($('#pa')) $('#pa').addEventListener('input', () => { if (S.payErr) { S.payErr = ''; const pe = $('#perr'); if (pe) pe.remove(); } pwarn(); }); if (lg) lg.addEventListener('click', pwarn); pwarn();
  const no = $('#pno'); if (no) no.onclick = () => { S.payOpen = null; S.payKeep = null; S.qsAdd = null; S.payErr = ''; S.payBusy = false; render(); };
  const go = $('#pgo'); if (go) go.onclick = async () => {
    if (S.payBusy) return;
    const x = S.store.db.find((y) => y.i === S.payOpen); if (!x) return;
    if (bigAmt($('#pa').value)) { S.payErr = BIG_MSG; render(); return; }
    const rem0 = debtRem(x), a = num($('#pa').value); const rn = roundNote($('#pa').value);
    pkeep();
    if (!(a > 0)) { S.payErr = 'اكتب مبلغ الدفعة الأول.'; render(); return; }
    if (a > rem0) { S.payErr = 'المبلغ أكبر من الباقي (' + fmt(rem0) + '). أقصى مبلغ تقدر تسجله ' + fmt(rem0) + '.'; render(); return; }
    const amt = a, logIt = lg.classList.contains('on');
    let pd = dpld($('#pdt').value) || TODAY; if (pd > TODAY) pd = TODAY;
    const pm = pd.slice(0, 7), pdy = parseInt(pd.slice(8), 10);
    const eid = logIt ? S.store.nx : 0, np = { m: pm, d: pdy, a: amt }; if (eid) np.e = eid;
    const db = S.store.db.map((y) => y.i === x.i ? { ...y, py: [...y.py, np] } : y);
    let e = S.store.e, nx = S.store.nx;
    const pfb = document.querySelector('[data-pfa].on'), pfv = pfb ? +pfb.dataset.pfa : 0;
    if (logIt) { const ne = { i: nx, m: pm, d: pdy, k: x.w === 'me' ? 'o' : 'i', c: x.w === 'me' ? (catOk(x.cg) ? x.cg : 'other') : 'in', a: amt, n: ((x.w === 'me' ? 'قسط ' : 'استلام ') + x.p).slice(0, 30) }; if (pfv && S.store.fa.some((f) => f.i === pfv)) ne.fa = pfv; e = [...e, ne]; nx++; }
    // Nothing is announced and nothing closes before the write is actually accepted.
    pkeep(); S.payBusy = true; S.payErr = '';
    go.disabled = true; go.textContent = 'بنسجل الدفعة...';
    // A write on a bad connection can hang for minutes: say so instead of looking dead.
    const slowT = setTimeout(() => { S.payErr = 'النت بطيء والدفعة لسه بتتحفظ — استنى شوية.'; render(); }, 12000);
    const ok = await save({ ...S.store, db, e, nx, fl: logIt && pfv ? pfv : S.store.fl });
    clearTimeout(slowT);
    S.payBusy = false;
    if (ok === false) { S.payErr = 'الدفعة ما اتسجلتش. اتأكد من النت وجرّب تاني.'; render(); return; }
    const offline = !!S.offPending;
    S.payOpen = null; S.payKeep = null; S.qsAdd = null; S.payErr = '';
    toast(offline ? 'الدفعة اتسجلت على جهازك — هتتزامن لما النت يرجع' : 'اتسجلت الدفعة ✓' + rn); render();
  };
  document.querySelectorAll('[data-chips="dty"] [data-v]').forEach((b) => b.onclick = () => { const o = dFormSnap(); Object.keys(o).forEach((k) => { S.dKeep[k] = o[k]; }); S.dty = b.dataset.v; render(); dFormRestore(o); });
  ['dp', 'dt', 'dm', 'dd', 'dsd', 'ded', 'dn', 'dld'].forEach((id) => { const el = $('#' + id); if (el) el.addEventListener('input', () => { S.dKeep[id] = el.value; }); });
  document.querySelectorAll('[data-dsf]').forEach((b) => b.onclick = () => { S.dcgf = b.dataset.dsf === S.dcgf ? '' : b.dataset.dsf; render(); });
  document.querySelectorAll('[data-dcp]').forEach((b) => b.onclick = () => { const v = b.dataset.dcp, id = b.dataset.dci;
    if (id === 'new') { S.dcgNew = S.dcgNew === v ? '' : v; document.querySelectorAll('[data-dci="new"]').forEach((e) => e.classList.toggle('on', e.dataset.dcp === S.dcgNew)); return; }
    const k = +id; save({ ...S.store, db: S.store.db.map((y) => { if (y.i !== k) return y; const o = { ...y }; if (y.cg === v) delete o.cg; else o.cg = v; return o; }) }); });
  document.querySelectorAll('[data-dtyb]').forEach((b) => b.onclick = () => { const k = +b.dataset.dtyi, v = b.dataset.dtyb; save({ ...S.store, db: S.store.db.map((y) => { if (y.i !== k) return y; const o = { ...y }; if (v) o.ty = v; else delete o.ty; if (v !== 'lump') delete o.ld; return o; }) }); });
  document.querySelectorAll('[data-dld]').forEach((inp) => inp.onchange = () => { const id = +inp.dataset.dld, v = dpld(inp.value) || ''; save({ ...S.store, db: S.store.db.map((y) => y.i === id ? { ...y, ld: dparse(v) ? v : '' } : y) }); });
  const dprev = () => { const el = $('#dprev'); if (!el) return; const V = (id) => { const x = $('#' + id); return x ? x.value : ''; }; const pl = dplan(V('dsd'), V('ded')), t = num(V('dt')); const sdv = V('dsd'), edv = V('ded'), mo1 = num(V('dm'));
    if (!sdv && mo1 && t) { el.textContent = 'اكتب تاريخ أول قسط عشان نحسب تاريخ النهاية لوحده.'; return; }
    if (sdv && !edv && mo1 && t) { const ae = autoEnd(sdv, t, mo1); if (!ae) { el.textContent = ''; return; } const p2 = dplan(sdv, ae.ed); el.textContent = ae.n + ' قسط · آخر قسط يوم ' + dlab(ae.ed) + (ae.small ? ' (قيمته ' + fmt(ae.last) + ')' : '') + (p2.el > 0 ? ' · عدّى ' + p2.el + ' وفاضل ' + p2.left + ' · الباقي ' + fmt(Math.max(0, t - mo1 * p2.el)) : ' · لسه ما بدأش'); return; }
    if (!sdv || !edv) { el.textContent = ''; return; } if (!pl) { el.textContent = 'تاريخ النهاية لازم يكون بعد البداية.'; return; } const mo = mo1 || (t ? Math.ceil(t / pl.n) : 0); el.textContent = 'المدة ' + pl.n + ' شهر' + (mo ? ' · القسط ' + fmt(mo) : '') + (pl.el > 0 ? ' · عدّى ' + pl.el + ' وفاضل ' + pl.left + (mo ? ' · الباقي ' + fmt(Math.max(0, t - mo * pl.el)) : '') : ' · لسه ما بدأش'); };
  if (S.dform.w !== 'gm' && $('#dadd')) {
  ['dsd', 'ded', 'dt', 'dm'].forEach((id) => $('#' + id).addEventListener('input', dprev));
  const DKEEP = ['dp', 'dt', 'dn', 'dm', 'dd', 'dsd', 'ded', 'dld'];
  const dsnap = () => { const o = {}; DKEEP.forEach((id) => { if ($('#' + id)) o[id] = $('#' + id).value; }); return o; };
  const drest = (o) => { DKEEP.forEach((id) => { if ($('#' + id) && o[id] !== undefined) $('#' + id).value = o[id]; }); try { dprev(); } catch (e) {} };
  if ($('#dsrct')) $('#dsrct').onclick = () => { const o = dsnap(); S.dsrcOn = !S.dsrcOn; if (!S.dsrcOn) S.qsAdd = null; render(); drest(o); };
  document.querySelectorAll('[data-dsrc]').forEach((b) => b.onclick = () => { const o = dsnap(), v = +b.dataset.dsrc, cur = S.dsrcFa === undefined ? defSrc() : S.dsrcFa; S.dsrcFa = cur === v ? 0 : v; render(); drest(o); });
  document.querySelectorAll('[data-qsadd]').forEach((b) => { if (b.dataset.qsadd === 'dbt') b.onclick = () => { const o = dsnap(); S.qsAdd = 'dbt'; render(); drest(o); setTimeout(() => { const q = $('#qsn'); if (q) q.focus(); }, 50); }; });
  if ($('#dsrct') && $('#qsno')) $('#qsno').onclick = () => { const o = dsnap(); S.qsAdd = null; render(); drest(o); };
  if ($('#dsrct') && $('#qsok')) $('#qsok').onclick = () => { const o = dsnap(), f = qsCreate(); if (!f) return; S.dsrcFa = f.i; S.qsAdd = null; save({ ...S.store, fa: [...S.store.fa, f] }); drest(o); };
  const dsrcPatch = (p, t) => { if (!S.dsrcOn) return {}; const fs = S.dsrcFa === undefined ? defSrc() : S.dsrcFa; const ne = { i: S.store.nx, m: S.THIS, d: S.now.getDate(), k: S.dform.w === 'me' ? 'i' : 'o', c: S.dform.w === 'me' ? 'in' : 'other', a: t, n: ((S.dform.w === 'me' ? 'اقتراض ' : 'سلفة ') + p).slice(0, 30) }; if (fs && S.store.fa.some((f) => f.i === fs)) ne.fa = fs; S.dsrcOn = false; S.dsrcFa = undefined; S.qsAdd = null; return { e: [...S.store.e, ne], nx: S.store.nx + 1, fl: ne.fa || S.store.fl }; };
  const dpast = $('#dpast'); dpast.onclick = () => dpast.classList.toggle('on');
  $('#dadd').onclick = () => {
    if (subOn() && pfOn('debts') && !featOk('debts') && S.store.db.length >= Math.max(1, +S.cfg.dfree || 5)) { toast('وصلت لحد الديون في النسخة المجانية (' + Math.max(1, +S.cfg.dfree || 5) + ') — افتحها بإعلان أو اشترك'); openPro(); return; }
    if (bigAmt($('#dt').value) || bigAmt($('#dm').value)) { $('#dmsg').textContent = BIG_MSG; return; }
    const rn = roundNote($('#dt').value);
    const p = $('#dp').value.trim().slice(0, 30), t = num($('#dt').value), mo0 = num($('#dm').value), ddv = $('#dd').value.trim(), sd = $('#dsd').value; let ed = $('#ded').value;
    let dd = ddv ? parseInt(digits(ddv), 10) : 0;
    if (S.dty && (!p || !t)) { $('#dmsg').textContent = 'اكتب الاسم والمبلغ الكلي.'; return; }
    if (S.dty) { const ldv = S.dty === 'lump' && $('#dld') ? $('#dld').value : ''; S.dmsg = ''; S.dAddOpen = false; toast('اتضاف ✓' + rn); const cgv = S.dcgNew; save({ ...S.store, db: [...S.store.db, { i: nid(S.store.db), w: S.dform.w, p, t, mo: 0, dd: 0, n: $('#dn').value.trim().slice(0, 40), sd: '', ed: '', ty: S.dty, ...(dparse(ldv) ? { ld: ldv } : {}), ...(cgv ? { cg: cgv } : {}), py: [], ...(shSel() ? { sh: 1 } : {}) }], ...dsrcPatch(p, t) }); S.dty = ''; S.dcgNew = ''; return; }
    if (!p || !t) { $('#dmsg').textContent = 'اكتب الاسم والمبلغ الكلي.'; return; }
    if (ddv && !(dd >= 1 && dd <= 28)) { $('#dmsg').textContent = 'اليوم من 1 لـ 28.'; return; }
    if (sd && !ed && mo0) { const ae = autoEnd(sd, t, mo0); if (ae) ed = ae.ed; }
    if ((sd && !ed) || (!sd && ed)) { $('#dmsg').textContent = 'اكتب تاريخ النهاية، أو اكتب القسط الشهري مع تاريخ أول قسط.'; return; }
    const pl = sd ? dplan(sd, ed) : null; if (sd && !pl) { $('#dmsg').textContent = 'تاريخ النهاية لازم يكون بعد البداية.'; return; }
    let mo = mo0; if (pl && !mo) mo = Math.ceil(t / pl.n); if (pl && !dd) dd = Math.min(28, pl.a.getDate());
    let py = [];
    if (pl && pl.el > 0 && dpast.classList.contains('on') && mo > 0) { let left = t; for (let k = 0; k < pl.el && left > 0; k++) { const d = new Date(pl.a.getFullYear(), pl.a.getMonth() + k, 1, 12); const a = Math.min(mo, left); left -= a; py.push({ m: mkey(d), d: Math.min(28, pl.a.getDate()), a }); } }
    const cgv2 = S.dcgNew;
    S.dmsg = ''; S.dAddOpen = false; toast('اتضاف ✓' + rn); save({ ...S.store, db: [...S.store.db, { i: nid(S.store.db), w: S.dform.w, p, t, mo: Math.min(mo, t), dd, n: $('#dn').value.trim().slice(0, 40), sd: pl ? sd : '', ed: pl ? ed : '', ...(cgv2 ? { cg: cgv2 } : {}), py, ...(shSel() ? { sh: 1 } : {}) }], ...dsrcPatch(p, t) });
  };
  }
}

export function wishView() {
  const m = wlMoney(), items = S.store.wl.filter((x) => !x.got).sort((a, b) => a.a - b.a), got = S.store.wl.filter((x) => x.got);
  const av = items.filter((x) => x.a <= m), tot = items.reduce((t, x) => t + x.a, 0);
  const row = (x) => { const can = x.a <= m, p = Math.min(100, Math.max(0, m / x.a * 100));
    return `<div class="dcard"><div class="dtop2"><b>${esc(x.n)}</b><div class="drem ${can ? 'ok' : 'bad'}">${fmt(x.a)}<small>${can ? 'تقدر تشتريه دلوقتي ✓' : 'ناقص ' + fmt(x.a - Math.max(0, m))}</small></div></div>
    <div class="hb"><div class="b"><i style="width:${Math.max(2, p)}%;background:${can ? '#73a89a' : '#d33a45'}"></i></div><div class="t"><span>معاك ${fmt(Math.max(0, m))} من ${fmt(x.a)}</span><span>${Math.round(p)}٪</span></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><button class="dpay" data-wgot="${x.i}" type="button" style="margin:0">اشتريته</button><button class="btn ghost" data-wdel="${x.i}" type="button">${S.wlDel === x.i ? 'تأكيد الحذف' : 'حذف'}</button></div></div>`;
  };
  shell(`${DCSS}<section><p class="eyebrow">حاجات نفسك فيها</p><h2>المشتريات المؤجلة</h2>
  <div class="facts"><div><span>${m < 0 ? 'عليك دلوقتي' : 'معاك دلوقتي'}</span><b class="${m > 0 ? 'ok' : 'bad'}">${fmt(Math.abs(m))}</b></div><div><span>إجمالي القايمة</span><b>${fmt(tot)}</b></div></div>
  <small class="sub">المتاح بعد حجز الثابت والأقساط الجاية.</small></section>
  ${av.length ? `<div class="warn"><b>تقدر تشتري ${av.length === 1 ? esc(av[0].n) : av.length + ' حاجات'} دلوقتي</b><br>${av.slice(0, 3).map((x) => esc(x.n) + ' · ' + fmt(x.a)).join(' · ')}</div>` : ''}
  <button class="btn" id="wopen" type="button" style="width:100%;margin:8px 0">+ حاجة جديدة</button>
  ${items.length ? `<section>${items.map(row).join('')}</section>` : `<div class="warn"><b>القايمة فاضية</b><br>ضيف حاجة نفسك فيها وسعرها، وهنقولك إمتى تقدر تشتريها.</div>`}
  ${got.length ? `<section><p class="eyebrow">خلصت</p><h2>اشتريتها</h2>${got.map((x) => `<div class="row"><div><b>${esc(x.n)}</b><small>${x.d ? dlab(x.d) : 'اتشريت'}</small></div><span class="ok">${fmt(x.a)}</span></div>`).join('')}</section>` : ''}
${S.wlOpen ? `<div class="dsb" id="wsb"></div><div class="dsheet" role="dialog">${XH('حاجة جديدة')}<label for="wn" class="sub" style="margin:0">اسم الحاجة</label><input id="wn" type="text" maxlength="40"><label for="wa" class="sub" style="margin:0">سعرها (جنيه)</label><input id="wa" type="text" inputmode="decimal"><p class="sub bad" id="wmsg"></p><button class="btn" id="wadd" type="button">حفظ</button> <button class="btn ghost" id="wno" type="button">إلغاء</button></div>` : ''}`);
  const wo = $('#wopen'); if (wo) wo.onclick = () => { S.wlOpen = true; render(); setTimeout(() => { const f = $('#wn'); if (f) f.focus(); }, 60); };
  [$('#wsb'), $('#wno')].forEach((b) => { if (b) b.onclick = () => { S.wlOpen = false; render(); }; });
  document.querySelectorAll('[data-wgot]').forEach((b) => b.onclick = () => { const id = +b.dataset.wgot; const it = S.store.wl.find((x) => x.i === id); if (!it) return; S.sh = { kind: 'o', auto: true, cat: guessCat(it.n) || 'other', goal: 0, date: ymd(new Date()), amt: String(it.a), note: String(it.n || '').slice(0, 30), sub: 0, adding: false, nl: '', ng: '', wg: id }; drawSheet(); });
  document.querySelectorAll('[data-wdel]').forEach((b) => b.onclick = () => { const id = +b.dataset.wdel; if (S.wlDel === id) { S.wlDel = null; save({ ...S.store, wl: S.store.wl.filter((x) => x.i !== id) }); } else { S.wlDel = id; render(); } });
  const add = $('#wadd'); if (add) add.onclick = () => { if (bigAmt($('#wa').value)) { $('#wmsg').textContent = BIG_MSG; return; } const n = $('#wn').value.trim().slice(0, 40), a = num($('#wa').value); if (!n) { $('#wmsg').textContent = 'اكتب اسم الحاجة.'; return; } if (!a) { $('#wmsg').textContent = 'اكتب سعرها.'; return; } S.wlDel = null; S.wlOpen = false; toast('اتضافت ✓'); save({ ...S.store, wl: [...S.store.wl, { i: nid(S.store.wl), n, a, d: TODAY }] }); };
}

export function sourcesView() {
  setTimeout(ensureSrcInit, 250);
  const rec = [...S.store.tf].sort((a, b) => (b.m + String(b.d).padStart(2, '0')).localeCompare(a.m + String(a.d).padStart(2, '0')) || b.i - a.i).slice(0, 5);
  const nm = (i) => { const f = S.store.fa.find((y) => y.i === i); return f ? esc(f.n) : '؟'; };
  const hasCard = S.store.fa.some(isCard);
  shell(`<a class="backl" href="#home">${ic('chev')}<span>الرئيسية</span></a>
  <section><p class="eyebrow">كل محفظة ليها مصادرها</p><h2>مصادر الفلوس</h2>
  ${accountsSummaryHtml()}
  ${S.store.fa.map((f) => isCard(f) ? (S.fed === f.i ? cardEditBlock(f) : cardBlock(f)) : S.fed === f.i ? `<div class="card debt"><label for="fen">الاسم</label><input id="fen" type="text" maxlength="20" value="${esc(f.n)}"><label for="feb">الرصيد الافتتاحي</label><input id="feb" type="text" inputmode="decimal" value="${f.b || ''}" placeholder="0"><label for="fec">الرصيد الحالي دلوقتي (تصحيح)</label><input id="fec" type="text" inputmode="decimal" value="${srcBal(f.i)}" placeholder="0"><small class="sub" style="font-size:13px">لو الرصيد الحقيقي مختلف، اكتبه هنا وبيتسجّل كتسوية من غير ما يتحسب مصروف.</small><div class="srow2"><button class="btn" data-fsv="${f.i}" type="button">حفظ</button><button class="btn ghost" id="fecx" type="button">إلغاء</button></div></div>` : `<div class="card debt"><div class="t2"><b>${esc(f.n)}</b><b class="${srcBal(f.i) < 0 ? 'bad' : 'ok'}">${fmtS(srcBal(f.i))}</b></div><small class="sub">${FTYPE[f.t] || ''} · افتتاحي ${fmt(f.b || 0)}${f.adj ? ' · تسوية ' + fmtS(f.adj) : ''}</small><div class="srow2"><button class="btn sec" data-fed="${f.i}" type="button">تعديل</button>${S.store.fa.length > 1 ? (S.fdel === f.i ? `<button class="btn" data-fdel2="${f.i}" type="button" style="background:#b3402f;color:#fff">أكيد احذف</button>` : `<button class="btn ghost" data-fdel="${f.i}" type="button">حذف</button>`) : ''}</div>${S.fdel === f.i ? '<p class="sub" style="font-size:13px">الحركات اللي عليه هتفضل ومش هتتحسب على أي مصدر.</p>' : ''}</div>`).join('')}
  <div class="row"><div><b>${hasCard ? 'صافي معاك بعد الدين' : 'الإجمالي'}</b></div><b class="${srcTotal() < 0 ? 'bad' : 'ok'}">${fmtS(srcTotal())}</b></div>
  ${S.fmsg ? `<p class="msg">${esc(S.fmsg)}</p>` : ''}</section>
  ${S.store.fa.length < 8 ? `<section><p class="eyebrow">مصدر جديد</p><h2>إضافة مصدر</h2><label for="fnn">الاسم</label><input id="fnn" type="text" maxlength="20" placeholder="مثلاً: بنك مصر"><div class="chips" data-chips="fty" style="margin-top:8px">${Object.keys(FTYPE).map((k) => `<button type="button" class="chip ${S.ftype === k ? 'on' : ''}" data-fty="${k}">${FTYPE[k]}</button>`).join('')}</div>${S.ftype === 'card' ? cardAddFields() : '<label for="fnb">الرصيد دلوقتي (اختياري)</label><input id="fnb" type="text" inputmode="decimal" placeholder="0">'}<button class="btn sec" id="fadd" type="button">إضافة</button></section>` : ''}
  ${S.store.fa.length > 1 ? `<section><p class="eyebrow">من غير ما يتحسب مصروف</p><h2>تحويل بين المصادر</h2><label>من</label><div class="chips" data-chips="tff">${S.store.fa.map((f, k) => `<button type="button" class="chip ${k === 0 ? 'on' : ''}" data-tff="${f.i}">${esc(f.n)}</button>`).join('')}</div><label>إلى</label><div class="chips" data-chips="tft">${S.store.fa.map((f, k) => `<button type="button" class="chip ${k === 1 ? 'on' : ''}" data-tft="${f.i}">${esc(f.n)}</button>`).join('')}</div><label for="tfa">المبلغ</label><input id="tfa" type="text" inputmode="decimal" placeholder="0"><button class="btn sec" id="tfgo" type="button">حوّل</button>
  ${rec.length ? '<h3 class="mg">آخر التحويلات</h3>' + rec.map((x) => `<div class="row"><div><b>${nm(x.f)} ← ${nm(x.t)}</b><small>${x.d}/${x.m.slice(5)}</small></div><span>${fmt(x.a)} <button class="btn ghost" data-tfdel="${x.i}" type="button" style="min-height:0;padding:4px 10px;margin:0">مسح</button></span></div>`).join('') : ''}</section>` : ''}`);
  const sv = (patch, msg) => { S.fmsg = msg || ''; save({ ...S.store, ...patch }); };
  bindCards(sv);
  document.querySelectorAll('[data-fed]').forEach((b) => b.onclick = () => { S.fed = +b.dataset.fed; S.fdel = 0; render(); });
  const cx = $('#fecx'); if (cx) cx.onclick = () => { S.fed = 0; render(); };
  document.querySelectorAll('[data-fsv]').forEach((b) => b.onclick = () => { const id = +b.dataset.fsv, n = $('#fen').value.replace(/[<>&"'`]/g, '').trim().slice(0, 20); if (!n) { S.fmsg = 'اكتب اسم.'; return render(); } const bv = parseFloat(digits($('#feb').value)); const cv = parseFloat(digits($('#fec') ? $('#fec').value : '')); S.fed = 0; sv({ fa: S.store.fa.map((f) => { if (f.i !== id) return f; const o = { ...f, n, b: Number.isFinite(bv) ? bv : 0 }; if (Number.isFinite(cv)) { const base = srcBal(id) - (+f.adj || 0); const aj = Math.round((cv - base) * 100) / 100; if (aj) o.adj = aj; else delete o.adj; } return o; }) }, 'اتحفظ ✓'); });
  document.querySelectorAll('[data-fdel]').forEach((b) => b.onclick = () => { S.fdel = +b.dataset.fdel; render(); });
  document.querySelectorAll('[data-fdel2]').forEach((b) => b.onclick = () => { const id = +b.dataset.fdel2; S.fdel = 0; S.cardPay = null; sv({ fa: S.store.fa.filter((f) => f.i !== id), tf: S.store.tf.filter((x) => x.f !== id && x.t !== id), e: S.store.e.map((x) => { if (x.fa !== id) return x; const { fa, ...r } = x; return r; }), fl: S.store.fl === id ? 0 : S.store.fl }, 'اتحذف المصدر ✓'); });
  document.querySelectorAll('[data-fty]').forEach((b) => b.onclick = () => { S.ftype = b.dataset.fty; S.fmsg = ''; render(); });
  const ad = $('#fadd'); if (ad) ad.onclick = () => { const n = $('#fnn').value.replace(/[<>&"'`]/g, '').trim().slice(0, 20); if (!n) { S.fmsg = 'اكتب اسم المصدر.'; return render(); } if (S.store.fa.some((f) => f.n === n)) { S.fmsg = 'الاسم ده موجود.'; return render(); } if (S.ftype === 'card') { const r = newCardFromForm(n); if (r.err) { S.fmsg = r.err; return render(); } sv({ fa: [...S.store.fa, r.f] }, 'اتضاف «' + n + '» ✓'); return; } const bv = parseFloat(digits($('#fnb').value)); sv({ fa: [...S.store.fa, { i: nid(S.store.fa), n, t: S.ftype, b: Number.isFinite(bv) ? bv : 0 }] }, 'اتضاف «' + n + '» ✓'); };
  ['tff', 'tft'].forEach((g) => document.querySelectorAll('[data-' + g + ']').forEach((b) => b.onclick = () => { document.querySelectorAll('[data-' + g + ']').forEach((o) => o.classList.toggle('on', o === b)); }));
  const tg = $('#tfgo'); if (tg) tg.onclick = () => { if (bigAmt($('#tfa').value)) { S.fmsg = BIG_MSG; return render(); } const f = +(document.querySelector('[data-tff].on') || {}).dataset.tff, t = +(document.querySelector('[data-tft].on') || {}).dataset.tft, a = num($('#tfa').value); if (!a) { S.fmsg = 'اكتب مبلغ.'; return render(); } if (!f || !t || f === t) { S.fmsg = 'اختار مصدرين مختلفين.'; return render(); } refreshClock(); sv({ tf: [...S.store.tf, { i: nid(S.store.tf), m: S.THIS, d: S.now.getDate(), f, t, a }] }, 'اتحوّل ✓'); };
  document.querySelectorAll('[data-tfdel]').forEach((b) => b.onclick = () => { const id = +b.dataset.tfdel; sv({ tf: S.store.tf.filter((x) => x.i !== id) }, 'اتمسح التحويل ✓'); });
}

export function walletsView() {
  const all = [{ id: 'main', n: S.wl.n, d: S.mainStore }, ...S.wl.x];
  let rb = null; try { rb = localStorage.getItem(rbKey()); } catch (e) {}
  const cnt = (d) => d.e.length + ' حركة';
  shell(`<a class="backl" href="#home">${ic('chev')}<span>الرئيسية</span></a>
  <section><p class="eyebrow">كل محفظة ليها حساباتها وحركاتها لوحدها</p><h2>محافظي</h2>
  ${all.map((w) => `<div class="card debt"><div class="t2"><b>${esc(w.n)}</b><span class="ok">${w.id === S.aw ? 'المفتوحة دلوقتي ✓' : ''}</span></div><small class="sub">${cnt(w.d)}${w.d.inc ? ' · دخل ' + fmt(w.d.inc) : ''}</small>${w.id === S.aw ? '' : `<div class="srow2"><button class="btn sec" data-wsel="${w.id}" type="button">افتح المحفظة دي</button></div>`}</div>`).join('')}
  ${!S.store.e.length ? emptyCard('المحفظة دي لسه فاضية', 'لسه مفيش حركات في «' + curName() + '». ابدأ بأول حركة.', 'سجّل أول حركة') : ''}
  ${S.wl.x.length < 4 ? `<label for="wnn">محفظة جديدة (اسمها)</label><input id="wnn" type="text" maxlength="20" placeholder="مثلاً: الشغل، البيت"><button class="btn sec" id="wadd" type="button">إضافة محفظة</button>` : '<p class="sub" style="font-size:13px">وصلت لأقصى عدد محافظ (5).</p>'}
  <p class="msg">${esc(S.wmsg)}</p></section>
  <section><p class="eyebrow">المحفظة المفتوحة: ${esc(curName())}</p><h2>إدارة المحفظة دي</h2>
  <label for="wrn">اسم المحفظة</label><input id="wrn" type="text" maxlength="20" value="${esc(curName())}"><button class="btn sec" id="wren" type="button">حفظ الاسم</button>
  ${rb ? (S.wst.undo ? `<div class="warn"><b>المحفظة فيها بيانات دلوقتي (${cnt(S.store)})</b><br>اختار: ندمج الحركات الجديدة مع القديمة المحفوظة (الأهداف والديون والجمعيات والميزانية والدخل بترجع زي القديم)، أو نستبدل كل حاجة بالقديم (الجديد هيتحفظ كنسخة أمان تقدر ترجعله). النسخة المحفوظة بتاريخ ${new Date(JSON.parse(rb).at).toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })} وبتتحفظ على الجهاز ده بس.<div class="srow2"><button class="btn" id="wundom" type="button">ارجّع القديم وخلّي الجديد كمان</button><button class="btn sec" id="wundor" type="button">استبدل بالقديم</button><button class="btn ghost" id="wundox" type="button">إلغاء</button></div></div>` : '<button class="btn sec" id="wundo" type="button">رجّع آخر مسح للمحفظة دي (نسخة أمان على الجهاز ده)</button>') : ''}
  ${S.wst.rst ? `<div class="warn"><b>تمسح كل بيانات «${esc(curName())}»؟</b><br>هتتمسح ${cnt(S.store)} وكل الأهداف والجمعيات والديون اللي فيها وتبدأ من الصفر. المحافظ التانية مش هتتأثر. تقدر ترجّعها بعد كده من زر «رجّع آخر مسح» على الجهاز ده.<div class="srow2"><button class="btn" id="wrst2" type="button" style="background:#b3402f;color:#fff">أيوه، امسح وابدأ من جديد</button><button class="btn ghost" id="wrstx" type="button">لأ، سيبها</button></div></div>` : '<button class="btn ghost" id="wrst" type="button">مسح المحفظة والبدء من جديد</button>'}
  ${S.aw !== 'main' ? (S.wst.del ? `<div class="warn"><b>تحذف محفظة «${esc(curName())}» نهائياً؟</b><div class="srow2"><button class="btn" id="wdel2" type="button" style="background:#b3402f;color:#fff">أيوه، احذفها</button><button class="btn ghost" id="wdelx" type="button">لأ</button></div></div>` : '<button class="btn ghost" id="wdel" type="button">حذف المحفظة دي</button>') : ''}
  </section>`);
  document.querySelectorAll('[data-wsel]').forEach((b) => b.onclick = () => { switchW(b.dataset.wsel); S.wmsg = ''; applyRecurring(); location.hash = '#home'; render(); });
  if ($('#wadd')) $('#wadd').onclick = () => {
    if (subOn() && pfOn('wallets') && !featOk('wallets')) { openPro(); return; }
    const n = $('#wnn').value.trim().slice(0, 20); if (!n) { S.wmsg = 'اكتب اسم المحفظة.'; return render(); }
    const id = 'w' + Date.now().toString(36); S.wl.x.push({ id, n, d: { ...EMPTY(), th: S.mainStore.th }, o: Date.now() }); switchW(id); S.wmsg = 'اتعملت محفظة «' + n + '» وفتحتها ✓'; commit(['w:' + id]);
  };
  $('#wren').onclick = () => {
    const n = $('#wrn').value.trim().slice(0, 20); if (!n) { S.wmsg = 'اكتب اسم.'; return render(); }
    if (S.aw === 'main') S.wl.n = n; else S.wl.x.find((w) => w.id === S.aw).n = n; S.wmsg = 'اتحفظ الاسم ✓'; commit([S.aw === 'main' ? 'meta' : 'w:' + S.aw]);
  };
  if ($('#wrst')) $('#wrst').onclick = () => { S.wst.rst = true; S.wst.del = false; render(); };
  if ($('#wrstx')) $('#wrstx').onclick = () => { S.wst.rst = false; render(); };
  if ($('#wrst2')) $('#wrst2').onclick = async () => {
    const key = rbKey(), val = JSON.stringify({ at: Date.now(), n: curName(), d: S.store });
    let okS = false; try { localStorage.setItem(key, val); okS = localStorage.getItem(key) === val; } catch (e) {}
    S.wst.rst = false;
    if (!okS) { S.wmsg = 'مقدرتش أحفظ نسخة أمان على جهازك، فمسحتش حاجة. انسخ نسخة احتياطية من «الضبط» الأول وجرّب تاني.'; return render(); }
    S.wmsg = 'اتمسحت المحفظة وبدأت من جديد ✓ (نسخة الأمان محفوظة على الجهاز ده)'; save({ ...EMPTY(), th: S.store.th });
  };
  if ($('#wundo')) $('#wundo').onclick = () => {
    let p = null; try { p = JSON.parse(rb); clean(p.d); } catch (e) { S.wmsg = 'مقدرتش أقرأ نسخة الأمان.'; return render(); }
    if (hasData(S.store)) { S.wst.undo = true; return render(); }
    doRestore('replace', p);
  };
  if ($('#wundox')) $('#wundox').onclick = () => { S.wst.undo = false; render(); };
  if ($('#wundom')) $('#wundom').onclick = () => doRestore('merge', JSON.parse(rb));
  if ($('#wundor')) $('#wundor').onclick = () => doRestore('replace', JSON.parse(rb));
  if ($('#wdel')) $('#wdel').onclick = () => { S.wst.del = true; S.wst.rst = false; render(); };
  if ($('#wdelx')) $('#wdelx').onclick = () => { S.wst.del = false; render(); };
  if ($('#wdel2')) $('#wdel2').onclick = () => { const id = S.aw; S.wl.x = S.wl.x.filter((w) => w.id !== id); switchW('main'); S.wmsg = 'اتحذفت المحفظة ✓'; commit(['x:' + id]); };
}

export function reportsView() {
  if (S.rtab === 'moves') { logView(segHtml()); bindSeg(); return; }
  if (S.rtab === 'month') { const teaser = subOn() && pfOn('reports') && !featOk('reports'); shell(segHtml() + (teaser ? teaserHtml() : monthReport())); bindSeg(); if (!teaser) { bindMonth(); $('#pdf').onclick = () => { if (subOn() && pfOn('pdf') && !featOk('pdf')) { openPro(); return; } window.print(); }; $('#csv').onclick = exportMonthCsv; $('#csvall').onclick = exportAllCsv; } const rw = $('#rwad'); if (rw) rw.onclick = () => watchAd('reports'); return; }
  const s = stats(S.viewMonth), isNow = S.viewMonth === S.THIS;
  const last = isNow ? S.now.getDate() : new Date(+S.viewMonth.slice(0, 4), +S.viewMonth.slice(5), 0).getDate();
  let run = 0; const pts = Array.from({ length: last }, (_, k) => { run += s.outs.filter((x) => x.d === k + 1 && x.c !== 'save').reduce((t, x) => t + x.a, 0); return { y: run }; });
  const limit = s.total * (100 - S.store.sp) / 100;
  const cats = CATS.filter((c) => c.v !== 'save').map((c) => ({ l: c.l, v: s.outs.filter((x) => x.c === c.v).reduce((t, x) => t + x.a, 0) })).filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  const tot = s.spent + s.sv;
  const parts = tot > 0 ? [['ضروريات', s.bucket('need'), '#6f5f62'], ['رغبات', s.bucket('want'), '#a99b99'], ['ادخار', s.bucket('save'), '#73a89a']] : [];
  const months = Array.from(new Set(S.store.e.map((x) => x.m))).sort().slice(-6).map((m) => ({ l: mname(m), v: stats(m).spent }));
  shell(`${segHtml()}<section><p class="eyebrow">اختار الشهر</p><h2>التقارير</h2>${monthPicker()}<p class="sub">${mname(S.viewMonth)}</p></section>
  ${s.outs.length === 0 ? '<div class="warn"><b>لسه مفيش مصاريف</b><br>سجّل أول واحد وهتظهر الرسوم هنا.</div>' : `
  ${pts.length >= 2 ? `<section><p class="eyebrow">تراكمي</p><h2>مصروفك يوم بيوم</h2><div class="card">${lineSvg(pts, limit)}</div>${limit > 0 ? `<p class="sub" style="font-size:13px">الخط الأحمر هو حد المصروف بعد استقطاع هدف الادخار.</p>` : ''}</section>` : ''}
  ${parts.length ? `<section><p class="eyebrow">النسب الفعلية</p><h2>توزيع فلوسك</h2><div class="card"><div class="bar">${parts.map(([l, v, c]) => `<i style="width:${v / tot * 100}%;background:${c}"></i>`).join('')}</div><div class="legend">${parts.map(([l, v, c]) => `<span style="--c:${c}">${l} ${Math.round(v / tot * 100)}٪</span>`).join('')}</div></div></section>` : ''}
  ${cats.length ? `<section><p class="eyebrow">راح فين</p><h2>حسب التصنيف</h2><div class="card">${hbars(cats)}</div></section>` : ''}`}
  ${months.length >= 2 ? `<section><p class="eyebrow">مقارنة</p><h2>الشهور</h2><div class="card">${hbars(months)}</div></section>` : ''}${s.outs.length ? `<section><p class="eyebrow">جاهز للمشاركة</p><h2>تقرير الأسبوع</h2><p class="sub" style="font-size:13px">صورة فيها مصروف الأسبوع، أعلى تصنيف، أكبر يوم، والمقارنة بالأسبوع اللي فات. تبعتها على واتساب أو الستوري.</p><button class="btn" id="shrpt" type="button" style="width:100%;min-height:48px;border-radius:12px">شارك تقريرك</button></section>` : ''}`);
  bindMonth(); bindSeg(); { const sw = $('#shrpt'); if (sw) sw.onclick = shareWeeklyReport; }
}
