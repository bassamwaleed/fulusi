// Firebase init and handles, the category list and its helpers, the clock and storage-key helpers, and the subscription and feature-access logic (access, subOn, featOk, offer, ads, teaser, subBar).
import { S, EMPTY } from '../state.js';
import { initializeApp, getAuth, collection, writeBatch, doc, onSnapshot, updateDoc, getDocFromServer, getDocs, runTransaction, setDoc, getDoc, serverTimestamp, arrayUnion, arrayRemove } from '../firebase.js';
import { save, ic, commit, applyRecurring, ensureSrcInit, logErr, toast, stats, admLoad } from './actions.js';
import { num, esc, mkey, digits, AMT_MAX } from '../lib/format.js';
import { render } from './render.js';
import { dparse, dcgOk, shClean, subShares, loadOwnShareData } from './entries.js';
import { shell, chipsHtml } from './ui-shell.js';
import { dfmt } from './notify.js';
import { GK, goldPricesHtml, zakatCalc, goldGrams } from '../lib/gold.js';
import { partnerOn, badgeHtml } from './partner.js';
export const firebaseConfig = {
  apiKey: 'AIzaSyApIW9dDX5_Udn39E0OvF5CCzUicT4dUtI',
  authDomain: (/\.vercel\.app$/.test(location.hostname) ? location.host : 'fulusi-bassam.firebaseapp.com'),
  projectId: 'fulusi-bassam',
  storageBucket: 'fulusi-bassam.firebasestorage.app',
  messagingSenderId: '642713955010',
  appId: '1:642713955010:web:0f32e5e657f0844a25e95b'
};

export const fb = initializeApp(firebaseConfig);

export const auth = getAuth(fb);

export const CATS = [
  { v: 'food', l: 'أكل وشرب', b: 'need' }, { v: 'move', l: 'مواصلات', b: 'need' },
  { v: 'bills', l: 'فواتير واشتراكات', b: 'need' }, { v: 'study', l: 'تعليم وكورسات', b: 'need' },
  { v: 'home', l: 'مصاريف المنزل', b: 'need' }, { v: 'pers', l: 'مصاريف شخصية', b: 'want' }, { v: 'fun', l: 'ترفيه', b: 'want' }, { v: 'other', l: 'أخرى', b: 'want' }, { v: 'save', l: 'ادخار', b: 'save' }, { v: 'jam', l: 'جمعيات', b: 'need' }
];

export const N0 = CATS.length;

export const syncCats = () => { CATS.length = N0; ((S.store && S.store.cc) || []).forEach((c) => CATS.push({ v: c.v, l: c.l, b: c.b })); };

export const SUBIC = ['wifi', 'phone', 'book', 'car', 'cup', 'home', 'bolt', 'star', 'drop', 'flame', 'bag', 'heart', 'film', 'gift', 'wrench', 'tag'];

export const PRESETS = {
  food: [['cup', 'قهوة وكافيهات'], ['food', 'مطاعم'], ['bag', 'سوبر ماركت'], ['drop', 'مشروبات'], ['gift', 'حلويات']],
  move: [['car', 'بنزين'], ['car', 'أوبر / تاكسي'], ['car', 'مترو / ميكروباص'], ['wrench', 'صيانة عربية'], ['tag', 'جراج / رسوم']],
  bills: [['wifi', 'إنترنت'], ['bolt', 'كهربا'], ['drop', 'مياه'], ['flame', 'غاز'], ['phone', 'موبايل'], ['phone', 'خط أرضي'], ['star', 'اشتراكات']],
  study: [['book', 'كورسات'], ['book', 'كتب'], ['tag', 'مصاريف دراسة'], ['star', 'دروس']],
  home: [['home', 'إيجار'], ['bag', 'احتياجات البيت'], ['wrench', 'صيانة'], ['tag', 'أدوات منزلية']],
  pers: [['tag', 'ملابس'], ['heart', 'صحة'], ['star', 'عناية شخصية'], ['gift', 'هدايا']],
  fun: [['film', 'سينما'], ['star', 'خروجات'], ['film', 'ألعاب'], ['tag', 'رحلات']],
  other: [['tag', 'متفرقات'], ['heart', 'صدقة'], ['gift', 'مناسبات']]
};

export const subList = (c) => (PRESETS[c] || []).map((p, k) => ({ i: 100000 + CATS.findIndex((x) => x.v === c) * 100 + k, c, l: p[1], g: p[0] })).concat((S.store && S.store.sc ? S.store.sc : []).filter((b) => b.c === c));

export const subOf = (x) => x && x.s ? subList(x.c).find((b) => b.i === x.s) || null : null;

export const rowIc = (x) => { if (x.k === 'i') return 'in'; const b = subOf(x); return b && b.g ? b.g : x.c; };

export const $ = (s, r = document) => r.querySelector(s);

export const app = $('#app');

export const bOf = (c) => (S.store && S.store.bk && S.store.bk[c]) || (CATS.find((x) => x.v === c) || {}).b;

export const incSrc = (x) => ((S.store && S.store.ic) || []).find((i) => i.v === x.c);

export const rowT = (x) => x.k === 'i' ? [incSrc(x) ? incSrc(x).l : '', x.n, x.nt].filter(Boolean).map(esc).join(' · ') || 'دخل إضافي' : esc(catLabel(x.c)) + (subOf(x) ? ' › ' + esc(subOf(x).l) : '') + (x.n ? ' · ' + esc(x.n) : '') + (x.nt ? ' · ' + esc(x.nt) : '');

export const hlQ = (t, q) => { const nq = esc(q); return nq ? t.split(nq).join('<mark class="hl">' + nq + '</mark>') : t; };

export const catLabel = (c) => (CATS.find((x) => x.v === c) || { l: 'دخل إضافي' }).l;

export const refreshClock = () => { const t = new Date(); if (t.getDate() !== S.now.getDate() || mkey(t) !== S.THIS) { S.now = t; S.THIS = mkey(t); } };

export const lsKey = (uid) => 'fulusi.v1.' + uid;

// The Firestore IndexedDB cache and the localStorage copy are two local copies of the same
// document, and after a reload the older one can answer first. A snapshot that came from the
// cache must never replace a local copy that is the same age or newer: that is how four
// entries became two and the income, budget and debt disappeared.
export const keepLocalOverCache = (fromCache, loaded, localRev, snapRev) => !!(fromCache && loaded && (+localRev || 0) >= (+snapRev || 0));

export const awKey = (uid) => 'fulusi.aw.' + uid;

// Entries created while offline. They are not in the server document yet, so the snapshot that
// arrives on reconnect would drop them before the flush could merge them (that is how the first
// device's entry disappeared). Kept in memory and on the device until a write is accepted.
export const offKey = (uid) => 'fulusi.off.' + uid;
export function offSave() { try { if (S.user) localStorage.setItem(offKey(S.user.uid), JSON.stringify(S.offAdd || [])); } catch (e) {} }
export function offLoad() {
  S.offAdd = [];
  try { const a = JSON.parse(localStorage.getItem(offKey(S.user.uid)) || '[]'); if (Array.isArray(a)) S.offAdd = cleanE(a); } catch (e) {}
  if (S.offAdd.length) S.offPending = true;
  return S.offAdd.length;
}
// Put the pending entries back on top of whatever the server copy says, so the next commit merges
// them through planMerge (which renumbers an id another device used meanwhile) instead of losing them.
export function offApply() {
  const add = S.offAdd || [];
  if (!add.length || !S.mainStore) return 0;
  // by id AND content: another device may already use the same id for a different entry, and
  // treating that as "already there" is how the pending entry disappeared
  const have = new Map(S.mainStore.e.map((x) => [String(x.i), entSig(x)]));
  const miss = add.filter((x) => have.get(String(x.i)) !== entSig(x));
  if (!miss.length) return 0;
  const e = [...S.mainStore.e, ...miss].sort((a, b) => a.i - b.i);
  S.mainStore = { ...S.mainStore, e, nx: Math.max(S.mainStore.nx || 1, ...miss.map((y) => (+y.i || 0) + 1)) };
  if (S.aw === 'main') S.store = S.mainStore;
  S.offPending = true;
  return miss.length;
}

// Split mode keeps the entries changed here and not yet confirmed by the server in S.entPend.
// That map lived in memory only, so closing the app while offline dropped the entry: the first
// entries snapshot on the next open replaced the local list with the server's, and the entry was
// gone with the status still saying متزامن ✓. The pending entries are kept on the device too, and
// put back on top of the server list when the app opens again.
export const pendKey = (uid) => 'fulusi.pend.' + uid;
export function pendSave() {
  try {
    if (!S.user) return;
    // only entries the server has never seen: an edit waiting to be written is not put back on
    // top of a newer server copy, it just stays as it was before this change
    const fresh = [...(S.entPend || new Map())].filter(([id]) => !S.entSnap.has(id)).map(([, x]) => x);
    localStorage.setItem(pendKey(S.user.uid), JSON.stringify(fresh));
  } catch (e) {}
}
export function pendLoad() {
  if (!S.user) return 0;
  S.entPend = new Map();
  try { const a = JSON.parse(localStorage.getItem(pendKey(S.user.uid)) || '[]'); for (const x of cleanE(a)) S.entPend.set(String(x.i), x); } catch (e) {}
  if (S.entPend.size) S.offPending = true;
  return S.entPend.size;
}

export const wxMap = () => { const o = {}; S.wl.x.forEach((w) => { o[w.id] = { n: w.n, d: w.d, o: w.o }; }); return o; };

export const rootRaw = () => {
  const o = { ...S.mainStore, wn: S.wl.n, wx: wxMap(), ...(S.emig ? { emig: 1 } : {}) };
  if (o.adF == null) delete o.adF;
  return o;
};

export const splitTest = /[?&]split=1/.test(location.search);

export const splitOn = () => splitTest || !!(S.cfg && S.cfg.split === true);

export const entSig = (x) => JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]]));

// Signature of everything in users/{uid} except the entries and the fields that change on every write,
// so a commit can tell that another device changed a non-entry field in the meantime.
export const rootSig = (o) => {
  const c = { ...(o || {}) };
  delete c.e; delete c.nx; delete c.updatedAt; delete c.emax; delete c.msum; delete c['msum.main'];
  return JSON.stringify(Object.keys(c).sort().map((k) => [k, c[k]]));
};

export const entCol = () => collection(S.db, 'users', S.user.uid, 'entries');

// Merge the entries we hold locally into the array the server has right now.
// Appends entries another device added, applies our edits, honours deletes on both
// sides, and refuses to guess when two devices picked the same id for different
// entries: renumbering one of them would silently break the references other
// documents keep (rc/gl/fa/db/wl), so the caller reloads instead.
export function mergeEntries(srv, local, base, pend) {
  const out = new Map(srv.map((x) => [String(x.i), x]));
  const conflicts = [];   // we edited an entry the other device deleted: keep our edit
  const renumbered = [];  // two offline devices picked the same id: ours gets a fresh one
  const localIds = new Set();
  const fresh = pend || new Set();   // ids this device created while it was offline
  for (const x of local) {
    const id = String(x.i);
    localIds.add(id);
    if (!out.has(id)) {
      const b = base.get(id);
      if (b === undefined) { out.set(id, x); continue; }        // a new entry here: append it
      if (b === entSig(x)) continue;                            // the other device deleted it, we did not touch it
      out.set(id, x); conflicts.push(+id); continue;            // deleted there, edited here: keep the edit
    }
    const b = base.get(id);
    if (b === undefined) {
      // Both sides created this id and neither had it when we last synced. Two offline devices
      // both take max(local ids) + 1, so this is two different entries, not one edited twice.
      // Refusing the write here lost a real entry silently, so ours is renumbered and both stay.
      if (entSig(out.get(id)) !== entSig(x)) {
        const next = Math.max(0, ...[...out.keys()].map((k) => +k || 0), ...local.map((y) => +y.i || 0)) + 1;
        out.set(String(next), { ...x, i: next });
        renumbered.push({ from: +id, to: next });
      }
      continue;
    }
    // An entry created offline can never be an edit of an entry we have never seen. If another
    // device already used this id, ours is renumbered instead of overwriting theirs.
    if (fresh.has(id) && entSig(out.get(id)) !== entSig(x)) {
      const next = Math.max(0, ...[...out.keys()].map((k) => +k || 0), ...local.map((y) => +y.i || 0)) + 1;
      out.set(String(next), { ...x, i: next });
      renumbered.push({ from: +id, to: next });
      continue;
    }
    if (b !== entSig(x)) out.set(id, x);
  }
  for (const id of base.keys()) if (!localIds.has(id)) out.delete(id);
  const foreign = srv.filter((x) => !localIds.has(String(x.i)) && !base.has(String(x.i))).length;
  return { merged: [...out.values()].sort((a, b) => a.i - b.i), conflicts, renumbered, foreign };
}

// What one main-doc write should send. rootMoved means another device changed a
// field that is not an entry: then our stale copy of those fields must not be
// written at all, and the caller reloads and asks the user to re-enter the edit.
export function planMerge({ srvData, localE, baseE, upd, ts, rootBase, nxMin, pending }) {
  const srv = cleanE((srvData || {}).e || []);
  const r = mergeEntries(srv, localE, baseE, pending);
  const nx = Math.max(r.merged.reduce((m, x) => Math.max(m, +x.i || 0), 0) + 1, nxMin || 1);
  const rootMoved = !!rootBase && rootSig(srvData) !== rootBase;
  const payload = rootMoved
    ? { e: r.merged, nx, updatedAt: ts }
    : { ...upd, e: r.merged, nx, updatedAt: ts };
  return { merged: r.merged, conflicts: r.conflicts, renumbered: r.renumbered, foreign: r.foreign, rootMoved, nx, payload, nextBase: rootSig({ ...(srvData || {}), ...payload }) };
}

export const eBaseOf = (arr) => new Map((arr || []).map((x) => [String(x.i), entSig(x)]));

export function msumOf(arr) {
  const o = {};
  for (const x of arr) {
    const m = o[x.m] || (o[x.m] = { i: 0, o: 0, s: 0, c: {}, n: 0, last: '' });
    m.n++;
    if (x.k === 'i') m.i += x.a; else if (x.c === 'save') m.s += x.a; else { m.o += x.a; m.c[x.c] = (m.c[x.c] || 0) + x.a; }
    const dd = x.m + '-' + String(x.d).padStart(2, '0'); if (dd > m.last) m.last = dd;
  }
  return o;
}

// Once the split is on, entries live in users/{uid}/entries and each one is written on its own.
// A batch was wrong here: two offline devices both pick max(local ids) + 1, so the second device's
// batch - replayed from Firestore's cache when the connection returns - overwrote the first
// device's entry, and a synced entry simply disappeared (250 + A's 150 became 250 + B's 75).
// Every op now runs as a transaction that reads the entry first: a delete happens only when the
// server still holds the copy we last saw, and a write whose id belongs to an entry another device
// created while we were offline gets a fresh id instead of replacing it. A transaction that cannot
// run offline fails instead of sitting in the cache, so nothing is replayed blind on reconnect.
// Entries changed on this device that the server has not confirmed yet. The entries snapshot
// replaces the local list with the server's copy, so without this an entry saved while offline was
// wiped before the flush could write it (and the badge said متزامن ✓).
export function entPendOf() {
  const pend = new Map();
  for (const x of S.mainStore.e) { const id = String(x.i); if (S.entSnap.get(id) !== entSig(x)) pend.set(id, x); }
  return pend;
}

// Put the pending entries back on top of the server list. If a server entry already uses the id
// (another device picked the same one), ours moves to a fresh id instead of replacing it.
export function entApplyPend(serverE) {
  const pend = S.entPend || new Map();
  if (!pend.size) return serverE;
  const srv = new Map(serverE.map((x) => [String(x.i), x]));
  const out = serverE.slice();
  let max = Math.max(0, ...serverE.map((x) => +x.i || 0), ...[...pend.keys()].map((k) => +k || 0));
  for (const [id, x] of [...pend]) {
    const s = srv.get(id);
    if (!s) { out.push(x); continue; }
    if (entSig(s) === entSig(x)) { pend.delete(id); continue; }
    const next = ++max;
    const moved = { ...x, i: next };
    const k = S.mainStore.e.findIndex((y) => String(y.i) === id && entSig(y) === entSig(x));
    if (k >= 0) S.mainStore.e[k] = moved;
    pend.delete(id); pend.set(String(next), moved);
    out.push(moved);
  }
  return out.sort((a, b) => a.i - b.i);
}

// One entry write at a time: the reconnect fires both the online listener and the snapshot timer,
// and two overlapping diffs read the store at different moments and re-write the same id.
let entChain = Promise.resolve();
export function writeEntryDiff() {
  const run = entChain.then(() => writeEntryDiffNow(), () => writeEntryDiffNow());
  entChain = run.catch(() => {});
  return run;
}
async function writeEntryDiffNow() {
  const cur = new Map(S.mainStore.e.map((x) => [String(x.i), x])), ops = [];
  for (const [id, x] of cur) if (S.entSnap.get(id) !== entSig(x)) ops.push(['s', id, x]);
  for (const id of S.entSnap.keys()) if (!cur.has(id)) ops.push(['d', id]);
  const used = new Set([...S.entSnap.keys(), ...S.mainStore.e.map((x) => String(x.i))]);
  const renumbered = [];
  S.entPend = new Map(ops.filter((o) => o[0] === 's').map((o) => [String(o[1]), o[2]]));
  if (S.entPend.size) S.offPending = true;
  // persisted before the first transaction runs, so an app closed mid-write keeps the entry
  pendSave();
  for (const [op, id, x] of ops) {
    let newId = 0;
    await runTransaction(S.db, async (tx) => {
      const ref = doc(S.db, 'users', S.user.uid, 'entries', String(id));
      const sn = await tx.get(ref);
      const srvSig = sn.exists() ? entSig(sn.data()) : null;
      const known = S.entSnap.get(String(id));
      if (op === 'd') {
        // delete only what we last saw: an entry another device edited meanwhile stays
        if (srvSig === null || srvSig === known) tx.delete(ref);
        return;
      }
      if (srvSig !== null && srvSig !== known && srvSig !== entSig(x)) {
        // this id belongs to an entry another device created while we were offline
        let next = Math.max(0, ...[...used].map((k) => +k || 0)) + 1;
        for (let k = 0; k < 8; k++) {
          const r2 = doc(S.db, 'users', S.user.uid, 'entries', String(next));
          const s2 = await tx.get(r2);
          if (!s2.exists()) break;
          next++;
        }
        newId = next;
        tx.set(doc(S.db, 'users', S.user.uid, 'entries', String(next)), { ...x, i: next });
        return;
      }
      if (srvSig !== entSig(x)) tx.set(ref, x);
    });
    if (newId) {
      renumbered.push({ from: +id, to: newId });
      used.add(String(newId));
      const k2 = S.mainStore.e.findIndex((y) => String(y.i) === String(id));
      if (k2 >= 0) S.mainStore.e[k2] = { ...S.mainStore.e[k2], i: newId };
      if (S.aw === 'main') S.store = S.mainStore;
      S.mainStore.nx = Math.max(S.mainStore.nx || 1, newId + 1);
      S.entSnap.set(String(newId), entSig({ ...x, i: newId }));
      S.entPend.delete(String(id));
      cacheLocal();
      continue;
    }
    if (op === 's') { S.entSnap.set(String(id), entSig(x)); S.entPend.delete(String(id)); }
    else { S.entSnap.delete(String(id)); S.entPend.delete(String(id)); }
  }
  if (!S.entPend.size) S.offPending = false;
  pendSave();
  return renumbered;
}

export function startEnts() {
  if (S.entUn || !S.user) return;
  S.entUn = onSnapshot(entCol(), { includeMetadataChanges: true }, (sn) => {
    if (sn.metadata.fromCache && sn.empty && !S.entsReady) return;
    const was = S.entsReady;
    S.ents = sn.docs.map((d) => d.data()); S.entSnap = new Map(sn.docs.map((d) => [d.id, entSig(d.data())]));
    S.entsReady = !sn.metadata.fromCache || sn.size > 0;
    const e2 = entApplyPend(cleanE(S.ents).sort((a, b) => a.i - b.i));
    S.mainStore = { ...S.mainStore, e: e2, nx: Math.max(S.mainStore.nx || 1, e2.reduce((m, x) => Math.max(m, x.i), 0) + 1) };
    if (S.aw === 'main') S.store = S.mainStore;
    importLate();
    cacheLocal(); render();
    // an entry saved offline and put back here still has to reach the server
    if (!sn.metadata.fromCache && S.entsReady && S.entPend && S.entPend.size) writeEntryDiff().catch(() => {});
    if (!was && S.entsReady && !sn.metadata.fromCache) { setTimeout(() => { try { applyRecurring(); ensureSrcInit(); } catch (e) {} }, 300); }
  }, () => {});
}

export function importLate() {
  if (!S.lateRaw || !S.entsReady || S.lateBusy || !S.user) return;
  const emax = +S.lateRaw.emax || 0, late = cleanE(S.lateRaw.e).filter((x) => x.i > emax && !S.entSnap.has(String(x.i)));
  if (!late.length) return;
  S.lateBusy = true;
  const mx = late.reduce((m, x) => Math.max(m, x.i), emax);
  S.mainStore = { ...S.mainStore, e: [...S.mainStore.e, ...late].sort((a, b) => a.i - b.i), nx: Math.max(S.mainStore.nx || 1, mx + 1) };
  if (S.aw === 'main') S.store = S.mainStore;
  commit(['main']).then((ok) => { if (ok === true) return updateDoc(doc(S.db, 'users', S.user.uid), { emax: mx }); }).catch(() => {}).finally(() => { S.lateBusy = false; });
}

export function stopEnts() { if (S.entUn) { try { S.entUn(); } catch (e) {} S.entUn = null; } S.ents = null; S.entsReady = false; S.entSnap = new Map(); }

export async function migrate() {
  if (S.migBusy || S.emig || !S.user || !S.loaded || !S.srvSeen || !splitOn()) return;
  S.migBusy = true;
  try {
    const ref = doc(S.db, 'users', S.user.uid), sn = await getDocFromServer(ref);
    if (!sn.exists() || sn.data().emig === 1) { S.migBusy = false; return; }
    const raw = sn.data(), arr = cleanE(raw.e), rev = +raw.updatedAt || 0;
    { const keep = new Set(arr.map((x) => String(x.i))), old = await getDocs(entCol()), orph = old.docs.filter((d) => !keep.has(d.id));
      for (let k = 0; k < orph.length; k += 400) { const b = writeBatch(S.db); orph.slice(k, k + 400).forEach((d) => b.delete(d.ref)); await b.commit(); } }
    for (let k = 0; k < arr.length; k += 400) { const b = writeBatch(S.db); arr.slice(k, k + 400).forEach((x) => b.set(doc(S.db, 'users', S.user.uid, 'entries', String(x.i)), x)); await b.commit(); }
    const chk = await getDocs(entCol());
    const ids = new Set(chk.docs.map((d) => d.id));
    if (ids.size !== arr.length || !arr.every((x) => ids.has(String(x.i)))) throw new Error('count mismatch');
    const ts = Date.now();
    await runTransaction(S.db, async (tx) => {
      const c = await tx.get(ref);
      if (!c.exists() || (+c.data().updatedAt || 0) !== rev || c.data().emig === 1) throw new Error('changed during migrate');
      tx.update(ref, { emig: 1, emax: arr.reduce((m, x) => Math.max(m, x.i), 0), 'msum.main': msumOf(arr), updatedAt: ts });
    });
    S.srvRev = ts; S.srvSeen = true;
  } catch (e) { console.warn('migrate skipped', e && e.message); if (e && e.code !== 'unavailable') logErr('migrate', e); }
}

export function cacheLocal() { try { if (S.user) localStorage.setItem(lsKey(S.user.uid), JSON.stringify(rootRaw())); else if (S.guest) localStorage.setItem('fulusi.guest', JSON.stringify(S.mainStore)); } catch (e) {} }

export function loadRoot(raw, fromCache) {
  // only the server copy is a valid base: a cache that still holds unsynced entries would
  // make them look like the server already has them, and the first merge would drop them.
  // While entries are still waiting to be written the base must stay where it was when we last
  // synced: our local array is the stale copy from before, so a refreshed base would make
  // another device's entry look like something we deleted and the next write would remove it.
  if (Array.isArray(raw.e) && !fromCache && !(S.offAdd && S.offAdd.length)) S.eBase = eBaseOf(cleanE(raw.e));
  S.emig = raw.emig === 1; S.lateRaw = S.emig && !fromCache ? raw : null;
  S.mainStore = clean(S.emig && !fromCache ? { ...raw, e: S.ents || (S.mainStore && S.mainStore.e) || [] } : raw);
  S.wl.n = String(raw.wn || 'محفظتي').slice(0, 20);
  const m = {};
  if (Array.isArray(raw.ws)) raw.ws.forEach((w, k) => { if (w && w.id && w.d) m[String(w.id)] = { n: w.n, d: w.d, o: +w.o || k + 1 }; });
  S.wlegacy = Array.isArray(raw.ws) && raw.ws.length > 0;
  if (raw.wx && typeof raw.wx === 'object') for (const id of Object.keys(raw.wx)) { const w = raw.wx[id]; if (w && w.d) m[id] = { n: w.n, d: w.d, o: +w.o || 0 }; }
  S.wl.x = Object.keys(m).map((id) => ({ id, n: String(m[id].n || 'محفظة').slice(0, 20), d: clean(m[id].d), o: m[id].o })).sort((a, b) => a.o - b.o || (a.id < b.id ? -1 : 1)).slice(0, 4);
  let a = 'main'; try { a = localStorage.getItem(awKey(S.user.uid)) || 'main'; } catch (e) {}
  S.aw = a === 'main' || S.wl.x.some((w) => w.id === a) ? a : 'main';
  S.store = S.aw === 'main' ? S.mainStore : S.wl.x.find((w) => w.id === S.aw).d;
  // a server copy never drops an entry that is still waiting to be written
  if (!fromCache) offApply();
}

export const curName = () => S.aw === 'main' ? S.wl.n : (S.wl.x.find((w) => w.id === S.aw) || { n: S.wl.n }).n;

// No money field may hold more than the cap the forms enforce. Imported or older data that
// carries more is clamped here, so one bad record cannot break a screen or the totals.
const capM = (v) => { const n = Math.round(+v || 0); return n > AMT_MAX ? AMT_MAX : (n > 0 ? n : 0); };

export function cleanE(arr0) {
  const arr = arr0;
  return (Array.isArray(arr) ? arr : []).filter((x) => x && typeof x.a === 'number' && typeof x.m === 'string' && (x.k === 'o' || x.k === 'i'))
    .map((x) => { const o = { i: +x.i || 0, m: x.m, d: +x.d || 1, k: x.k, c: String(x.c), a: capM(x.a), n: String(x.n || '').slice(0, 30) }; if (x.nt) o.nt = String(x.nt).slice(0, 30); if (+x.gi > 0) o.gi = +x.gi; if (x.r) o.r = +x.r; if (x.g) o.g = +x.g; if (+x.s > 0) o.s = +x.s; if (+x.src > 0) o.src = +x.src; if (+x.fa > 0) o.fa = +x.fa; return o; });
}

export function clean(p) {
  const s = EMPTY();
  s.inc = capM(p.inc); s.gn = String(p.gn || '').slice(0, 40); s.gt = capM(p.gt);
  s.np = Math.min(90, Math.max(10, +p.np || 50)); s.sp = Math.min(60, Math.max(0, +p.sp || 20));
  s.num = p.num === 'ar' ? 'ar' : 'en';
  s.e = cleanE(p.e);
  { const ft = ['bank', 'cash', 'wallet', 'card', 'other']; const fa0 = (Array.isArray(p.fa) ? p.fa : []).filter((x) => x && +x.i > 0 && String(x.n || '').replace(/[<>&"'`]/g, '').trim()).map((x) => { const o = { i: +x.i, n: String(x.n).replace(/[<>&"'`]/g, '').trim().slice(0, 20), t: ft.includes(x.t) ? x.t : 'other', b: Number.isFinite(+x.b) ? Math.round(+x.b * 100) / 100 : 0, ...(Number.isFinite(+x.adj) && +x.adj !== 0 ? { adj: Math.round(+x.adj * 100) / 100 } : {}) }; if (o.t === 'card') { o.lim = Number.isFinite(+x.lim) ? Math.min(AMT_MAX, Math.max(0, Math.round(+x.lim))) : 0; o.sd = Math.min(28, Math.max(0, Math.round(+x.sd || 0))); o.dd = Math.min(28, Math.max(0, Math.round(+x.dd || 0))); } return o; }).slice(0, 8); if (fa0.length) s.fa = fa0; else if (Array.isArray(p.fa) && p.fa.length) s.fa = EMPTY().fa; }
  s.tf = (Array.isArray(p.tf) ? p.tf : []).filter((x) => x && +x.a > 0 && s.fa.some((y) => y.i === +x.f) && s.fa.some((y) => y.i === +x.t) && +x.f !== +x.t && /^\d{4}-\d{2}$/.test(String(x.m))).map((x) => ({ i: +x.i || 0, m: String(x.m), d: Math.min(31, Math.max(1, +x.d || 1)), f: +x.f, t: +x.t, a: capM(x.a) })).slice(0, 300);
  s.fl = s.fa.some((y) => y.i === +p.fl) ? +p.fl : 0;
  s.fi = +p.fi ? 1 : 0;
  s.sal = p.sal && typeof p.sal === 'object' && +p.sal.a > 0 ? { a: capM(p.sal.a), d: Math.min(28, Math.max(1, +p.sal.d || 1)), fa: +p.sal.fa || 0, sm: /^\d{4}-\d{2}$/.test(String(p.sal.sm || '')) ? String(p.sal.sm) : '' } : null;
  s.salm = {}; if (p.salm && typeof p.salm === 'object') for (const k2 of Object.keys(p.salm)) { const v2 = p.salm[k2]; if (!/^\d{4}-\d{2}$/.test(k2) || !v2 || typeof v2 !== 'object') continue; if (v2.st === 'ok' && +v2.a > 0) s.salm[k2] = { st: 'ok', a: capM(v2.a), d: Math.min(31, Math.max(1, +v2.d || 1)), fa: +v2.fa || 0 }; else if (v2.st === 'skip') s.salm[k2] = { st: 'skip' }; }
  s.cc = (Array.isArray(p.cc) ? p.cc : []).filter((x) => x && /^cx\d+$/.test(String(x.v)) && String(x.l || '').trim()).map((x) => ({ v: String(x.v), l: String(x.l).replace(/[<>&"'`]/g, '').trim().slice(0, 20), b: x.b === 'need' ? 'need' : 'want' })).slice(0, 30);
  s.ic = (Array.isArray(p.ic) ? p.ic : []).filter((x) => x && /^ix\d+$/.test(String(x.v)) && String(x.l || '').replace(/[<>&"'`]/g, '').trim()).map((x) => ({ v: String(x.v), l: String(x.l).replace(/[<>&"'`]/g, '').trim().slice(0, 20) })).slice(0, 30);
  const okc = (c) => CATS.slice(0, N0).some((x) => x.v === c) || s.cc.some((x) => x.v === c);
  if (p.bg && typeof p.bg === 'object') for (const c of Object.keys(p.bg)) if (okc(c) && c !== 'save' && +p.bg[c] > 0) s.bg[c] = capM(p.bg[c]);   if (p.sbg && typeof p.sbg === 'object') { let n2 = 0; for (const k of Object.keys(p.sbg)) { if (!/^\d+$/.test(k) || !(+p.sbg[k] > 0)) continue; if (++n2 > 300) break; s.sbg[k] = capM(p.sbg[k]); } }
  s.rc = (Array.isArray(p.rc) ? p.rc : []).filter((x) => x && okc(x.c) && +x.a > 0).map((x) => ({ i: +x.i || 0, c: x.c, a: capM(x.a), n: String(x.n || '').slice(0, 30), d: Math.min(28, Math.max(1, +x.d || 1)), sm: String(x.sm || '') }));
  s.gl = Array.isArray(p.gl) ? p.gl.filter((x) => x && +x.t > 0).map((x) => { const o = { i: +x.i || 0, n: String(x.n || '').slice(0, 40), t: capM(x.t) }; if (/^\d{4}-(0[1-9]|1[0-2])$/.test(String(x.d || ''))) o.d = String(x.d); return o; }) : [];
  if (!Array.isArray(p.gl) && +p.gt > 0 && p.gn) s.gl = [{ i: 1, n: String(p.gn).slice(0, 40), t: capM(p.gt) }];
  s.gn = ''; s.gt = 0;
  s.adU = Math.max(0, +p.adU || 0);
  s.adF = p.adF && typeof p.adF === 'object' && typeof p.adF.k === 'string' ? { k: String(p.adF.k), u: +p.adF.u || 0 } : null;
  s.lt = Math.max(0, +p.lt || 0); s.ltSeen = +p.ltSeen ? 1 : 0;
  // The first-expense nudge is shown once per account, then never again.
  s.fn = +p.fn ? 1 : 0; s.ltc = typeof p.ltc === 'string' ? p.ltc.slice(0, 40) : '';
  // the key of the subscription notice that was already shown on this account (partner.js)
  s.subSeen = typeof p.subSeen === 'string' ? p.subSeen.slice(0, 40) : '';
  if (welc.seen) s.ltSeen = 1;
  s.qk = (Array.isArray(p.qk) ? p.qk : []).filter((x) => x && okc(x.c) && +x.a > 0).map((x) => ({ i: +x.i || 0, l: String(x.l || '').slice(0, 20), c: x.c, a: capM(x.a) }));
  const idfix = (arr) => { let mx = arr.reduce((m, x) => Math.max(m, x.i), 0); arr.forEach((x) => { if (!x.i) x.i = ++mx; }); };
  s.db = (Array.isArray(p.db) ? p.db : []).filter((x) => x && +x.t > 0 && (x.w === 'me' || x.w === 'them')).map((x) => ({ i: +x.i || 0, w: x.w, p: String(x.p || '').slice(0, 30), t: capM(x.t), mo: capM(x.mo), dd: Math.min(28, Math.max(0, +x.dd || 0)), n: String(x.n || '').slice(0, 40), sd: dparse(x.sd) ? x.sd : '', ed: dparse(x.ed) ? x.ed : '', ...(x.ty === 'open' || x.ty === 'lump' ? { ty: x.ty } : {}), ...(x.ty === 'lump' && dparse(x.ld) ? { ld: x.ld } : {}), ...(dcgOk(x.cg, s) ? { cg: x.cg } : {}), py: (Array.isArray(x.py) ? x.py : []).filter((y) => y && +y.a > 0).map((y) => { const o = { m: String(y.m || ''), d: +y.d || 1, a: capM(y.a) }; if (+y.e > 0) o.e = +y.e; return o; }).slice(-300), ...(+x.sh === 1 ? { sh: 1 } : {}), ...shClean(x) }));
  s.gm = (Array.isArray(p.gm) ? p.gm : []).filter((x) => x && +x.a > 0 && +x.m >= 2).map((x) => ({ i: +x.i || 0, n: String(x.n || 'جمعية').slice(0, 24), a: capM(x.a), m: Math.min(60, Math.max(2, Math.round(+x.m))), t: Math.min(60, Math.max(1, Math.round(+x.t) || 1)), dd: Math.min(28, Math.max(0, Math.round(+x.dd) || 0)), s: String(x.s || ''), sd: dparse(x.sd) ? x.sd : '', ed: dparse(x.ed) ? x.ed : '', ...(+x.sh === 1 ? { sh: 1 } : {}), ...shClean(x) }));
  s.wl = (Array.isArray(p.wl) ? p.wl : []).filter((x) => x && +x.a > 0 && String(x.n || '').trim()).map((x) => ({ i: +x.i || 0, n: String(x.n).trim().replace(/[<>&"'`]/g, '').slice(0, 40), a: capM(x.a), d: /^\d{4}-\d{2}-\d{2}$/.test(String(x.d || '')) ? x.d : '', ...(+x.got === 1 ? { got: 1 } : {}) })).slice(0, 100);
  s.bk = {}; if (p.bk && typeof p.bk === 'object') for (const c of Object.keys(p.bk)) if (okc(c) && c !== 'save' && (p.bk[c] === 'need' || p.bk[c] === 'want')) s.bk[c] = p.bk[c];
  s.sc = (Array.isArray(p.sc) ? p.sc : []).filter((x) => x && +x.i > 0 && okc(x.c) && x.c !== 'save' && String(x.l || '').trim()).map((x) => ({ i: +x.i, c: x.c, l: String(x.l).trim().slice(0, 20), g: SUBIC.includes(x.g) ? x.g : '' })).slice(0, 200);
  s.ro = p.ro !== false;
  s.th = p.th === 'dark' || p.th === 'light' ? p.th : 'auto';
  s.tf.forEach((x, k) => { if (!x.i) x.i = k + 1; }); idfix(s.rc); idfix(s.gl); idfix(s.qk); idfix(s.db); idfix(s.gm); idfix(s.wl);
  s.nx = Math.max(+p.nx || 1, s.e.reduce((m, x) => Math.max(m, x.i), 0) + 1);
  return s;
}

export const DAY = 864e5, tms = (t) => (t && t.toMillis ? t.toMillis() : (typeof t === 'number' ? t : Date.now()));

export function access() {
  if (!S.cfg || S.cfg.sub !== true || !S.sub) return { ok: true, kind: 'off', left: 0 };
  const now = Date.now(), gr = (+S.cfg.grace || 0) * DAY;
  if (S.sub.plan === 'free') return { ok: true, kind: 'free', left: 0 };
  if (S.sub.plan === 'active') { const u = +S.sub.until || 0; if (u === 0 || u > now) return { ok: true, kind: 'active', left: u ? Math.ceil((u - now) / DAY) : 0 }; return u + gr > now ? { ok: true, kind: 'grace', left: Math.max(1, Math.ceil((u + gr - now) / DAY)) } : { ok: false, kind: 'expired', left: 0 }; }
  if (S.sub.plan === 'trial') { const end = tms(S.sub.start) + ((+S.cfg.trial || 14) + (+S.sub.ext || 0)) * DAY; if (now < end) return { ok: true, kind: 'trial', left: Math.max(1, Math.ceil((end - now) / DAY)) }; return end + gr > now ? { ok: true, kind: 'grace', left: Math.max(1, Math.ceil((end + gr - now) / DAY)) } : { ok: false, kind: 'expired', left: 0 }; }
  return { ok: false, kind: 'expired', left: 0 };
}

export const BLOCKMSG = 'الاشتراك خلص. تقدر تشوف بياناتك وتنسخ نسخة احتياطية بس.';

export function acc() {
  const real = access();
  if (S.pvAs && S.isAdm) {
    if (S.pvAs === 'free') return { ok: false, kind: 'expired', left: 0 };
    if (S.pvAs === 'trial2') return { ok: true, kind: 'trial', left: 2 };
    if (S.pvAs === 'ad') return { ok: false, kind: 'expired', left: 0 };
  }
  return real;
}

export function subOn() { if (S.pvAs && S.isAdm) return true; return !!(S.cfg && S.cfg.sub === true); }

export const FN = { reports: 'التقارير المتقدمة', pdf: 'تصدير PDF', budgets: 'ميزانيات بلا حدود', wallets: 'محافظ بلا حدود', debts: 'ديون بلا حدود', share: 'مشاركة الجمعيات والديون' };

// One sentence for both places that sell the subscription: what it opens, and what stays
// free. The old screen listed four lines of praise and the settings screen said something
// else again.
export const SUB_LINE = 'الاشتراك بيفتح التقارير المتقدمة وتصدير PDF، ومحافظ وميزانيات وديون من غير حد، ومشاركة الجمعيات والديون، ومن غير إعلانات. والتسجيل اليومي والميزانية الأساسية مجانًا للأبد.';

export const FEATS = [['reports', 'التقارير المتقدمة', 'تحليل شهري كامل ومقارنات'], ['pdf', 'تصدير PDF', 'احفظ تقريرك الشهري ملف'], ['budgets', 'ميزانيات بلا حدود', 'حد لكل بند مصروف'], ['wallets', 'محافظ بلا حدود', 'قسّم فلوسك على محافظ'], ['debts', 'ديون بلا حدود', 'أكتر من حد النسخة المجانية'], ['share', 'مشاركة الجمعيات والديون', 'كود مشاهدة لأهلك وصحابك']];

export function featAny() { if (S.pvAs === 'ad' && S.isAdm) return 'reports'; const f = S.mainStore.adF; return f && typeof f === 'object' && +f.u > Date.now() ? f.k : ''; }

export const lifeOn = () => partnerOn();

export function featOk(k) {
  if (!subOn()) return true;
  if (lifeOn()) return true;
  if (acc().ok) return true;
  return featAny() === k;
}

export function lockCard(k) {
  return `<div class="card" style="background:#f7f3ea;border-style:dashed"><div class="row"><div style="font-size:22px">🔒</div><div style="flex:1"><b style="font-size:13.5px">${FN[k] || k} <span class="chip">Pro</span></b><div class="sub" style="font-size:13px">الميزة دي للمشتركين — أو افتحها يوم كامل بإعلان قصير</div></div></div><div class="srow2" style="margin-top:10px"><a class="btn" style="text-decoration:none;text-align:center" href="#pro">اشترك ✨</a>${S.cfg && S.cfg.wad !== false ? `<button class="btn sec" type="button" data-wad="${esc(k)}">🎬 افتحها يوم</button>` : ''}</div></div>`;
}

export function pfOn(k) { if (!S.cfg || !S.cfg.pf) return true; return S.cfg.pf[k] !== false; }

export function openPro() { location.hash = '#pro'; }

export function offerHtml() {
  if (!subOn() || S.cfg.offer === false || lifeOn()) return '';
  const a = acc();
  if (a.kind !== 'trial' || a.left > 2) return '';
  const pm = digits(S.cfg.pm) || '50', po = digits(S.cfg.po) || '25';
  return `<div class="card" style="border-color:#e8c57c;background:#fdf8ec"><div class="row"><div style="font-size:24px">⏳</div><div style="flex:1"><b style="font-size:13.5px">فاضل ${a.left === 1 ? 'يوم واحد' : a.left + ' يوم'} على انتهاء تجربتك</b><div class="sub" style="font-size:13px">اشترك دلوقتي وخد أول شهر بـ ${esc(po)} ج بدل ${esc(pm)} ج 🎁</div></div></div><a class="btn" style="margin-top:10px;padding:10px;font-size:13px;display:block;text-align:center;text-decoration:none" href="#pro">استفد بالعرض</a><div class="sub" style="font-size:13px;margin-top:8px;text-align:center">من غير اشتراك هتكمل بالنسخة المجانية عادي</div></div>`;
}

export function adBannerHtml() {
  if (!subOn() || acc().ok || S.cfg.ads === false || lifeOn()) return '';
  try { if (localStorage.getItem('fulusi.adx') === new Date().toDateString()) return ''; } catch (e) {}
  return `<div class="card" style="border-style:dashed;background:#f7f3ea"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="chip" style="font-size:13px">إعلان</span><button class="btn ghost" id="adx" type="button" style="padding:2px 10px;font-size:13px">✕</button></div><div class="row"><div style="font-size:26px">🛒</div><div style="flex:1"><b style="font-size:13px">مساحة إعلانية (تجريبية)</b><div class="sub" style="font-size:13px">هنا هيظهر إعلان خفيف لما شبكة الإعلانات تتربط فعلًا.</div></div></div><div class="sub" style="font-size:13px;margin-top:8px;text-align:center"><a href="#pro">شيل الإعلانات مع Pro ✨</a></div></div>`;
}

export function teaserHtml() {
  return `<section><div class="card"><b style="font-size:14px">تقريرك الشهري جاهز ✨</b><div class="sub" style="font-size:13px;margin-top:2px">تحليل كامل لشهرك: أعلى تصنيف، أكبر يوم صرف، مقارنة بالشهر اللي فات، ونصايح على مصروفك.</div><div style="filter:blur(6px);pointer-events:none;user-select:none;margin-top:10px;opacity:.7"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="sub">أعلى تصنيف صرف</span><b>أكل وشرب · 1,240 ج</b></div><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="sub">أكبر يوم صرف</span><b>الخميس · 620 ج</b></div><div class="row" style="justify-content:space-between"><span class="sub">مقارنة بالشهر اللي فات</span><b>+18٪</b></div></div></div><div class="card" style="background:#f7f3ea;border-style:dashed"><a class="btn" style="display:block;text-align:center;text-decoration:none" href="#pro">🔓 شوف التقرير كامل مع Pro</a>${S.cfg.wad !== false ? `<button class="btn ghost" id="rwad" type="button" style="width:100%;margin-top:8px">أو افتحه يوم بإعلان 🎬</button>` : ''}</div></section>`;
}

export function watchAd(featKey) {
  if (!featKey) { openPro(); return; }
  if (!S.cfg || S.cfg.wad === false) { openPro(); return; }
  let secs = +S.cfg.wadSec || 30; if (!(secs >= 3 && secs <= 120)) secs = 30;
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  ov.innerHTML = `<div style="background:#fff;border-radius:16px;padding:18px;max-width:340px;width:100%;text-align:center"><div style="font-size:13px;color:#999;margin-bottom:8px">إعلان تجريبي — لسه مش متوصل بشبكة إعلانات حقيقية</div><div style="background:#222;color:#fff;border-radius:12px;height:150px;display:flex;align-items:center;justify-content:center;font-size:38px">📺</div><div id="wadn" style="margin:12px 0;font-weight:700;font-size:14px">اتفضل ${secs} ثانية...</div><button id="wadc" class="btn" type="button" disabled style="width:100%">استنى لحد ما الإعلان يخلص</button><button id="wadq" class="btn ghost" type="button" style="width:100%;margin-top:8px">إلغاء</button></div>`;
  document.body.appendChild(ov);
  window.watchAd = watchAd;
  ov.querySelector('#wadq').onclick = () => ov.remove();
  let left = secs;
  const t = setInterval(() => {
    left--;
    const n = ov.querySelector('#wadn'); if (n) n.textContent = 'اتفضل ' + left + ' ثانية...';
    if (left <= 0) {
      clearInterval(t);
      const b = ov.querySelector('#wadc');
      b.disabled = false; b.textContent = 'افتح «' + (FN[featKey] || featKey) + '» ✓';
      b.onclick = () => { ov.remove(); grantAdFeat(featKey); };
    }
  }, 1000);
}

// adF is an entitlement field and the rules no longer accept it from the client.
// Until an ad network verifies the view server-side, the unlock stays unavailable
// instead of pretending to work.
export function grantAdFeat(k) {
  toast('فتح «' + (FN[k] || k) + '» بمشاهدة إعلان مش متاح دلوقتي.');
}

export function proView() {
  const pm = digits(S.cfg && S.cfg.pm) || '50', py = digits(S.cfg && S.cfg.py) || '500', po = digits(S.cfg && S.cfg.po) || '25';
  // A lifetime partner is not sold a subscription he already has: the page shows the seal and
  // what is open on his account instead of the two prices and the buy button.
  if (lifeOn() && !(S.pvAs && S.isAdm)) {
    shell(`<section style="text-align:center;margin-top:6px"><div style="font-size:34px">👑</div><h2 style="margin:4px 0">فلوسي Pro</h2><p class="sub" style="line-height:1.9">${SUB_LINE}</p></section>
    <div class="card" style="border-color:var(--okbd);background:var(--okbg)"><div class="pbc"><div>${badgeHtml('lg')}</div><div><b style="font-size:15px">أنت شريك نجاح في فلوسي</b><div class="sub" style="font-size:13px">كل المميزات مفتوحة على حسابك مدى الحياة — من غير دفع ومن غير إعلانات.</div></div></div></div>
    <div class="card"><p class="eyebrow">المميزات المفتوحة على حسابك</p>${FEATS.filter(([k]) => pfOn(k)).map(([, l, d]) => `<div class="pbf"><i>✓</i><div>${esc(l)}<small>${esc(d)}</small></div></div>`).join('')}</div>
    <a class="btn" href="#home" style="display:block;text-align:center;text-decoration:none">ارجع للرئيسية</a>`);
    return;
  }
  const a = acc();
  const isTrial2 = a.kind === 'trial' && a.left <= 2 && S.cfg && S.cfg.offer !== false;
  const wa = String((S.cfg && S.cfg.wa) || '').replace(/[^0-9]/g, '');
  shell(`<section style="text-align:center;margin-top:6px"><div style="font-size:34px">👑</div><h2 style="margin:4px 0">فلوسي Pro</h2><p class="sub" style="line-height:1.9">${SUB_LINE}</p></section>
  <div class="card" style="border-color:#e8c57c;background:#fdf8ec;position:relative;padding-top:40px"><span class="chip" style="position:absolute;top:8px;inset-inline-start:10px;background:#e8c57c">الأوفر 🔥</span><div class="row" style="justify-content:space-between"><div><b>سنوي</b><div class="sub" style="font-size:13px">شهرين هدية مقارنة بالشهري</div></div><div style="text-align:center"><b style="font-size:20px">${esc(py)} ج</b> <span class="sub">/ سنة</span></div></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><div><b>شهري</b><div class="sub" style="font-size:13px">مرونة كاملة، إلغاء أي وقت</div></div><div style="text-align:center"><b style="font-size:20px">${isTrial2 ? esc(po) + ' ج' : esc(pm) + ' ج'}</b> <span class="sub">/ شهر</span></div></div>${isTrial2 ? `<div class="sub" style="font-size:13px;margin-top:6px">🎁 عرض انتهاء التجربة: أول شهر بـ ${esc(po)} ج بدل ${esc(pm)} ج</div>` : ''}</div>
  <button class="btn" id="probuy" type="button" style="width:100%">اشترك دلوقتي</button>
  <div id="pronote"></div>
  ${subOn() && !acc().ok && S.cfg.wad !== false && !lifeOn() ? `<div class="card"><b style="font-size:14px">مش جاهز تشترك؟ افتح ميزة بإعلان 🎬</b><div class="sub" style="font-size:13px;margin:4px 0 10px">شوف إعلان قصير والميزة اللي تختارها تتفتح 24 ساعة — ميزة واحدة في المرة.</div>${FEATS.filter(([k]) => pfOn(k)).map(([k, l, d]) => `<div class="row" style="margin-top:6px"><div style="flex:1"><b style="font-size:13px">${l}</b><div class="sub" style="font-size:13px">${d}</div></div>${featAny() === k ? '<span class="chip">مفتوحة ✓</span>' : `<button class="btn sec" data-feat="${k}" type="button" style="padding:8px 12px;font-size:13px;white-space:nowrap">🎬 افتحها يوم</button>`}</div>`).join('')}</div>` : ''}
`);
  $('#probuy').onclick = () => { $('#pronote').innerHTML = `<div class="card" style="border-color:#e8c57c"><b style="font-size:13px">⚠️ نسخة تجريبية</b><div class="sub" style="font-size:13px;margin-top:4px">الدفع الحقيقي لسه مش متوصل — مفيش فلوس هتتخصم. لو عايز تشترك فعلًا كلم الإدارة:</div>${wa ? `<a class="btn sec" style="margin-top:10px;display:block;text-align:center;text-decoration:none" href="https://wa.me/${wa}" target="_blank" rel="noopener">كلم الإدارة واتساب</a>` : ''}</div>`; };
  document.querySelectorAll('[data-feat]').forEach((b) => b.onclick = () => watchAd(b.dataset.feat));
}

export async function requestLife() {
  const msg = (t) => { S.lifeReqMsg = t; const m = $('#lrmsg'); if (m) m.textContent = t; };
  if (!S.user) { toast('اعمل حساب الأول عشان الطلب يتحفظ.'); return; }
  const em = (($('#lremail') || {}).value || '').trim();
  if (!em) { msg('اكتب إيميلك.'); return; }
  msg('بنبعت طلبك...');
  try {
    await setDoc(doc(S.db, 'lifereq', S.user.uid), { uid: S.user.uid, email: em, at: Date.now(), status: 'pending' });
    S.lifeReq = { uid: S.user.uid, email: em, at: Date.now(), status: 'pending' };
    toast('اتبعث طلبك ✓');
    render();
  } catch (e) { msg('مقدرناش نبعت الطلب. جرب تاني.'); }
}

export function lifeView() {
  const on = lifeOn();
  if (S.user && S.lifeReqUid !== S.user.uid) {
    S.lifeReqUid = S.user.uid;
    getDoc(doc(S.db, 'lifereq', S.user.uid)).then((sn) => { S.lifeReq = sn.exists() ? sn.data() : null; render(); }).catch(() => {});
  }
  const rq = S.lifeReq;
  const pend = !!(rq && rq.status === 'pending');
  const rej = !!(rq && rq.status === 'rejected');
  const reqCard = pend
    ? `<div class="card" style="border-color:#d9b56b;background:#fdf8ec"><b style="font-size:14px">طلبك تحت المراجعة</b><div class="sub" style="font-size:13px">وصلنا طلبك ${dfmt(rq.at)} وهنراجعه في أقرب وقت. مش محتاج تعمل حاجة.</div></div>`
    : `${rej ? `<div class="card" style="border-color:#e0a0a0;background:#fdf1f1"><b style="font-size:14px">الطلب اترفض</b><div class="sub" style="font-size:13px">تقدر تبعت طلب تاني لو حابب.</div></div>` : ''}<div class="card"><b style="font-size:14px">اطلب تفعيل مدى الحياة</b><div class="sub" style="font-size:13px;margin:2px 0 8px">ابعت طلبك وهنفعّلهولك على حسابك.</div><label for="lremail">إيميل حسابك</label><input id="lremail" type="email" dir="ltr" value="${esc((S.user && S.user.email) || '')}"${S.user ? '' : ' disabled'}><div class="srow2" style="margin-top:8px"><button class="btn" id="lrsend" type="button" style="width:100%;min-height:48px">اطلب تفعيل مدى الحياة</button></div><p class="sub bad" id="lrmsg" style="min-height:18px">${esc(S.lifeReqMsg)}</p></div>`;
  shell(`<section style="text-align:center;margin-top:6px"><div style="width:64px;height:64px;border-radius:20px;background:#2a6f5c;color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;margin:0 auto 6px">✓</div><h2 style="margin:6px 0">فعّل اشتراكك مدى الحياة مجانًا</h2><p class="sub">كل مميزات فلوسي Pro مفتوحة على حسابك — من غير إعلانات ومن غير حدود، وبدون أي دفع.</p></section>
  ${on ? `<div class="card" style="border-color:#7bbf9a;background:#f2faf5"><div class="row"><div style="font-size:24px;color:#2a6f5c">✓</div><div style="flex:1"><b style="font-size:14px">اشتراكك مفعّل مدى الحياة</b><div class="sub" style="font-size:13px">كل المميزات مفتوحة على حسابك دلوقتي.</div></div></div><a class="btn" href="#home" style="display:block;text-align:center;text-decoration:none;margin-top:10px">يلا نبدأ</a></div>` : reqCard}
  <a class="btn ghost" href="#home" style="display:block;text-align:center;text-decoration:none;margin-top:10px">مش دلوقتي</a>`);
  const g = $('#lrsend'); if (g) g.onclick = () => requestLife();
  const u = $('#ltup'); if (u) u.onclick = () => { S.authMode = 'up'; S.authWanted = true; render(); };
}

export function startPresence(u) {
  if (S.presT || !u) return;
  const uid = u.uid;
  S.presBeat = () => { try { setDoc(doc(S.db, 'presence', uid), { last: serverTimestamp() }, { merge: true }).catch(() => {}); } catch (e) {} };
  S.presBeat(); S.presT = setInterval(() => { if (!document.hidden) S.presBeat(); }, 300000);
  if (!S.presVis) { S.presVis = true; document.addEventListener('visibilitychange', () => { if (!document.hidden && S.presBeat) S.presBeat(); }); }
}

// stats/{uid} is display-only now: the free-plan cap is judged by the rules from
// the entries array in users/{uid}, so the client never writes the counter `e`.
export async function statWrite(u) {
  const ref = doc(S.db, 'stats', u.uid);
  const m = S.store.e.filter((x) => x.m === S.THIS).length;
  const d = new Set(S.store.e.map((x) => x.m + '-' + x.d)).size;
  if (S.statE === null) { try { await setDoc(ref, { e: 0, m: 0, d: 0, last: serverTimestamp() }, { merge: true }); } catch (e) {} S.statE = 0; return; }
  try { await setDoc(ref, { m, d, last: serverTimestamp() }, { merge: true }); } catch (e) {}
  S.statE = S.store.e.length;
}

export function writeStats(u) {
  try {
    if (!u) return;
    const k = 'fulusi.stats.' + u.uid, today = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem(k) === today) return;
    localStorage.setItem(k, today);
    statWrite(u).catch(() => {});
  } catch (e) {}
}

export function admLog(a, note) { try { setDoc(doc(collection(S.db, 'admlog')), { a: String(a).slice(0, 60), note: String(note || '').slice(0, 120), at: serverTimestamp() }).catch(() => {}); } catch (e) {} }

export function subBar() {
  // A partner has nothing left to buy, so no trial countdown and no "your plan runs out" pill
  // sits above the seal.
  if (lifeOn() && !(S.pvAs && S.isAdm)) return '';
  const a = acc(); if (!S.cfg || S.cfg.sub !== true) return '';
  if (!a.ok) { const f = featAny(); if (f) return `<div class="pill">«${FN[f]}» مفتوحة ليك النهارده بإعلان 🎬</div>`; }
  if (a.kind === 'trial') return `<div class="pill">تجربة مجانية: فاضل ${a.left} يوم</div>`;
  if (a.kind === 'grace') return `<div class="pill">فترة سماح: فاضل ${a.left} يوم قبل ما التسجيل يتوقف</div>`;
  if (a.kind === 'active' && a.left) return `<div class="pill">اشتراكك فاضل فيه ${a.left} يوم</div>`;
  if (!a.ok) { const pr = [S.cfg.pm ? 'شهري ' + S.cfg.pm + ' ج' : '', S.cfg.py ? 'سنوي ' + S.cfg.py + ' ج' : ''].filter(Boolean).join(' · '); const wa = String(S.cfg.wa || '').replace(/[^0-9]/g, ''); return `<div class="banner"><b>التجربة المجانية خلصت</b><span>تسجيلك اليومي وبياناتك شغالة عادي — اللي اتقفل هو ميزات Pro بس.</span>${pr ? `<small>الأسعار: ${esc(pr)}</small>` : ''}<a class="btn" style="margin-top:8px;display:inline-block;text-decoration:none" href="#pro">ارجع لـ Pro ✨</a>${S.cfg.wad !== false ? ` <a class="btn sec" style="margin-top:8px;text-decoration:none" href="#pro">أو افتح ميزة يوم بإعلان 🎬</a>` : ''}${wa ? `<div style="margin-top:6px"><a style="font-size:13px" href="https://wa.me/${wa}" target="_blank" rel="noopener">كلم الإدارة واتساب</a></div>` : ''}</div>`; }
  return '';
}

export function stopSubs() { if (S.presT) { clearInterval(S.presT); S.presT = null; } S.presBeat = null; S.subUns.forEach((f) => f()); S.subUns = []; S.shAttached = false; S.cfg = null; S.cfgReady = false; S.subReady = false; S.sub = null; S.isAdm = false; S.allSubs = []; S.shOwn = null; S.shLast = new Map(); S.inShares = []; S.inState = ''; S.inAt = 0; S.codeSt = new Map(); S.memOwn = []; S.shCodeMsg = ''; }

export async function startSubs(u) {
  stopSubs();
  subShares();
  const ref = doc(S.db, 'subs', u.uid);
  try {
    const d = await getDoc(ref);
    if (!d.exists()) await setDoc(ref, { email: u.email || '', start: serverTimestamp(), plan: 'trial', ext: 0, last: serverTimestamp(), n: 1 });
    else await updateDoc(ref, { email: u.email || '', last: serverTimestamp(), n: (+d.data().n || 0) + 1 });
  } catch (e) {}
  if (!S.user || S.user.uid !== u.uid) { return; }
  loadOwnShareData(true);
  S.subUns.push(onSnapshot(doc(S.db, 'push', u.uid), (sn) => { S.pushDoc = sn.exists() ? sn.data() : null; if (S.tab === 'settings') render(); }, () => {}));
  S.subUns.push(onSnapshot(doc(S.db, 'config', 'app'), (sn) => { S.cfg = sn.exists() ? sn.data() : null; S.cfgReady = true; render(); }, () => { S.cfgReady = true; render(); }));
  S.subUns.push(onSnapshot(ref, (sn) => { S.sub = sn.exists() ? sn.data() : null; S.subReady = true; render(); }, () => { S.subReady = true; render(); }));
  S.subUns.push(onSnapshot(collection(S.db, 'subs'), (sn) => { if (sn.metadata.fromCache) return; S.isAdm = true; S.allSubs = sn.docs.map((x) => ({ id: x.id, ...x.data() })); admLoad().then(() => render()); }, () => { S.isAdm = false; S.allSubs = []; render(); }));
}

export const VAPID = 'BDMZUBwS0h46DHDfRkFV_BtJAG276CVeX0ag8HHXgDkW_EF4q-StL4Rb1yYZZq7I_W-19Wr2gd_aDZQ9JAoYj2Q';

// The welcome screen with the lifetime offer shows once per account. The server flag (ltSeen)
// can be lost when a snapshot lands after the write, so the device keeps its own copy keyed by
// the uid, and the session keeps a sticky flag the snapshot can't reset.
export const welc = { seen: false };
export const welcLocalSeen = (uid) => { try { return !!uid && localStorage.getItem('fls.welc') === String(uid); } catch (e) { return false; } };
export const welcLocalMark = (uid) => { try { if (uid) localStorage.setItem('fls.welc', String(uid)); } catch (e) {} };
export const welcOnce = (uid) => { welc.seen = true; welcLocalMark(uid); };

export const pushOK = () => 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;

export const myTok = () => { try { return localStorage.getItem('fulusi.pt') || ''; } catch (e) { return ''; } };

export async function getTok() {
  const { getMessaging, getToken } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js');
  const reg = await navigator.serviceWorker.ready;
  return getToken(getMessaging(fb), { vapidKey: VAPID, serviceWorkerRegistration: reg });
}

export async function pushOn() {
  if (!pushOK()) { S.pushMsg = 'جهازك أو متصفحك مش بيدعم التنبيهات. على الآيفون ضيف التطبيق للشاشة الرئيسية الأول.'; S.pushPerm = typeof Notification !== 'undefined' ? Notification.permission : null; return render(); }
  // The prompt can be swallowed (in-app browsers, a dialog the user dismisses) and some
  // browsers never resolve the promise at all, so the button needs a visible state and the
  // wait needs an end. Without this the button just looked dead.
  S.pushBusy = true; S.pushMsg = 'بنسأل المتصفح على الإذن...'; S.pushPerm = Notification.permission; render();
  try {
    const p = await Promise.race([
      Notification.requestPermission(),
      new Promise((r) => setTimeout(() => r('timeout'), 8000)),
    ]);
    if (p === 'granted') {
      const t = await getTok(); if (!t) throw new Error('no token');
      await setDoc(doc(S.db, 'push', S.user.uid), { tokens: arrayUnion(t), tz: 'Africa/Cairo' }, { merge: true });
      try { localStorage.setItem('fulusi.pt', t); } catch (e) {}
      S.pushMsg = 'اتفعلت التنبيهات على الجهاز ده ✓';
    } else if (p === 'denied') {
      S.pushMsg = 'المتصفح رفض الإذن. تقدر تسمح بيه من إعدادات الموقع (القفل جنب العنوان) وبعدها اعمل تحديث للصفحة.';
    } else if (p === 'timeout') {
      S.pushMsg = 'المتصفح مكتبش على طلب الإذن. جرّب تاني، أو اسمح بالإشعارات من إعدادات الموقع.';
    } else {
      S.pushMsg = 'المتصفح ما فتحش نافذة الإذن. جرّب تاني، أو اسمح بالإشعارات من إعدادات الموقع.';
    }
  } catch (e) { S.pushMsg = 'معرفتش أفعّل التنبيهات: ' + (e.code || e.message || ''); }
  S.pushPerm = Notification.permission;
  S.pushBusy = false;
  render();
}

export async function pushOff() {
  const t = myTok();
  try { if (t) await setDoc(doc(S.db, 'push', S.user.uid), { tokens: arrayRemove(t) }, { merge: true }); localStorage.removeItem('fulusi.pt'); S.pushMsg = 'اتقفلت على الجهاز ده.'; } catch (e) { S.pushMsg = 'فشل القفل.'; }
  render();
}

export const med = (a) => { const v = a.filter((x) => x > 0).sort((x, y) => x - y); if (!v.length) return 0; const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };

export async function loadGold(force) {
  if (S.goldBusy) return; if (!force && ((S.goldP && Date.now() - S.goldP.t < 300000) || Date.now() - S.goldTry < 30000)) return;
  S.goldBusy = true; S.goldTry = Date.now(); S.goldErr = false;
  try {
    const r = await fetch('https://getdaleelak.com/api/v1/feed.json?category=metals', { cache: 'no-cache' });
    if (!r.ok) throw 0; const j = await r.json(); const p = {};
    GK.forEach((k) => { const a = (j.assets || []).find((x) => x.id === 'GOLD' + k + 'K-EGP'); if (!a || !a.sellers || !a.sellers.length) throw 0; p[k] = { b: med(a.sellers.map((x) => +x.buy)), s: med(a.sellers.map((x) => +x.sell)), n: a.sellers.length }; if (!(p[k].b > 0 && p[k].s > 0)) throw 0; });
    const a21 = (j.assets || []).find((x) => x.id === 'GOLD21K-EGP'); S.goldP = { t: Date.now(), at: (a21 && a21.observedAt) || j.generatedAt || '', p }; localStorage.setItem('fulusi_gold', JSON.stringify(S.goldP));
  } catch (e) { S.goldErr = true; }
  S.goldBusy = false; if (S.tab === 'setup:gd') { if ($('#gprices')) paintGold(); else render(); }
}

export function paintGold() { const a = $('#gprices'); if (a) a.innerHTML = goldPricesHtml(S.goldP, S.goldErr, S.goldBusy); const z = $('#zres'); if (z) z.innerHTML = zakatCalc(S.goldP); }

export function goldTick() { if (S.tab !== 'setup:gd') { clearInterval(S.goldTimer); S.goldTimer = null; return; } loadGold(true); }

export function goldHtml() {
  const g = goldGrams(), kind = localStorage.getItem('fulusi_gk') || 'save';
  return `<section class="ps p-gd"><p class="eyebrow">سعر الجرام النهارده</p><h2>الدهب</h2><div id="gprices">${goldPricesHtml(S.goldP, S.goldErr, S.goldBusy)}</div>
  <button class="btn sec" id="gdref" type="button">تحديث الأسعار</button>
  <p class="sub" style="font-size:13px">الأسعار من <a href="https://getdaleelak.com" target="_blank" rel="noopener">Daleelak (getdaleelak.com)</a>. استرشادي، والفرق عن محل الصاغة ممكن يبان.</p></section>
  <section class="ps p-gd"><p class="eyebrow">تقدير الزكاة</p><h2>الزكاة على دهبك</h2>
  <label>الدهب ده:</label>${chipsHtml('gk', [['save', 'ادخار أو تجارة'], ['wear', 'زينة للبس']], kind)}
  ${GK.map((k) => `<label for="gg${k}">جرامات عيار ${k}</label><input id="gg${k}" data-gg="${k}" type="text" inputmode="decimal" value="${esc(g[k] || '')}">`).join('')}
  <div id="zres">${zakatCalc(S.goldP)}</div>
  <p class="sub" style="font-size:13px">الأوزان بتتحفظ على جهازك بس، ومبتتضافش لحساباتك.</p></section>`;
}

export const LK = 'fulusi.lk';

// The lock is a device setting: signing out must not throw it away, and the app asks for it
// again every time it is opened, including a full reload and a return from the background.
export const LK_KEEP = /^(fulusi\.guest|fulusi\.th|fulusi\.pt|fulusi\.lk|fls\.)/;
export const LKIDLE = 10000;
export const lockDue = (hiddenMs) => hiddenMs >= LKIDLE;

export const lkGet = () => { try { return JSON.parse(localStorage.getItem(LK) || 'null'); } catch (e) { return null; } };

export const lkB64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u)));

export const lkUn = (x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0));

export async function lkHash(pin, salt) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']); return lkB64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 120000 }, k, 256)); }

export async function lkSetPin(pin) { const salt = crypto.getRandomValues(new Uint8Array(16)); localStorage.setItem(LK, JSON.stringify({ s: lkB64(salt), h: await lkHash(pin, salt), n: pin.length })); }

export async function lkCheck(pin) { const r = lkGet(); if (!r) return true; try { return (await lkHash(pin, lkUn(r.s))) === r.h; } catch (e) { return false; } }

export function lkClose() { const o = document.getElementById('lkov'); if (o) o.remove(); document.removeEventListener('keydown', lkKey, true); }

export const lkSaveEm = () => {};

export function lkUnlock() { lkSaveEm(); S.lkOn = false; S.lkFail = 0; lkClose(); if (app) { app.removeAttribute('inert'); app.removeAttribute('aria-hidden'); } }

export function lkKey(e) { if (!S.lkPress) return; if (e.target && e.target.id === 'lkpw') return; if (/^\d$/.test(e.key)) { e.preventDefault(); S.lkPress(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); S.lkPress('b'); } }

export const LKCSS = '#lkov{position:fixed;inset:0;z-index:2147483000;background:var(--page);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;direction:rtl;font-family:inherit}#lkov h2{margin:0;font-size:22px}#lkov .lks{color:var(--ink2);margin:0;font-size:14px;min-height:22px}#lkov .lkd{display:flex;gap:16px;margin:14px 0 4px;direction:ltr}#lkov .lkd i{width:16px;height:16px;border-radius:50%;border:2px solid var(--teal);display:block;transition:background .12s}#lkov .lkd i.on{background:var(--teal)}#lkov .lkd.sh{animation:lksh .35s}#lkov .lkm{min-height:22px;color:var(--red);font-size:14px;margin:0}#lkov .lkg{display:grid;grid-template-columns:repeat(3,76px);gap:14px;direction:ltr;margin-top:6px}#lkov .lkg button{width:76px;height:76px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:28px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}#lkov .lkg button:active{background:var(--tealbg)}#lkov .lkg button.lkx{border:0;background:transparent;font-size:22px;color:var(--ink2)}#lkov .lkl{background:none;border:0;color:var(--ink2);font:inherit;font-size:14px;cursor:pointer;padding:10px;min-height:44px}@keyframes lksh{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}';
