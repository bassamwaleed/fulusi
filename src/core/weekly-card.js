// The weekly report card: the numbers of the last seven days, drawn as a PNG the user
// can send on WhatsApp. The numbers are a pure function of the entries so they can be
// checked without a browser; the drawing takes the theme's colours from the page, so the
// card looks like the app in both the light and the dark theme.
import { S } from '../state.js';
import { catLabel } from './config.js';
import { stats, toast } from './actions.js';

export const WEEK_DAYS = 7;

const pad2 = (n) => String(n).padStart(2, '0');

export const dayKey = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());

// The window is the last seven days, today included. Noon avoids a daylight-saving
// shift turning "yesterday" into "two days ago".
export function weekWindow(now) {
  const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const from = new Date(to.getFullYear(), to.getMonth(), to.getDate() - (WEEK_DAYS - 1), 12);
  return { from, to };
}

const shortDay = (d) => d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'short' });
const longDay = (d) => d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });

// Everything the card says, from the entries alone.
// labelOf maps a category id to its Arabic label (the app's catLabel).
export function weekStats(entries, now, labelOf) {
  const label = labelOf || ((c) => c);
  const { from } = weekWindow(now);
  const days = [];
  for (let i = 0; i < WEEK_DAYS; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, 12);
    days.push({ key: dayKey(d), date: d, v: 0 });
  }
  const at = new Map(days.map((x, i) => [x.key, i]));
  const prevFrom = dayKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() - WEEK_DAYS, 12));
  const prevTo = dayKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() - 1, 12));
  let prev = 0;
  const cats = {};
  let count = 0;
  for (const x of entries || []) {
    // Savings are money put aside, not money spent: the weekly card counts spending.
    if (!x || x.k !== 'o' || x.c === 'save') continue;
    const key = x.m + '-' + pad2(x.d);
    const i = at.get(key);
    if (i !== undefined) {
      days[i].v += +x.a || 0;
      cats[x.c] = (cats[x.c] || 0) + (+x.a || 0);
      count++;
    } else if (key >= prevFrom && key <= prevTo) prev += +x.a || 0;
  }
  const spent = days.reduce((t, x) => t + x.v, 0);
  const catList = Object.keys(cats).map((c) => ({ c, v: cats[c] })).sort((a, b) => b.v - a.v);
  const bigDay = days.reduce((a, b) => (b.v > a.v ? b : a), days[0]);
  return {
    from: days[0].date,
    to: days[WEEK_DAYS - 1].date,
    spent,
    prev,
    diffPct: prev > 0 ? Math.round((spent - prev) / prev * 100) : null,
    top: catList.length ? { cat: catList[0].c, label: label(catList[0].c), amount: catList[0].v } : null,
    big: bigDay.v > 0 ? { date: bigDay.date, amount: bigDay.v, day: bigDay.date.getDate(), weekday: shortDay(bigDay.date) } : null,
    days,
    count,
  };
}

const money = (n) => Math.round(n).toLocaleString('en-US') + ' ج';

// The four numbers under the total, in the order the card draws them.
export function cardFacts(d, left) {
  const diff = d.diffPct;
  return [
    {
      label: 'أعلى تصنيف',
      value: d.top ? d.top.label : 'مفيش',
      sub: d.top ? money(d.top.amount) : 'من غير مصاريف',
    },
    {
      label: 'أكبر يوم',
      value: d.big ? d.big.weekday + ' ' + d.big.day : 'مفيش',
      sub: d.big ? money(d.big.amount) : 'من غير مصاريف',
    },
    {
      label: 'عن الأسبوع اللي فات',
      value: diff === null ? 'مفيش مقارنة' : diff === 0 ? 'زي الأسبوع اللي فات' : diff > 0 ? 'زيادة ' + diff + '٪' : 'أقل بـ ' + -diff + '٪',
      sub: d.prev > 0 ? 'كان ' + money(d.prev) : 'مفيش أسبوع قبله',
      bad: diff !== null && diff > 0,
    },
    {
      label: 'المتبقي في الشهر',
      value: money(left),
      sub: left < 0 ? 'عدّيت اللي معاك' : 'لسه معاك',
      bad: left < 0,
    },
  ];
}

// The card's own palette, read from the page so nothing here is a fixed colour.
export function cardPalette(doc) {
  const el = (doc || document).documentElement;
  const cs = getComputedStyle(el);
  const v = (k, fb) => (cs.getPropertyValue(k) || '').trim() || fb;
  return {
    page: v('--page', '#fcfbfa'),
    card: v('--card', '#ffffff'),
    ink: v('--ink', '#251f21'),
    ink2: v('--ink2', '#585254'),
    ink3: v('--ink3', '#6f676a'),
    line: v('--line', '#eae9ea'),
    teal: v('--teal', '#73a89a'),
    tealBg: v('--tealbg', '#e3ece9'),
    red: v('--red', '#d33a45'),
  };
}

export const CARD_W = 1080;
export const CARD_H = 1350;

// Draws the card. Kept apart from the data so the same numbers can be checked in a test
// and the same drawing can be looked at in a browser.
export function drawWeekCard(ctx, data, pal, left, W = CARD_W, H = CARD_H) {
  const facts = cardFacts(data, left);
  const F = (w, z) => w + ' ' + z + 'px Cairo, Tahoma, sans-serif';
  const cx = W / 2;
  const pad = 72;

  ctx.direction = 'rtl';
  ctx.fillStyle = pal.page;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = pal.teal;
  ctx.fillRect(0, 0, W, 14);

  ctx.textAlign = 'center';
  ctx.fillStyle = pal.ink;
  ctx.font = F('700', 64);
  ctx.fillText('تقرير أسبوعي', cx, 200);

  ctx.fillStyle = pal.ink3;
  ctx.font = F('400', 34);
  ctx.fillText('من ' + longDay(data.from) + ' إلى ' + longDay(data.to), cx, 254);

  // The amount carries the card, so the currency mark is drawn smaller next to it
  // instead of at the same size: "1,475 ج" with both at 128px buries the number.
  ctx.fillStyle = pal.teal;
  const amt = Math.round(data.spent).toLocaleString('en-US');
  ctx.font = F('700', 128);
  const aw = ctx.measureText(amt).width;
  ctx.fillText(amt, cx + 34, 432);
  ctx.font = F('700', 64);
  ctx.fillText('ج', cx + 34 - aw / 2 - 38, 424);

  ctx.fillStyle = pal.ink2;
  ctx.font = F('400', 36);
  ctx.fillText('صرفت في السبعة أيام', cx, 494);

  // The four numbers, two per row, in a card so they read as one block.
  const cardTop = 546, cardH = 372;
  ctx.fillStyle = pal.card;
  ctx.beginPath();
  ctx.roundRect(pad, cardTop, W - pad * 2, cardH, 32);
  ctx.fill();
  ctx.strokeStyle = pal.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  const cw = (W - pad * 2) / 2, ch = cardH / 2;
  facts.forEach((f, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    // RTL: the first cell sits on the right.
    const x = W - pad - cw * col;
    const y = cardTop + ch * row;
    const mid = x - cw / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ink3;
    ctx.font = F('400', 30);
    ctx.fillText(f.label, mid, y + 62);
    ctx.fillStyle = f.bad ? pal.red : pal.ink;
    ctx.font = F('700', 44);
    ctx.fillText(f.value, mid, y + 122);
    ctx.fillStyle = pal.ink2;
    ctx.font = F('400', 28);
    ctx.fillText(f.sub, mid, y + 164);
  });
  ctx.strokeStyle = pal.line;
  ctx.beginPath();
  ctx.moveTo(pad + 24, cardTop + ch);
  ctx.lineTo(W - pad - 24, cardTop + ch);
  ctx.moveTo(cx, cardTop + 26);
  ctx.lineTo(cx, cardTop + ch - 26);
  ctx.stroke();

  // The seven days, the biggest one filled in.
  const base = 1120, hmax = 172, bw = 78, bgap = 26;
  const x0 = cx - (WEEK_DAYS * bw + (WEEK_DAYS - 1) * bgap) / 2;
  const mx = Math.max(1, ...data.days.map((x) => x.v));
  data.days.forEach((x, i) => {
    const h = Math.max(x.v > 0 ? 12 : 4, (x.v / mx) * hmax);
    const xx = x0 + (WEEK_DAYS - 1 - i) * (bw + bgap);
    ctx.fillStyle = x.v === mx && x.v > 0 ? pal.teal : pal.tealBg;
    ctx.beginPath();
    ctx.roundRect(xx, base - h, bw, h, 16);
    ctx.fill();
    ctx.fillStyle = pal.ink3;
    ctx.font = F('400', 26);
    ctx.textAlign = 'center';
    ctx.fillText(shortDay(x.date), xx + bw / 2, base + 40);
    if (x.v > 0) {
      ctx.fillStyle = pal.ink2;
      ctx.font = F('600', 24);
      ctx.fillText(String(Math.round(x.v)), xx + bw / 2, base - h - 14);
    }
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = pal.ink;
  ctx.font = F('700', 44);
  ctx.fillText('فلوسي', cx, 1244);
  ctx.fillStyle = pal.ink3;
  ctx.font = F('400', 32);
  ctx.fillText('اعرف فلوسك راحت فين', cx, 1294);
  ctx.direction = 'ltr';
  ctx.fillStyle = pal.teal;
  ctx.font = '600 32px Cairo, Tahoma, sans-serif';
  ctx.fillText('fulusiii.vercel.app', cx, 1336);
  ctx.direction = 'rtl';
  return facts;
}

// SVG-free rasterising: the canvas draws the Arabic itself, so the web font and the
// right-to-left shaping are the browser's own, not something a picture file has to carry.
export async function weeklyCardBlob(data, pal, left) {
  await Promise.race([document.fonts.load('700 40px Cairo'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
  const c = document.createElement('canvas');
  c.width = CARD_W;
  c.height = CARD_H;
  drawWeekCard(c.getContext('2d'), data, pal, left);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}

export function weekStatsNow() {
  return weekStats(S.store.e, S.now, catLabel);
}

// The button in التقارير: share the picture where the device allows it, download it where
// it does not. Nothing is sent anywhere by the app itself.
export async function shareWeeklyReport() {
  const data = weekStatsNow();
  if (!(data.spent > 0)) {
    toast('سجّل مصاريف الأسبوع الأول وبعدين شارك تقريرك.');
    return;
  }
  const left = stats(S.THIS).left;
  let blob;
  try {
    blob = await weeklyCardBlob(data, cardPalette(document), left);
  } catch (e) {
    toast('معرفناش نجهّز الصورة، جرّب تاني.');
    return;
  }
  if (!blob) {
    toast('معرفناش نجهّز الصورة، جرّب تاني.');
    return;
  }
  const file = new File([blob], 'fulusi-week.png', { type: 'image/png' });
  const txt = 'تقرير أسبوعي على فلوسي 👇 https://fulusiii.vercel.app';
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: txt });
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'fulusi-week.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('نزّلنا الصورة، ابعتها على واتساب أو الستوري.');
}
