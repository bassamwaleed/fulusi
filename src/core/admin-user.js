// One account's numbers for the admin's detail screen: salary, current balance, total spent and
// the expense log. Everything is computed from that user's own document (users/{uid}) and their
// entries, with the same rules the app itself uses, so what the admin sees matches what the
// owner sees. Pure functions: the panel renders them and the unit tests check them.
import { CATS } from './config.js';

const n = (v) => (typeof v === 'number' && isFinite(v) ? v : (+v || 0));

export function catName(c, cc) {
  const own = (Array.isArray(cc) ? cc : []).find((x) => x && x.v === c);
  if (own && own.l) return String(own.l);
  const k = CATS.find((x) => x.v === c);
  if (k) return k.l;
  return c === 'in' ? 'دخل إضافي' : 'أخرى';
}

// The wallets of one account. After the split migration the main wallet keeps its entries in
// users/{uid}/entries (the root doc's e is a leftover copy, so it is ignored then), while every
// extra wallet still carries its own store, entries included, inside wx.
export function storesOf(udoc, subEntries) {
  const d = udoc || {};
  const mainE = d.emig === 1 ? (Array.isArray(subEntries) ? subEntries : []) : (Array.isArray(d.e) ? d.e : []);
  const out = [{ id: 'main', name: String(d.wn || 'محفظتي'), fa: Array.isArray(d.fa) ? d.fa : [], tf: Array.isArray(d.tf) ? d.tf : [], e: mainE }];
  const wx = d.wx && typeof d.wx === 'object' ? d.wx : {};
  Object.keys(wx).sort().forEach((id) => {
    const w = wx[id];
    if (!w || !w.d) return;
    out.push({ id, name: String(w.n || 'محفظة'), fa: Array.isArray(w.d.fa) ? w.d.fa : [], tf: Array.isArray(w.d.tf) ? w.d.tf : [], e: Array.isArray(w.d.e) ? w.d.e : [] });
  });
  return out;
}

// The same balance the app shows per money source: opening balance + adjustment + every entry
// that names the source + transfers in and out. An entry with no source is not counted, which is
// also how the app's "مصادر فلوسك" total behaves.
export function srcBalOf(f, e, tf) {
  const id = f && f.i;
  let v = n(f && f.b) + n(f && f.adj);
  (e || []).forEach((x) => { if (x && x.fa === id) v += x.k === 'i' ? n(x.a) : -n(x.a); });
  (tf || []).forEach((x) => { if (!x) return; if (x.t === id) v += n(x.a); if (x.f === id) v -= n(x.a); });
  return v;
}

export function balanceOf(stores) {
  return (stores || []).reduce((t, s) => t + (s.fa || []).reduce((q, f) => q + srcBalOf(f, s.e, s.tf), 0), 0);
}

const day = (x) => String(x && x.m ? x.m : '') + '-' + String(n(x && x.d) || 1).padStart(2, '0');

export function userDetail(udoc, subEntries) {
  const d = udoc || {};
  const stores = storesOf(d, subEntries);
  const all = [];
  stores.forEach((s) => (s.e || []).forEach((x) => { if (x) all.push({ ...x, wallet: s.name }); }));
  const outs = all.filter((x) => x.k === 'o');
  const spent = outs.filter((x) => x.c !== 'save').reduce((t, x) => t + n(x.a), 0);
  const saved = outs.filter((x) => x.c === 'save').reduce((t, x) => t + n(x.a), 0);
  const income = all.filter((x) => x.k === 'i').reduce((t, x) => t + n(x.a), 0);

  const byCatMap = {};
  outs.filter((x) => x.c !== 'save').forEach((x) => { byCatMap[x.c] = (byCatMap[x.c] || 0) + n(x.a); });
  const byCat = Object.keys(byCatMap).map((c) => ({ c, l: catName(c, d.cc), a: byCatMap[c], pct: spent > 0 ? byCatMap[c] / spent * 100 : 0 }))
    .sort((a, b) => b.a - a.a);

  const log = outs.slice().sort((a, b) => day(b).localeCompare(day(a)) || n(b.i) - n(a.i)).map((x) => ({
    date: day(x), cat: catName(x.c, d.cc), amount: n(x.a), note: String(x.n || x.nt || ''), wallet: x.wallet, save: x.c === 'save'
  }));

  const sal = d.sal && n(d.sal.a) > 0 ? { a: n(d.sal.a), d: n(d.sal.d) } : null;
  return {
    stores: stores.length,
    count: all.length,
    salary: sal,
    inc: n(d.inc),
    balance: balanceOf(stores),
    spent,
    saved,
    income,
    byCat,
    log,
    last: log.length ? log[0].date : '',
    migrated: d.emig === 1
  };
}
