// The credit-card model: a card is a money source whose balance goes negative while money is owed
// on it, so the numbers are derived and a payment can never count as a second expense.
import { describe, it, expect } from 'vitest';
import { cardState, cardBalance, cardLedger, accountsSummary, lastStatement, dueDate, isCard, CARD_TYPE } from '../../src/lib/card.js';
import { clean } from '../../src/core/config.js';

const CASH = { i: 1, n: 'كاش', t: 'cash', b: 10000 };
const CARD = { i: 2, n: 'فيزا الأهلي', t: CARD_TYPE, b: -5000, lim: 20000, sd: 25, dd: 15 };
const TODAY = '2026-12-09';
const MONTH = '2026-12';

const spend = (a, d = 3, id = 10) => ({ i: id, m: '2026-12-' + String(d).padStart(2, '0'), d, k: 'o', c: 'food', a, n: 'سوبر ماركت', fa: CARD.i });
const refund = (a, d = 4, id = 11) => ({ i: id, m: '2026-12-' + String(d).padStart(2, '0'), d, k: 'i', c: 'food', a, n: 'استرداد', fa: CARD.i });
const pay = (a, d = 9, from = CASH.i, id = 20) => ({ i: id, m: '2026-12-' + String(d).padStart(2, '0'), d, f: from, t: CARD.i, a });

const st = (entries = [], tf = [], card = CARD, today = TODAY) => cardState(card, entries, tf, today, MONTH);
const totalSpend = (entries) => entries.filter((x) => x.k === 'o').reduce((t, x) => t + x.a, 0);

describe('card as an account', () => {
  it('an expense on the card lowers the available credit and not the cash', () => {
    const s = st([spend(1500)]);
    expect(s.owed).toBe(6500);
    expect(s.avail).toBe(13500);
    expect(s.spent).toBe(1500);
    expect(cardBalance(CARD, [spend(1500)], [])).toBe(-6500);
    // the cash account is untouched by a card expense
    expect(accountsSummary([CASH, CARD], { 1: 10000, 2: -6500 }).cash).toBe(10000);
  });

  it('paying the whole card keeps the month spending exactly the same (no double count)', () => {
    const entries = [spend(1500)];
    const before = st(entries);
    const after = st(entries, [pay(6500)]);
    expect(totalSpend(entries)).toBe(1500);
    expect(after.owed).toBe(0);
    expect(after.avail).toBe(20000);
    expect(after.spent).toBe(1500);   // a payment is not spending
    expect(before.spent).toBe(after.spent);
  });

  it('a partial payment leaves the rest owed', () => {
    const s = st([spend(1500)], [pay(2000)]);
    expect(s.owed).toBe(4500);
    expect(s.avail).toBe(15500);
  });

  it('paying more than is owed leaves a credit balance the card can still spend', () => {
    const s = st([spend(1500)], [pay(8000)]);
    expect(s.owed).toBe(0);
    expect(s.credit).toBe(1500);
    expect(s.avail).toBe(21500);      // above the limit while there is credit
  });

  it('a refund after the card was paid leaves credit, not an expense', () => {
    const s = st([spend(1500), refund(1500)], [pay(6500)]);
    expect(s.owed).toBe(0);
    expect(s.credit).toBe(1500);
    expect(s.spent).toBe(0);
  });

  it('deleting an expense after the payment gives the money back as credit', () => {
    const s = st([], [pay(6500)]);
    expect(s.owed).toBe(0);
    expect(s.credit).toBe(1500);      // 6,500 paid against a 5,000 opening debt
  });

  it('editing an expense after the payment moves only the difference', () => {
    const s = st([spend(1000)], [pay(6500)]);
    expect(s.owed).toBe(0);
    expect(s.credit).toBe(500);
  });

  it('deleting the payment brings the debt back', () => {
    const s = st([spend(1500)], []);
    expect(s.owed).toBe(6500);
  });

  it('a cash advance (transfer out of the card) grows the debt', () => {
    const out = { i: 21, m: '2026-12-05', d: 5, f: CARD.i, t: CASH.i, a: 1000 };
    expect(st([], [out]).owed).toBe(6000);
  });
});

describe('statement and due date', () => {
  it('statement day 25, due day 15: the last statement is last month, due next 15th', () => {
    const s = st([spend(1500)]);
    expect(s.stmt).toBe('2026-11-25');
    expect(s.due).toBe(5000);          // the 1,500 charge is after the statement date
    expect(s.dueOn).toBe('2026-12-15');
    expect(s.left).toBe(6);
  });

  it('after the statement date the whole outstanding amount is due', () => {
    const s = st([spend(1500)], [], CARD, '2026-12-26');
    expect(s.stmt).toBe('2026-12-25');
    expect(s.due).toBe(6500);
    expect(s.dueOn).toBe('2027-01-15');
  });

  it('a due day after the statement day falls in the same month', () => {
    const card = { ...CARD, sd: 5, dd: 25 };
    const s = st([spend(1500, 3)], [], card, '2026-12-09');
    expect(s.stmt).toBe('2026-12-05');
    expect(s.dueOn).toBe('2026-12-25');   // due day after the statement day: same month
  });

  it('a statement day of 31 still lands in February', () => {
    expect(lastStatement(31, '2026-02-28')).toBe('2026-02-28');
    expect(dueDate('2026-02-28', 15)).toBe('2026-03-15');
    // on the 27th the 28th has not arrived yet, so the statement is last month's
    expect(lastStatement(31, '2026-02-27')).toBe('2026-01-28');
  });

  it('a card with no statement day simply reports what is owed', () => {
    const card = { ...CARD, sd: 0, dd: 0 };
    const s = st([spend(1500)], [], card);
    expect(s.due).toBe(6500);
    expect(s.dueOn).toBe('');
  });

  it('the statement never asks for more than is still owed', () => {
    const s = st([spend(1500)], [pay(6000)], CARD, '2026-12-26');
    expect(s.due).toBe(500);          // 6,500 statement, 6,000 already paid
    expect(s.owed).toBe(500);
  });
});

describe('accounts board', () => {
  it('net after debt is cash minus what the cards owe', () => {
    const s = accountsSummary([CASH, CARD], { 1: 10000, 2: -6500 });
    expect(s).toEqual({ cash: 10000, owed: 6500, credit: 0, net: 3500 });
  });

  it('card credit counts as money he has', () => {
    const s = accountsSummary([CASH, CARD], { 1: 10000, 2: 500 });
    expect(s).toEqual({ cash: 10000, owed: 0, credit: 500, net: 10500 });
  });

  it('cards are not cash even when they have credit', () => {
    const s = accountsSummary([CARD], { 2: -3000 });
    expect(s.cash).toBe(0);
    expect(s.net).toBe(-3000);
  });
});

describe('stored data', () => {
  it('clean() keeps a card intact', () => {
    const s = clean({ fa: [CASH, { ...CARD, b: -5000, lim: 20000 }] });
    const c = s.fa.find((f) => f.i === 2);
    expect(c.t).toBe('card');
    expect(c.b).toBe(-5000);
    expect(c.lim).toBe(20000);
    expect(c.sd).toBe(25);
    expect(c.dd).toBe(15);
    expect(isCard(c)).toBe(true);
  });

  it('clean() leaves an ordinary account exactly as it was', () => {
    const s = clean({ fa: [{ i: 1, n: 'بنك مصر', t: 'bank', b: 1200 }] });
    expect(s.fa[0]).toEqual({ i: 1, n: 'بنك مصر', t: 'bank', b: 1200 });
  });

  it('a card saved without a limit or days still loads safely', () => {
    const s = clean({ fa: [{ i: 3, n: 'كارت', t: 'card' }] });
    expect(s.fa[0]).toMatchObject({ t: 'card', b: 0, lim: 0, sd: 0, dd: 0 });
  });

  it('days out of range are clamped instead of breaking the statement', () => {
    const s = clean({ fa: [{ i: 3, n: 'كارت', t: 'card', b: -100, lim: 5000, sd: 99, dd: -4 }] });
    expect(s.fa[0].sd).toBe(28);
    expect(s.fa[0].dd).toBe(0);
  });

  it('a balance with more decimals is rounded to piastres', () => {
    const s = clean({ fa: [{ i: 3, n: 'كارت', t: 'card', b: -100.005, lim: 5000.777 }] });
    expect(s.fa[0].b).toBe(-100);
    expect(s.fa[0].lim).toBe(5001);
  });
});

describe('ledger', () => {
  it('tags every movement so spending and paying stay apart', () => {
    const led = cardLedger(CARD, [spend(1500), refund(200)], [pay(1000)]);
    expect(led.map((x) => x.k)).toEqual(['opening', 'charge', 'refund', 'payment']);
    expect(led.reduce((t, x) => t + x.a, 0)).toBe(5300);  // 5,000 + 1,500 - 200 - 1,000
  });
});
