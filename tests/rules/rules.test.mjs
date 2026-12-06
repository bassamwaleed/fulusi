// Firestore rules tests against the real firestore.rules, run on the emulator:
//   cd tests/rules && npm i && npm test
// Covers the three collections the plan calls out: stats, entries, refclm.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, addDoc, collection, Timestamp, serverTimestamp } from 'firebase/firestore';
import fs from 'node:fs';

const rules = fs.readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
const env = await initializeTestEnvironment({ projectId: 'demo-fulusi', firestore: { rules, host: '127.0.0.1', port: 8082 } });

const results = [];
async function t(name, expect, fn) {
  let allowed = false, why = '';
  try { await fn(); allowed = true; } catch (e) { why = (e.code || e.message || '').toString().slice(0, 60); }
  const ok = (expect === 'allow') === allowed;
  results.push({ ok, line: `${ok ? 'PASS' : 'FAIL'} | ${name} | expected ${expect} | got ${allowed ? 'ALLOWED' : 'DENIED ' + why}` });
}
const db = (uid) => env.authenticatedContext(uid).firestore();
const u = db('newbie');
const now = new Date();
const daysAgo = (n) => Timestamp.fromMillis(Date.now() - n * 86400000);

// --- /stats: the referral counter exploit
await t('new account writes stats e=3 (the exploit)', 'deny', () => setDoc(doc(u, 'stats/newbie'), { e: 3, m: 3, d: 3, last: now }));
await t('new account writes stats e=1', 'allow', () => setDoc(doc(u, 'stats/newbie'), { e: 1, m: 1, d: 1, last: now }));
await t('same account bumps e 1->2 (+1)', 'allow', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, m: 2 }));
await t('same account jumps e 2->5000', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 5000, m: 2 }));
await t('negative e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: -1 }));
await t('string e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: '9' }));
await t('m larger than e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, m: 9 }));
await t('extra field sneaked in', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, extra: 1 }));
await t('other user writes my stats', 'deny', () => setDoc(doc(db('mallory'), 'stats/newbie'), { e: 1, m: 1, d: 1, last: now }));

// --- /entries: free-tier cap
await env.withSecurityRulesDisabled(async (ctx) => {
  const a = ctx.firestore();
  await setDoc(doc(a, 'config/app'), { sub: true, trial: 14, freeMaxTx: 3, refDays: 7, refMinTx: 3 });
  await setDoc(doc(a, 'subs/newbie'), { plan: 'trial', start: now, ext: 0, last: now, n: 1, email: 'x@y.z' });
  await setDoc(doc(a, 'stats/newbie'), { e: 3, m: 3, d: 3, last: now });
});
await t('free user at the 3-entry cap adds entry #4', 'deny', () => addDoc(collection(u, 'users/newbie/entries'), { a: 50, m: '2026-12', d: 6, c: 'food', k: 'o' }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'stats/newbie'), { e: 2, m: 2, d: 2, last: now }); });
await t('free user below the cap adds an entry', 'allow', () => addDoc(collection(u, 'users/newbie/entries'), { a: 50, m: '2026-12', d: 6, c: 'food', k: 'o' }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'config/app'), { sub: false, refDays: 7, refMinTx: 3 }); });
await t('subscriptions off: entry always allowed', 'allow', () => addDoc(collection(u, 'users/newbie/entries'), { a: 60, m: '2026-12', d: 6, c: 'food', k: 'o' }));

// --- /refclm: referral claim
const claimer = db('claimer');
await env.withSecurityRulesDisabled(async (ctx) => {
  const a = ctx.firestore();
  await setDoc(doc(a, 'config/app'), { sub: false, refDays: 7, refMinTx: 3 });
  await setDoc(doc(a, 'refby/claimer'), { by: 'friend', at: daysAgo(8) });
  await setDoc(doc(a, 'stats/claimer'), { e: 3, m: 3, d: 3, last: now });
});
await t('claim without a referrer record', 'deny', () => setDoc(doc(db('nobody'), 'refclm/nobody'), { by: 'friend', at: serverTimestamp() }));
await t('claim naming a different referrer than the record', 'deny', () => setDoc(doc(claimer, 'refclm/claimer'), { by: 'someone-else', at: serverTimestamp() }));
await t('claim on someone else\'s doc', 'deny', () => setDoc(doc(db('mallory'), 'refclm/claimer'), { by: 'friend', at: serverTimestamp() }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'stats/claimer'), { e: 1, m: 1, d: 1, last: now }); });
await t('claim before reaching refMinTx', 'deny', () => setDoc(doc(claimer, 'refclm/claimer'), { by: 'friend', at: serverTimestamp() }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'stats/claimer'), { e: 3, m: 3, d: 3, last: now }); });
await t('legit claim: referrer old enough, enough activity', 'allow', () => setDoc(doc(claimer, 'refclm/claimer'), { by: 'friend', at: serverTimestamp() }));
await t('claim cannot be updated afterwards', 'deny', () => updateDoc(doc(claimer, 'refclm/claimer'), { by: 'other' }));


// --- /errlog: diagnostics stay capped but now carry file, line and version
await t('error log with file, line and version', 'allow', () => addDoc(collection(u, 'errlog'), { by: 'newbie', msg: 'general:unknown @core03.js:42 v2.0.0', ver: '2.0.0', file: 'core03.js', line: 42, at: serverTimestamp() }));
await t('error log with a 300-char message', 'deny', () => addDoc(collection(u, 'errlog'), { by: 'newbie', msg: 'x'.repeat(300), at: serverTimestamp() }));
await t('error log with an extra field', 'deny', () => addDoc(collection(u, 'errlog'), { by: 'newbie', msg: 'general:unknown', stack: 'sneaky', at: serverTimestamp() }));
await t('error log in someone else name', 'deny', () => addDoc(collection(u, 'errlog'), { by: 'mallory', msg: 'general:unknown', at: serverTimestamp() }));


// The exact payload logErr() writes today: a hashed asset URL in `file`, a real
// line number, and the build string in `ver`. The old client (the one live now)
// still sends by/msg/at only, and must keep working after these rules deploy.
await t('error log exactly as the app writes it', 'allow', () => addDoc(collection(u, 'errlog'), { by: 'newbie', msg: 'general:unknown @core02.js:214 v0.2.0-local', ver: '0.2.0-local', file: 'https://fulusiii.vercel.app/assets/core02-BCiikskc.js', line: 214, at: serverTimestamp() }));
await t('error log with no file and line 0', 'allow', () => addDoc(collection(u, 'errlog'), { by: 'newbie', msg: 'promise:unknown v0.2.0-local', ver: '0.2.0-local', file: '', line: 0, at: serverTimestamp() }));
await t('error log from the old client (by, msg, at only)', 'allow', () => addDoc(collection(u, 'errlog'), { by: 'newbie', msg: 'general:unknown', at: serverTimestamp() }));
await t('error log stamped with the device clock', 'deny', () => addDoc(collection(u, 'errlog'), { by: 'newbie', msg: 'general:unknown', at: now }));

// --- life / lifereq / lifecodes: the flow the live app already uses
const lifeUser = db('lifeuser');
await env.withSecurityRulesDisabled(async (ctx) => {
  const a = ctx.firestore();
  await setDoc(doc(a, 'lifecodes/FREE-CODE'), { created: 'admin' });
  await setDoc(doc(a, 'lifecodes/USED-CODE'), { created: 'admin', usedUid: 'someone', usedEmail: 'x@y.z', usedAt: 1 });
  await setDoc(doc(a, 'lifereq/rejected-guy'), { uid: 'rejected-guy', email: 'r@y.z', at: 1, status: 'rejected' });
});
await t('user creates their own life request as pending', 'allow', () => setDoc(doc(lifeUser, 'lifereq/lifeuser'), { uid: 'lifeuser', email: 'a@b.c', at: Date.now(), status: 'pending' }));
await t('user creates a life request for someone else', 'deny', () => setDoc(doc(lifeUser, 'lifereq/other'), { uid: 'other', email: 'a@b.c', at: Date.now(), status: 'pending' }));
await t('user creates a life request already approved', 'deny', () => setDoc(doc(lifeUser, 'lifereq/lifeuser2'), { uid: 'lifeuser', email: 'a@b.c', at: Date.now(), status: 'approved' }));
await t('rejected user re-requests', 'allow', () => setDoc(doc(db('rejected-guy'), 'lifereq/rejected-guy'), { uid: 'rejected-guy', email: 'r@y.z', at: Date.now(), status: 'pending' }));
await t('user reads their own life grant', 'allow', () => setDoc(doc(lifeUser, 'life/lifeuser'), { uid: 'lifeuser', email: 'a@b.c', at: Date.now(), by: 'btn' }));
await t('user writes a life grant for someone else', 'deny', () => setDoc(doc(lifeUser, 'life/other'), { uid: 'other', email: 'a@b.c', at: Date.now(), by: 'btn' }));
await t('user writes a life grant with an invented source', 'deny', () => setDoc(doc(lifeUser, 'life/lifeuser2'), { uid: 'lifeuser', email: 'a@b.c', at: Date.now(), by: 'admin' }));
await t('user redeems an unused code', 'allow', () => updateDoc(doc(lifeUser, 'lifecodes/FREE-CODE'), { usedUid: 'lifeuser', usedEmail: 'a@b.c', usedAt: Date.now() }));
await t('user redeems an already used code', 'deny', () => updateDoc(doc(db('second'), 'lifecodes/USED-CODE'), { usedUid: 'second', usedEmail: 's@b.c', usedAt: Date.now() }));
await t('user rewrites other fields of a code', 'deny', () => updateDoc(doc(db('third'), 'lifecodes/FREE-CODE'), { created: 'me' }));
await t('signed-out visitor reads a code', 'deny', () => { const anon = env.unauthenticatedContext().firestore(); return updateDoc(doc(anon, 'lifecodes/USED-CODE'), { usedUid: 'x', usedEmail: 'x@y.z', usedAt: 1 }); });

await env.cleanup();
const failed = results.filter((r) => !r.ok);
console.log(results.map((r) => r.line).join('\n'));
console.log(`\n${results.length - failed.length}/${results.length} rules cases passed`);
if (failed.length) process.exitCode = 1;
