// A transfer is a money movement, so a load must never drop the newest ones: a card payment used
// to disappear once the account passed 300 transfers, because the payload kept the first 300.
import { describe, it, expect } from 'vitest';
import { clean } from '../../src/core/config.js';

const CASH = { i: 1, n: 'كاش', t: 'cash', b: 1000 };
const CARD = { i: 2, n: 'ماستر كارد', t: 'card', b: -5000, lim: 20000, dd: 15 };

const many = (n) => Array.from({ length: n }, (_, k) => ({ i: k + 1, m: '2026-12', d: (k % 28) + 1, f: CASH.i, t: CARD.i, a: 100 + k }));

describe('transfers survive a load', () => {
  it('keeps every transfer, including the one after the 300th', () => {
    const out = clean({ fa: [CASH, CARD], tf: many(305) }).tf;
    expect(out.length).toBe(305);
    expect(out[out.length - 1].a).toBe(100 + 304);
  });

  it('the newest card payment is still there after the payload is cleaned twice', () => {
    const first = clean({ fa: [CASH, CARD], tf: many(305) });
    const second = clean(first);
    expect(second.tf.length).toBe(305);
    expect(second.tf.some((x) => x.a === 100 + 304)).toBe(true);
  });

  it('still drops a transfer that does not point at two different live sources', () => {
    const out = clean({ fa: [CASH, CARD], tf: [{ i: 1, m: '2026-12', d: 1, f: CASH.i, t: CASH.i, a: 50 }, { i: 2, m: '2026-12', d: 1, f: CASH.i, t: CARD.i, a: 70 }] }).tf;
    expect(out.length).toBe(1);
    expect(out[0].a).toBe(70);
  });
});
