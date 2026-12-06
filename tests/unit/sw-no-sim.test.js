// The service worker used to carry an offline-simulation hook: a cache named fulusi-sim
// turned every off-origin request into a failure, and any same-origin page could switch it
// on with a message. Once that cache existed it survived every update, so a profile that had
// it looked permanently offline. It must never come back.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const sw = fs.readFileSync(path.resolve(__dirname, '../../static/sw.js'), 'utf8');

describe('service worker', () => {
  it('has no offline-simulation hook', () => {
    expect(sw).not.toMatch(/fulusi-sim/);
    expect(sw).not.toMatch(/\bSIM\b/);
    expect(sw).not.toMatch(/d\.t === 'sim'/);
  });

  it('drops every cache except the current one, so old test caches get cleaned', () => {
    expect(sw).toMatch(/ks\.filter\(\(k\) => k !== C\)/);
  });

  it('still serves the shell from cache when the network fails', () => {
    expect(sw).toMatch(/caches\.match\(r, \{ ignoreSearch: true \}\)/);
  });
});
