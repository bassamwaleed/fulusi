// The evening nudge: when it is owed. It already exists as a push from the worker; what
// changed is that the account owns the hour and the switch, so the rule that decides it
// has to hold for both the worker and the app.
import { describe, it, expect, beforeEach } from 'vitest';
import { S } from '../../src/state.js';
import { evDue, evOn, evHour, evDay, loggedOn, EV_HOURS } from '../../src/core/notify.js';

const at = (h, m) => new Date(2026, 11, 7, h, m || 0);
const entry = (o) => ({ i: 1, k: 'o', c: 'food', a: 100, d: 7, m: '2026-12', ...o });

beforeEach(() => { S.store = { e: [] }; });

describe('evDue', () => {
  it('says nothing before the hour', () => {
    expect(evDue(at(20, 30), [], true, 21)).toBe(false);
  });

  it('comes due at the hour when nothing was written', () => {
    expect(evDue(at(21, 0), [], true, 21)).toBe(true);
    expect(evDue(at(23, 45), [], true, 21)).toBe(true);
  });

  it('stays quiet once anything is written today', () => {
    expect(evDue(at(21, 30), [entry()], true, 21)).toBe(false);
  });

  it('counts savings and income as activity too', () => {
    expect(evDue(at(21, 30), [entry({ c: 'save' })], true, 21)).toBe(false);
    expect(evDue(at(21, 30), [entry({ k: 'i', c: 'in' })], true, 21)).toBe(false);
  });

  it('is not fooled by an entry from another day or month', () => {
    expect(evDue(at(21, 30), [entry({ d: 6 })], true, 21)).toBe(true);
    expect(evDue(at(21, 30), [entry({ m: '2026-11' })], true, 21)).toBe(true);
  });

  it('honours the switch', () => {
    expect(evDue(at(23, 0), [], false, 21)).toBe(false);
  });

  it('honours the hour the user picked', () => {
    expect(evDue(at(19, 30), [], true, 19)).toBe(true);
    expect(evDue(at(19, 30), [], true, 22)).toBe(false);
  });
});

describe('the account fields the worker reads', () => {
  it('is on by default, at nine, for an account that never touched it', () => {
    expect(evOn()).toBe(true);
    expect(evHour()).toBe(21);
  });

  it('reads the hour only when it is one of the offered ones', () => {
    S.store.nrh = 19;
    expect(evHour()).toBe(19);
    expect(EV_HOURS).toContain(19);
    S.store.nrh = 3;
    expect(evHour()).toBe(21);
    S.store.nrh = 'x';
    expect(evHour()).toBe(21);
  });

  it('turns off only on an explicit zero', () => {
    S.store.nrev = 0;
    expect(evOn()).toBe(false);
    S.store.nrev = 1;
    expect(evOn()).toBe(true);
  });
});

describe('helpers', () => {
  it('builds the day key the entries use', () => {
    expect(evDay(at(9, 5))).toBe('2026-12-07');
  });

  it('matches an entry to its day', () => {
    expect(loggedOn([entry()], '2026-12-07')).toBe(true);
    expect(loggedOn([entry({ d: 1 })], '2026-12-07')).toBe(false);
    expect(loggedOn([], '2026-12-07')).toBe(false);
  });
});
