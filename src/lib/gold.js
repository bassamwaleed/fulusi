import { GSRC } from './gold-src.js';
import { esc, num } from './format.js';

// Gold prices and zakat estimate. State (goldP, goldErr) is passed in so this module stays pure.

export const GK = [24, 21, 18];

export const gFmt = (n) => Math.round(n).toLocaleString('en-US') + ' ج';

export function goldGrams() { try { return JSON.parse(localStorage.getItem('fulusi_gg') || '{}'); } catch (e) { return {}; } }

export const cairoT = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }); };

export function zakatCalc(goldP) {
  const g = goldGrams(), kind = localStorage.getItem('fulusi_gk') || 'save'; if (!goldP) return '<p class="sub">استنى الأسعار تتحمل.</p>';
  let eq = 0, val = 0; GK.forEach((k) => { const w = num(g[k] || ''); eq += w * k / 21; val += w * goldP.p[k].b; });
  if (!eq) return '<p class="sub" style="font-size:13px">اكتب وزن دهبك بالجرام (اللي تعرفه بس) وهتشوف قيمته وتقدير الزكاة.</p>';
  const ok = eq >= 85;
  const res = kind === 'wear' ? 'دهب للبس والزينة: على المختار للفتوى عند دار الإفتاء <b>مفيش زكاة</b> فيه حتى لو وصل النصاب. لو نيتك ادخار أو تجارة غيّر الاختيار فوق.'
    : ok ? `تقدير: لو الدهب ادخار أو تجارة وعدّى عليه <b>سنة هجرية كاملة</b> وهو فوق النصاب، الزكاة حوالي <b>${gFmt(val * 0.025)}</b> (2.5٪ من قيمته بسعر النهارده).`
    : `تقدير: دهبك أقل من النصاب بحوالي ${(85 - eq).toFixed(1)} جرام عيار 21، فمفيش زكاة بالحساب ده.`;
  return `<div class="card"><div><b>قيمة دهبك لو بعته (تقريبي):</b> ${gFmt(val)}</div><small class="sub">يعادل ${eq.toFixed(1)} جرام عيار 21 · النصاب عند دار الإفتاء 85 جرام عيار 21${eq >= 85 ? ' (وصلت له)' : ''}</small>
  <p style="margin:10px 0 0">${res}</p></div>
  <p class="sub" style="font-size:13px">ده تقدير حسابي مش فتوى لحالتك. الشرط: نصاب 85 جرام عيار 21 + مرور سنة هجرية كاملة، والنية (ادخار/تجارة أو زينة) هي اللي بتفرّق. المصدر: <a href="https://www.dar-alifta.org/ar/fatwa/details/20631" target="_blank" rel="noopener">فتوى دار الإفتاء المصرية رقم 20631 (أبريل 2024)</a>. الأفضل تسأل دار الإفتاء أو عالم موثوق لو الحالة مش واضحة.</p>`;
}

export const goldWhen = (goldP) => { if (!goldP) return ''; const ag = Math.max(0, Math.round((Date.now() - goldP.t) / 60000)); const t = goldP.at ? cairoT(goldP.at) : cairoT(new Date(goldP.t).toISOString()); return (t ? t + ' · ' : '') + (ag < 1 ? 'دلوقتي' : 'من ' + ag + ' دقيقة'); };

export function goldPricesHtml(goldP, goldErr, goldBusy) {
  const rows = goldP ? GK.map((k) => `<div class="row"><div><b>عيار ${k}</b><small>بيشتروه منك ${gFmt(goldP.p[k].b)} · بتشتريه ${gFmt(goldP.p[k].s)}</small><small class="gsrc">المصدر: ${esc(GSRC)} · آخر تحديث ${esc(goldWhen(goldP))}</small></div><b>${gFmt(goldP.p[k].s)}</b></div>`).join('') : GK.map((k) => `<div class="row gsk"><div><b>عيار ${k}</b><small class="skl"></small><small class="skl skl2"></small></div><b class="skl skl3"></b></div>`).join('');
  const ag = goldP ? Math.max(0, Math.round((Date.now() - goldP.t) / 60000)) : 0;
  const src = goldP && goldP.at ? 'وقت بيانات المصدر: ' + cairoT(goldP.at) + ' · ' : '';
  const note = goldErr ? (goldP ? 'مقدرتش أحدّث (النت أو المصدر). ' + src + 'آخر فحص نجح من ' + ag + ' دقيقة.' : 'مقدرتش أحمّل الأسعار دلوقتي. جرّب تاني بعدين.') : goldBusy ? (goldP ? 'بيحدّث...' : 'بجيب الأسعار من المصدر، ثواني...') : goldP ? src + 'آخر فحص من التطبيق ' + (ag < 1 ? 'دلوقتي' : 'من ' + ag + ' دقيقة') + ' (بيفحص كل 5 دقايق وانت فاتح الصفحة دي)' : '';
  return `${rows}<p class="sub" style="font-size:13px">${note}${note ? ' · ' : ''}متوسط ${goldP ? goldP.p[24].n : 4} تجار في مصر، والسعر بدون مصنعية.</p>`;
}
