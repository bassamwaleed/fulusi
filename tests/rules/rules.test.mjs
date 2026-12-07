// Firestore rules tests against the real firestore.rules, run on the emulator:
//   cd tests/rules && npm i && npm test
// Covers the three collections the plan calls out: stats, entries, refclm.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, addDoc, getDoc, getDocs, collection, Timestamp, serverTimestamp } from 'firebase/firestore';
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
// The live rules let the counter grow: a first write may claim up to cfg statCreateMax
// (default 1), and every later write may only grow e by cfg statStep (default 100).
await t('new account writes stats e=3 (the exploit)', 'deny', () => setDoc(doc(u, 'stats/newbie'), { e: 3, m: 3, d: 3, last: now }));
await t('new account writes stats e=0', 'allow', () => setDoc(doc(u, 'stats/newbie'), { e: 0, m: 0, d: 0, last: now }));
await t('same account grows e 0->1 (the client reporting one entry)', 'allow', () => updateDoc(doc(u, 'stats/newbie'), { e: 1, m: 1 }));
await t('same account grows e 1->2 (+1)', 'allow', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, m: 2 }));
await t('same account jumps e 2->5000', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 5000, m: 2 }));
await t('negative e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: -1 }));
await t('string e', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: '9' }));
await t('m larger than e is refused now (m <= e)', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { m: 9 }));
await t('d larger than e is refused now (d <= e)', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { d: 5 }));
await t('absurd m', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { m: 1000000 }));
await t('negative m', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { m: -1 }));
await t('extra field sneaked in', 'deny', () => updateDoc(doc(u, 'stats/newbie'), { e: 2, extra: 1 }));
await t('other user writes my stats', 'deny', () => setDoc(doc(db('mallory'), 'stats/newbie'), { e: 1, m: 1, d: 1, last: now }));
// the two knobs themselves, read from config/app the way the live rules read them
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'config/app'), { sub: false, statCreateMax: 5, statStep: 10 }); });
const statCap = db('statcap');
await t('first stats write at statCreateMax (5)', 'allow', () => setDoc(doc(statCap, 'stats/statcap'), { e: 5, m: 5, d: 2, last: now }));
await t('first stats write one over statCreateMax (6)', 'deny', () => setDoc(doc(db('statcap2'), 'stats/statcap2'), { e: 6, m: 6, d: 2, last: now }));
await t('stats grow by exactly statStep (5->15)', 'allow', () => updateDoc(doc(statCap, 'stats/statcap'), { e: 15, m: 6 }));
await t('stats grow by statStep+1 (15->26)', 'deny', () => updateDoc(doc(statCap, 'stats/statcap'), { e: 26, m: 6 }));

// --- /entries: free-tier cap
await env.withSecurityRulesDisabled(async (ctx) => {
  const a = ctx.firestore();
  await setDoc(doc(a, 'config/app'), { sub: true, trial: 14, freeMaxTx: 3, refDays: 7, refMinTx: 3 });
  await setDoc(doc(a, 'subs/newbie'), { plan: 'trial', start: now, ext: 0, last: now, n: 1, email: 'x@y.z' });
  await setDoc(doc(a, 'stats/newbie'), { e: 3, m: 3, d: 3, last: now });
});
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'config/app'), { sub: true, freeMaxTx: 3, refDays: 7, refMinTx: 3 }); });
const cap = db('capped');
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/capped'), { e: [1, 2, 3], nx: 4, lt: 0 }); });
await t('free user at the 3-entry cap adds entry #4', 'deny', () => updateDoc(doc(cap, 'users/capped'), { e: [1, 2, 3, 4] }));
await t('free user at the cap can still write a non-entry field', 'allow', () => updateDoc(doc(cap, 'users/capped'), { th: 'dark' }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'config/app'), { sub: true, freeMaxTx: 3, refDays: 7, refMinTx: 3 }); });
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/capped2'), { e: [1, 2], nx: 3, lt: 0 }); });
const cap2 = db('capped2');
await t('first stats create for a user who already has entries', 'allow', () => setDoc(doc(cap2, 'stats/capped2'), { e: 0, m: 0, d: 0, last: now }));
await t('free user below the cap adds an entry', 'allow', () => updateDoc(doc(cap2, 'users/capped2'), { e: [1, 2, 3] }));
await t('free user one over the cap is refused', 'deny', () => updateDoc(doc(cap2, 'users/capped2'), { e: [1, 2, 3, 4] }));

// --- the same cap on the old path: an account that keeps its entries inside users/{uid}.e
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'config/app'), { sub: true, freeMaxTx: 3, refDays: 7, refMinTx: 3 }); });
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/unlim'), { e: [1, 2, 3], nx: 4, lt: 0, adF: { k: 'unlimited', u: Date.now() + 86400000 } }); });
await t('a valid unlimited unlock may go past the cap on the old path', 'allow', () => updateDoc(doc(db('unlim'), 'users/unlim'), { e: [1, 2, 3, 4] }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/unlim-old'), { e: [1, 2, 3], nx: 4, lt: 0, adF: { k: 'unlimited', u: Date.now() - 86400000 } }); });
await t('an expired unlimited unlock is capped again on the old path', 'deny', () => updateDoc(doc(db('unlim-old'), 'users/unlim-old'), { e: [1, 2, 3, 4] }));
await t('an expired unlimited unlock can still edit a non-entry field', 'allow', () => updateDoc(doc(db('unlim-old'), 'users/unlim-old'), { th: 'light' }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'stats/newbie'), { e: 2, m: 2, d: 2, last: now }); });
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/newbie'), { e: [], nx: 1, lt: 0 }); });
await t('free user below the cap adds an entry', 'allow', () => addDoc(collection(u, 'users/newbie/entries'), { a: 50, m: '2026-12', d: 6, c: 'food', k: 'o' }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'config/app'), { sub: false, refDays: 7, refMinTx: 3 }); });
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/newbie'), { e: [], nx: 1, lt: 0 }); });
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
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/claimer'), { e: [1, 2, 3], nx: 4, lt: 0 }); });
await t('legit claim: referrer old enough, enough activity', 'allow', () => setDoc(doc(claimer, 'refclm/claimer'), { by: 'friend', at: serverTimestamp() }));
await t('claim cannot be updated afterwards', 'deny', () => updateDoc(doc(claimer, 'refclm/claimer'), { by: 'other' }));



// --- users/{uid}: entitlement fields are not client-writable
const fresh = db('fresh');
await t('new account self-creates with lt already set', 'deny', () => setDoc(doc(fresh, 'users/fresh'), { e: [], nx: 1, lt: Date.now() }));
await t('new account self-creates with adF', 'deny', () => setDoc(doc(fresh, 'users/fresh'), { e: [], nx: 1, adF: { k: 'unlimited', u: Date.now() + 1e9 } }));
await t('new account self-creates clean', 'allow', () => setDoc(doc(fresh, 'users/fresh'), { e: [], nx: 1, lt: 0 }));
// the real client payload: EMPTY() in src/state.js carries `adF: null` on every first save
await t('new account self-creates with adF: null (the client payload)', 'allow', () => setDoc(doc(db('freshnull'), 'users/freshnull'), { e: [], nx: 1, lt: 0, adF: null }));
await t('new account self-creates with adF: true', 'deny', () => setDoc(doc(db('freshbool'), 'users/freshbool'), { e: [], nx: 1, lt: 0, adF: true }));
await t('user sets lt on an existing account', 'deny', () => updateDoc(doc(fresh, 'users/fresh'), { lt: Date.now() }));
await t('user sets adF on an existing account', 'deny', () => updateDoc(doc(fresh, 'users/fresh'), { adF: { k: 'unlimited', u: Date.now() + 1e9 } }));
// the live client sends its whole store on every save, and its EMPTY() state carries adF: null
await t('user re-saves adF: null on a doc that never had adF (the live client)', 'allow', () => updateDoc(doc(fresh, 'users/fresh'), { adF: null }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/adfuser'), { e: [], nx: 1, lt: 0, adF: { k: 'unlimited', u: Date.now() + 86400000 } }); });
await t('user clears a real adF back to null', 'deny', () => updateDoc(doc(db('adfuser'), 'users/adfuser'), { adF: null }));
await t('user self-creates lifereq marked approved', 'deny', () => setDoc(doc(fresh, 'lifereq/fresh'), { uid: 'fresh', email: 'x@y.z', at: Date.now(), status: 'approved' }));
await t('user self-creates lifereq as pending', 'allow', () => setDoc(doc(fresh, 'lifereq/fresh'), { uid: 'fresh', email: 'x@y.z', at: Date.now(), status: 'pending' }));
await t('user approves their own pending request', 'deny', () => updateDoc(doc(fresh, 'lifereq/fresh'), { status: 'approved' }));


// --- happy path: pending request -> admin approves -> the client may set lt
const hp = db('happy');
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'users/happy'), { e: [], nx: 1, lt: 0 }); });
await t('user files a pending request', 'allow', () => setDoc(doc(hp, 'lifereq/happy'), { uid: 'happy', email: 'h@x.y', at: Date.now(), status: 'pending' }));
await t('user cannot grant lt while the request is pending', 'deny', () => updateDoc(doc(hp, 'users/happy'), { lt: Date.now() }));
await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), 'lifereq/happy'), { uid: 'happy', email: 'h@x.y', at: Date.now(), status: 'approved' }, { merge: true }); });
await t('after admin approval the client may set lt', 'allow', () => updateDoc(doc(hp, 'users/happy'), { lt: Date.now() }));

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
await t('user self-creates a life grant (closed now)', 'deny', () => setDoc(doc(lifeUser, 'life/lifeuser'), { uid: 'lifeuser', email: 'a@b.c', at: Date.now(), by: 'btn' }));
await t('user writes a life grant for someone else', 'deny', () => setDoc(doc(lifeUser, 'life/other'), { uid: 'other', email: 'a@b.c', at: Date.now(), by: 'btn' }));
await t('user writes a life grant with an invented source', 'deny', () => setDoc(doc(lifeUser, 'life/lifeuser2'), { uid: 'lifeuser', email: 'a@b.c', at: Date.now(), by: 'admin' }));
await t('user redeems an unused code', 'allow', () => updateDoc(doc(lifeUser, 'lifecodes/FREE-CODE'), { usedUid: 'lifeuser', usedEmail: 'a@b.c', usedAt: Date.now() }));
await t('user redeems an already used code', 'deny', () => updateDoc(doc(db('second'), 'lifecodes/USED-CODE'), { usedUid: 'second', usedEmail: 's@b.c', usedAt: Date.now() }));
await t('user rewrites other fields of a code', 'deny', () => updateDoc(doc(db('third'), 'lifecodes/FREE-CODE'), { created: 'me' }));
await t('signed-out visitor reads a code', 'deny', () => { const anon = env.unauthenticatedContext().firestore(); return updateDoc(doc(anon, 'lifecodes/USED-CODE'), { usedUid: 'x', usedEmail: 'x@y.z', usedAt: 1 }); });

// --- group A: life grant, admin lt, lifecodes, push cap, isLife
await env.withSecurityRulesDisabled(async (ctx) => {
  const a = ctx.firestore();
  await setDoc(doc(a, 'config/admin'), { uid: 'adm' });
  await setDoc(doc(a, 'config/app'), { sub: true, trial: 14, freeMaxTx: 3, refDays: 7, refMinTx: 3 });
  await setDoc(doc(a, 'users/target'), { e: [], nx: 1, lt: 0, th: 'auto' });
  await setDoc(doc(a, 'users/member'), { e: [1, 2, 3, 4, 5], nx: 6, lt: 1 });
  await setDoc(doc(a, 'users/plain'), { e: [1, 2, 3], nx: 4, lt: 0 });
  await setDoc(doc(a, 'lifecodes/CODE-A'), { created: 'admin' });
  await setDoc(doc(a, 'push/pu'), { tokens: ['a'], tz: 'Africa/Cairo' });
});
const adm = db('adm'), tgt = db('target'), mem = db('member'), pl = db('plain');
await t('user writes lt:1 on their own doc', 'deny', () => updateDoc(doc(tgt, 'users/target'), { lt: 1 }));
await t('new account creates its doc with lt:1', 'deny', () => setDoc(doc(db('brandnew'), 'users/brandnew'), { e: [], nx: 1, lt: 1 }));
await t('admin sets lt on another user', 'allow', () => updateDoc(doc(adm, 'users/target'), { lt: Date.now() }));
await t('admin edits another field of a user doc', 'deny', () => updateDoc(doc(adm, 'users/target'), { th: 'dark' }));
await t('admin sets lt together with another field', 'deny', () => updateDoc(doc(adm, 'users/target'), { lt: 5, th: 'dark' }));
await t('plain user sets lt on someone else', 'deny', () => updateDoc(doc(pl, 'users/target'), { lt: 9 }));
await t('admin creates a life grant with n', 'allow', () => setDoc(doc(adm, 'life/target'), { uid: 'target', email: 'a@b.c', at: 1, by: 'admin', n: 7 }));
await t('user creates own life grant by btn', 'deny', () => setDoc(doc(db('lf1'), 'life/lf1'), { uid: 'lf1', email: 'a@b.c', at: 1, by: 'btn' }));
await t('user creates own life grant by code', 'deny', () => setDoc(doc(db('lf2'), 'life/lf2'), { uid: 'lf2', email: 'a@b.c', at: 1, by: 'code' }));
await t('user marks a code with another uid', 'deny', () => updateDoc(doc(db('lf3'), 'lifecodes/CODE-A'), { usedUid: 'someone-else', usedEmail: 'x@y.z', usedAt: 1 }));
await t('user marks a code with their own uid', 'allow', () => updateDoc(doc(db('lf3'), 'lifecodes/CODE-A'), { usedUid: 'lf3', usedEmail: 'x@y.z', usedAt: 1 }));
await t('push: 5 tokens', 'allow', () => setDoc(doc(db('p5'), 'push/p5'), { tokens: ['1','2','3','4','5'], tz: 'Africa/Cairo' }));
// the live client only ever appends tokens (arrayUnion) and never prunes, so the cap is 8
// and the worker still sends to the first 5
await t('push: 8 tokens (the cap)', 'allow', () => setDoc(doc(db('p8'), 'push/p8'), { tokens: ['1','2','3','4','5','6','7','8'] }));
await t('push: 9 tokens', 'deny', () => setDoc(doc(db('p9'), 'push/p9'), { tokens: ['1','2','3','4','5','6','7','8','9'] }));
await t('push: tokens not a list', 'deny', () => setDoc(doc(db('pn'), 'push/pn'), { tokens: 'abc' }));
await t('push: tz too long', 'deny', () => setDoc(doc(db('pz'), 'push/pz'), { tokens: ['1'], tz: 'x'.repeat(41) }));
await t('push update to 8 tokens (arrayUnion appends)', 'allow', () => updateDoc(doc(db('pu'), 'push/pu'), { tokens: ['a','2','3','4','5','6','7','8'] }));
await t('push update to 9 tokens', 'deny', () => updateDoc(doc(db('pu'), 'push/pu'), { tokens: ['1','2','3','4','5','6','7','8','9'] }));
await t('push update to 2 tokens', 'allow', () => updateDoc(doc(db('pu'), 'push/pu'), { tokens: ['1','2'] }));
await t('life member over the cap adds an entry (sub on)', 'allow', () => updateDoc(doc(mem, 'users/member'), { e: [1, 2, 3, 4, 5, 6] }));
await t('plain user over the cap adds an entry (sub on)', 'deny', () => updateDoc(doc(pl, 'users/plain'), { e: [1, 2, 3, 4] }));
await t('life member writes lt higher on self', 'deny', () => updateDoc(doc(mem, 'users/member'), { lt: 99 }));

// --- the admin's account-detail screen: the admin reads another account's document and entries,
// the owner keeps their own read, and no one else gets in
await env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), 'users/target/entries/e1'), { i: 1, m: '2026-12', d: 1, k: 'o', c: 'food', a: 50 });
});
await t('admin reads another user document', 'allow', () => getDoc(doc(adm, 'users/target')));
await t('admin lists another user entries', 'allow', () => getDocs(collection(adm, 'users/target/entries')));
await t('admin lists every user document', 'allow', () => getDocs(collection(adm, 'users')));
await t('owner still reads own entries', 'allow', () => getDocs(collection(tgt, 'users/target/entries')));
await t('plain user reads another user document', 'deny', () => getDoc(doc(pl, 'users/target')));
await t('plain user lists another user entries', 'deny', () => getDocs(collection(pl, 'users/target/entries')));
await t('plain user lists every user document', 'deny', () => getDocs(collection(pl, 'users')));
await t('signed-out visitor reads a user document', 'deny', () => getDoc(doc(env.unauthenticatedContext().firestore(), 'users/target')));
await t('admin cannot write another user entry', 'deny', () => setDoc(doc(adm, 'users/target/entries/e2'), { i: 2, m: '2026-12', d: 2, k: 'o', c: 'food', a: 10 }));
await t('admin still cannot edit another user document beyond lt', 'deny', () => updateDoc(doc(adm, 'users/target'), { inc: 999 }));

await env.cleanup();
const failed = results.filter((r) => !r.ok);
console.log(results.map((r) => r.line).join('\n'));
console.log(`\n${results.length - failed.length}/${results.length} rules cases passed`);
if (failed.length) process.exitCode = 1;
