// Two devices on one wallet used to lose an entry: each one wrote the whole
// entries array back, so the later write erased the other device's entry.
// mergeEntries is the fix: it folds the local view into whatever the server has.
import { describe, it, expect } from 'vitest';
import { mergeEntries, eBaseOf, entSig } from '../../src/core/config.js';

const e = (i, a, n) => ({ i, m: '2026-12', d: 1, k: 'o', c: 'food', a, n });

describe('mergeEntries', () => {
  it('keeps the entry another device added while our copy was stale (mergeEntries only, not the offline queue)', () => {
    const base = [e(1, 50, 'base')];
    const snap = eBaseOf(base);
    const server = [...base, e(2, 111, 'A')];
    const local = base;
    const { merged, foreign } = mergeEntries(server, local, snap);
    expect(merged.map((x) => x.n).sort()).toEqual(['A', 'base']);
    expect(merged.reduce((s, x) => s + x.a, 0)).toBe(50 + 111);
    expect(foreign).toBe(1);
  });

  // The manager's finding #2: two devices offline both take max(local ids) + 1, so both create
  // id 6. Refusing the write there dropped one of the two entries without telling anyone.
  it('keeps both entries when two offline devices picked the same id', () => {
    const base = [e(1, 50, 'base')];
    const server = [...base, e(2, 111, 'A')];   // the device that synced first
    const local = [...base, e(2, 222, 'B')];    // ours, created offline with the same id
    const { merged, renumbered } = mergeEntries(server, local, eBaseOf(base));
    expect(merged.map((x) => x.i)).toEqual([1, 2, 3]);
    expect(merged.map((x) => x.n).sort()).toEqual(['A', 'B', 'base']);
    expect(merged.reduce((s, x) => s + x.a, 0)).toBe(50 + 111 + 222);
    expect(renumbered).toEqual([{ from: 2, to: 3 }]);
  });

  it('reproduces the two-device December case from the QA walkthrough', () => {
    const base = [e(1, 40, 'أكل'), e(4, 25, 'أكل'), e(5, 55, 'مواصلات')];
    const server = [...base, e(6, 11, 'مواصلات')];   // device A synced first
    const local = [...base, e(6, 22, 'أكل')];        // device B, offline, same id
    const { merged, renumbered } = mergeEntries(server, local, eBaseOf(base));
    expect(merged).toHaveLength(5);
    expect(merged.reduce((s, x) => s + x.a, 0)).toBe(40 + 25 + 55 + 11 + 22);
    expect(merged.some((x) => x.a === 11)).toBe(true);
    expect(merged.some((x) => x.a === 22)).toBe(true);
    expect(renumbered).toHaveLength(1);
  });

  it('gives the renumbered entry an id above everything on both sides', () => {
    const base = [e(1, 50, 'a'), e(2, 50, 'b'), e(3, 50, 'c')];
    const { merged } = mergeEntries([...base, e(4, 111, 'A')], [...base, e(4, 222, 'B')], eBaseOf(base));
    expect(merged.map((x) => x.i)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(merged.map((x) => x.i)).size).toBe(merged.length);
  });

  it('still treats an id both sides already had as one entry being edited', () => {
    const base = [e(1, 50, 'base'), e(2, 111, 'A')];
    const { merged, renumbered } = mergeEntries(base, [e(1, 50, 'base'), e(2, 222, 'A-edited')], eBaseOf(base));
    expect(merged.map((x) => x.i)).toEqual([1, 2]);
    expect(merged.find((x) => x.i === 2).a).toBe(222);
    expect(renumbered).toEqual([]);
  });

  it('treats the same id with the same content as the same entry', () => {
    const base = [e(1, 50, 'base')];
    const { merged, foreign } = mergeEntries([...base, e(2, 111, 'A')], [...base, e(2, 111, 'A')], eBaseOf(base));
    expect(merged.map((x) => x.i)).toEqual([1, 2]);
    expect(foreign).toBe(0);
  });

  it('applies an edit of an entry we already had', () => {
    const base = [e(1, 50, 'base'), e(2, 111, 'A')];
    const local = [e(1, 50, 'base'), e(2, 999, 'A-edited')];
    const { merged } = mergeEntries(base, local, eBaseOf(base));
    expect(merged.find((x) => x.i === 2).a).toBe(999);
  });

  it('applies our delete and keeps the other device delete', () => {
    const base = [e(1, 50, 'base'), e(2, 111, 'A')];
    const local = [e(1, 50, 'base')];                       // we deleted 2
    const { merged } = mergeEntries([e(1, 50, 'base')], local, eBaseOf(base)); // A also deleted it
    expect(merged.map((x) => x.i)).toEqual([1]);
  });

  it('does not bring back an entry the other device deleted', () => {
    const base = [e(1, 50, 'base'), e(2, 111, 'A')];
    const { merged, conflicts } = mergeEntries([e(1, 50, 'base')], base, eBaseOf(base));
    expect(merged.map((x) => x.i)).toEqual([1]);
    expect(conflicts).toEqual([]);
  });

  it('keeps our edit when the other device deleted the same entry', () => {
    const base = [e(1, 50, 'base'), e(2, 111, 'A')];
    const local = [e(1, 50, 'base'), e(2, 999, 'A-edited')];
    const { merged, conflicts } = mergeEntries([e(1, 50, 'base')], local, eBaseOf(base));
    expect(merged.find((x) => x.i === 2).a).toBe(999);
    expect(conflicts).toEqual([2]);
  });

  it('counts the entries the other device added', () => {
    const base = [e(1, 50, 'base')];
    const { foreign } = mergeEntries([...base, e(2, 111, 'A')], base, eBaseOf(base));
    expect(foreign).toBe(1);
  });

  it('is a no-op when nothing changed elsewhere', () => {
    const base = [e(1, 50, 'base'), e(2, 111, 'A')];
    const { merged, foreign, conflicts } = mergeEntries(base, base, eBaseOf(base));
    expect(merged).toEqual(base);
    expect(merged.map(entSig)).toEqual(base.map(entSig));
    expect(foreign).toBe(0);
    expect(conflicts).toEqual([]);
  });
});
