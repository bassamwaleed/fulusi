// Guards for the three preview defects the functional test found.
// 1. The payment sheet wrote the Firestore handle into the store instead of the debts array
//    (`db: S.db`), so the next render threw and the payment was never saved.
// 2. Sign-out wiped every `fulusi*` key, taking the guest copy and the theme with it, and
//    deleted the open Firestore IndexedDB, which stalled the next boot.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../../src');
function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}
const files = walk(ROOT).map((p) => ({ rel: path.relative(path.resolve(ROOT, '..'), p), src: fs.readFileSync(p, 'utf8') }));

describe('payment write', () => {
  it('never puts the Firestore handle where the debts array belongs', () => {
    const bad = files.filter((f) => /db:\s*S\.db\b/.test(f.src)).map((f) => f.rel);
    expect(bad, 'db: S.db writes the Firestore instance into the store; use the mapped debts array').toEqual([]);
  });

  it('records a payment through the local debts array', () => {
    const lists = files.find((f) => f.rel.endsWith('views/lists.js')).src;
    const i = lists.indexOf("const go = $('#pgo')");
    const body = lists.slice(i, i + 3000);
    expect(body).toMatch(/await save\(\{ \.\.\.S\.store, db, e, nx,/);
  });

  it('does not announce or close before the write answers', () => {
    const lists = files.find((f) => f.rel.endsWith('views/lists.js')).src;
    const i = lists.indexOf("const go = $('#pgo')");
    const body = lists.slice(i, i + 3000);
    const saveAt = body.indexOf('await save(');
    const toastAt = body.indexOf("toast(offline ?");
    expect(saveAt).toBeGreaterThan(-1);
    expect(toastAt).toBeGreaterThan(saveAt);
    expect(body).toMatch(/if \(ok === false\) \{ S\.payErr =/);
    expect(body).toMatch(/S\.payOpen = null; S\.payKeep = null; S\.qsAdd = null; S\.payErr = '';\n    toast/);
  });
});

describe('sign-out', () => {
  const shell = files.find((f) => f.rel.endsWith('core/ui-shell.js')).src;
  const i = shell.indexOf("if ($('#out')) $('#out').onclick");
  const body = shell.slice(i, shell.indexOf('if ($(\'#acbtn\'))', i));

  it('keeps the guest copy, the theme and the tour flag', () => {
    expect(body).toMatch(/fulusi\\\.guest\|fulusi\\\.th/);
  });

  it('does not delete the open Firestore IndexedDB on the way out', () => {
    expect(body).not.toMatch(/indexedDB\.deleteDatabase/);
  });

  it('always navigates, even if the auth SDK never answers', () => {
    expect(body).toMatch(/setTimeout\(leave, 8000\)/);
    expect(body).toMatch(/Promise\.race\(\[signOut\(auth\)/);
  });
});
