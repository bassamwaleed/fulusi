// Secondary screens (settings, admin, feedback), loaded on demand.
import { S } from '../state.js';
import { checkAdmin, save, ic, budgetRows, subUsage, goalBox, pushSection, lockHtml, bindPush, bindLock, toast, addIncSrc, addCustomCat, nid, bindGoalBox, stats, admLoad } from '../core/actions.js';
import { fmt, esc, num, digits, mkey } from '../lib/format.js';
import { gFmt, goldGrams, zakatCalc } from '../lib/gold.js';
import { $, CATS, bOf, acc, subList, catLabel, goldHtml, lifeOn, curName, loadGold, goldTick, subOn, featOk, pfOn, openPro, clean, DAY, tms, admLog, fb, PRESETS, app } from '../core/config.js';
import { shell, chipsHtml, nrm, loadVRules } from '../core/ui-shell.js';
import { accDelHtml, bindAccDel, rbKey } from '../core/reports.js';
import { dfmt } from '../core/notify.js';
import { VER, LR } from '../core/entries.js';
import { effIOS, installedMode, iosTipHidden, GCSS, render } from '../core/render.js';
import { setDoc, doc, collection, serverTimestamp, getDocs, deleteDoc, updateDoc, query, orderBy, limit, startAfter, getCountFromServer } from '../firebase.js';

export function settingsView() {
  checkAdmin();
  const totalSaved = S.store.e.filter((x) => x.k === 'o' && x.c === 'save').reduce((s, x) => s + x.a, 0);
  const backup = JSON.stringify(S.store);
  const part = S.tab === 'setup' ? 'main' : S.tab.startsWith('setup:') ? S.tab.slice(6) : 'main';
  const gz = (n) => n > 0 ? n + ' ✓' : 'مفيش';
  const menuGroups = [
    ['فلوسك كل شهر', [
      ['inc', 'wallet', 'دخلي الشهري', 'كام بتقبض، وتتقسم إزاي بين ضروريات ورغبات وادخار', S.store.inc ? fmt(S.store.inc) + ' · ' + S.store.np + '٪ / ' + (100 - S.store.np - S.store.sp) + '٪ / ' + S.store.sp + '٪' : 'لسه ما حددتش'],
      ['bg', 'chart', 'حد لكل نوع مصروف', 'مثلا: أكل لحد 2000 ج في الشهر، وهنبهك لو قربت', Object.keys(S.store.bg || {}).length ? Object.keys(S.store.bg).length + ' نوع له حد' : 'مفيش حدود'],
      ['rc', 'list', 'مصاريف ثابتة', 'اللي بتتدفع كل شهر زي الإيجار والاشتراكات', gz(S.store.rc.length)]
    ]],
    ['أهدافك', [
      ['gl', 'save', 'أهداف الادخار', 'حط هدف وبنحسبلك قد إيه لازم تحوش', gz(S.store.gl.length)],
      ['gm', 'wallet', 'الجمعيات', 'قسط الجمعية وميعاد قبضك', gz(S.store.gm.length)]
    ]],
    ['أدوات مساعدة', [
      ['qk', 'plus', 'أزرار تسجيل سريعة', 'زرار واحد لمصروف بتكرره (قهوة، مواصلات…)', gz(S.store.qk.length)],
      ['gd', 'chart', 'الدهب والزكاة', 'سعر الجرام النهارده وحاسبة الزكاة', S.goldP ? 'عيار 21: ' + gFmt(S.goldP.p[21].s) : '']
    ]]
  ];
  const menuHtml = `<section class="setmenu"><p class="eyebrow">اختار اللي عايز تضبطه</p><h2>ضبط ميزانيتك</h2>${menuGroups.map(([g, items]) => `<h3 class="mg">${g}</h3><div class="mgl">${items.map(([k, i, t, d, st]) => `<a class="mi mi2" href="#setup:${k}"><span class="ico">${ic(i)}</span><div><b>${t}</b><small>${esc(d)}</small></div><em class="${st && !/^(مفيش|لسه)/.test(st) ? 'on' : ''}">${esc(st)}</em>${ic('chev')}</a>`).join('')}</div>`).join('')}</section>`;
  const backBar = part === 'main' ? '' : `<a class="backl" href="#settings">${ic('chev')}<span>الإعدادات</span></a>`;
  shell(`${backBar}<div class="parts show-${part}">${part === 'main' ? menuHtml + '<section class="ps m"><button class="btn sec" id="tourbtn" type="button" style="display:block;width:100%;margin-bottom:14px">شوف جولة التطبيق</button><p class="eyebrow">رأيك يهمنا</p><h2>عندك اقتراح أو مشكلة؟</h2><a class="btn sec" href="#feedback" style="display:block;text-align:center;text-decoration:none">ابعت رأيك للإدارة</a></section>' + accDelHtml() + '<p class="sub" style="text-align:center;font-size:13px;margin:14px 0 4px">الإصدار <bdi dir="ltr">' + VER + '</bdi></p>' : ''}${S.isAdm ? '<section class="ps m"><p class="eyebrow">للأدمن</p><h2>لوحة الإدارة</h2><a class="btn" href="#admin" style="display:block;text-align:center;text-decoration:none">افتح لوحة الأدمن</a></section>' : ''}
  <section class="ps p-inc"><p class="eyebrow">الأساسيات</p><h2>دخلك</h2>${S.store.sal ? '<p class="sub" style="font-size:13px">المرتب مفعّل: دخلك الشهري بيتحدد من تأكيد المرتب كل شهر من <a href="#salary">صفحة المرتب</a>.</p>' : ''}
  <label for="inc">${S.store.inc ? 'الدخل الحالي ' + fmt(S.store.inc) + '. اكتب رقم جديد للتغيير' : 'دخلك الشهري الثابت (جنيه)'}</label><input id="inc" type="text" inputmode="decimal">
  <button class="btn" id="saveinc" type="button">حفظ الدخل</button>
  <p class="sub" style="font-size:13px">دخلك بيتغير؟ حط أقل شهر متوقعه، وسجّل أي زيادة كدخل إضافي.</p></section>
  <section class="ps p-inc"><p class="eyebrow">توزيع الدخل</p><h2>النسب</h2>
  <label for="np">ضروريات: <b id="npv">${S.store.np}٪</b></label><input id="np" type="range" min="30" max="70" value="${S.store.np}" style="width:100%">
  <label for="sp">ادخار: <b id="spv">${S.store.sp}٪</b></label><input id="sp" type="range" min="0" max="40" value="${S.store.sp}" style="width:100%">
  <p class="sub" style="font-size:13px" id="wantv">الرغبات هي الباقي: ${100 - S.store.np - S.store.sp}٪. الافتراضي ٥٠ / ٣٠ / ٢٠.</p></section>
  <section class="ps p-inc"><p class="eyebrow">ترحيل الرصيد</p><h2>الفاضل أو الناقص بيتنقل للشهر اللي بعده</h2>
  <p class="sub" style="font-size:13px">لو شغّال، اللي فاضل من الشهور اللي فاتت (أو الناقص) بيتضاف على رصيد الشهر الحالي. مفيش بيانات بتتغير، ده حساب بس.</p>
  <select id="rosel" aria-label="ترحيل الرصيد"><option value="1" ${S.store.ro !== false ? 'selected' : ''}>شغّال</option><option value="0" ${S.store.ro === false ? 'selected' : ''}>موقوف</option></select></section>
  <section class="ps p-inc"><p class="eyebrow">مصادر دخلي</p><h2>مصادر دخل من عندك</h2>
  <p class="sub" style="font-size:13px">زي حوافز أو راتب. بتختارها لما تسجل دخل، وفي استلام الجمعية.</p>
  ${(S.store.ic || []).map((c) => { const used = S.store.e.some((x) => x.c === c.v); return `<div style="${LR}"><b>${esc(c.l)}</b>${used ? '<small class="sub">مستخدم</small>' : `<button class="btn ghost" data-icdel="${c.v}" type="button">حذف</button>`}</div>`; }).join('')}
  <label for="icn">اسم المصدر</label><input id="icn" type="text" maxlength="20"><button class="btn sec" id="icadd" type="button">إضافة مصدر</button><p class="sub bad" id="icmsg"></p></section>
  <section class="ps p-inc"><p class="eyebrow">تصنيفاتي</p><h2>تصنيفات من عندك</h2>
  <p class="sub" style="font-size:13px">اعمل تصنيف جديد (مثلا حوافز) وبعدها تلاقيه في إضافة المصروف وفي دفع الجمعيات وفي الميزانية.</p>
  ${(S.store.cc || []).map((c) => { const used = S.store.e.some((x) => x.c === c.v) || S.store.bg[c.v] || S.store.rc.some((x) => x.c === c.v) || S.store.qk.some((x) => x.c === c.v); return `<div style="${LR}"><b>${esc(c.l)}</b><span class="sub">${c.b === 'need' ? 'ضرورة' : 'رغبة'}</span>${used ? '<small class="sub">مستخدم</small>' : `<button class="btn ghost" data-ccdel="${c.v}" type="button">حذف</button>`}</div>`; }).join('')}
  <label for="ccn">اسم التصنيف</label><input id="ccn" type="text" maxlength="20"><label for="ccb">النوع</label><select id="ccb"><option value="want">رغبة</option><option value="need">ضرورة</option></select>
  <button class="btn sec" id="ccadd" type="button">إضافة تصنيف</button><p class="sub bad" id="ccmsg"></p></section>
  <section class="ps p-inc"><p class="eyebrow">تصنيف البنود</p><h2>كل بند ضرورة ولا رغبة؟</h2>
  <p class="sub" style="font-size:13px">ده بيحدد البند يتحسب على حد الضروريات ولا الرغبات. غيّره لو اكلك مثلاً أغلبه مطاعم.</p>
  ${CATS.filter((c) => c.v !== 'save').map((c) => `<label for="cb_${c.v}">${c.l}</label><select id="cb_${c.v}" data-cb="${c.v}"><option value="need" ${bOf(c.v) === 'need' ? 'selected' : ''}>ضرورة</option><option value="want" ${bOf(c.v) === 'want' ? 'selected' : ''}>رغبة</option></select>`).join('')}</section>
  <section class="ps p-bg"><p class="eyebrow">ميزانية لكل بند</p><h2>حد شهري لكل بند</h2>
  <p class="sub" style="font-size:13px">اكتب الحد الشهري، وهينبهك لما توصل 80٪ ولما تعدي. سيبه فاضي لو مش عايز حد.</p><style>.bgbar{height:8px;padding:0;box-sizing:border-box;border-radius:99px;background:var(--line,#e5e0d8);overflow:hidden;margin:6px 0 4px}.bgbar i{display:block;height:100%;background:var(--acc,#5fbfa8);border-radius:99px}.bgbar.warn i{background:#d9a13b}.bgbar.over i{background:var(--red,#d33a45)}.bgnote{display:block;color:var(--ink,#222);opacity:.65;font-size:13px;margin:0 0 8px}.sbd{margin:2px 0 10px}.sbd summary{cursor:pointer;font-size:13px;opacity:.8;margin:6px 0 2px}.sblbl{font-size:13px}</style>
  ${(() => { const brows = budgetRows(S.THIS), use = subUsage(S.THIS); return CATS.filter((c) => c.v !== 'save').map((c) => { const br = brows.find((r) => r.c === c.v); const bar = S.store.bg[c.v] && br ? `<div class="bgbar ${br.pct >= 100 ? 'over' : br.pct >= 80 ? 'warn' : ''}"><i style="width:${Math.min(100, Math.max(2, Math.round(br.pct)))}%"></i></div><small class="bgnote">صرفت ${fmt(br.used)} من ${fmt(br.lim)} (${Math.round(br.pct)}٪)</small>` : ''; const subs = subList(c.v); const subHtml = subs.length ? `<details class="sbd" ${subs.some((b) => S.store.sbg[b.i] || use[b.i]) ? 'open' : ''}><summary>فروع ${esc(c.l)} (${subs.length})</summary>${subs.map((b) => { const lim = S.store.sbg[b.i] || 0, u0 = use[b.i] || 0, pct = lim ? u0 / lim * 100 : 0; const sb = lim ? `<div class="bgbar ${pct >= 100 ? 'over' : pct >= 80 ? 'warn' : ''}"><i style="width:${Math.min(100, Math.max(2, Math.round(pct)))}%"></i></div><small class="bgnote">صرفت ${fmt(u0)} من ${fmt(lim)} (${Math.round(pct)}٪)</small>` : u0 ? `<small class="bgnote">صرفت ${fmt(u0)} — من غير حد</small>` : ''; return `<label class="sblbl" for="sbg_${b.i}">${esc(b.l)}${lim ? ' (الحالي ' + fmt(lim) + ')' : ''}</label><input id="sbg_${b.i}" data-sbg="${b.i}" type="text" inputmode="decimal" placeholder="${lim || ''}">${sb}`; }).join('')}</details>` : ''; return `<label for="bg_${c.v}">${c.l}${S.store.bg[c.v] ? ' (الحالي ' + fmt(S.store.bg[c.v]) + ')' : ''}</label><input id="bg_${c.v}" data-bg="${c.v}" type="text" inputmode="decimal" placeholder="${S.store.bg[c.v] || ''}">${bar}${subHtml}`; }).join(''); })()}
  <button class="btn sec" id="savebg" type="button">حفظ الميزانية</button></section>
  <section class="ps p-rc"><p class="eyebrow">بتتسجل لوحدها كل شهر</p><h2>مصاريف ثابتة</h2>
  ${S.store.rc.map((r) => `<div class="row"><div><b>${esc(r.n || catLabel(r.c))} · ${fmt(r.a)}</b><small>${catLabel(r.c)}، يوم ${r.d} من كل شهر</small></div><button class="btn ghost" data-rcdel="${r.i}" type="button">حذف</button></div>`).join('')}
  <label for="rn">الاسم (إيجار، نت...)</label><input id="rn" type="text" maxlength="30">
  <label for="ra">المبلغ (جنيه)</label><input id="ra" type="text" inputmode="decimal">
  <label for="rd">يوم من الشهر (1 لـ 28)</label><input id="rd" type="text" inputmode="numeric">
  <label>التصنيف</label>${chipsHtml('rcat', CATS.filter((c) => c.v !== 'save').map((c) => [c.v, c.l]), S.rcCat)}
  <button class="btn sec" id="addrc" type="button">إضافة مصروف ثابت</button></section>
  <section class="ps p-gl"><p class="eyebrow">أهداف الادخار</p><h2>أهدافك</h2>
  ${S.store.gl.map((g, ix) => goalBox(g, ix)).join('')}
  <label for="gn">اسم هدف جديد (لابتوب، كورس...)</label><input id="gn" type="text" maxlength="40">
  <label for="gt">المبلغ المطلوب (جنيه)</label><input id="gt" type="text" inputmode="decimal">
  <label for="gd">عايز تخلصه في أنهي شهر؟ (اختياري)</label><input id="gd" type="month" min="${S.THIS}">
  <button class="btn sec" id="savegoal" type="button">إضافة هدف</button></section>
  ${goldHtml()}
  <section class="ps p-qk"><p class="eyebrow">الأزرار السريعة</p><h2>تسجيل بضغطة</h2>
  ${S.store.qk.length ? S.store.qk.map((q) => `<div class="row"><div><b>${esc(q.l)} · ${fmt(q.a)}</b><small>${catLabel(q.c)}</small></div><button class="btn ghost" data-qkdel="${q.i}" type="button">حذف</button></div>`).join('') : '<p class="sub" style="font-size:13px">من الرئيسية اكتب مبلغ واسم واضغط «احفظه كزر سريع».</p>'}</section>
  <div class="ps m">${pushSection()}</div>
  ${lockHtml()}<section class="ps m"><p class="eyebrow">الخصوصية بصراحة</p><h2>بياناتك فين</h2><p class="sub" style="font-size:13px">بياناتك متخزنة على Firebase عشان تتزامن بين أجهزتك، ومفيش تشفير من الطرف للطرف (end-to-end). قفل التطبيق (PIN) بيحمي واجهة التطبيق على جهازك بس، ومش بيشفّر البيانات نفسها.</p><a class="btn sec" href="privacy.html" style="display:block;text-align:center;text-decoration:none">اقرأ سياسة الخصوصية</a></section>
  <section class="ps m"><p class="eyebrow">اشتراكك</p><h2>${lifeOn() ? 'مدى الحياة ✓' : 'فلوسي Pro'}</h2>${lifeOn() ? '<p class="sub" style="font-size:13px">اشتراكك مفعّل مدى الحياة — كل المميزات مفتوحة ومن غير إعلانات.</p>' : '<p class="sub" style="font-size:13px">فعّل اشتراكك مدى الحياة مجانًا وافتح كل المميزات.</p><a class="btn" href="#life" style="display:block;text-align:center;text-decoration:none">فعّل مدى الحياة</a>'}</section>
  <section class="ps m"><p class="eyebrow">الشكل</p><h2>الوضع الليلي</h2>${chipsHtml('th', [['auto', 'تلقائي'], ['light', 'فاتح'], ['dark', 'ليلي']], S.store.th)}</section>
  <section class="ps m"><p class="eyebrow">الشكل</p><h2>شكل الأرقام</h2><p class="sub" style="font-size:13px">ده بيغيّر شكل الأرقام في الشاشات بس. المبالغ والحركات زي ما هي.</p>${chipsHtml('num', [['en', '1234'], ['ar', '١٢٣٤']], S.store.num || 'en')}</section>
  <section class="ps m"><p class="eyebrow">على موبايلك</p><h2>ثبّت فلوسي كتطبيق</h2>
  ${(S.installEv && !effIOS()) ? '<button class="btn" id="inst" type="button">تثبيت التطبيق</button>' : (effIOS() && !installedMode() && !iosTipHidden() ? GCSS + '<p class="sub">عشان توصلك إشعارات فلوسي على آيفون، لازم يتثبت على الشاشة الرئيسية (دقيقة واحدة):</p><ol class="gsteps"><li>افتح اللينك في <b>سفاري</b> (مش كروم، عشان التثبيت).</li><li>دوس زرار <b>المشاركة</b> (أيقونة المربع اللي طالع منها سهم) تحت.</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«إضافة»</b>، وبعدها افتح فلوسي من الأيقونة على شاشتك.</li></ol><button class="btn ghost" id="iostiphide" type="button">خلاص، فهمت</button>' : '<p class="sub">على أندرويد (كروم): قايمة النقط التلاتة ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».<br>على آيفون (سفاري): زرار المشاركة ثم «إضافة إلى الشاشة الرئيسية».</p>')}</section>
  <p class="msg" id="smsg">${esc(S.setMsg)}</p>
  <section class="ps m"><p class="eyebrow">نسخة إضافية</p><h2>نسخة احتياطية لمحفظة «${esc(curName())}» بس</h2>
  <p class="sub">النسخة دي فيها بيانات المحفظة المفتوحة دلوقتي بس: «${esc(curName())}» (${S.store.e.length} حركة)، ومش فيها المحافظ التانية. الاستيراد بيستبدل كل بيانات «${esc(curName())}» بس. لنسخ محفظة تانية افتحها الأول.</p>
  <textarea id="bk" readonly rows="4">${esc(backup)}</textarea>
  <button class="btn sec" id="cp" type="button">نسخ النسخة الاحتياطية</button>
  <label for="imp">استيراد داخل «${esc(curName())}» (بيستبدل بياناتها)</label><textarea id="imp" rows="4" placeholder="الصق النسخة الاحتياطية هنا"></textarea>
  <button class="btn sec" id="doimp" type="button">${S.confirmImp ? 'اضغط تاني: هستبدل بيانات «' + esc(curName()) + '» بالنسخة' : 'استيراد'}</button></section></div>`);
  const upd = () => { $('#npv').textContent = $('#np').value + '٪'; $('#spv').textContent = $('#sp').value + '٪'; };
  bindPush();
  bindLock();
  $('#np').oninput = () => { if (+$('#np').value + +$('#sp').value > 100) $('#sp').value = 100 - $('#np').value; upd(); $('#wantv').textContent = 'الرغبات هي الباقي: ' + (100 - $('#np').value - $('#sp').value) + '٪.'; };
  $('#sp').oninput = () => { if (+$('#np').value + +$('#sp').value > 100) $('#np').value = 100 - $('#sp').value; upd(); $('#wantv').textContent = 'الرغبات هي الباقي: ' + (100 - $('#np').value - $('#sp').value) + '٪.'; };
  $('#np').onchange = $('#sp').onchange = () => save({ ...S.store, np: +$('#np').value, sp: +$('#sp').value });
  if ($('#rosel')) $('#rosel').onchange = () => { toast($('#rosel').value === '1' ? 'الترحيل شغّال' : 'الترحيل اتوقف'); save({ ...S.store, ro: $('#rosel').value === '1' }); };
  if ($('#icadd')) $('#icadd').onclick = () => { const r = addIncSrc($('#icn').value); if (!r.ok) { $('#icmsg').textContent = r.err; return; } toast('اتضاف المصدر ✓'); save(r.next); };
  document.querySelectorAll('[data-icdel]').forEach((b) => b.onclick = () => { const v = b.dataset.icdel; if (S.store.e.some((x) => x.c === v)) return; save({ ...S.store, ic: S.store.ic.filter((c) => c.v !== v) }); });
  if ($('#ccadd')) $('#ccadd').onclick = () => { const r = addCustomCat($('#ccn').value, $('#ccb').value); if (!r.ok) { $('#ccmsg').textContent = r.err; return; } toast('اتضاف التصنيف ✓'); save(r.next); };
  document.querySelectorAll('[data-ccdel]').forEach((b) => b.onclick = () => { const v = b.dataset.ccdel; if (S.store.e.some((x) => x.c === v) || S.store.bg[v]) return; save({ ...S.store, cc: S.store.cc.filter((c) => c.v !== v) }); });
  document.querySelectorAll('[data-cb]').forEach((el) => el.onchange = () => { const bk = { ...S.store.bk }; const c = el.dataset.cb, d = (CATS.find((x) => x.v === c) || {}).b; if (el.value === d) delete bk[c]; else bk[c] = el.value; save({ ...S.store, bk }); });
  $('#saveinc').onclick = () => { const v = num($('#inc').value); if (v) { S.setMsg = 'اتحفظ الدخل ✓'; save({ ...S.store, inc: v }); } else $('#smsg').textContent = 'اكتب رقم صحيح.'; };
  if (part === 'gd') { loadGold(false); if (!S.goldTimer) S.goldTimer = setInterval(goldTick, 300000); }
  document.querySelectorAll('[data-chips=gk] .chip').forEach((b) => b.onclick = () => { try { localStorage.setItem('fulusi_gk', b.dataset.v); } catch (e) {} render(); });
  $('#gdref').onclick = () => { loadGold(true); render(); };
  document.querySelectorAll('[data-gg]').forEach((i) => i.oninput = () => { const g = goldGrams(); g[i.dataset.gg] = i.value; localStorage.setItem('fulusi_gg', JSON.stringify(g)); $('#zres').innerHTML = zakatCalc(S.goldP); });
  $('#savegoal').onclick = () => { const t = num($('#gt').value), n = $('#gn').value.trim(), gd = $('#gd').value; if (gd && (!/^\d{4}-\d{2}$/.test(gd) || gd < S.THIS)) { $('#smsg').textContent = 'اختار شهر من الشهر ده أو بعده.'; return; } if (n && t) { S.setMsg = 'اتضاف الهدف ✓'; save({ ...S.store, gl: [...S.store.gl, gd ? { i: nid(S.store.gl), n: n.slice(0, 40), t, d: gd } : { i: nid(S.store.gl), n: n.slice(0, 40), t }] }); } else $('#smsg').textContent = 'اكتب اسم الهدف ومبلغه.'; };
  bindGoalBox();
  document.querySelectorAll('[data-qkdel]').forEach((b) => b.onclick = () => save({ ...S.store, qk: S.store.qk.filter((q) => q.i !== +b.dataset.qkdel) }));
  document.querySelectorAll('[data-rcdel]').forEach((b) => b.onclick = () => { if (!confirm('تحذف المصروف الثابت ده؟ اللي اتسجل قبل كده مش هيتمسح.')) return; save({ ...S.store, rc: S.store.rc.filter((r) => r.i !== +b.dataset.rcdel) }); });
  document.querySelectorAll('[data-chips=rcat] .chip').forEach((b) => b.onclick = () => { S.rcCat = b.dataset.v; document.querySelectorAll('[data-chips=rcat] .chip').forEach((x) => x.classList.toggle('on', x === b)); });
  $('#savebg').onclick = () => { const bg = { ...S.store.bg }; document.querySelectorAll('[data-bg]').forEach((el) => { const v = el.value.trim(); if (v === '') return; const n = num(v); if (n) bg[el.dataset.bg] = n; else delete bg[el.dataset.bg]; }); const sbg = { ...(S.store.sbg || {}) }; document.querySelectorAll('[data-sbg]').forEach((el) => { const v = el.value.trim(); if (v === '') return; const n = num(v); if (n) sbg[el.dataset.sbg] = n; else delete sbg[el.dataset.sbg]; }); if (subOn() && !featOk('budgets') && pfOn('budgets') && Object.keys(bg).length > 1) { toast('النسخة المجانية فيها ميزانية واحدة بس'); openPro(); return; } S.setMsg = 'اتحفظت الميزانية ✓ (اكتب 0 لمسح حد)'; save({ ...S.store, bg, sbg }); };
  $('#addrc').onclick = () => { const a = num($('#ra').value), n = $('#rn').value.trim().slice(0, 30), d = parseInt(digits($('#rd').value), 10); if (!a || !n || !(d >= 1 && d <= 28)) { $('#smsg').textContent = 'اكتب الاسم والمبلغ ويوم من 1 لـ 28.'; return; } S.setMsg = 'اتضاف. هيتسجل ' + (d < S.now.getDate() ? 'من الشهر الجاي' : 'تلقائي') + ' ✓'; save({ ...S.store, rc: [...S.store.rc, { i: nid(S.store.rc), c: S.rcCat, a, n, d, sm: d < S.now.getDate() ? mkey(new Date(S.now.getFullYear(), S.now.getMonth() + 1, 1)) : S.THIS }] }); };
  document.querySelectorAll('[data-chips=th] .chip').forEach((b) => b.onclick = () => save({ ...S.store, th: b.dataset.v }));
  document.querySelectorAll('[data-chips=num] .chip').forEach((b) => b.onclick = () => { save({ ...S.store, num: b.dataset.v }); setTimeout(() => { try { render(); } catch (e) {} }, 30); });
  const ib = $('#inst'); if (ib) ib.onclick = async () => { S.installEv.prompt(); try { await S.installEv.userChoice; } catch (e) {} S.installEv = null; render(); };
  const th = $('#iostiphide'); if (th) th.onclick = () => { try { localStorage.setItem('fulusi_ios_tip_hide', '1'); } catch (e) {} render(); };
  bindAccDel();
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(backup); $('#cp').textContent = 'اتنسخ ✓'; } catch (e) { $('#bk').select(); $('#cp').textContent = 'حدد النص وانسخه يدوي'; } };
  $('#doimp').onclick = () => {
    const t = $('#imp').value.trim(); if (!t) { $('#smsg').textContent = 'الصق النسخة الأول.'; return; }
    if (!S.confirmImp) { S.confirmImp = true; render(); const el = $('#imp'); if (el) el.value = t; return; }
    S.confirmImp = false;
    try { const p = JSON.parse(t); if (!p || !Array.isArray(p.e) || typeof p.inc !== 'number') throw 0; const c = clean(p); try { localStorage.setItem(rbKey(), JSON.stringify({ at: Date.now(), n: curName(), d: S.store })); } catch (e2) { S.setMsg = 'مقدرتش أحفظ نسخة أمان قبل الاستيراد، فمستوردتش.'; return render(); } S.setMsg = 'اتستورد ' + c.e.length + ' حركة جوه «' + curName() + '» ✓ (القديم محفوظ كنسخة أمان على الجهاز)'; save(c); }
    catch (e) { S.setMsg = 'النص ده مش نسخة احتياطية صحيحة.'; render(); }
  };
}

export function stTxt(x) {
  const c = S.cfg || { trial: 14 }, now = Date.now();
  if (x.plan === 'free') return ['مجاني دايم', 'ok'];
  if (x.plan === 'active') { const u = +x.until || 0; return u === 0 ? ['مشترك', 'ok'] : u > now ? ['مشترك، فاضل ' + Math.ceil((u - now) / DAY) + ' يوم', 'ok'] : ['اشتراك منتهي', 'bad']; }
  if (x.plan === 'trial') { const end = tms(x.start) + ((+c.trial || 14) + (+x.ext || 0)) * DAY; return now < end ? ['تجربة، فاضل ' + Math.ceil((end - now) / DAY) + ' يوم', 'tr'] : ['التجربة خلصت', 'bad']; }
  return ['موقوف', 'bad'];
}



export function admAlerts() {
  const out = [];
  let base = {};
  try { base = JSON.parse(localStorage.getItem('fulusi.admbase') || '{}'); } catch (e) {}
  const now = Date.now(), nb = {};
  const emailOf = (id) => { const x = S.allSubs.find((y) => y.id === id); return (x && x.email) || id.slice(0, 8); };
  S.admX.stats.forEach((s) => {
    const e = +s.e || 0;
    nb[s.id] = { e };
    const b = base[s.id];
    if (!b) return;
    if (e < b.e) out.push({ i: '⚠️', msg: 'عدد الحركات قلّ عند ' + emailOf(s.id) + ' (كان ' + b.e + ' بقى ' + e + ') — ممكن بيانات اتكتب فوقها من نسخة قديمة.' });
    else if (e - b.e > 60) out.push({ i: '📈', msg: 'نشاط تسجيل غير معتاد عند ' + emailOf(s.id) + ' (+' + (e - b.e) + ' حركة من آخر فحص).' });
  });
  S.allSubs.forEach((x) => {
    if (S.admX.stats.some((s) => s.id === x.id)) return;
    const st = tms(x.start);
    if (!(st > 1577836800000) || st > now) { out.push({ i: '💤', msg: emailOf(x.id) + ' مسجّل ولسه مفيش أي نشاط بيانات — تاريخ التسجيل غير معروف.' }); return; }
    const age = now - st;
    if (age > DAY) out.push({ i: '💤', msg: emailOf(x.id) + ' سجّل من ' + Math.floor(age / DAY) + ' يوم ولسه مفيش أي نشاط بيانات — ممكن أول مزامنة فشلت.' });
  });
  const errRecent = S.admX.err.filter((x) => now - tms(x.at) < DAY);
  if (errRecent.length) { const byU = {}; errRecent.forEach((x) => { byU[x.by] = (byU[x.by] || 0) + 1; }); out.push({ i: '🐞', msg: errRecent.length + ' خطأ تطبيق في آخر 24 ساعة عند ' + Object.keys(byU).length + ' حساب.' }); }
  try { localStorage.setItem('fulusi.admbase', JSON.stringify(nb)); } catch (e) {}
  return out;
}

export async function admDo(fn, msg) { try { await fn(); S.admMsg = typeof msg === 'function' ? msg() : msg; } catch (e) { S.admMsg = 'فشلت العملية: ' + (e.code || ''); } render(); }

export function feedbackView() {
  shell(`<a class="backl" href="#settings">${ic('chev')}<span>الإعدادات</span></a><section><p class="eyebrow">رأيك يهمنا</p><h2>ابعت رأيك للإدارة</h2>
  <p class="sub" style="font-size:13px">اقتراح، مشكلة، أو أي ملاحظة عن التطبيق. بتوصل للإدارة مباشرة.</p>
  <label for="fbx">رسالتك</label><input id="fbx" type="text" maxlength="300">
  <button class="btn" id="fbs" type="button">إرسال</button><p class="msg" id="fbm"></p></section>`);
  $('#fbs').onclick = async () => {
    const v = $('#fbx').value.trim();
    if (v.length < 3) { $('#fbm').textContent = 'اكتب رسالتك الأول.'; return; }
    try { await setDoc(doc(collection(S.db, 'feedback')), { by: S.user.uid, msg: v.slice(0, 300), at: serverTimestamp() }); $('#fbx').value = ''; $('#fbm').textContent = 'وصلت ✓ شكراً ليك.'; } catch (e) { $('#fbm').textContent = 'حصلت مشكلة في الإرسال، جرّب تاني.'; }
  };
}

export const ADMENU = [['', '🏠', 'الرئيسية'], ['life', '💚', 'مدى الحياة'], ['req', '📨', 'طلبات مدى الحياة'], ['users', '👤', 'الحسابات'], ['subs', '👥', 'الاشتراكات'], ['stats', '📊', 'الإحصائيات'], ['money', '💰', 'الربح'], ['notif', '🔔', 'الإشعارات'], ['inbox', '💬', 'الرسائل'], ['log', '📋', 'السجل'], ['voice', '🎙', 'تصحيح الصوت'], ['tools', '🛠', 'الأدوات']];

export function admMenuHtml() {
  return `<div class="achips">${ADMENU.map(([k, i, l]) => `<button type="button" class="chip ${S.admSec === k ? 'on' : ''}" data-asec="${k}">${i} ${l}</button>`).join('')}</div>`;
}

export function reqSecHtml() {
  if (S.admSec !== 'req') return '';
  const rows = (S.admX.req || []).slice().sort((a, b) => tms(b.at) - tms(a.at));
  const stT = (s) => s === 'pending' ? 'معلّق' : s === 'approved' ? 'اتوافق' : s === 'rejected' ? 'اترفض' : String(s || '');
  return `<section><p class="eyebrow">الإدارة</p><h2>طلبات مدى الحياة</h2>
  <div class="adm-st"><div><b>${rows.filter((x) => x.status === 'pending').length}</b><small>طلب معلّق</small></div><div><b>${rows.filter((x) => x.status === 'approved').length}</b><small>اتوافق</small></div><div><b>${rows.filter((x) => x.status === 'rejected').length}</b><small>اترفض</small></div></div>
  <p class="sub" id="lmsg" style="min-height:18px">${esc(S.admMsg)}</p>
  <section><p class="eyebrow">الطلبات</p>${rows.map((x) => `<div class="adm-u"><div><b dir="ltr">${esc(x.email || x.id.slice(0, 8))}</b><small>${dfmt(x.at)} · ${stT(x.status)}${x.decidedAt ? ' · اتحسم ' + dfmt(x.decidedAt) : ''}</small></div><div class="adm-a">${x.status === 'pending' ? `<button type="button" data-rq="ok" data-uid="${x.id}">موافقة</button> <button type="button" data-rq="no" data-uid="${x.id}">رفض</button>` : ''}</div></div>`).join('') || '<p class="sub">مفيش طلبات لسه.</p>'}</section></section>`;
}

export function bindReqAdmin() {
  if (S.admSec !== 'req') return;
  document.querySelectorAll('[data-rq]').forEach((b) => b.onclick = () => {
    const x = (S.admX.req || []).find((y) => y.id === b.dataset.uid); if (!x) return;
    const ok = b.dataset.rq === 'ok';
    if (!confirm(ok ? 'توافق على تفعيل ' + (x.email || '') + '؟' : 'ترفض طلب ' + (x.email || '') + '؟')) return;
    admDo(async () => {
      if (ok) {
        await setDoc(doc(S.db, 'users', x.id), { lt: Date.now() }, { merge: true });
        await setDoc(doc(S.db, 'life', x.id), { uid: x.id, email: x.email || '', at: Date.now(), by: 'admin', code: '' }, { merge: true });
      }
      await setDoc(doc(S.db, 'lifereq', x.id), { status: ok ? 'approved' : 'rejected', decidedAt: Date.now() }, { merge: true });
      admLog(ok ? 'موافقة طلب مدى الحياة' : 'رفض طلب مدى الحياة', x.email || '');
      const [a, bb] = await Promise.all([getDocs(collection(S.db, 'life')), getDocs(collection(S.db, 'lifereq'))]);
      S.admX.life = a.docs.map((d) => ({ id: d.id, ...d.data() }));
      S.admX.req = bb.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }, ok ? 'اتوافق ✓' : 'اترفض ✓');
  });
}

// Timestamps here come as millis, Firestore Timestamps or nothing at all. tms() falls back to
// "now" for a missing value, which would wreck every max(), so guard before using it.
const msOf = (v) => (!v ? 0 : (typeof v.toMillis === 'function' ? v.toMillis() : (typeof v === 'number' ? v : (Date.parse(v) || 0))));

// Entry count for one users doc. Accounts that went through the split migration have no e
// array any more: they keep msum.main (a per-month summary with n = number of entries), so
// the count comes from there. Reading users/{uid}/entries is not allowed for an admin.
const movesOf = (u) => {
  if (Array.isArray(u.e)) return u.e.length;
  const ms = u['msum.main'] || (u.msum && u.msum.main);
  if (ms && typeof ms === 'object') return Object.keys(ms).reduce((t, k) => t + (+(ms[k] && ms[k].n) || 0), 0);
  return 0;
};

// One read-only row per account, joining users/{uid} with subs, life, presence and stats.
// The lifetime flag that is really set lives in users/{uid}.lt; the newer life collection is
// mostly empty, so the list starts from lt and adds whatever life has on top.
export function admAccounts() {
  const idx = (arr) => { const m = new Map(); (arr || []).forEach((x) => m.set(x.id, x)); return m; };
  const U = idx(S.admX.users), L = idx(S.admX.life), P = idx(S.admX.pres), T = idx(S.admX.stats), SB = idx(S.allSubs);
  // an account is a uid that has a users doc or a subs doc; life/presence/stats alone are not accounts
  const ids = new Set([...U.keys(), ...SB.keys()]);
  return [...ids].map((id) => {
    const u = U.get(id) || {}, l = L.get(id) || {}, p = P.get(id) || {}, s = SB.get(id) || {}, t = T.get(id) || {};
    const lt = +u.lt || 0;
    return {
      id, lt, life: L.has(id), at: lt > 0 ? lt : (+l.at || 0),
      act: Math.max(msOf(u.updatedAt), msOf(p.last), msOf(s.last), msOf(t.last)),
      email: String(l.email || s.email || u.email || ''),
      name: String(u.nm || u.name || l.name || ''),
      eLen: Array.isArray(u.e) ? u.e.length : 0,
      msumN: movesOf(u),
      entries: (Array.isArray(u.e) ? u.e.length : 0) || (S.admEntCounts[id] != null ? S.admEntCounts[id] : movesOf(u)),
      counted: S.admEntCounts[id] != null,
      start: msOf(s.start),
      emig: u.emig === 1,
      hasUser: U.has(id),
      by: String(l.by || ''), code: String(l.code || ''),
      plan: String(s.plan || ''),
    };
  });
}

const admName = (a) => a.email || a.id.slice(0, 8);
// Arabic count for entries: 1 => حركة واحدة, 2 => حركتين, 3-10 => حركات, else حركة.
// Stat-card value: keeps the number and the currency on one line at 360px.
const bigNum = (v) => `<b dir="ltr" style="white-space:nowrap;font-size:${String(v).length > 9 ? '13px' : String(v).length > 7 ? '15px' : '17px'}">${v}</b>`;
const nAr = (n) => (n === 1 ? 'حركة واحدة' : n === 2 ? 'حركتين' : n <= 10 ? n + ' حركات' : n.toLocaleString('en-US') + ' حركة');

export function lifeSecHtml() {
  if (S.admSec !== 'life') return '';
  const rows = admAccounts().filter((a) => a.lt > 0 || a.life).sort((a, b) => b.at - a.at || b.act - a.act);
  const fromLt = rows.filter((a) => a.lt > 0).length, onlyLife = rows.length - fromLt;
  const q = S.admLQ.trim().toLowerCase();
  const shown = q ? rows.filter((a) => (a.email + ' ' + a.name + ' ' + a.id).toLowerCase().includes(q)) : rows;
  const noUsers = !(S.admX.users || []).length;
  return `<section><p class="eyebrow">الإدارة</p><h2>مدى الحياة</h2>
  <div class="adm-st"><div><b>${rows.length}</b><small>مفعّل مدى الحياة</small></div><div><b>${fromLt}</b><small>من الحساب (lt)</small></div><div><b>${onlyLife}</b><small>من مجموعة life بس</small></div></div>
  ${noUsers ? '<p class="sub bad" style="font-size:13px">مش قادر أقرا مستندات المستخدمين، فالقايمة ناقصة. محتاج سطر القواعد اللي في الرسالة.</p>' : ''}
  <label for="lq">دور بالإيميل أو الاسم أو رقم الحساب</label><input id="lq" type="text" dir="ltr" placeholder="name@example.com" value="${esc(S.admLQ)}">
  <p class="sub" id="lmsg" style="min-height:18px">${esc(S.admMsg)}</p>
  <section><p class="eyebrow">المفعّلين (${shown.length})</p>${shown.map((a) => `<div class="adm-u"><div><b dir="ltr">${esc(admName(a))}</b>${a.name && a.email ? ' · ' + esc(a.name) : ''}<small>اتفعّل ${dfmt(a.at)} · ${a.lt > 0 ? 'الحقل lt' : a.by === 'code' ? 'بالكود' : a.by === 'admin' ? 'تفعيل يدوي من الأدمن' : 'بالزر'}${a.code ? ' · كود ' + esc(a.code) : ''}</small><small>آخر نشاط ${dfmt(a.act)}${a.entries ? ' · ' + a.entries + ' حركة' : ''}</small></div><div class="adm-a">${a.life ? `<button type="button" data-lf="off" data-uid="${a.id}">إلغاء التفعيل</button>` : ''}</div></div>`).join('') || '<p class="sub">مفيش حسابات مفعّلة لسه.</p>'}</section>
  <section><p class="eyebrow">تفعيل يدوي</p><label for="lmn">إيميل الحساب</label><input id="lmn" type="text" dir="ltr" placeholder="name@example.com"><div class="srow2" style="margin-top:8px"><button class="btn" id="lmg" type="button">فعّله مدى الحياة</button></div></section>
</section>`;
}

// Real move counts: the entries subcollection has no cheap length, so each account gets
// one count() call (billed as one read per 1000 docs). Accounts that still carry the
// entries array are counted from it and need no call.
function admLoadCounts() {
  if (S.admCntBusy || S.admCntDone) return;
  const todo = admAccounts().filter((a) => a.hasUser && !a.eLen && S.admEntCounts[a.id] == null);
  if (!todo.length) { S.admCntDone = true; return; }
  S.admCntBusy = true;
  let i = 0;
  const step = () => {
    const batch = todo.slice(i, i + 6); i += 6;
    if (!batch.length) { S.admCntBusy = false; S.admCntDone = true; render(); return; }
    Promise.all(batch.map((a) => getCountFromServer(collection(S.db, 'users', a.id, 'entries'))
      .then((sn) => { S.admEntCounts[a.id] = sn.data().count; })
      .catch(() => { S.admEntCounts[a.id] = null; }))).then(() => { render(); step(); });
  };
  step();
}

export function usersSecHtml() {
  if (S.admSec !== 'users') return '';
  if (S.admUid) return accountDetailHtml();
  const uDocs = S.admX.users || [];
  const all = admAccounts().sort((a, b) => (b.act - a.act) || (a.email || a.id).localeCompare(b.email || b.id));
  const now = Date.now(), D = 864e5;
  const inLast = (a, days) => a.act > 0 && now - a.act <= days * D;
  const signedIn = (a, days) => a.start > 0 && now - a.start <= days * D;
  const moves = all.reduce((t, a) => t + a.entries, 0);
  const lifeN = all.filter((a) => a.lt > 0 || a.life).length;
  const online = (S.admX.pres || []).filter((p) => { const m = msOf(p.last); return m && now - m < 660000; }).length;
  const q = S.admUQ.trim().toLowerCase();
  const hit = q ? all.filter((a) => (a.email + ' ' + a.name + ' ' + a.id).toLowerCase().includes(q)) : all;
  const per = 20, pages = Math.max(1, Math.ceil(hit.length / per));
  const page = Math.min(Math.max(0, S.admUPage || 0), pages - 1);
  const shown = hit.slice(page * per, page * per + per);
  const day = (n) => n.toLocaleString('en-US');
  const signed = (n) => all.filter((a) => signedIn(a, n)).length;
  return `<section><p class="eyebrow">الإدارة</p><h2>الحسابات</h2>
  <div class="adm-st"><div><b>${all.length}</b><small>إجمالي الحسابات</small></div><div>${bigNum(day(moves))}<small>إجمالي الحركات</small></div><div><b>${lifeN}</b><small>مفعّل مدى الحياة</small></div><div><b>${online}</b><small>متصل دلوقتي</small></div></div>
  <div class="adm-st"><div><b>${all.filter((a) => inLast(a, 1)).length}</b><small>نشط آخر 24 ساعة</small></div><div><b>${all.filter((a) => inLast(a, 7)).length}</b><small>نشط آخر 7 أيام</small></div><div><b>${all.filter((a) => inLast(a, 30)).length}</b><small>نشط آخر 30 يوم</small></div><div><b dir="ltr">${signed(7)} / ${signed(30)}</b><small>تسجيلات 7 / 30 يوم</small></div></div>
  ${!uDocs.length ? '<p class="sub bad" style="font-size:13px">مفيش مستندات مستخدمين مقروءة، فالأرقام والقايمة ناقصة.</p>' : ''}
  ${S.admCntBusy ? '<p class="sub" style="font-size:13px;margin:4px 0 0">بيتحمّل عدد الحركات…</p>' : ''}
  <label for="uq">دور بالإيميل أو رقم الحساب</label><input id="uq" type="text" dir="ltr" placeholder="name@example.com" value="${esc(S.admUQ)}">
  <p class="sub" style="font-size:13px;margin:6px 0 0">آخر نشاط = أحدث تاريخ مسجّل في بيانات الحساب. تاريخ التسجيل = بداية الاشتراك. عدد الحركات = عدد مستندات الحركات المحفوظة للحساب.</p>
  <section><p class="eyebrow">${q ? 'نتيجة البحث (' + hit.length + ' من ' + all.length + ')' : 'كل الحسابات (' + all.length + ')'}</p>${shown.map((a) => `<div class="adm-u" data-uacc="${a.id}"><div><b dir="ltr">${esc(admName(a))}</b>${a.name && a.email ? ' · ' + esc(a.name) : ''}${a.lt > 0 || a.life ? ' <span class="tag ok">مدى الحياة</span>' : ''}<small>سجّل ${dfmt(a.start)} · ${a.lt > 0 ? 'مفعّل ' + dfmt(a.lt) : a.life ? 'مفعّل ' + dfmt(a.at) : 'مش مفعّل'}</small><small>${nAr(a.entries)} · آخر نشاط ${dfmt(a.act)}${a.emig ? ' · مترحّل' : ''}</small></div></div>`).join('') || '<p class="sub">مفيش حسابات لسه.</p>'}</section>
  ${pages > 1 ? `<div class="srow2" style="margin-top:8px"><button class="btn ghost" type="button" data-upage="${page - 1}" ${page <= 0 ? 'disabled' : ''}>السابق</button><button class="btn ghost" type="button" data-upage="${page + 1}" ${page >= pages - 1 ? 'disabled' : ''}>التالي</button></div><p class="sub" style="text-align:center;font-size:13px;margin:6px 0 0">صفحة ${page + 1} من ${pages}</p>` : ''}
</section>`;
}

export function bindLifeAdmin() {
  if (S.admSec !== 'life') return;
  const $q = (id) => document.querySelector(id);
  const lfRefresh = async () => {
    try {
      const a = await getDocs(collection(S.db, 'life'));
      S.admX.life = a.docs.map((x) => ({ id: x.id, ...x.data() }));
    } catch (e) {}
    render();
  };
  const lqEl = $q('#lq'); if (lqEl) lqEl.oninput = () => { S.admLQ = lqEl.value; render(); };
  const lmg = $q('#lmg'); if (lmg) lmg.onclick = () => {
    const em = ($q('#lmn').value || '').trim().toLowerCase();
    const sub2 = S.allSubs.find((x) => String(x.email || '').toLowerCase() === em);
    if (!em) { S.admMsg = 'اكتب إيميل الحساب.'; return render(); }
    if (!sub2) { S.admMsg = 'مفيش حساب بالإيميل ده.'; return render(); }
    if ((S.admX.life || []).some((x) => x.id === sub2.id)) { S.admMsg = 'الحساب ده مفعّل أصلًا.'; return render(); }
    admDo(async () => {
      await setDoc(doc(S.db, 'users', sub2.id), { lt: Date.now() }, { merge: true });
      await setDoc(doc(S.db, 'life', sub2.id), { uid: sub2.id, email: em, at: Date.now(), by: 'admin', code: '' }, { merge: true });
      admLog('تفعيل مدى الحياة يدوي', em);
      await lfRefresh();
    }, 'اتفعّل مدى الحياة ✓');
  };
  document.querySelectorAll('[data-lf]').forEach((b) => b.onclick = () => {
    const act = b.dataset.lf;
    if (act === 'off') {
      const x = (S.admX.life || []).find((y) => y.id === b.dataset.uid); if (!x) return;
      if (!confirm('تلغي تفعيل مدى الحياة لـ ' + (x.email || x.id.slice(0, 8)) + '؟')) return;
      admDo(async () => {
        await setDoc(doc(S.db, 'users', x.id), { lt: 0 }, { merge: true });
        await deleteDoc(doc(S.db, 'life', x.id));
        admLog('إلغاء تفعيل مدى الحياة', x.email || x.id.slice(0, 8));
        await lfRefresh();
      }, 'اتلغى التفعيل ✓');
    }
  });
}

export function adminView() {
  const c = S.cfg || { sub: false, trial: 14, msg: '' };
  const gn = Object.assign({ r: 1, b: 1, c: 1, t: 1, hr: 21 }, c.n || {}); gn.hr = +gn.hr || 21;
  const mnt = Object.assign({ on: false, msg: '' }, c.maint || {});
  const rows = S.allSubs.slice().sort((a, b) => tms(b.start) - tms(a.start));
  const emailOf = (id) => { const x = S.allSubs.find((y) => y.id === id); return (x && x.email) || ''; };
  const cnt = { all: rows.length, tr: 0, bad: 0, ok: 0 };
  rows.forEach((x) => { const k = stTxt(x)[1]; if (k === 'tr') cnt.tr++; else if (k === 'bad') cnt.bad++; else cnt.ok++; });
  const online = S.admX.pres.filter((p) => Date.now() - tms(p.last) < 660000).length;
  const devU = S.admX.push.length, devN = S.admX.push.reduce((s, x) => s + ((x.tokens || []).length), 0);
  const leftOf = (x) => {
    const now = Date.now();
    if (x.plan === 'trial' || !x.plan) { const end = tms(x.start) + ((+c.trial || 14) + (+x.ext || 0)) * DAY; return Math.ceil((end - now) / DAY); }
    if (x.plan === 'active') { const u = +x.until || 0; return u ? Math.ceil((u - now) / DAY) : 9999; }
    return null;
  };
  const days14 = [...Array(14)].map((v, k) => new Date(Date.now() - (13 - k) * DAY));
  const dk = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const perDay = days14.map((d) => rows.filter((x) => dk(new Date(tms(x.start))) === dk(d)).length);
  const mx = Math.max(1, ...perDay);
  const growth = `<style>.gb{display:inline-block;width:6.2%;margin:0 .3%;text-align:center;vertical-align:bottom}.gb i{display:block;background:#2e9e5b;border-radius:4px 4px 0 0;min-height:3px}.gb small{font-size:13px;color:#8a938a}</style><div style="height:74px;display:flex;align-items:flex-end">${perDay.map((n, k) => `<div class="gb"><i style="height:${Math.max(3, Math.round(n / mx * 60))}px" title="${days14[k].getDate()}/${days14[k].getMonth() + 1}: ${n}"></i><small>${days14[k].getDate()}</small></div>`).join('')}</div>`;
  const funnel = `<div class="adm-st"><div><b>${cnt.all}</b><small>سجّلوا</small></div><div><b>${cnt.tr}</b><small>في التجربة</small></div><div><b>${cnt.ok}</b><small>كمّلوا (مشترك/مجاني)</small></div><div><b>${cnt.bad}</b><small>خلصت</small></div></div>`;
  const expRows = rows.filter((x) => { const k = stTxt(x)[1], l = leftOf(x); return (k === 'tr' && l !== null && l <= 3) || (x.plan === 'active' && l !== null && l <= 5) || k === 'bad'; }).sort((a, b) => (leftOf(a) || 0) - (leftOf(b) || 0)).slice(0, 8);
  const expHtml = expRows.map((x) => { const [t, k] = stTxt(x), l = leftOf(x); const lt = k === 'bad' ? 'خلصت' : ('فاضل ' + l + ' يوم'); const em = esc(x.email || x.id.slice(0, 8)); return `<div class="adm-u"><div><b dir="ltr">${em}</b><small>${lt}</small><span class="tag ${k}">${t}</span></div><div class="adm-a"><button type="button" data-a="e" data-id="${x.id}">+7 تجربة</button>${x.email ? `<a href="mailto:${em}" style="align-self:center">✉</a>` : ''}</div></div>`; }).join('') || '<p class="sub">مفيش حد قرب يخلص. 👌</p>';
  const useRows = S.admX.stats.slice().sort((a, b) => tms(b.last) - tms(a.last)).slice(0, 10);
  const useHtml = useRows.map((s) => `<div class="row"><div><b dir="ltr">${esc(emailOf(s.id) || s.id.slice(0, 8))}</b><small>${+s.e || 0} حركة · ${+s.m || 0} الشهر ده · نشط ${+s.d || 0} يوم · آخر نشاط ${dfmt(s.last)}</small></div></div>`).join('') || '<p class="sub">الإحصائيات بتتجمع مع استخدام الناس للنسخة الجديدة.</p>';
  const tpls = [['ترحيب', 'أهلاً بيك في فلوسي 👋', 'سجّل مصاريفك يومياً وهتلاقي تقريرك جاهز آخر الشهر.'], ['تذكير', 'فلوسي 💚', 'افتكر تسجّل مصاريف النهاردة، دقيقة واحدة تكفي.'], ['عرض', 'عرض خاص 🎁', 'اشترك دلوقتي واستفيد بالعرض الخاص. كلم الإدارة للتفاصيل.']];
  const bcRows = S.admX.bc.slice().sort((a, b) => tms(b.at) - tms(a.at)).slice(0, 8);
  const bcHtml = bcRows.map((x) => `<div class="row"><div><b>${esc(x.t || '')}</b><small>${x.to === 'all' ? 'لكل المستخدمين' : 'لمستخدم واحد'} · ${x.done ? 'وصل ' + (+x.n || 0) + ' جهاز' : 'جاري الإرسال…'} · ${dfmt(x.at)}</small></div></div>`).join('') || '<p class="sub">لسه مفيش إشعارات اتبعتت.</p>';
  const q = S.admQ.trim().toLowerCase();
  const uRows = q ? rows.filter((x) => (x.email || '').toLowerCase().includes(q) || x.id.toLowerCase().includes(q)) : rows;
  const usersHtml = uRows.map((x) => { const [t, k] = stTxt(x); return `<div class="adm-u"><div><b dir="ltr">${esc(x.email || x.id.slice(0, 8))}</b>${S.admX.banned.some((z) => z.id === x.id) ? ' <span class="tag bad">مقفول</span>' : ''}<small>سجل ${dfmt(x.start)} · آخر دخول ${dfmt(x.last)} · ${+x.n || 0} مرة</small><span class="tag ${k}">${t}</span></div><div class="adm-a"><button type="button" data-a="m" data-id="${x.id}">اشتراك 30 يوم</button><button type="button" data-a="y" data-id="${x.id}">سنة</button><button type="button" data-a="f" data-id="${x.id}">مجاني</button><button type="button" data-a="e" data-id="${x.id}">+7 تجربة</button><button type="button" data-a="x" data-id="${x.id}">+ أيام</button><button type="button" data-a="u" data-id="${x.id}">لتاريخ</button><button type="button" data-a="s" data-id="${x.id}">إيقاف</button>${S.admX.banned.some((z) => z.id === x.id) ? `<button type="button" data-a="unban" data-id="${x.id}">فك القفل</button>` : `<button type="button" data-a="ban" data-id="${x.id}">قفل نهائي</button>`}<button type="button" data-a="d" data-id="${x.id}">حذف بيانات</button></div></div>`; }).join('') || '<p class="sub">مفيش نتائج.</p>';
  const fbRows = S.admX.fb.slice().sort((a, b) => tms(b.at) - tms(a.at)).slice(0, 20);
  const fbHtml = fbRows.map((x) => `<div class="row"><div><b>${esc(x.msg || '')}</b><small dir="ltr">${esc(emailOf(x.by) || (x.by || '').slice(0, 8))}</small><small>${dfmt(x.at)}</small></div><button class="btn ghost" type="button" data-fd="${x.id}" style="padding:6px 10px;font-size:13px">حذف</button></div>`).join('') || '<p class="sub">مفيش رسائل لسه.</p>';
  const alerts = admAlerts();
  const alertsHtml = alerts.length ? alerts.map((a) => `<div class="adm-u"><div><b>${a.i} ${esc(a.msg)}</b></div></div>`).join('') : '<p class="sub">مفيش تنبيهات — كل الحسابات شكلها طبيعي ✓</p>';
  const errAgg = {};
  S.admX.err.forEach((x) => {
    const k = (x.by || '') + '|' + String(x.msg || '');
    if (!errAgg[k]) errAgg[k] = { by: x.by, msg: String(x.msg || ''), n: 0, at: x.at, tm: 0 };
    errAgg[k].n++; if (tms(x.at) > errAgg[k].tm) { errAgg[k].tm = tms(x.at); errAgg[k].at = x.at; }
  });
  const errRows = Object.values(errAgg).sort((a, b) => b.tm - a.tm).slice(0, 20);
  const errX = { 'permission-denied': 'صلاحيات: العملية اترفضت من قواعد قاعدة البيانات', 'unavailable': 'الخدمة مش متاحة مؤقتًا (شبكة أو سيرفر)', 'not-found': 'البيانات أو الحساب مش موجود', 'Script error.': 'خطأ برمجي في المتصفح', 'script-error': 'خطأ برمجي في المتصفح' };
  const errHtml = errRows.length ? `<section><p class="eyebrow">آخر أخطاء التطبيق</p>${errRows.map((x) => { const m = x.msg.match(/^([a-z-]+):\s*(.*)$/i); const op = m ? m[1] : 'general', code = (m ? m[2] : x.msg).slice(0, 80), ex = errX[code] || ''; return `<div class="row"><div><b dir="ltr">${esc(emailOf(x.by) || (x.by || '').slice(0, 8))}</b><small>العملية: <span dir="ltr">${esc(op)}</span> · الكود: <span dir="ltr">${esc(code)}</span></small>${ex ? `<small>${esc(ex)}</small>` : ''}<small>اتكرر ${x.n} ${x.n > 2 ? 'مرات' : 'مرة'} · آخرها ${dfmt(x.at)}</small></div></div>`; }).join('')}</section>` : '';
  const logRows = S.admX.log.slice().sort((a, b) => tms(b.at) - tms(a.at)).slice(0, 30);
  const logHtml = logRows.map((x) => `<div class="row"><div><small>${dfmt(x.at)} — ${esc(x.a || '')}${x.note ? ' · ' + esc(x.note) : ''}</small></div></div>`).join('') || '<p class="sub">لسه مفيش عمليات مسجلة.</p>';
  shell(`${admMenuHtml()}${lifeSecHtml()}${reqSecHtml()}${usersSecHtml()}${S.admSec === '' ? `<section><p class="eyebrow">نظرة سريعة</p><div class="adm-st"><div><b>${cnt.all}</b><small>سجّلوا</small></div><div><b>${cnt.tr}</b><small>في التجربة</small></div><div><b>${online}</b><small>متصل دلوقتي</small></div></div><section><p class="eyebrow">رصد تلقائي</p><h2>تنبيهات</h2>${alertsHtml}${errHtml}</section><section><p class="eyebrow">متابعة</p><h2>قرب يخلصوا</h2>${expHtml}</section><p class="sub" style="text-align:center;font-size:13px">اختار قسم من الأيقونات فوق ☝️</p></section>` : ''}${S.admSec === 'subs' ? `<section><p class="eyebrow">الإدارة</p><h2>الاشتراكات</h2>
  <div class="row"><div><b>وضع الاشتراك: ${c.sub ? 'شغال' : 'مقفول'}</b><small>${c.sub ? 'المستخدمين اللي تجربتهم خلصت مش هيقدروا يسجلوا.' : 'الكل بيستخدم مجاناً. شغّله لما تحب.'}</small></div><button class="btn ${c.sub ? 'ghost' : ''}" id="asw" type="button">${c.sub ? 'اقفله' : 'شغّله'}</button></div>
  <label for="atr">أيام التجربة المجانية</label><input id="atr" type="text" inputmode="numeric" value="${+c.trial || 14}">
  <label for="agr">أيام فترة السماح بعد الانتهاء (استخدام عادي قبل القفل)</label><input id="agr" type="text" inputmode="numeric" value="${+c.grace || 0}">
  <label for="apm">سعر الاشتراك الشهري (جنيه - اختياري)</label><input id="apm" type="text" inputmode="decimal" value="${c.pm ? esc(String(c.pm)) : ''}">
  <label for="apy">سعر الاشتراك السنوي (جنيه - اختياري)</label><input id="apy" type="text" inputmode="decimal" value="${c.py ? esc(String(c.py)) : ''}">
  <label for="awa">رقم واتساب الإدارة بكود الدولة (زر تواصل في رسالة الانتهاء)</label><input id="awa" type="text" inputmode="tel" dir="ltr" value="${esc(c.wa || '')}">
  <label for="amg">الرسالة اللي بتظهر لما الاشتراك يخلص</label><input id="amg" type="text" maxlength="120" value="${esc(c.msg || '')}">
  <button class="btn sec" id="asave" type="button">حفظ الإعدادات</button><p class="sub" id="amsg" style="font-size:13px">${esc(S.admMsg)}</p></section>
` : ''}${S.admSec === 'money' ? `<section><p class="eyebrow">Pro والإعلانات</p><h2>الربح والمميزات</h2>
  <div class="row"><div><b>إعلان البانر في الرئيسية</b><small>بيظهر لغير المشتركين بس</small></div><button class="btn ${c.ads === false ? 'ghost' : ''}" id="aads" type="button">${c.ads === false ? 'مقفول' : 'شغال'}</button></div>
  <div class="row"><div><b>افتح يوم Pro بإعلان</b><small>زر مشاهدة إعلان مقابل 24 ساعة Pro</small></div><button class="btn ${c.wad === false ? 'ghost' : ''}" id="awad" type="button">${c.wad === false ? 'مقفول' : 'شغال'}</button></div>
  <div class="row"><div><b>عرض آخر يومين تجربة</b><small>خصم أول شهر لما التجربة تقرب تخلص</small></div><button class="btn ${c.offer === false ? 'ghost' : ''}" id="aoff" type="button">${c.offer === false ? 'مقفول' : 'شغال'}</button></div>
  <label for="apo">سعر أول شهر في العرض (جنيه)</label><input id="apo" type="text" inputmode="decimal" value="${c.po ? esc(String(c.po)) : ''}">
  <label for="awsec">مدة الإعلان التجريبي بالثواني</label><input id="awsec" type="text" inputmode="numeric" value="${+c.wadSec || 30}">
  <p class="sub" style="font-size:13px">الميزات المقفولة على غير المشتركين:</p>
  <div class="row"><div><b>التقارير المتقدمة</b></div><button class="btn ${c.pf && c.pf.reports === false ? 'ghost' : ''}" data-pf="reports" type="button">${c.pf && c.pf.reports === false ? 'مفتوحة للكل' : 'Pro بس'}</button></div>
  <div class="row"><div><b>تصدير PDF</b></div><button class="btn ${c.pf && c.pf.pdf === false ? 'ghost' : ''}" data-pf="pdf" type="button">${c.pf && c.pf.pdf === false ? 'مفتوحة للكل' : 'Pro بس'}</button></div>
  <div class="row"><div><b>ميزانيات ومحافظ بلا حدود</b></div><button class="btn ${c.pf && c.pf.budgets === false ? 'ghost' : ''}" data-pf="budgets" type="button">${c.pf && c.pf.budgets === false ? 'مفتوحة للكل' : 'Pro بس'}</button></div>
  <div class="row"><div><b>ديون بلا حدود</b><small>لو Pro بس، المجاني ليه حد ثابت</small></div><button class="btn ${c.pf && c.pf.debts === false ? 'ghost' : ''}" data-pf="debts" type="button">${c.pf && c.pf.debts === false ? 'بلا حدود للكل' : 'حد للمجاني'}</button></div>
  <div class="row"><div><b>مشاركة الجمعيات والديون</b></div><button class="btn ${c.pf && c.pf.share === false ? 'ghost' : ''}" data-pf="share" type="button">${c.pf && c.pf.share === false ? 'مفتوحة للكل' : 'Pro بس'}</button></div>
  <label for="adfree">عدد الديون المسموح في النسخة المجانية</label><input id="adfree" type="text" inputmode="numeric" value="${+c.dfree || 5}">
  <button class="btn sec" id="apfsave" type="button">حفظ إعدادات الربح</button></section>
` : ''}${S.admSec === 'voice' ? `<section><p class="eyebrow">تعلّم من الكلام</p><h2>تصحيح الصوت</h2>
  <p class="sub" style="font-size:13px">الجمل اللي البارس مافهمهاش أو المستخدم عدّلها قبل الحفظ. اكتب الصح واضغط «أضف قاعدة» — القاعدة بتتطبق فورًا من غير نشر.</p>
  ${S.vqList.length ? S.vqList.slice(0, 40).map((x, k) => `<div class="card"><b>«${esc(x.t)}»</b><small>${esc(x.why === 'edit' ? 'المستخدم عدّلها' : 'مالقاش المبلغ')}${x.em ? ' · ' + esc(x.em) : ''}${x.f && x.f.amt ? ' · فهم: ' + esc(fmt(x.f.amt)) : ''}</small>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><input id="vqa${k}" type="text" inputmode="decimal" placeholder="المبلغ" value="${x.f && x.f.amt ? x.f.amt : ''}" style="flex:1 1 80px;min-width:70px;padding:9px;border-radius:10px;border:1px solid #d8d2c8">
    <select id="vqc${k}" style="flex:1 1 120px;padding:9px;border-radius:10px;border:1px solid #d8d2c8">${CATS.map((c) => `<option value="${c.v}" ${x.f && x.f.cat === c.v ? 'selected' : ''}>${esc(c.l)}</option>`).join('')}</select>
    <select id="vqs${k}" style="flex:1 1 120px;padding:9px;border-radius:10px;border:1px solid #d8d2c8"><option value="0">بدون فرع</option>${Object.keys(PRESETS).flatMap((c) => subList(c)).concat(S.store.sc || []).map((b) => `<option value="${b.i}" ${x.f && x.f.sub === b.i ? 'selected' : ''}>${esc(catLabel(b.c) + ' › ' + b.l)}</option>`).join('')}</select>
    <button class="btn sec" data-vq="${k}" type="button" style="flex:1 1 100%;margin-top:2px">أضف قاعدة</button></div></div>`).join('') : '<p class="sub">مفيش جمل محتاجة تصحيح دلوقتي. 👌</p>'}
  </section>
  <section><p class="eyebrow">شغالة دلوقتي</p><h2>القواعد (${S.vRules.length})</h2>
  ${S.vRules.length ? S.vRules.map((r, k) => `<div class="row"><div><b>«${esc(r.t)}»</b><small>${esc(fmt(+r.amt))} · ${esc(r.cat === 'in' ? 'دخل' : catLabel(r.cat))}${r.note ? ' · ' + esc(r.note) : ''}</small></div><button class="btn ghost" data-vr="${k}" type="button">امسح</button></div>`).join('') : '<p class="sub">مفيش قواعد لسه.</p>'}</section>
` : ''}${S.admSec === 'tools' ? `<section><p class="eyebrow">تجربة المشاهدة</p><h2>معاينة التطبيق كـ</h2>
  <p class="sub" style="font-size:13px">بتغير شكل التطبيق عندك أنت بس على الجهاز ده عشان تجرب كل الحالات — مبتأثرش على أي مستخدم ولا على البيانات.</p>
  <select id="apv" style="width:100%;padding:10px;border-radius:10px;border:1px solid #d8d2c8;background:#fff">
    <option value="" ${!S.pvAs ? 'selected' : ''}>الواقعي (حسابك زي ما هو)</option>
    <option value="free" ${S.pvAs === 'free' ? 'selected' : ''}>مستخدم تجربته خلصت (مجاني)</option>
    <option value="trial2" ${S.pvAs === 'trial2' ? 'selected' : ''}>تجربة فاضل فيها يومين</option>
    <option value="ad" ${S.pvAs === 'ad' ? 'selected' : ''}>مجاني فاتح Pro بإعلان النهارده</option>
  </select></section>
  <section><p class="eyebrow">وضع الصيانة</p><h2>قفل مؤقت للتطبيق</h2>
  <div class="row"><div><b>الصيانة: ${mnt.on ? 'شغالة' : 'مقفولة'}</b><small>لما تشتغل، أي حد غير الأدمن يشوف رسالة الصيانة بس.</small></div><button class="btn ${mnt.on ? 'ghost' : ''}" id="amnt" type="button">${mnt.on ? 'اقفلها' : 'شغّلها'}</button></div>
  <label for="amnm">رسالة الصيانة</label><input id="amnm" type="text" maxlength="120" value="${esc(mnt.msg || '')}" placeholder="مثال: بنطور التطبيق، نرجع بعد ساعة."></section>
` : ''}${S.admSec === 'notif' ? `<section><p class="eyebrow">للكل</p><h2>الإشعارات التلقائية</h2>
  <p class="sub" style="font-size:13px">التحكم هنا بس وبيتطبق على كل المستخدمين.</p>
  <div class="chips">${[['r', 'تذكير يومي'], ['b', 'الميزانية 80٪'], ['c', 'مصروف ثابت'], ['t', 'التجربة والاشتراك']].map(([k, l]) => `<button type="button" class="chip ${gn[k] ? 'on' : ''}" data-gn="${k}">${l}</button>`).join('')}</div>
  <label>ساعة التذكير اليومي</label><div class="chips">${[[19, '7 م'], [20, '8 م'], [21, '9 م'], [22, '10 م']].map(([v, l]) => `<button type="button" class="chip ${gn.hr === v ? 'on' : ''}" data-ghr="${v}">${l}</button>`).join('')}</div></section>
` : ''}${S.admSec === 'stats' ? `<section><p class="eyebrow">إحصائيات</p><div class="adm-st"><div><b>${cnt.all}</b><small>الكل</small></div><div><b>${cnt.tr}</b><small>تجربة</small></div><div><b>${cnt.ok}</b><small>مشترك/مجاني</small></div><div><b>${cnt.bad}</b><small>منتهي</small></div></div>
  <div class="adm-st" style="margin-top:8px"><div><b>${online}</b><small>متصل دلوقتي</small></div><div><b>${devU}</b><small>مستخدم مفعّل الإشعارات</small></div><div><b>${devN}</b><small>جهاز مسجل</small></div><div><b>${S.admX.fb.length}</b><small>رسالة من المستخدمين</small></div></div>
  <button class="btn ghost" id="aref" type="button" style="margin-top:8px">تحديث البيانات</button></section>
  <section><p class="eyebrow">آخر ١٤ يوم</p><h2>نمو المستخدمين</h2>${growth}
  <p class="sub" style="font-size:13px">عدد التسجيلات الجديدة كل يوم.</p></section>
  <section><p class="eyebrow">رحلة المستخدم</p><h2>قمع التجربة</h2>${funnel}
  <p class="sub" style="font-size:13px">سجّلوا → في التجربة → كمّلوا بعدها أو خلصت.</p></section>
` : ''}${S.admSec === 'subs' ? `<section><p class="eyebrow">متابعة</p><h2>قرب يخلصوا</h2>${expHtml}</section>` : ''}${S.admSec === 'stats' ? `
  <section><p class="eyebrow">بدون أرقام حسابات</p><h2>استخدام التطبيق</h2>${useHtml}</section>
` : ''}${S.admSec === 'notif' ? `<section><p class="eyebrow">إشعار</p><h2>ابعت إشعار</h2>
  <label for="bto">لمين</label><select id="bto"><option value="all">كل المستخدمين</option><option value="seg:trial">اللي في التجربة</option><option value="seg:expired">اللي خلصت تجربتهم</option><option value="seg:active">المشتركين</option>${rows.map((x) => `<option value="${x.id}">${esc(x.email || x.id.slice(0, 8))}</option>`).join('')}</select>
  <div class="chips" style="margin:6px 0">${tpls.map((tp, k) => `<button type="button" class="chip" data-tpl="${k}">${tp[0]}</button>`).join('')}</div>
  <label for="btt">العنوان</label><input id="btt" type="text" maxlength="60">
  <label for="btb">الرسالة</label><input id="btb" type="text" maxlength="160">
  <button class="btn sec" id="bsend" type="button">ابعت</button><p class="sub" style="font-size:13px">بيتبعت مع أقرب دورة إرسال (ممكن تاخد لحد ساعتين) لمين فعّل التنبيهات.</p>
  <h3 class="mg">آخر الإشعارات</h3>${bcHtml}</section>
` : ''}${S.admSec === 'subs' ? `<section><p class="eyebrow">المستخدمين</p><input id="bq" type="text" placeholder="دور بالإيميل…" value="${esc(S.admQ)}" style="margin-bottom:8px">${usersHtml}</section>
` : ''}${S.admSec === 'inbox' ? `<section><p class="eyebrow">من المستخدمين</p><h2>رسائل ورأي الناس</h2>${fbHtml}</section>
` : ''}${S.admSec === 'log' ? `<section><p class="eyebrow">مراجعة</p><h2>سجل عمليات الإدارة</h2>${logHtml}</section>` : ''}`);
  const $q = (id) => $(id) || { set onclick(f) {}, set onchange(f) {}, set onsubmit(f) {}, value: '', textContent: '', classList: { contains: () => false } };
  document.querySelectorAll('[data-asec]').forEach((b) => b.onclick = () => { S.admSec = b.dataset.asec; render(); });
  document.querySelectorAll('[data-vq]').forEach((b) => b.onclick = async () => {
    const k = +b.dataset.vq, x = S.vqList[k]; if (!x) return;
    const a = num(($('#vqa' + k) || {}).value); const c = ($('#vqc' + k) || {}).value; const sb = +(($('#vqs' + k) || {}).value || 0);
    if (!(a > 0)) { S.admMsg = 'اكتب المبلغ الصح.'; render(); return; }
    if (!CATS.some((y) => y.v === c)) { S.admMsg = 'اختار تصنيف.'; render(); return; }
    try {
      await setDoc(doc(collection(S.db, 'vrules')), { t: nrm(x.t), amt: a, cat: c, sub: c === 'in' ? 0 : sb, note: '', ts: serverTimestamp(), by: S.user.uid });
      S.vqList = S.vqList.filter((y) => y.id !== x.id);
      try { await deleteDoc(doc(S.db, 'vq', x.id)); } catch (e) {}
      await loadVRules(true); S.admMsg = 'اتضافت قاعدة ✓';
    } catch (e) { S.admMsg = 'مقدرناش نضيف القاعدة.'; }
    render();
  });
  document.querySelectorAll('[data-vr]').forEach((b) => b.onclick = async () => {
    const r = S.vRules[+b.dataset.vr]; if (!r) return;
    try { await deleteDoc(doc(S.db, 'vrules', r.id)); await loadVRules(true); S.admMsg = 'اتمسحت القاعدة.'; } catch (e) { S.admMsg = 'مقدرناش نمسح.'; }
    render();
  });
  $q('#asw').onclick = () => { if (!confirm(c.sub ? 'تقفل وضع الاشتراك؟ الكل هيرجع يستخدم مجاناً.' : 'تشغل وضع الاشتراك؟ اللي تجربته خلصت هيتوقف عن التسجيل.')) return; admDo(() => { admLog(c.sub ? 'قفل وضع الاشتراك' : 'تشغيل وضع الاشتراك'); return setDoc(doc(S.db, 'config', 'app'), { sub: !c.sub }, { merge: true }); }, c.sub ? 'اتقفل ✓' : 'اتشغل ✓'); };
  $q('#asave').onclick = () => { const t = parseInt(digits($q('#atr').value), 10); if (!(t >= 1 && t <= 365)) { S.admMsg = 'أيام التجربة من 1 لـ 365.'; return render(); } const g = parseInt(digits($q('#agr').value), 10) || 0; if (g < 0 || g > 30) { S.admMsg = 'فترة السماح من 0 لـ 30 يوم.'; return render(); } admDo(() => { admLog('حفظ إعدادات الاشتراك'); return setDoc(doc(S.db, 'config', 'app'), { sub: !!c.sub, trial: t, grace: g, msg: $q('#amg').value.trim().slice(0, 120), pm: digits($q('#apm').value), py: digits($q('#apy').value), wa: digits($q('#awa').value) }, { merge: true }); }, 'اتحفظت ✓'); };
  const aTg = (id, k) => { const b = $q(id); if (b) b.onclick = () => admDo(() => { admLog('تبديل ' + k); return setDoc(doc(S.db, 'config', 'app'), { [k]: c[k] === false ? true : false }, { merge: true }); }, 'اتحفظ ✓'); };
  aTg('#aads', 'ads'); aTg('#awad', 'wad'); aTg('#aoff', 'offer');
  document.querySelectorAll('[data-pf]').forEach((b) => b.onclick = () => { const k = b.dataset.pf, cur = !(c.pf && c.pf[k] === false); admDo(() => { admLog('تبديل ميزة Pro', k); return setDoc(doc(S.db, 'config', 'app'), { pf: { [k]: !cur } }, { merge: true }); }, 'اتحفظ ✓'); });
  const apfs = $q('#apfsave'); if (apfs) apfs.onclick = () => admDo(() => { admLog('حفظ إعدادات الربح'); return setDoc(doc(S.db, 'config', 'app'), { po: digits($q('#apo').value), wadSec: Math.min(120, Math.max(3, +digits($q('#awsec').value) || 30)), dfree: Math.min(50, Math.max(1, +digits($q('#adfree').value) || 5)) }, { merge: true }); }, 'اتحفظت ✓');
  const apv = $q('#apv'); if (apv) apv.onchange = () => { S.pvAs = apv.value; try { localStorage.setItem('fulusi.pvAs', S.pvAs); } catch (e) {} render(); };
  $q('#amnt').onclick = () => { const on = !mnt.on; if (on && !confirm('تشغل وضع الصيانة؟ المستخدمين هيقفل عندهم التطبيق لحد ما تقفله.')) return; admDo(() => { admLog(on ? 'تشغيل الصيانة' : 'إيقاف الصيانة'); return setDoc(doc(S.db, 'config', 'app'), { maint: { on, msg: $q('#amnm').value.trim().slice(0, 120) } }, { merge: true }); }, on ? 'الصيانة شغالة ✓' : 'الصيانة اتقفلت ✓'); };
  document.querySelectorAll('[data-gn]').forEach((b) => b.onclick = () => { const k = b.dataset.gn; admDo(() => { admLog('تبديل إشعار تلقائي', k); return setDoc(doc(S.db, 'config', 'app'), { n: { [k]: gn[k] ? 0 : 1 } }, { merge: true }); }, 'اتحفظ ✓'); });
  document.querySelectorAll('[data-ghr]').forEach((b) => b.onclick = () => admDo(() => { admLog('تغيير ساعة التذكير', b.dataset.ghr); return setDoc(doc(S.db, 'config', 'app'), { n: { hr: +b.dataset.ghr } }, { merge: true }); }, 'اتحفظ ✓'));
  $q('#aref').onclick = async () => { try { const sn = await getDocs(collection(S.db, 'subs')); S.allSubs = sn.docs.map((x) => ({ id: x.id, ...x.data() })); } catch (e) {} await admLoad(); render(); };
  document.querySelectorAll('[data-tpl]').forEach((b) => b.onclick = () => { const tp = tpls[+b.dataset.tpl]; $q('#btt').value = tp[1]; $q('#btb').value = tp[2]; });
  $q('#bq').oninput = () => { S.admQ = $q('#bq').value; render(); };
  $q('#uq').oninput = () => { S.admUQ = $q('#uq').value; S.admUPage = 0; render(); };
  document.querySelectorAll('[data-upage]').forEach((b) => b.onclick = () => { S.admUPage = Math.max(0, +b.dataset.upage || 0); render(); });
  if (S.admSec === 'users' && !S.admUid) admLoadCounts();
  document.querySelectorAll('[data-uacc]').forEach((b) => b.onclick = () => {
    S.admUid = b.dataset.uacc; S.admEnts = null; S.admEntCur = null; S.admEntEnd = false; S.admEntErr = ''; S.admEntN = 50;
    render(); admEntMore(S.admUid);
  });
  const ub = $q('[data-uback]'); if (ub) ub.onclick = () => { S.admUid = ''; S.admEnts = null; S.admEntCur = null; render(); };
  const ue = $q('[data-uent]'); if (ue) ue.onclick = () => { S.admEntN += 50; render(); admEntMore(S.admUid); };
  $q('#bsend').onclick = () => { const t = $q('#btt').value.trim(), m = $q('#btb').value.trim(), to = $q('#bto').value; if (!t || !m) { S.admMsg = 'اكتب العنوان والرسالة.'; return render(); } let targets = null, label = 'لكل المستخدمين؟'; if (to === 'seg:trial') { targets = rows.filter((x) => stTxt(x)[1] === 'tr').map((x) => x.id); label = 'لللي في التجربة (' + targets.length + ')؟'; } else if (to === 'seg:expired') { targets = rows.filter((x) => stTxt(x)[1] === 'bad').map((x) => x.id); label = 'لللي خلصت تجربتهم (' + targets.length + ')؟'; } else if (to === 'seg:active') { targets = rows.filter((x) => x.plan === 'active').map((x) => x.id); label = 'للمشتركين (' + targets.length + ')؟'; } else if (to !== 'all') { targets = [to]; label = 'للمستخدم ده؟'; } if (targets && !targets.length) { S.admMsg = 'الشريحة دي فاضية، مفيش حد فيها.'; return render(); } if (!confirm('تبعت الإشعار ' + label)) return; admDo(async () => { const list = targets || ['all']; for (const uid of list) { await setDoc(doc(collection(S.db, 'bc')), { t: t.slice(0, 60), b: m.slice(0, 160), to: uid, at: serverTimestamp(), done: 0 }); } admLog('إشعار يدوي', to === 'all' ? 'الكل' : (targets.length + ' مستخدم')); S.fastMsg = false; }, () => S.fastMsg ? '' : 'اتسجل، هيوصل مع أقرب دورة إرسال (لحد ساعتين) ✓'); };
  bindLifeAdmin();
  bindReqAdmin();
  document.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
    const x = S.allSubs.find((y) => y.id === b.dataset.id); if (!x) return; const r = doc(S.db, 'subs', x.id), a = b.dataset.a, now = Date.now(), em = x.email || x.id.slice(0, 8);
    if (a === 'm') admDo(() => { admLog('اشتراك 30 يوم', em); return updateDoc(r, { plan: 'active', until: now + 30 * DAY }); }, 'اتفعّل 30 يوم ✓');
    else if (a === 'y') admDo(() => { admLog('اشتراك سنة', em); return updateDoc(r, { plan: 'active', until: now + 365 * DAY }); }, 'اتفعّل سنة ✓');
    else if (a === 'f') admDo(() => { admLog('تحويل لمجاني', em); return updateDoc(r, { plan: 'free', until: 0 }); }, 'بقى مجاني ✓');
    else if (a === 'e') admDo(() => { admLog('تمديد 7 أيام', em); return updateDoc(r, { ext: (+x.ext || 0) + 7 }); }, 'اتزودت 7 أيام ✓');
    else if (a === 'x') { const n = parseInt(digits(prompt('كام يوم إضافي للتجربة؟', '7') || ''), 10); if (!(n >= 1 && n <= 365)) return; admDo(() => { admLog('تمديد ' + n + ' يوم', em); return updateDoc(r, { ext: (+x.ext || 0) + n }); }, 'اتزودت ' + n + ' يوم ✓'); }
    else if (a === 'u') { const v = prompt('اشتراك لحد تاريخ (YYYY-MM-DD):', new Date(now + 30 * DAY).toISOString().slice(0, 10)); if (!v) return; const ts = Date.parse(v + 'T23:59:59'); if (!(ts > now)) { S.admMsg = 'التاريخ مش مظبوط أو عدّى.'; return render(); } admDo(() => { admLog('اشتراك لتاريخ ' + v, em); return updateDoc(r, { plan: 'active', until: ts }); }, 'اتفعّل لحد ' + v + ' ✓'); }
    else if (a === 'd') { if (!confirm('تحذف بيانات المستخدم ده من السيرفر (الاشتراك والأجهزة والإحصائيات)؟ مفيش رجوع.')) return; if (!confirm('متأكد 100%؟ الحساب نفسه في Firebase Auth مش بينمسح من هنا.')) return; admDo(async () => { for (const cn of ['subs', 'push', 'stats', 'presence', 'users']) { try { await deleteDoc(doc(S.db, cn, x.id)); } catch (e) {} } admLog('حذف بيانات مستخدم', em); S.allSubs = S.allSubs.filter((y) => y.id !== x.id); }, 'اتحذفت بياناته ✓'); }
    else if (a === 'ban') { if (!confirm('قفل الحساب ده نهائياً؟ مش هيقدر يقرا أو يكتب بياناته خالص لحد ما تفك القفل.')) return; admDo(() => { admLog('قفل نهائي لمستخدم', em); return setDoc(doc(S.db, 'banned', x.id), { at: serverTimestamp() }); }, 'اتقفل نهائي ✓'); }
    else if (a === 'unban') admDo(() => { admLog('فك قفل مستخدم', em); return deleteDoc(doc(S.db, 'banned', x.id)); }, 'اتفك القفل ✓');
    else if (confirm('توقف المستخدم ده؟')) admDo(() => { admLog('إيقاف مستخدم', em); return updateDoc(r, { plan: 'expired' }); }, 'اتوقف ✓');
  });
  document.querySelectorAll('[data-fd]').forEach((b) => b.onclick = () => { if (!confirm('تحذف الرسالة دي؟')) return; admDo(() => { admLog('حذف رسالة مستخدم'); return deleteDoc(doc(S.db, 'feedback', b.dataset.fd)); }, 'اتحذفت ✓'); });
}

// ---- account detail (read-only) -------------------------------------------------
// The summary comes from the users doc the admin already reads: the entries array for
// accounts that still keep it, and the per-month summary for accounts that were migrated.
// The moves themselves come from users/{uid}/entries, 50 at a time.
const dmy = (v) => { const p = String(v || '').split('-'); return p.length >= 3 ? String(p[2]).padStart(2, '0') + '/' + p[1] + '/' + p[0] : p.length === 2 ? p[1] + '/' + p[0] : '—'; };

const eSum = (arr) => {
  const t = { n: arr.length, inc: 0, out: 0, save: 0, first: '', last: '' };
  arr.forEach((x) => { const a = +x.a || 0; if (x.k === 'i') t.inc += a; else if (x.c === 'save') t.save += a; else t.out += a; });
  const ds = arr.map((x) => String(x.m || '') + '-' + String(x.d || 0).padStart(2, '0')).filter((v) => v.length > 4).sort();
  if (ds.length) { t.first = ds[0]; t.last = ds[ds.length - 1]; }
  return t;
};

const mSum = (u) => {
  const ms = u['msum.main'] || (u.msum && u.msum.main) || {};
  const keys = Object.keys(ms).sort();
  const t = { n: 0, inc: 0, out: 0, save: 0, first: keys[0] || '', last: keys[keys.length - 1] || '', months: [] };
  keys.forEach((k) => { const m = ms[k] || {}; const n = +(m.n || 0); t.n += n; t.inc += +(m.i || 0); t.out += +(m.o || 0); t.save += +(m.s || 0); t.months.push({ k, n, i: +(m.i || 0), o: +(m.o || 0) }); });
  return t;
};

const entTitle = (x) => (x.k === 'i' ? 'دخل' : x.c === 'save' ? 'ادخار' : catLabel(x.c));
const entRow = (x) => `<div class="adm-u"><div><b dir="ltr" style="text-align:right">${x.k === 'i' ? '+' : '−'}${fmt(+x.a || 0)}</b><small>${entTitle(x)}${x.n ? ' · ' + esc(x.n) : ''}</small><small>${dmy(String(x.m || '') + '-' + String(x.d || ''))}</small></div></div>`;

// First page of moves. Accounts that still carry the entries array read it from the users
// doc (no extra reads); migrated ones read 50 at a time from the subcollection.
function admEntMore(uid) {
  const u = (S.admX.users || []).find((x) => x.id === uid) || {};
  if (Array.isArray(u.e)) return;
  if (S.admEntBusy || S.admEntEnd) return;
  S.admEntBusy = true; render();
  const base = collection(S.db, 'users', uid, 'entries');
  const q = S.admEntCur ? query(base, orderBy('i', 'desc'), startAfter(S.admEntCur), limit(50)) : query(base, orderBy('i', 'desc'), limit(50));
  getDocs(q).then((sn) => {
    if (S.admUid !== uid) { S.admEntBusy = false; return; }
    S.admEnts = (S.admEnts || []).concat(sn.docs.map((d) => ({ id: d.id, ...d.data() })));
    S.admEntCur = sn.docs[sn.docs.length - 1] || null;
    S.admEntEnd = sn.size < 50;
    S.admEntBusy = false; render();
  }).catch((e) => {
    if (S.admUid !== uid) { S.admEntBusy = false; return; }
    S.admEntErr = e && e.code === 'permission-denied' ? 'مش مسموح للأدمن يقرا حركات المستخدم ده.' : 'مش قدرت أقرا الحركات.';
    S.admEntEnd = true; S.admEntBusy = false; render();
  });
}

// Category and month breakdown over the moves that are on screen, plus the average per day.
function admAnalysis(rows) {
  const cats = new Map();
  rows.forEach((x) => { const k = entTitle(x), a = +x.a || 0; const c = cats.get(k) || { k, n: 0, a: 0 }; c.n++; c.a += a; cats.set(k, c); });
  const top = [...cats.values()].sort((x, y) => y.n - x.n || y.a - x.a);
  const months = new Map();
  rows.forEach((x) => { const k = String(x.m || ''); if (!k) return; const m = months.get(k) || { k, n: 0, i: 0, o: 0 }; m.n++; if (x.k === 'i') m.i += +x.a || 0; else m.o += +x.a || 0; months.set(k, m); });
  return { top, mrows: [...months.values()].sort((x, y) => (x.k < y.k ? 1 : -1)) };
}

export function accountDetailHtml() {
  const a = admAccounts().find((x) => x.id === S.admUid);
  if (!a) return '';
  const u = (S.admX.users || []).find((x) => x.id === S.admUid) || {};
  const hasE = Array.isArray(u.e);
  const t = hasE ? eSum(u.e) : mSum(u);
  if (!hasE && S.admEntCounts[S.admUid] != null) t.n = S.admEntCounts[S.admUid];
  const all = hasE ? u.e.slice().sort((x, y) => (+y.i || 0) - (+x.i || 0)) : (S.admEnts || []);
  const list = all.slice(0, S.admEntN || 50);
  const shown = list.length;
  const more = t.n > shown;
  const ds = list.map((x) => String(x.m || '') + '-' + String(x.d || 0).padStart(2, '0')).filter((v) => v.length > 4).sort();
  const span = ds.length > 1 ? Math.max(1, Math.round((Date.parse(ds[ds.length - 1] + 'T00:00:00') - Date.parse(ds[0] + 'T00:00:00')) / 86400000) + 1) : (t.months && t.months.length ? t.months.length * 30 : 0);
  const an = admAnalysis(list);
  const perDay = span > 0 ? (t.n / span).toFixed(1) : '—';
  const noneMsg = `<p class="sub" style="font-size:13px">مفيش حركات متاحة للعرض في مستندات الحركات. الأرقام فوق من ملخّص الشهور اللي في مستند المستخدم.</p>`;
  const moveBody = S.admEntErr
    ? `<p class="sub bad" style="font-size:13px">${esc(S.admEntErr)}</p>`
    : shown
      ? list.map(entRow).join('')
        + (more ? `<p class="sub" style="font-size:13px;margin:6px 0 0">فيه ${t.n.toLocaleString('en-US')} حركة، بتشوف ${shown}.</p><button class="btn ghost" type="button" data-uent="1" ${S.admEntBusy ? 'disabled' : ''}>${S.admEntBusy ? 'بيتحمّل…' : 'حمّل أكتر'}</button>`
          : `<p class="sub" style="font-size:13px;margin:6px 0 0">فيه ${t.n.toLocaleString('en-US')} حركة، ودي كلها.</p>`)
      : (t.n ? noneMsg : '<p class="sub">مفيش حركات.</p>');
  const catRows = an.top.slice(0, 8).map((c) => `<div class="adm-u"><div><b>${esc(c.k)}</b><small>${c.n} حركة · ${fmt(c.a)}</small></div></div>`).join('');
  const monRows = an.mrows.slice(0, 12).map((m) => `<div class="adm-u"><div><b dir="ltr" style="text-align:right">${dmy(m.k)}</b><small>${m.n} حركة · دخل ${fmt(m.i)} · مصروف ${fmt(m.o)}</small></div></div>`).join('');
  const top3 = an.top.slice(0, 3).map((c) => c.k).join('، ');
  return `<section>
  <button class="btn ghost" type="button" data-uback="1" style="margin:0 0 10px">رجوع للحسابات</button>
  <p class="eyebrow">الإدارة · حساب</p>
  <h2 dir="ltr" style="text-align:right">${esc(admName(a))}</h2>
  ${a.name ? `<p class="sub" style="margin:0 0 6px">${esc(a.name)}</p>` : ''}
  <p class="sub" style="font-size:13px;margin:0 0 10px">${[a.lt > 0 || a.life ? '<span class="tag ok">مدى الحياة</span>' : '', a.plan ? 'الخطة: ' + esc(a.plan) : 'مفيش خطة', a.emig ? 'مترحّل' : '', a.hasUser ? '' : 'مفيش مستند'].filter(Boolean).join(' · ')}</p>
  <div class="adm-st"><div>${bigNum(t.n.toLocaleString('en-US'))}<small>عدد الحركات</small></div><div>${bigNum(fmt(t.inc))}<small>إجمالي الدخل</small></div><div>${bigNum(fmt(t.out))}<small>إجمالي المصروف</small></div><div>${bigNum(fmt(t.save))}<small>إجمالي الادخار</small></div></div>
  <p class="sub" style="font-size:13px;margin:8px 0 0">${hasE ? 'أول حركة ' + dmy(t.first) + ' · آخر حركة ' + dmy(t.last) : 'أول شهر ' + dmy(t.first) + ' · آخر شهر ' + dmy(t.last)}</p>
  <p class="sub" style="font-size:13px;margin:4px 0 0">سجّل ${dfmt(a.start)} · آخر نشاط ${dfmt(a.act)}</p>
  <section><p class="eyebrow">الحركات</p>${moveBody}</section>
  ${shown ? `<section><p class="eyebrow">تحليل</p>
  <div class="adm-st"><div>${bigNum(perDay)}<small>حركة في اليوم</small></div><div>${bigNum(String(an.top.length))}<small>عدد التصنيفات</small></div><div>${bigNum(String(t.months ? t.months.length : an.mrows.length))}<small>عدد الشهور</small></div><div>${bigNum(String(an.top[0] ? an.top[0].n : 0))}<small>أكبر تصنيف</small></div></div>
  ${top3 ? `<p class="sub" style="font-size:13px;margin:8px 0 0">أكتر 3 تصنيفات: ${esc(top3)}</p>` : ''}
  <p class="sub" style="font-size:13px;margin:4px 0 0">التحليل على ${shown} حركة من ${t.n.toLocaleString('en-US')}${more ? ' (اللي اتحمّلت)' : ''}.</p>
  <p class="eyebrow" style="margin-top:10px">بالتصنيف</p>${catRows || '<p class="sub">مفيش.</p>'}
  <p class="eyebrow" style="margin-top:10px">بالشهور</p>${monRows || '<p class="sub">مفيش.</p>'}
  </section>` : ''}
</section>`;
}
