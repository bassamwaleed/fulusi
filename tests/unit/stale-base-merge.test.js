// B's offline entry picked id 3, and A's entry already used id 3 on the server. The merge read
// that as "we edited their entry" and wrote B's entry over A's (405 -> 505).
import { describe, it, expect } from 'vitest';
import { mergeEntries, eBaseOf } from '../../src/core/config.js';
const e = (i, a, n) => ({ i, m: '2026-12', d: 1, k: 'o', c: 'food', a, n });
describe('an offline entry never overwrites another device entry with the same id', () => {
  const spend = [e(1, 100, 'أكل'), e(2, 155, 'فواتير')];
  it('renumbers our pending entry and keeps both', () => {
    const srv = [...spend, e(3, 150, 'مواصلات')];
    const local = [...spend, e(3, 250, 'أكل')];
    const r = mergeEntries(srv, local, eBaseOf(srv), new Set(['3']));
    expect(r.merged.map((x) => x.a).sort((a, b) => a - b)).toEqual([100, 150, 155, 250]);
    expect(r.merged.reduce((s, x) => s + x.a, 0)).toBe(655);
    expect(r.renumbered).toHaveLength(1);
  });
  it('still treats a real edit as an edit', () => {
    const srv = [...spend, e(3, 150, 'مواصلات')];
    const local = [...spend, e(3, 999, 'مواصلات')];
    const r = mergeEntries(srv, local, eBaseOf(srv), new Set());
    expect(r.merged.map((x) => x.a).sort((a, b) => a - b)).toEqual([100, 155, 999]);
    expect(r.renumbered).toHaveLength(0);
  });
});
