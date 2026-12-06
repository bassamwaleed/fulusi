// The signature that tells a commit "another device changed a non-entry field".
// It must ignore the fields that change on every write (entries, updatedAt, emax, msum.main)
// and must notice any change to the rest, whatever order the keys come back in.
import { describe, it, expect } from 'vitest';
import { rootSig } from '../../src/core/config.js';

describe('rootSig', () => {
  it('ignores the entries and the fields that move on every write', () => {
    const a = { th: 'dark', e: [1, 2], nx: 3, updatedAt: 10, emax: 3, 'msum.main': { '2026-12': { o: 5 } } };
    const b = { th: 'dark', e: [9, 9, 9], nx: 4, updatedAt: 99, emax: 42, 'msum.main': { '2026-12': { o: 1 } } };
    expect(rootSig(a)).toBe(rootSig(b));
  });

  it('notices a changed non-entry field', () => {
    expect(rootSig({ th: 'dark', inc: 5000 })).not.toBe(rootSig({ th: 'dark', inc: 6000 }));
  });

  it('notices a field that was added or removed', () => {
    expect(rootSig({ th: 'dark' })).not.toBe(rootSig({ th: 'dark', sal: { a: 1 } }));
    expect(rootSig({ th: 'dark', sal: { a: 1 } })).not.toBe(rootSig({ th: 'dark' }));
  });

  it('does not depend on key order', () => {
    expect(rootSig({ a: 1, b: 2 })).toBe(rootSig({ b: 2, a: 1 }));
  });

  it('treats an empty or missing document as one value', () => {
    expect(rootSig({})).toBe(rootSig(null));
  });
});
