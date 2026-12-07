// The جمعية member page's numbers and the WhatsApp message that carries the link.
// The page and the app compute turns from the same function, so a member cannot read one
// date on the page and a different one in the message.
import { describe, it, expect } from 'vitest';
import { memberView, turnDate, turnMonth, addMonths, payDay } from '../../src/lib/gmturn.js';

const g = (o) => ({ n: 'الزمالة', a: 1000, m: 10, s: '2026-12', dd: 15, ...o });
const now = new Date(2026, 11, 7, 12);

describe('the schedule', () => {
  it('walks months forward from the start, across a year', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-11', 14)).toBe('2028-01');
    expect(turnMonth(g(), 3)).toBe('2027-02');
  });

  it('puts every turn on the pay day', () => {
    expect(turnDate(g(), 1).getDate()).toBe(15);
    expect(turnDate(g(), 3).getMonth()).toBe(1); // February 2027
    expect(turnDate(g(), 3).getFullYear()).toBe(2027);
  });

  it('clamps the pay day to a short month instead of rolling into the next one', () => {
    const p = g({ dd: 0 });
    expect(payDay(p)).toBe(1);
    const p31 = g({ dd: 28 });
    expect(turnDate(p31, 3).getDate()).toBe(28);
  });
});

describe('one member', () => {
  it('names his turn, his date, and what he collects', () => {
    const v = memberView(g(), 4, now);
    expect(v.turn).toBe(4);
    expect(v.months).toBe(10);
    expect(v.total).toBe(10000);
    expect(v.dateText).toContain('15');
  });

  it('counts the instalments still due before his turn, from this month', () => {
    // Start is this month (December), so turns 1..3 fall before turn 4.
    expect(memberView(g(), 4, now).beforeCount).toBe(3);
    expect(memberView(g(), 4, now).beforeAmount).toBe(3000);
  });

  it('counts nothing before the turn when the جمعية starts later', () => {
    const v = memberView(g({ s: '2027-03' }), 1, now);
    expect(v.beforeCount).toBe(0);
    expect(v.beforeAmount).toBe(0);
  });

  it('skips months that already passed when the turn is ahead', () => {
    // Started in September, this is December: turns 1..3 are gone, turn 5 is ahead.
    const v = memberView(g({ s: '2026-09' }), 5, now);
    expect(v.beforeCount).toBe(1); // December only (turn 4)
  });

  it('names the turn after his, and says so when his is the last', () => {
    const v = memberView(g(), 4, now);
    expect(v.nextTurnText).not.toBe('');
    const last = memberView(g(), 10, now);
    expect(last.nextTurn).toBeNull();
    expect(last.nextTurnText).toBe('');
  });

  it('gives the next instalment that has not passed yet', () => {
    const v = memberView(g(), 4, now);
    expect(v.nextDueText).not.toBe('');
    expect(v.nextDue.getDate()).toBe(15);
  });

  it('clamps a turn number outside the جمعية', () => {
    expect(memberView(g(), 99, now).turn).toBe(10);
    expect(memberView(g(), 0, now).turn).toBe(1);
  });
});

describe('the link and the message', () => {
  const gl = g({ n: 'جمعية الشغل', sd: '2026-12-05', dd: 0 });

  it('builds a link the member page can read', async () => {
    const { gmLinkFor, LINK_BASE } = await import('../../src/core/gmlink.js');
    const u = gmLinkFor('ABCDEFGHJKLMNPQRST', 4);
    expect(u.startsWith(LINK_BASE)).toBe(true);
    expect(u).toContain('?t=ABCDEFGHJKLMNPQRST');
    expect(u).toContain('&k=4');
  });

  it('mints tokens from the alphabet the rules accept', async () => {
    const { newLinkToken } = await import('../../src/core/gmlink.js');
    for (let i = 0; i < 20; i++) {
      const t = newLinkToken();
      expect(t).toHaveLength(20);
      expect(t).toMatch(/^[A-HJ-NP-Z2-9]{20}$/);
    }
    expect(newLinkToken()).not.toBe(newLinkToken());
  });

  it('publishes the schedule only, clamped to what the rules accept', async () => {
    const { gmPublicPayload } = await import('../../src/core/gmlink.js');
    const p = gmPublicPayload(g({ m: 500, a: -5, dd: 40, sd: '2026-12-05' }));
    expect(Object.keys(p).sort()).toEqual(['a', 'dd', 'm', 'n', 'o', 's', 'u']);
    expect(p.m).toBe(60);
    expect(p.a).toBe(0);
    expect(p.dd).toBe(5); // no chosen day: the start date's day
    expect(p).not.toHaveProperty('nm');
    expect(JSON.stringify(p)).not.toContain('عضو');
  });

  it('writes a WhatsApp message with the name, the turn, the date and the link', async () => {
    const { gmWaText, gmLinkFor } = await import('../../src/core/gmlink.js');
    const msg = gmWaText({ ...gl, gl: { t: 'ABCDEFGHJKLMNPQRST' } }, 2, 'محمد');
    expect(msg).toContain('محمد');
    expect(msg).toContain('جمعية الشغل');
    expect(msg).toContain('الشهر 2 من 10');
    expect(msg).toContain('القسط');
    expect(msg).toContain(gmLinkFor('ABCDEFGHJKLMNPQRST', 2));
  });

  it('drops the greeting name when the owner has not typed one', async () => {
    const { gmWaText } = await import('../../src/core/gmlink.js');
    const msg = gmWaText({ ...gl, gl: { t: 'ABCDEFGHJKLMNPQRST' } }, 1, '  ');
    expect(msg.startsWith('أهلاً 👋')).toBe(true);
  });

  it('encodes the message for wa.me', async () => {
    const { waHref } = await import('../../src/core/gmlink.js');
    const href = waHref('سطر\nسطر تاني & ?');
    expect(href.startsWith('https://wa.me/?text=')).toBe(true);
    expect(href).not.toContain('\n');
    expect(decodeURIComponent(href.split('text=')[1])).toBe('سطر\nسطر تاني & ?');
  });
});
