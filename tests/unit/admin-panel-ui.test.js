// The admin's account-detail screen: it renders the four headline numbers and the expense log from
// the account the admin opened, and it does not exist for anyone outside the admin panel.
import { describe, it, expect, beforeEach } from 'vitest';
import { S } from '../../src/state.js';
import { userSecHtml } from '../../src/views/panels.js';

const doc0 = () => ({
  wn: 'محفظتي', inc: 8000, sal: { a: 9000, d: 5, fa: 1 },
  fa: [{ i: 1, n: 'كاش', t: 'cash', b: 500 }],
  tf: [],
  e: [
    { i: 1, m: '2026-12', d: 3, k: 'i', c: 'in', a: 9000, fa: 1 },
    { i: 2, m: '2026-12', d: 4, k: 'o', c: 'food', a: 150, fa: 1, n: 'غدا' },
    { i: 3, m: '2026-12', d: 5, k: 'o', c: 'move', a: 50, fa: 1 }
  ],
  cc: []
});

beforeEach(() => { S.admSec = ''; S.admU = null; });

describe('the account-detail screen', () => {
  it('shows salary, balance, total spent and the expense log', () => {
    S.admSec = 'user';
    S.admU = { uid: 'u1', email: 'nour@example.com', loading: false, err: '', doc: doc0(), entries: [] };
    const h = userSecHtml();
    expect(h).toContain('nour@example.com');
    expect(h).toContain('u1');
    expect(h).toContain('الراتب');
    expect(h).toContain('9,000');
    expect(h).toContain('الرصيد الحالي');
    expect(h).toContain('9,300'); // 500 + 9000 - 150 - 50
    expect(h).toContain('إجمالي اللي اتصرف');
    expect(h).toContain('200');
    expect(h).toContain('سجل المصاريف (2)');
    expect(h).toContain('5 ديسمبر 2026'); // the app's date format, not a raw yyyy-mm-dd
    expect(h).toContain('غدا');
    expect(h).toContain('رجوع للحسابات');
  });

  it('says it is loading instead of showing zeros', () => {
    S.admSec = 'user';
    S.admU = { uid: 'u1', email: '', loading: true, err: '', doc: null, entries: [] };
    const h = userSecHtml();
    expect(h).toContain('بنجيب بيانات الحساب');
    expect(h).not.toContain('الرصيد الحالي');
  });

  it('says why it could not read the account', () => {
    S.admSec = 'user';
    S.admU = { uid: 'u1', email: '', loading: false, err: 'مقدرناش نقرا بيانات الحساب (permission-denied).', doc: null, entries: [] };
    expect(userSecHtml()).toContain('permission-denied');
  });

  it('renders nothing outside the detail section', () => {
    S.admSec = 'users';
    S.admU = { uid: 'u1', email: 'x@y.z', loading: false, err: '', doc: doc0(), entries: [] };
    expect(userSecHtml()).toBe('');
  });
});
