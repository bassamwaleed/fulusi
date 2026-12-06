#!/usr/bin/env node
// Aligns stats/{uid}.e with the number of entries actually stored in users/{uid}.
//
// stats.e is display-only since the free-plan cap is judged by the rules from the
// entries array itself, so this script only cleans up historical counters.
// It runs with a service account (FIREBASE_SA = path to the JSON key) and bypasses
// the security rules, so always look at --dry-run output first.
//
//   FIREBASE_SA=./sa.json node scripts/reconcile-stats.mjs --dry-run
//   FIREBASE_SA=./sa.json node scripts/reconcile-stats.mjs
import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const dry = process.argv.includes('--dry-run');
const saPath = process.env.FIREBASE_SA;
if (!saPath) {
  console.error('FIREBASE_SA is not set: point it at the service-account JSON key.');
  process.exit(2);
}

const app = initializeApp({ credential: cert(JSON.parse(readFileSync(saPath, 'utf8'))) });
const db = getFirestore(app);

const snap = await db.collection('users').get();
let checked = 0, wrong = 0, fixed = 0;
for (const docSnap of snap.docs) {
  const uid = docSnap.id;
  const data = docSnap.data() || {};
  const real = Array.isArray(data.e) ? data.e.length : 0;
  const st = await db.collection('stats').doc(uid).get();
  const counter = st.exists ? Number(st.data().e) || 0 : null;
  checked++;
  if (counter === real) continue;
  wrong++;
  console.log(`${dry ? 'would fix' : 'fixing'} ${uid}: stats.e=${counter === null ? '(no doc)' : counter} -> ${real}`);
  if (!dry) {
    await db.collection('stats').doc(uid).set({ e: real, m: Number((st.exists && st.data().m) || 0), d: Number((st.exists && st.data().d) || 0), last: new Date() }, { merge: true });
    fixed++;
  }
}
console.log(`\nusers checked: ${checked} · mismatched: ${wrong} · ${dry ? 'would fix' : 'fixed'}: ${dry ? wrong : fixed}`);
if (dry) console.log('dry run: nothing was written. Re-run without --dry-run to apply.');
process.exit(0);
