// The public جمعية page: no account, no writes, one member's turn read from a link token.
// It only ever reads one document by its id, and prints the schedule the owner published.
import { memberView } from './lib/gmturn.js';

const PROJECT = 'fulusi-bassam';
const KEY = 'AIzaSyApIW9dDX5_Udn39E0Ov5CCzUicT4dUtI';
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Math.round(n).toLocaleString('en-US') + ' ج';

const dec = (v) => {
  if (!v) return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return +v.integerValue;
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('mapValue' in v) { const o = {}; for (const k in (v.mapValue.fields || {})) o[k] = dec(v.mapValue.fields[k]); return o; }
  return undefined;
};

function fail(msg) {
  $('#app').innerHTML = '<div class="brand"><img src="icon.png" alt="">فلوسي</div>'
    + '<h1 class="bad">اللينك مش شغال</h1>'
    + '<p class="sub">' + esc(msg) + '</p>'
    + '<p class="note">لو اللينك وصلك من صاحب الجمعية، اطلب منه يبعته تاني. اللينك بيبوظ لو صاحبها عمل واحد جديد.</p>'
    + '<a class="cta" href="https://fulusiii.vercel.app">افتح فلوسي</a>';
}

function paint(p, k) {
  const v = memberView(p, k, new Date());
  $('#app').innerHTML = '<div class="brand"><img src="icon.png" alt="">فلوسي · جمعية</div>'
    + '<h1>' + esc(v.name) + '</h1>'
    + '<p class="sub">' + v.months + ' شهر · قسط ' + money(v.amount) + ' في الشهر</p>'
    + '<div class="hero"><p class="eyebrow">دورك</p><div class="turn">الشهر ' + v.turn + ' من ' + v.months + '</div>'
    + '<div class="when">' + esc(v.dateText) + '</div></div>'
    + '<div class="rows">'
    + '<div class="row"><span>القسط الشهري</span><b>' + money(v.amount) + '</b></div>'
    + '<div class="row"><span>هتقبض في دورك</span><b>' + money(v.total) + '</b></div>'
    + '<div class="row"><span>فاضل تدفع قبل دورك</span><b>' + (v.beforeCount ? v.beforeCount + ' قسط · ' + money(v.beforeAmount) : 'مفيش') + '</b></div>'
    + '<div class="row"><span>القسط الجاي</span><b>' + esc(v.nextDueText || '—') + '</b></div>'
    + '<div class="row"><span>الدور اللي بعدك</span><b>' + (v.nextTurnText ? esc(v.nextTurnText) : 'دورك آخر واحد') + '</b></div>'
    + '</div>'
    + '<p class="note">الصفحة دي للعرض والمتابعة بس — مفيش أي دفع أو تحصيل من هنا، ومفيش بياناتك محفوظة عليها.</p>'
    + '<a class="cta" href="https://fulusiii.vercel.app">تابع مصاريفك على فلوسي</a>';
  document.title = 'دورك في جمعية ' + v.name + ' · فلوسي';
}

async function main() {
  const q = new URLSearchParams(location.search);
  const t = (q.get('t') || '').toUpperCase().replace(/[^A-Z2-9]/g, '');
  const k = Math.max(1, Math.min(60, parseInt(q.get('k') || '1', 10) || 1));
  if (t.length < 16 || t.length > 32) return fail('اللينك ناقص أو مش كامل.');
  let doc;
  try {
    const r = await fetch(FS + '/glinks/' + encodeURIComponent(t) + '?key=' + KEY, { cache: 'no-store' });
    if (r.status === 404) return fail('اللينك ده مش موجود، أو اتبدل بواحد جديد.');
    if (!r.ok) return fail('مقدرناش نقرا الجمعية دلوقتي. جرّب تاني بعد شوية.');
    doc = await r.json();
  } catch (e) {
    return fail('مفيش نت أو الصفحة مش قادرة توصل. جرّب تاني.');
  }
  const f = (doc && doc.fields) || {};
  const p = {};
  for (const key in f) p[key] = dec(f[key]);
  if (!p.m || !p.a) return fail('اللينك ده مش موجود، أو اتبدل بواحد جديد.');
  paint(p, Math.min(k, +p.m));
}

main();
