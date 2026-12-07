// A جمعية's schedule as one member sees it: which month is his turn, the day he collects,
// what he pays every month, what is left before his turn, and whose turn comes after him.
// No imports: the app and the public member page both compute the same answers from the
// same few numbers, so the page cannot drift away from the app.

const pad2 = (n) => String(n).padStart(2, '0');

export const monthKey = (y, m) => y + '-' + pad2(m);

export function addMonths(key, n) {
  const [y, m] = String(key || '').split('-').map(Number);
  if (!y || !m) return '';
  const d = new Date(y, m - 1 + n, 1, 12);
  return monthKey(d.getFullYear(), d.getMonth() + 1);
}

export const daysIn = (key) => {
  const [y, m] = String(key || '').split('-').map(Number);
  if (!y || !m) return 30;
  return new Date(y, m, 0).getDate();
};

// The day of the month the جمعية pays on, clamped to the month's length.
export const payDay = (p) => {
  const want = +p.dd || 0;
  return want >= 1 && want <= 28 ? want : 1;
};

export const turnMonth = (p, k) => addMonths(p.s, (k || 1) - 1);

export function turnDate(p, k) {
  const mk = turnMonth(p, k);
  if (!mk) return null;
  const [y, m] = mk.split('-').map(Number);
  return new Date(y, m - 1, Math.min(payDay(p), daysIn(mk)), 12);
}

const arDate = (d) => (d ? d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

// Everything the page prints for one member. `now` decides what counts as "next".
export function memberView(p, k, now) {
  const months = Math.max(1, +p.m || 1);
  const turn = Math.min(months, Math.max(1, +k || 1));
  const amount = +p.a || 0;
  const today = now || new Date();
  const thisMonth = monthKey(today.getFullYear(), today.getMonth() + 1);
  const mine = turnDate(p, turn);
  const after = turn < months ? turnDate(p, turn + 1) : null;
  // Instalments due before his turn: every month from now up to the month before it.
  const firstMonth = String(p.s || '') > thisMonth ? String(p.s) : thisMonth;
  let before = 0;
  for (let i = 1; i <= months; i++) {
    const mk = turnMonth(p, i);
    if (mk >= firstMonth && mk < turnMonth(p, turn)) before++;
  }
  // The next instalment that has not passed yet, for the member's own calendar.
  let nextDue = null;
  for (let i = 1; i <= months; i++) {
    const d = turnDate(p, i);
    if (d && d >= new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0)) { nextDue = d; break; }
  }
  return {
    name: String(p.n || 'جمعية'),
    turn,
    months,
    amount,
    total: amount * months,
    date: mine,
    dateText: arDate(mine),
    nextTurn: after,
    nextTurnText: after ? arDate(after) : '',
    beforeCount: before,
    beforeAmount: before * amount,
    nextDue,
    nextDueText: arDate(nextDue),
    left: Math.max(0, months - turn + 1),
  };
}
