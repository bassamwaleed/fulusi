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

  it('refuses to renumber when two devices picked the same id for different entries', () => {
    const base = [e(1, 50, 'base')];
    let code = '';
    try { mergeEntries([...base, e(2, 111, 'A')], [...base, e(2, 222, 'B')], eBaseOf(base)); }
    catch (err) { code = err.code; }
    expect(code).toBe('ENTRY_ID_CLASH');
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
