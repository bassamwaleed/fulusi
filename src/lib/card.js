// Credit cards for Fulusi.
//
// A card is a money source (store.fa) of type 'card'. Its balance goes negative while money is
// owed on it, and srcBal() derives that balance from the entries and the transfers exactly like any
// other source. Nothing here stores a running total, so a charge, a refund, an edit, a delete or a
// payment all move the card without any number being counted twice.
//
// Everything in this file is pure: it takes plain data and returns numbers, so the whole model can
// be tested without the app, Firebase or a browser.

export const CARD_TYPE = 'card';

export const isCard = (f) => !!f && f.t === CARD_TYPE;

export const r2 = (n) => Math.round((+n || 0) * 100) / 100;

const pad2 = (n) => String(n).padStart(2, '0');

export const clampDay = (d, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+d || 0)));

export const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export const ymdOf = (y, m, d) => y + '-' + pad2(m) + '-' + pad2(Math.min(Math.max(1, d), daysInMonth(y, m)));

export const ymdParse = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  return m ? { y: +m[1], mo: +m[2], d: +m[3] } : null;
};

export const shiftYm = (y, m, k) => { const i = y * 12 + (m - 1) + k; return { y: Math.floor(i / 12), m: (i % 12) + 1 }; };

// Statement day is clamped to 28 so a card set to 30 or 31 still has a statement in February.
export const stmtDay = (f) => clampDay(+((f || {}).sd) || 0, 0, 28);
export const dueDay = (f) => clampDay(+((f || {}).dd) || 0, 0, 28);

// The statement date on or before `today`: this month's statement day, or last month's when this
// month's has not arrived yet. Empty string when the card has no statement day.
export function lastStatement(sd, today) {
  const t = ymdParse(today); const day = clampDay(sd, 1, 28);
  if (!t || !(+sd > 0)) return '';
  const cur = ymdOf(t.y, t.mo, day);
  if (cur <= today) return cur;
  const p = shiftYm(t.y, t.mo, -1);
  return ymdOf(p.y, p.m, day);
}

// The payment date that follows a statement: the first `dd` strictly after it. A statement on the
// 25th with a due day on the 15th is due next month; a statement on the 5th with a due day on the
// 25th is due in the same month.
export function dueDate(stmt, dd) {
  const s = ymdParse(stmt);
  if (!s || !(+dd > 0)) return '';
  const day = clampDay(dd, 1, 28);
  const same = ymdOf(s.y, s.mo, day);
  if (same > stmt) return same;
  const n = shiftYm(s.y, s.mo, 1);
  return ymdOf(n.y, n.m, day);
}

// The next payment day: this month's `dd` when it has not passed yet, otherwise next month's.
export function nextDue(today, dd) {
  const t = ymdParse(today); if (!t || !(+dd > 0)) return '';
  const day = clampDay(dd, 1, 28);
  const cur = ymdOf(t.y, t.mo, day);
  if (cur >= today) return cur;
  const n = shiftYm(t.y, t.mo, 1);
  return ymdOf(n.y, n.m, day);
}

const DAY = 86400000;
export const dayNum = (s) => { const p = ymdParse(s); return p ? Date.UTC(p.y, p.mo - 1, p.d) : NaN; };
export const daysUntil = (from, to) => {
  const a = dayNum(from), b = dayNum(to);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / DAY) : null;
};

// Every movement on the card as a signed charge: positive means the debt grew.
//   opening owed  -> charge
//   expense       -> charge
//   refund/income -> credit
//   transfer in   -> payment (the card received money)
//   transfer out  -> charge
//   adjustment    -> credit when positive, because srcBal() adds it to the balance
export function cardLedger(f, entries, transfers) {
  const out = [];
  const id = +f.i;
  const b = +f.b || 0;
  if (b) out.push({ d: '0000-01-01', a: r2(-b), k: 'opening' });
  if (+f.adj) out.push({ d: '0000-01-02', a: r2(-(+f.adj)), k: 'adj' });
  (entries || []).forEach((x) => {
    if (!x || +x.fa !== id || !(x.a > 0)) return;
    out.push({ d: String(x.m) + '-' + pad2(Math.min(31, Math.max(1, +x.d || 1))), a: r2(x.k === 'i' ? -x.a : x.a), k: x.k === 'i' ? 'refund' : 'charge' });
  });
  (transfers || []).forEach((x) => {
    if (!x || !(x.a > 0)) return;
    const d = String(x.m) + '-' + pad2(Math.min(31, Math.max(1, +x.d || 1)));
    if (+x.t === id) out.push({ d, a: r2(-x.a), k: 'payment' });
    else if (+x.f === id) out.push({ d, a: r2(x.a), k: 'out' });
  });
  return out;
}

// The account balance exactly as srcBal() shows it: negative while money is owed.
export const cardBalance = (f, entries, transfers) => r2(-cardLedger(f, entries, transfers).reduce((t, x) => t + x.a, 0));

// owed      what is outstanding right now
// credit    money the card owes back (overpayment or a refund after the card was cleared)
// avail     what can still be spent on the card; above the limit while there is credit
// due       what is outstanding and has to be paid (no statement cycle)
// dueOn     the next payment day for that amount
// spent     net charges on the card this calendar month (payments are not spending)
export function cardState(f, entries, transfers, today, month) {
  const led = cardLedger(f, entries, transfers);
  const raw = r2(led.reduce((t, x) => t + x.a, 0));
  const owed = r2(Math.max(0, raw));
  const credit = r2(Math.max(0, -raw));
  const lim = r2(+f.lim || 0);
  const dd = dueDay(f);
  // No statement cycle: whatever is owed is what has to be paid, on the next payment day. Nothing is
  // taken from another account until he confirms the payment on that day.
  const stmt = '';
  const due = owed;
  const dueOn = dd && owed > 0 ? nextDue(today, dd) : '';
  const spent = r2(led.filter((x) => x.d.slice(0, 7) === String(month) && (x.k === 'charge' || x.k === 'refund')).reduce((t, x) => t + x.a, 0));
  return {
    lim, owed, credit, avail: r2(lim - owed + credit), stmt, dueOn, due, spent,
    left: dueOn ? daysUntil(today, dueOn) : null,
    usedPct: lim > 0 ? Math.min(100, Math.max(0, (owed / lim) * 100)) : 0,
  };
}

// The accounts board: cash and accounts without cards, what the cards hold, and what is really his
// after the card debt. `balances` maps source id -> balance (srcBal in the app).
export function accountsSummary(fa, balances) {
  let cash = 0, owed = 0, credit = 0;
  (fa || []).forEach((f) => {
    const b = r2((balances || {})[f.i] || 0);
    if (isCard(f)) { if (b < 0) owed = r2(owed - b); else credit = r2(credit + b); }
    else cash = r2(cash + b);
  });
  return { cash, owed, credit, net: r2(cash - owed + credit) };
}

// What can still be spent on the card, from a balance srcBal() already computed.
export const cardAvail = (f, bal) => r2((+((f || {}).lim) || 0) + (+bal || 0));
