// The preview keeps a localStorage copy next to Firestore's own IndexedDB cache. After a
// reload with the network down, the older cached snapshot used to overwrite the newer local
// copy: four entries became two and the income, budget and debt disappeared.
import { describe, it, expect } from 'vitest';
import { keepLocalOverCache } from '../../src/core/config.js';

describe('local copy vs cached snapshot', () => {
  it('keeps the local copy when the cached snapshot is older', () => {
    expect(keepLocalOverCache(true, true, 2000, 1000)).toBe(true);
  });
  it('keeps the local copy when both are the same age', () => {
    expect(keepLocalOverCache(true, true, 1000, 1000)).toBe(true);
  });
  it('takes the cached snapshot when it is newer', () => {
    expect(keepLocalOverCache(true, true, 1000, 2000)).toBe(false);
  });
  it('never blocks a snapshot that came from the server', () => {
    expect(keepLocalOverCache(false, true, 2000, 1000)).toBe(false);
  });
  it('lets the cached snapshot seed a first paint before anything is loaded', () => {
    expect(keepLocalOverCache(true, false, 2000, 1000)).toBe(false);
  });
});
