// Two devices on one wallet used to lose an entry: each one wrote the whole
// entries array back, so the later write erased the other device's entry.
// mergeEntries is the fix: it folds the local view into whatever the server has.
import { describe, it, expect } from 'vitest';
import { mergeEntries, eBaseOf, entSig } from '../../src/core01.js';

const e = (i, a, n) => ({ i, m: '2026-12', d: 1, k: 'o', c: 'food', a, n });

describe('mergeEntries', () => {
  it('keeps the entry another device added at the same moment', () => {
    const base = [e(1, 50, 'base')];
    const snap = eBaseOf(base);
    const server = [...base, e(2, 111, 'A')];          // device A already wrote
    const local = [...base, e(2, 222, 'B')];            // device B is stale, its own id 2
    const { merged } = mergeEntries(server, local, snap);
    expect(merged.map((x) => x.n).sort()).toEqual(['A', 'B', 'base']);
    expect(merged.reduce((s, x) => s + x.a, 0)).toBe(50 + 111 + 222);
  });

  it('gives a fresh id when two devices picked the same one', () => {
    const base = [e(1, 50, 'base')];
    const { merged, remap } = mergeEntries([...base, e(2, 111, 'A')], [...base, e(2, 222, 'B')], eBaseOf(base));
    expect(new Set(merged.map((x) => x.i)).size).toBe(merged.length);
    expect(remap.get(2)).toBe(3);
    expect(merged.find((x) => x.n === 'B').i).toBe(3);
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

  it('is a no-op when nothing changed elsewhere', () => {
    const base = [e(1, 50, 'base'), e(2, 111, 'A')];
    const { merged, remap } = mergeEntries(base, base, eBaseOf(base));
    expect(merged).toEqual(base);
    expect(remap.size).toBe(0);
    expect(merged.map(entSig)).toEqual(base.map(entSig));
  });
});
