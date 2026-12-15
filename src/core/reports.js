// The reports screens and the CSV/PDF exports, the wallet switch, the log view, and the month report.
import { S, EMPTY } from '../state.js';
import { isShV, debtRem, dcatL, debtPaid, nextLine, histHtml, dcPick, DTYPES, shBox, TODAY, catOk, dcats, DLEG, gmAddForm, dformFields, gmCards, inSharesHtml, bindGm, bindShare, loadInShares, loadOwnShareData, shItem, shMakeCode, payLink, dparse, dFormSnap, dFormRestore, dplan, autoEnd, dlab, ymd, emptyCard, isGmE, roHtml } from './entries.js';
import { $, subOn, pfOn, featOk, openPro, clean, curName, awKey, refreshClock, acc, catLabel, CATS, subList, rowIc, hlQ, rowT, subOf, incSrc, PRESETS, teaserHtml, watchAd, auth, stopSubs, stopEnts } from './config.js';
import { ic, dfld, srcPick, defSrc, save, toast, srcWarn, qsCreate, dpld, nid, stats, reservedNow, drawSheet, ensureSrcInit, srcBal, fmtS, FTYPE, srcTotal, applyRecurring, commit, budgetRows, goalSaved, goalNote } from './actions.js';
import { esc, fmt, num, digits, mkey, mname, bigAmt, BIG_MSG } from '../lib/format.js';
import { XH, FXH, render, SIGNIN_FLAG } from './render.js';
import { shell, chipsHtml, guessCat, monthPicker, bindMonth, shareWeek } from './ui-shell.js';
import { DCSS } from '../lib/sheet-css.js';
import { getDocs, query, collection, where, deleteDoc, doc, deleteUser, reauthenticateWithCredential, reauthenticateWithPopup, EmailAuthProvider, GoogleAuthProvider } from '../firebase.js';
export const shSel = () => { const b = document.querySelector('[data-shv].on'); return b ? b.dataset.shv === '1' : isShV(); };

export function wlMoney() { const s = stats(S.THIS); return s.left - reservedNow(); }

export function wlAvail() { const m = wlMoney(); return S.store.wl.filter((x) => !x.got && x.a <= m); }

export function wlAlert() {
  const av = wlAvail(); if (!av.length) return '';
  return `<div class="warn"><b>تقدر تشتري ${esc(av[0].n)}</b><br>معاك ${fmt(wlMoney())} بعد حجز الأقساط الجاية، وسعره ${fmt(av[0].a)}.${av.length > 1 ? ' وفيه ' + (av.length - 1) + ' حاجة كمان في القايمة.' : ''} <a href="#wish">افتح القايمة</a></div>`;
}

export const hasData = (d) => d.e.length || d.rc.length || d.gl.length || d.db.length || d.gm.length || (d.wl || []).length || d.qk.length || d.inc > 0 || Object.keys(d.bg || {}).length;

export function doRestore(mode, p) {
  const snap = clean(p.d), cur = S.store, key = rbKey(), had = hasData(cur); let next = snap;
  let mergeConf = 0;
  if (mode === 'merge') { const sig = (x) => [(x.src || x.i), x.m, x.d, x.a, x.k, x.c, x.n || '', x.r || '', x.g || '', x.s || ''].join('|'); const seen = new Set(snap.e.map(sig)); const used = new Set(snap.e.map((x) => x.i)); let nx = Math.max(snap.nx, ...snap.e.map((x) => +x.i + 1), ...cur.e.map((x) => +x.i + 1)); const add = []; for (const x of cur.e) { if (seen.has(sig(x))) continue; if (snap.e.some((y) => y.i === x.i && y.m === x.m)) mergeConf++; const clash = used.has(x.i); const id = clash ? nx++ : x.i; used.add(id); add.push(clash ? { ...x, i: id, src: x.src || x.i } : { ...x, i: id }); } next = { ...snap, e: [...snap.e, ...add], nx }; }
  S.wst.undo = false; S.wmsg = mode === 'merge' ? ('اترجعت البيانات القديمة وضفنا عليها الحركات الجديدة ✓' + (mergeConf ? ' · فيه ' + mergeConf + ' حركة رقمها متكرر في النسخة القديمة بس تفاصيلها مختلفة — سيبتهم الاتنين عشان مفيش حذف، راجعهم في السجل.' : '')) : 'اترجعت البيانات القديمة ✓';
  save(next).then((ok) => { if (!ok) return; try { if (had) localStorage.setItem(key, JSON.stringify({ at: Date.now(), n: curName(), d: cur })); else localStorage.removeItem(key); } catch (e) {} });
}

export const rbKey = () => 'fulusi.rb.' + (S.user ? S.user.uid : '') + '.' + S.aw;

export function switchW(id) {
  S.aw = id; try { localStorage.setItem(awKey(S.user.uid), id); } catch (e) {}
  S.store = id === 'main' ? S.mainStore : S.wl.x.find((w) => w.id === id).d; S.viewMonth = S.THIS; S.wst = { del: false, rst: false, undo: false };
}

export function dayHead(x, list) {
  const i = list.indexOf(x); if (i > 0 && list[i - 1].d === x.d && list[i - 1].m === x.m) return '';
  const tot = list.filter((y) => y.d === x.d && y.m === x.m && y.k === 'o' && y.c !== 'save').reduce((t, y) => t + y.a, 0);
  const isThis = S.viewMonth === S.THIS; const td = S.now.getDate();
  const nm = isThis && x.d === td ? 'النهارده' : isThis && x.d === td - 1 ? 'امبارح' : 'يوم ' + x.d + (x.m !== S.viewMonth ? ' ' + mname(x.m) : '');
  return '<div class="dayh"><b>' + nm + '</b><span>' + (tot > 0 ? 'صرف ' + fmt(tot) : '') + '</span></div>';
}

export const lfHtml = () => `<style>.lfrow{display:flex;gap:8px;margin:10px 0 6px;align-items:stretch}.lfrow input{flex:1;min-width:0;width:auto;margin:0}.lfbtn{white-space:nowrap;display:inline-flex;align-items:center;gap:6px;min-height:46px}.lfbtn .ic{width:16px;height:16px}.lfbtn.on{border-color:var(--acc,#5fbfa8);color:var(--acc,#5fbfa8)}.hl{background:color-mix(in srgb,#5fbfa8 38%,transparent);color:inherit;border-radius:3px;padding:0 1px}</style><div class="lfrow"><input id="lq" type="text" placeholder="ابحث بالاسم أو المبلغ (بيعمل في كل الأشهر)" value="${esc(S.lq)}"><button type="button" class="btn sec lfbtn ${S.lc !== 'all' ? 'on' : ''}" id="lfb">${ic('sliders')}<span>${S.lc === 'all' ? 'كل الفئات' : S.lc === 'inc' ? 'دخل' : catLabel(S.lc)}</span></button></div>${S.lfOpen ? `<div class="chips" data-chips="lc">${[['all', 'الكل'], ...CATS.map((c) => [c.v, c.l]), ['inc', 'دخل']].map(([v, l]) => `<button type="button" class="chip ${v === S.lc ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>` : ''}`;

export function logView(pre = '') {
  const s = stats(S.viewMonth);
  const q = S.lq.trim();
  let list = (q ? [...S.store.e] : [...s.mine]).filter((x) => (S.lc === 'all' || (S.lc === 'inc' ? x.k === 'i' : (x.k === 'o' && x.c === S.lc))) && (!q || ((x.n || '') + ' ' + (x.nt || '') + ' ' + catLabel(x.c) + ' ' + x.a).includes(q))).sort((a, b) => b.m.localeCompare(a.m) || b.d - a.d || b.i - a.i);
  S.lfRows = list;
  shell(pre + `<section><p class="eyebrow">${mname(S.viewMonth)}</p><h2>كل حركاتك</h2>${monthPicker()}${lfHtml()}
  ${list.length === 0 ? '<p class="sub">' + (q || S.lc !== 'all' ? 'مفيش نتايج مطابقة — جرّب كلمة تانية أو فلتر مختلف.' : 'مفيش حركات في الشهر ده.') + '</p>' : list.map((x) => S.edId === x.i ? `<div class="card edit">${FXH('تعديل حركة')}<label for="eda">المبلغ (جنيه)</label><input id="eda" type="text" inputmode="decimal" value="${x.a}"><label for="edn">الملاحظة (اختياري)</label><input id="edn" type="text" maxlength="30" value="${esc(isGmE(x) ? (x.nt || '') : (x.n || ''))}"><label for="edm">التاريخ (غيّره لو الحركة في شهر تاني)</label><input id="edm" type="date" min="2020-01-01" max="${new Date().getFullYear() + 1}-12-31" value="${x.m}-${String(x.d).padStart(2, '0')}">${x.c === 'save' && S.store.gl.length ? `<label for="edg">الهدف</label><select id="edg"><option value="0"${x.g ? '' : ' selected'}>بدون هدف</option>${S.store.gl.map((g) => `<option value="${g.i}"${x.g === g.i ? ' selected' : ''}>${esc(g.n)}</option>`).join('')}</select>` : ''}${x.k === 'i' && (S.store.ic || []).length ? `<label for="edic">مصدر الدخل</label><select id="edic"><option value="in">بدون</option>${S.store.ic.map((i) => `<option value="${i.v}" ${i.v === x.c ? 'selected' : ''}>${esc(i.l)}</option>`).join('')}</select>` : ''}${x.k === 'o' ? `<label for="edc">التصنيف</label><select id="edc">${CATS.map((c) => `<option value="${c.v}" ${c.v === x.c ? 'selected' : ''}>${c.l}</option>`).join('')}</select>${subList(x.c).length ? `<label for="eds">الفرع</label><select id="eds"><option value="0">بدون فرع</option>${subList(x.c).map((b) => `<option value="${b.i}" ${b.i === x.s ? 'selected' : ''}>${esc(b.l)}</option>`).join('')}</select>` : ''}${S.store.fa.length ? `<label for="edf">الحساب (لو دفعت من حساب تاني)</label><select id="edf">${S.store.fa.map((f) => `<option value="${f.i}"${f.i === (x.fa || 0) ? ' selected' : ''}>${esc(f.n)}</option>`).join('')}<option value="0"${x.fa ? '' : ' selected'}>بدون حساب</option></select>` : ''}` : ''}<p class="msg">${esc(S.edErr)}</p><div class="srow2"><button class="btn" id="edsv" type="button">حفظ التعديل</button><button class="btn ghost" id="edcx" type="button">إلغاء</button></div></div>` : `${dayHead(x, list)}<div class="row lrow ${S.rowOpen === x.i || S.delId === x.i ? 'open' : ''}" data-open="${x.i}"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${q ? hlQ(rowT(x), q) : rowT(x)}</b></div></div><div style="text-align:end"><b class="${x.k === 'i' ? 'ok' : ''}">${x.k === 'i' ? '+' : '-'}${fmt(x.a)}</b>${S.rowOpen === x.i || S.delId === x.i ? `<div class="lact"><button class="btn ghost" data-ed="${x.i}" type="button">تعديل</button> <button class="btn ghost" data-del="${x.i}" type="button">${S.delId === x.i ? 'تأكيد الحذف' : 'حذف'}</button></div>` : ''}</div></div>`).join('')}
  ${(q || S.lc !== 'all') && list.length ? '<button type="button" class="btn ghost" id="lfx" style="min-height:38px;font-size:13px;margin-bottom:6px">تحميل النتايج Excel (CSV)</button>' : ''}${list.length ? `<p class="sub" style="font-size:13px">${list.length === 1 ? 'حركة واحدة' : list.length === 2 ? 'حركتين' : list.length <= 10 ? list.length + ' حركات' : list.length + ' حركة'}${q ? ' في نتايج البحث' : ' في الشهر ده'}.</p>` : ''}</section>`);
  bindMonth();
  const qEl = $('#lq');
  if (qEl) qEl.oninput = () => { const pos = qEl.selectionStart; S.lq = qEl.value; render(); const nq = $('#lq'); if (nq) { nq.focus(); try { nq.setSelectionRange(pos, pos); } catch (e) {} } };
  const lfBtn = $('#lfb'); if (lfBtn) lfBtn.onclick = () => { S.lfOpen = !S.lfOpen; render(); };
  const fxBtn = $('#lfx'); if (fxBtn) fxBtn.onclick = exportFilteredCsv;
  document.querySelectorAll('[data-chips=lc] .chip').forEach((b) => b.onclick = () => { S.lc = b.dataset.v; S.lfOpen = false; render(); });
  document.querySelectorAll('[data-open]').forEach((r) => r.onclick = (ev) => { if (ev.target.closest('button')) return; const id = +r.dataset.open; S.rowOpen = S.rowOpen === id ? null : id; S.delId = null; render(); });
  document.querySelectorAll('[data-ed]').forEach((b) => b.onclick = () => { S.edId = +b.dataset.ed; S.edErr = ''; S.delId = null; S.rowOpen = null; render(); });
  if ($('#edcx')) $('#edcx').onclick = () => { S.edId = null; render(); };
  if ($('#edsv')) $('#edsv').onclick = () => {
    if (bigAmt($('#eda').value)) { S.edErr = BIG_MSG; return render(); } const a = num($('#eda').value), dv = $('#edm').value; if (!a) { S.edErr = 'اكتب مبلغ صحيح.'; return render(); } if (!dparse(dv)) { S.edErr = 'اكتب تاريخ صحيح.'; return render(); } const d = +dv.slice(8, 10), m2 = dv.slice(0, 7);
    const id = S.edId, n = $('#edn').value.trim().slice(0, 30), c = $('#edc') ? $('#edc').value : ($('#edic') ? $('#edic').value : null); S.edId = null;
    const gsel = $('#edg') ? +$('#edg').value : null;
    const fsel = $('#edf') ? +$('#edf').value : null;
    if (m2 !== S.viewMonth) toast('اتنقلت لشهر ' + mname(m2)); save({ ...S.store, e: S.store.e.map((x) => { if (x.i !== id) return x; const y = isGmE(x) ? { ...x, a, d, m: m2, c: c || x.c } : { ...x, a, d, m: m2, n, c: c || x.c }; if (isGmE(x)) { if (n) y.nt = n; else delete y.nt; } if (gsel !== null) { if (gsel) y.g = gsel; else delete y.g; }
      if (fsel !== null && !isGmE(x)) { if (fsel) y.fa = fsel; else delete y.fa; } const sv = $('#eds') ? +$('#eds').value : x.s; if (y.c !== x.c || !sv) delete y.s; else y.s = sv; return y; }) });
  };
  document.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { const id = +b.dataset.del; if (S.delId === id) { S.delId = null; save({ ...S.store, e: S.store.e.filter((x) => x.i !== id) }); } else { S.delId = id; render(); } });
}

// The cumulative day-by-day line. RTL: day 1 sits at the right edge and the days advance
// leftwards. The numbers are the point of the drawing: a value scale down the side, a tick
// under every few days, and the total at the end of the line — so it reads without guessing.
// Colours come from the theme through svg.chart in style.css, so the chart is readable in
// the dark theme too.
export function lineSvg(pts, limit) {
  const W = 340, H = 200, L = 46, p = 22, pb = 30, pt = 14;
  const max = Math.max(limit, ...pts.map((q) => q.y), 10) * 1.1;
  const X = (i) => L + (W - p - L) * (pts.length === 1 ? 0 : 1 - i / (pts.length - 1)), Y = (v) => H - pb - (H - pb - pt) * v / max;
  const path = pts.map((q, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(q.y).toFixed(1)).join(' ');
  // Axis numbers stay short enough to sit in the gutter: 900, 1.5 ألف.
  const ax = (v) => v >= 1000 ? String(Math.round(v / 100) / 10).replace(/\.0$/, '') + ' ألف' : String(Math.round(v));
  const grid = [0.5, 1].map((f) => { const y = Y(max * f); return `<line class="cg" x1="${L}" x2="${W - p}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke-dasharray="2 4"/><text x="${L - 6}" y="${(y - 4).toFixed(1)}" class="cl" font-size="11" text-anchor="end">${ax(max * f)}</text>`; }).join('');
  // The threshold label sits clear of its dashed line, with a halo of the card colour so the
  // dashes never run through the letters.
  const limY = Y(limit), limTY = limY - 9;
  const lim = limit > 0 ? `<line class="clm" x1="${L}" x2="${W - p}" y1="${limY.toFixed(1)}" y2="${limY.toFixed(1)}" stroke-dasharray="4 4"/><text x="${W - p}" y="${limTY.toFixed(1)}" class="clmt" font-size="12" text-anchor="end">الحد ${fmt(limit)}</text>` : '';
  // A tick under every few days, on the same line as the two end labels.
  const step = Math.max(1, Math.ceil(pts.length / 5));
  const ticks = pts.map((q, i) => i).filter((i) => i > 0 && i < pts.length - 1 && i % step === 0)
    .map((i) => `<line class="ct" x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${H - pb}" y2="${H - pb + 4}"/><text x="${X(i).toFixed(1)}" y="${H - 14}" class="cl" font-size="11" text-anchor="middle">${i + 1}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="المصروف المتراكم يوم بيوم">${grid}<line class="cb" x1="${L}" x2="${W - p}" y1="${H - pb}" y2="${H - pb}"/>${lim}${ticks}<path d="${path}" class="cp"/><text x="${W - p}" y="${H - 14}" class="ce" font-size="13" text-anchor="end">يوم 1</text><text x="${L}" y="${H - 14}" class="ce" font-size="13">يوم ${pts.length}</text><text x="${X(pts.length - 1)}" y="${Y(pts[pts.length - 1].y) - 6}" class="cv" font-size="13">${fmt(pts[pts.length - 1].y)}</text></svg>`;
}

// Each bar carries its amount and its share of the whole, so the length is a number too.
export const hbars = (rows) => { const mx = Math.max(...rows.map((r) => r.v), 1), tot = rows.reduce((t, r) => t + r.v, 0); return rows.map((r) => `<div class="hb"><div class="t"><span>${esc(r.l)}</span><b>${fmt(r.v)}${tot > 0 ? '<small class="hbp">' + Math.round(r.v / tot * 100) + '٪</small>' : ''}</b></div><div class="b"><i style="width:${Math.max(3, r.v / mx * 100)}%"></i></div></div>`).join(''); };

export const segHtml = () => `<div class="seg" style="margin-top:14px">${[['moves', 'الحركات'], ['charts', 'الرسوم'], ['month', 'تقرير الشهر']].map(([v, l]) => `<button type="button" class="${S.rtab === v ? 'on' : ''}" data-rt="${v}">${l}</button>`).join('')}</div>`;

export const bindSeg = () => document.querySelectorAll('[data-rt]').forEach((b) => b.onclick = () => { S.rtab = b.dataset.rt; render(); });

// The CSV has its own التصنيف column, so the statement column must not repeat the
// category. It carries only what the row itself says: the income source, the
// sub-category, and the note. Plain text, not HTML-escaped: this goes into a
// spreadsheet, not into the page.
export const csvStatement = (x) => {
  const out = [];
  if (x.k === 'i') { const s = incSrc(x); if (s) out.push(String(s.l)); }
  else { const b = subOf(x); if (b) out.push(String(b.l)); }
  if (x.n) out.push(String(x.n));
  if (x.nt) out.push(String(x.nt));
  return out.join(' · ');
};

export function exportMonthCsv() {
  const s = stats(S.viewMonth);
  const rows = [['التاريخ', 'النوع', 'التصنيف', 'البيان', 'المبلغ', 'المحفظة']];
  s.mine.slice().sort((a, b) => a.d - b.d || a.i - b.i).forEach((x) => rows.push([S.viewMonth + '-' + String(x.d).padStart(2, '0'), x.k === 'i' ? 'دخل' : 'مصروف', catLabel(x.c), csvStatement(x), x.a, curName()]));
  rows.push([], ['المصروف', '', '', '', s.spent, ''], ['الادخار', '', '', '', s.sv, ''], ['نتيجة الشهور اللي فاتت', '', '', '', s.open, ''], ['فلوسك في المحافظ', '', '', '', srcTotal(), ''], ['المتبقي', '', '', '', s.left, '']);
  const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'fulusi-' + S.viewMonth + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function exportAllCsv() {
  const rows = [['التاريخ', 'النوع', 'التصنيف', 'البيان', 'المبلغ', 'المحفظة']];
  [...S.store.e].sort((a, b) => a.m.localeCompare(b.m) || a.d - b.d || a.i - b.i).forEach((x) => rows.push([x.m + '-' + String(x.d).padStart(2, '0'), x.k === 'i' ? 'دخل' : 'مصروف', catLabel(x.c), csvStatement(x), x.a, curName()]));
  const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'fulusi-all.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function exportFilteredCsv() {
  const rows = [['التاريخ', 'النوع', 'التصنيف', 'البيان', 'المبلغ', 'المحفظة']];
  S.lfRows.forEach((x) => rows.push([x.m + '-' + String(x.d).padStart(2, '0'), x.k === 'i' ? 'دخل' : 'مصروف', catLabel(x.c), csvStatement(x), x.a, curName()]));
  const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'fulusi-search.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function monthReport() {
  const s = stats(S.viewMonth), y = +S.viewMonth.slice(0, 4), mo = +S.viewMonth.slice(5);
  const pk = mkey(new Date(y, mo - 2, 1)), ps = stats(pk);
  const dim = new Date(y, mo, 0).getDate(), days = S.viewMonth === S.THIS ? S.now.getDate() : dim;
  const diff = ps.spent > 0 ? Math.round((s.spent - ps.spent) / ps.spent * 100) : null;
  const cats = CATS.filter((c) => c.v !== 'save').map((c) => ({ c: c.v, l: c.l, v: s.byCat(c.v) })).filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  const big = s.outs.filter((x) => x.c !== 'save').sort((a, b) => b.a - a.a).slice(0, 3);
  const cdiff = CATS.filter((c) => c.v !== 'save').map((c) => ({ l: c.l, d: s.byCat(c.v) - ps.byCat(c.v) })).filter((x) => x.d !== 0).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
  const br = budgetRows(S.viewMonth), left = s.left;
  return `<div class="report"><section><p class="eyebrow">تقرير شهري</p><h2>${mname(S.viewMonth)}</h2>${monthPicker()}</section>
  ${s.mine.length === 0 && !S.store.inc ? '<div class="warn">مفيش بيانات للشهر ده.</div>' : `
  ${roHtml(s)}
  <div class="card"><div class="facts"><div><span>إجمالي الدخل</span><b>${fmt(s.total)}</b></div><div><span>المصروف</span><b>${fmt(s.spent)}</b></div><div><span>الادخار</span><b>${fmt(s.sv)}</b></div><div><span>المتبقي</span><b class="${left < 0 ? 'bad' : 'ok'}">${fmt(left)}</b></div><div><span>متوسط المصروف في اليوم</span><b>${fmt(s.spent / Math.max(1, days))}</b></div><div><span>عدد الحركات</span><b>${s.mine.length}</b></div></div>
  <p class="sub">${diff === null ? 'مفيش شهر قبله للمقارنة.' : diff > 0 ? 'صرفت أكتر من الشهر اللي فات بـ ' + diff + '٪ (' + fmt(s.spent - ps.spent) + ').' : diff < 0 ? 'صرفت أقل من الشهر اللي فات بـ ' + (-diff) + '٪ (' + fmt(ps.spent - s.spent) + ').' : 'نفس مصروف الشهر اللي فات.'}</p></div>
  ${ps.spent > 0 && cdiff.length ? `<section><h2>التغيّر عن الشهر اللي فات</h2><div class="card">${cdiff.map((x) => `<div class="row"><span>${esc(x.l)}</span><b class="${x.d > 0 ? 'bad' : 'ok'}">${x.d > 0 ? 'زيادة ' : 'أقل بـ '}${fmt(Math.abs(x.d))}</b></div>`).join('')}</div></section>` : ''}
  ${cats.length ? `<section><h2>راح فين</h2><div class="card">${hbars(cats)}</div></section>` : ''}
  ${(() => { const bm = {}; s.outs.filter((x) => x.c !== 'save' && subOf(x)).forEach((x) => { bm[x.s] = (bm[x.s] || 0) + x.a; }); const rows = Object.keys(bm).map((k) => ({ b: S.store.sc.concat(Object.keys(PRESETS).flatMap(subList)).find((b) => b.i === +k), v: bm[k] })).filter((r) => r.b).sort((p, q) => q.v - p.v); return rows.length ? `<section><h2>الفروع</h2>${rows.map((r) => `<div class="row"><div class="ri"><span class="ico">${ic(r.b.g || r.b.c)}</span><div><b>${esc(r.b.l)}</b><small>${esc(catLabel(r.b.c))}${S.store.sbg[r.b.i] ? ' · من ' + fmt(S.store.sbg[r.b.i]) + ' (' + Math.round(r.v / S.store.sbg[r.b.i] * 100) + '٪)' : ''}</small></div></div><b>${fmt(r.v)}</b></div>`).join('')}</section>` : ''; })()}
  ${big.length ? `<section><h2>أكبر مصاريف</h2>${big.map((x) => `<div class="row"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${rowT(x)}</b><small>يوم ${x.d}</small></div></div><b>${fmt(x.a)}</b></div>`).join('')}</section>` : ''}
  ${br.length ? `<section><h2>الميزانية</h2>${br.map((x) => `<div class="row"><div><b>${esc(x.l)}</b><small>${fmt(x.used)} من ${fmt(x.lim)}</small></div><span class="${x.pct > 100 ? 'bad' : 'ok'}">${x.pct > 100 ? 'عدّيت بـ ' + fmt(x.used - x.lim) : 'باقي ' + fmt(x.lim - x.used)}</span></div>`).join('')}</section>` : ''}
  ${S.store.gl.length ? `<section><h2>أهداف الادخار</h2>${S.store.gl.map((g, ix) => { const sv = goalSaved(g, ix); return `<div class="row"><div><b>${esc(g.n)}</b><small>${fmt(sv)} من ${fmt(g.t)}${g.d && sv < g.t ? ' · ' + goalNote(g, sv) : ''}</small></div><b>${Math.min(100, Math.round(sv / g.t * 100))}٪</b></div>`; }).join('')}</section>` : ''}
  ${S.store.db.length ? `<section><h2>الديون</h2>${S.store.db.map((x) => `<div class="row"><div><b>${esc(x.p)}</b><small>${x.w === 'me' ? 'عليك' : 'ليك'} · الإجمالي ${fmt(x.t)}</small></div><b class="${x.w === 'me' ? 'bad' : 'ok'}">باقي ${fmt(debtRem(x))}</b></div>`).join('')}</section>` : ''}`}
  <div class="noprint"${S.store.e.some((x) => x.m === S.viewMonth) ? '' : ' hidden'}><button class="btn" id="pdf" type="button">${ic('print')} حفظ كـ PDF / طباعة</button><button class="btn sec" id="csv" type="button">تحميل الشهر Excel (CSV)</button><button class="btn sec" id="csvall" type="button">تحميل كل الأشهر Excel (CSV)</button><p class="sub" style="font-size:13px">هيفتح نافذة الطباعة، اختار «حفظ كـ PDF». ملف Excel بينزل بكل حركات الشهر.</p></div></div>`;
}

// Deleting an account runs in a fixed order so it can never end the old way: data gone, account
// still there, nobody told. (1) The Auth account is proved deletable with a fresh sign-in (the
// password, or the Google popup); nothing is touched before that answers. (2) Every document the
// account owns is deleted, and one failure stops the whole thing while the account still exists.
// (3) Only then is the Auth account deleted, retried, so a dropped connection at the last call
// does not leave the account behind. Every ending tells the user which of the two happened.
export const DEL_WORD = 'احذف';
// The account was not deleted because a document delete failed partway. Says so plainly instead
// of claiming nothing happened.
export const DEL_PART = 'ممسحناش حسابك. في جزء من بياناتك اتمسح وجزء لأ — جرّب تاني بعد شوية وهنكمّل من حيث ما وقفنا.';

export const authUser = () => (auth && auth.currentUser) || S.user || null;

export const accProv = () => {
  const u = authUser() || S.user || {};
  const ids = ((u && u.providerData) || []).map((p) => p.providerId);
  if (ids.includes('password')) return 'password';
  if (ids.includes('google.com')) return 'google';
  return (u && u.email) ? 'password' : 'google';
};

// Every message here says the same second sentence, because in every one of these cases the
// user's data is untouched: the delete stopped before it touched anything.
export const delErr = (e) => {
  const c = (e && (e.code || e.message)) || '';
  if (/wrong-password|invalid-credential|invalid-login|user-mismatch|credential-too-old/.test(c)) return 'الباسورد غلط. ممسحناش أي حاجة.';
  if (/too-many/.test(c)) return 'محاولات كتير، استنى شوية وجرّب تاني. ممسحناش أي حاجة.';
  if (/popup-closed|cancelled-popup|popup-blocked/.test(c)) return 'قفلت نافذة جوجل قبل التأكيد. ممسحناش أي حاجة.';
  if (/network|offline|unavailable|timeout/.test(c)) return 'النت مش مظبوط. ممسحناش أي حاجة، جرّب تاني.';
  return 'مقدرناش نتأكد إنه حسابك' + (c ? ' (' + c + ')' : '') + '. ممسحناش أي حاجة.';
};

export function accDelHtml() {
  const s = S.adel.s, em = (S.user && S.user.email) || '', busy = !!S.adel.busy;
  const pwRow = accProv() === 'password'
    ? `<label for="adelpw">باسورد حسابك (للتأكيد)</label><input id="adelpw" type="password" dir="ltr" autocomplete="current-password"${busy ? ' disabled' : ''}>`
    : `<p class="sub" style="font-size:13px">هنفتحلك نافذة جوجل مرة واحدة تتأكد منها إنه حسابك، وبعدها نمسح كل حاجة.</p>`;
  return `<section class="adel"><p class="eyebrow">حسابك</p><h2>حذف الحساب</h2>` + (s === 0
    ? `<p class="sub" style="font-size:13px">بيمسح حسابك وبيانات محفظتك من فلوسي نهائياً.</p><button class="btn ghost" id="adel0" type="button">حذف حسابي نهائياً</button>`
    : `<div class="warn"><b>تحذف حسابك ${em ? '<bdi dir="ltr">' + esc(em) + '</bdi>' : ''} نهائياً؟</b><br>هيتمسح الحساب وكل المحافظ والحركات والديون والجمعيات والأهداف، ومش هتقدر ترجّعهم. لو محتاج بياناتك، خد نسخة احتياطية الأول.<label for="adelc">اكتب كلمة «احذف» للتأكيد</label><input id="adelc" type="text" autocomplete="off"${busy ? ' disabled' : ''}>${pwRow}<div class="srow2"><button class="btn" id="adel2" type="button" style="background:#b3402f;color:#fff"${busy ? ' disabled' : ''}>${busy ? 'بنتأكد ونمسح...' : 'احذف حسابي نهائياً'}</button><button class="btn ghost" id="adelx" type="button"${busy ? ' disabled' : ''}>لأ، ارجع</button></div></div>`) + `<p class="msg bad" id="adelmsg" role="status" aria-live="polite">${esc(S.adel.msg)}</p></section>`;
}

export async function doAccDel(pw) {
  if (S.adel.busy) return;
  const u = authUser();
  // Paint the line straight into the section as well as through render, so the reason is on
  // screen even if the repaint is slow or the view is mid-scroll.
  const say = (m, busy) => {
    S.adel = { s: 1, msg: m, busy: !!busy };
    try { const el = $('#adelmsg'); if (el) el.textContent = m; } catch (e) {}
    try { render(); } catch (e) {}
  };
  if (!u) return say('مش لاقي حساب مسجّل على الجهاز. سجّل دخول وجرّب تاني.', false);
  const prov = accProv(), pass = String(pw || '');
  if (prov === 'password' && !pass) return say('اكتب باسورد حسابك الأول.', false);
  const aw2 = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms || 12000))]);
  say('بنتأكد من حسابك...', true);
  // Step 1: prove the Auth account itself can be deleted. Nothing is erased before this answers.
  try {
    if (prov === 'password') await aw2(reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, pass)), 20000);
    else await aw2(reauthenticateWithPopup(u, new GoogleAuthProvider()), 90000);
  } catch (e) { return say(delErr(e), false); }
  const uid = u.uid;
  // Step 2: erase the data. Every delete is checked; the first one that fails stops the run
  // before the Auth account is touched, so the account is never deleted with its data left
  // behind, and the user is told exactly that.
  say('بنحذف بياناتك...', true);
  const failed = [];
  const delDoc = async (ref) => { try { await aw2(deleteDoc(ref)); } catch (e) { failed.push(ref); } };
  try { if (S.unsub) { S.unsub(); S.unsub = null; } } catch (e) {}
  try { stopSubs(); } catch (e) {}
  for (const c of ['shares', 'codes', 'mem']) {
    try { const sn = await aw2(getDocs(query(collection(S.db, c), where('o', '==', uid)))); for (const d of sn.docs) await delDoc(d.ref); }
    catch (e) { failed.push(c); }
  }
  try { stopEnts(); const es = await aw2(getDocs(collection(S.db, 'users', uid, 'entries'))); for (const d of es.docs) await delDoc(d.ref); }
  catch (e) { failed.push('entries'); }
  if (failed.length) return say(DEL_PART, false);
  for (const c of ['push', 'subs', 'stats', 'presence']) { try { await aw2(deleteDoc(doc(S.db, c, uid))); } catch (e) { failed.push(c); } }
  try { await aw2(deleteDoc(doc(S.db, 'users', uid)), 15000); } catch (e) { failed.push('users'); }
  if (failed.length) return say(DEL_PART, false);
  // Rows where this account is a member of someone else's share carry its name and email, so
  // they go too. Best effort: the owner's own data is already gone and this must not block the
  // account delete on a rule or index the app cannot satisfy.
  try { const ms = await aw2(getDocs(query(collection(S.db, 'mem'), where('u', '==', uid)))); for (const d of ms.docs) await delDoc(d.ref); } catch (e) {}
  // Step 3: the Auth account itself, now that it is known to be deletable and its data is gone.
  // Retried, because a dropped connection on this last call is what used to leave the account
  // behind after everything else had been erased.
  say('بنمسح حسابك...', true);
  let lastErr = null;
  for (let i = 0; i < 3; i++) {
    try { await aw2(deleteUser(u), 20000); lastErr = null; break; }
    catch (e) { lastErr = e; if (i < 2) await new Promise((r) => setTimeout(r, 400 * (i + 1))); }
  }
  if (lastErr) return say('الحساب لسه موجود، لكن بياناتك اتمسحت. اضغط «احذف حسابي نهائياً» تاني عشان نكمّل مسح الحساب.', false);
  try { Object.keys(localStorage).filter((k) => k.includes(uid)).forEach((k) => localStorage.removeItem(k)); localStorage.removeItem('fulusi.pt'); } catch (e) {}
  S.adel = { s: 0, msg: '', busy: false };
  S.store = S.mainStore = EMPTY(); S.wl = { n: 'محفظتي', x: [] }; S.aw = 'main';
  try { S.authMode = 'in'; S.authWanted = true; S.authErr = ''; S.guest = false; localStorage.setItem(SIGNIN_FLAG, '1'); } catch (e) {}
  try { toast('اتمسح حسابك نهائياً ✓'); } catch (e) {}
  try { render(); } catch (e) {}
  // The Auth listener paints the sign-in screen; this makes it a clean load even if it doesn't.
  try { location.replace('./'); } catch (e) {}
}

export function bindAccDel() {
  const b0 = $('#adel0'), b2 = $('#adel2'), bx = $('#adelx');
  if (b0) b0.onclick = () => { S.adel = { s: 1, msg: '', busy: false }; render(); };
  if (bx) bx.onclick = () => { if (S.adel.busy) return; S.adel = { s: 0, msg: '', busy: false }; render(); };
  if ($('#adelpw')) $('#adelpw').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (b2) b2.click(); } };
  if (b2) b2.onclick = () => {
    if (S.adel.busy) return;
    if (($('#adelc').value || '').trim() !== DEL_WORD) { S.adel.msg = 'اكتب كلمة «احذف» الأول.'; const m = $('#adelmsg'); if (m) m.textContent = S.adel.msg; return; }
    doAccDel($('#adelpw') ? $('#adelpw').value : '');
  };
}
