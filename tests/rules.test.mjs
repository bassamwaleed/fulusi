import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, addDoc, collection } from 'firebase/firestore';
import fs from 'node:fs';
const rules = fs.readFileSync('firestore.rules', 'utf8');
const env = await initializeTestEnvironment({ projectId: 'demo-fulusi', firestore: { rules, host: '127.0.0.1', port: 8081 } });
const res = [];
async function t(name, expect, fn) {
  let allowed = false, why = '';
  try { await fn(); allowed = true; } catch (e) { why = (e.code || e.message || '').toString().slice(0, 40); }
  const ok = (expect === 'allow') === allowed;
  res.push(`${ok ? 'PASS' : 'FAIL'} | ${name} | expected ${expect} | got ${allowed ? 'ALLOWED' : 'DENIED ' + why}`);
}
const db = (uid) => env.authenticatedContext(uid).firestore();
const u = db('newbie');
const now = new Date();

// --- Task 1: /stats
await t('new account writes stats e=3 (the exploit)', 'deny', () => setDoc(doc(u, 'stats/newbie'), { e: 3, m: 3, d: 3, last: now }));
await t('new account writes stats e=1', 'allow', () => setDoc(doc(u, 'stats/newbie'), { e: 1, m: 1, d: 1, last: now }));
await t('same account bumps e 1->2 (+1)', 'allow', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, m: 2 }));
await t('same account jumps e 2->5000', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 5000, m: 2 }));
await t('negative e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: -1 }));
await t('string e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: '9' }));
await t('m larger than e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, m: 9 }));
await t('extra field sneaked in', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, extra: 1 }));
await t('other user writes my stats', 'deny', () => setDoc(doc(db('mallory'), 'stats/newbie'), { e: 1, m: 1, d: 1, last: now }));

// --- Task 2: free-tier cap on entries
await env.withSecurityRulesDisabled(async (ctx) => {
  const a = ctx.firestore();
  await setDoc(doc(a, 'config/app'), { sub: true, trial: 14, freeMaxTx: 3 });
  await setDoc(doc(a, 'subs/newbie'), { plan: 'trial', start: now, ext: 0, last: now, n: 1, email: 'x@y.z' });
  await setDoc(doc(a, 'stats/newbie'), { e: 3, m: 3, d: 3, last: now });
});
await t('free user at the 3-entry cap adds entry #4', 'deny', () => addDoc(collection(u, 'users/newbie/entries'), { a: 50, m: '2026-12', d: 6, c: 'food', k: 'o' }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'stats/newbie'), { e: 2, m: 2, d: 2, last: now }); });
await t('free user below the cap adds an entry', 'allow', () => addDoc(collection(u, 'users/newbie/entries'), { a: 50, m: '2026-12', d: 6, c: 'food', k: 'o' }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'config/app'), { sub: false }); });
await t('subscriptions off: entry always allowed', 'allow', () => addDoc(collection(u, 'users/newbie/entries'), { a: 60, m: '2026-12', d: 6, c: 'food', k: 'o' }));
await env.cleanup();
console.log(res.join('\n'));
console.log(res.every((x) => x.startsWith('PASS')) ? 'ALL PASS' : 'SOME FAILED');
process.exit(res.every((x) => x.startsWith('PASS')) ? 0 : 1);
