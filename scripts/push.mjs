import admin from 'firebase-admin';
const sa = JSON.parse(process.env.FIREBASE_SA);
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore(), msg = admin.messaging();
const TEST = process.env.TEST === 'true', DRY = process.env.DRY === 'true';
const DAY = 864e5, TZ = 'Africa/Cairo';
const CAT = { food: 'أكل وشرب', move: 'مواصلات', bills: 'فواتير واشتراكات', study: 'تعليم وكورسات', fun: 'ترفيه', other: 'أخرى' };
const fmt = (n) => Math.round(n).toLocaleString('en-US') + ' ج';
function cairo() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { m: p.year + '-' + p.month, d: +p.day, h: +p.hour, ymd: p.year + '-' + p.month + '-' + p.day };
}
const tms = (t) => (t && t.toMillis ? t.toMillis() : +t || 0);
const prevM = (m) => { const [y, mo] = m.split('-').map(Number); const d = new Date(Date.UTC(y, mo - 2, 1)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const URL_BASE = 'https://bassamwaleed.github.io/fulusi/';
function events(u, cfg, sub, pd, t, w) {
  w = w || { id: 'main', name: '', multi: false, sub: true };
  const sx = w.id === 'main' ? '' : '~' + w.id, ttl = (x) => w.multi && w.name ? x + ' · ' + w.name : x;
  const gn = (cfg && cfg.n) || {}, on = Object.assign({ r: 1, b: 1, c: 1, t: 1 }, gn), hr = Math.min(23, Math.max(0, +gn.hr || 21)), out = [];
  const e = Array.isArray(u.e) ? u.e : [];
  if (on.r && t.h >= hr && !e.some((x) => x.m === t.m && x.d === t.d)) out.push({ id: 'r-' + t.ymd + sx, w: w.id, title: ttl('فلوسي'), body: w.multi && w.name ? 'سجّلت مصاريف «' + w.name + '» النهارده؟ خد دقيقة وسجّلها.' : 'سجّلت مصاريفك النهارده؟ خد دقيقة وسجّلها.', url: URL_BASE + '#home' });
  if (on.b && u.bg) for (const c of Object.keys(u.bg)) {
    const lim = +u.bg[c]; if (!(lim > 0) || !CAT[c]) continue;
    const sp = e.filter((x) => x.m === t.m && x.k === 'o' && x.c === c).reduce((s, x) => s + (+x.a || 0), 0), pct = sp / lim * 100;
    if (pct >= 100) out.push({ id: 'b-' + t.m + '-' + c + '-100' + sx, w: w.id, also: 'b-' + t.m + '-' + c + '-80' + sx, title: ttl('عدّيت الميزانية'), body: CAT[c] + ': صرفت ' + fmt(sp) + ' من ' + fmt(lim) + ' (' + Math.round(pct) + '٪)', url: URL_BASE + '#home' });
    else if (pct >= 80) out.push({ id: 'b-' + t.m + '-' + c + '-80' + sx, w: w.id, title: ttl('قربت تخلّص الميزانية'), body: CAT[c] + ': صرفت ' + fmt(sp) + ' من ' + fmt(lim) + ' (' + Math.round(pct) + '٪)', url: URL_BASE + '#home' });
  }
  if (on.c && t.h >= 9 && Array.isArray(u.rc)) for (const r of u.rc) if (+r.d === t.d && !(r.sm && r.sm > t.m)) out.push({ id: 'c-' + t.m + '-' + r.i + sx, w: w.id, title: ttl('مصروف ثابت النهارده'), body: (r.n || CAT[r.c] || 'مصروف') + ': ' + fmt(+r.a) + ' (يوم ' + r.d + ' من الشهر)', url: URL_BASE + '#settings' });
  if (w.id === 'main' && on.d !== 0 && t.h >= 9 && Array.isArray(u.db)) for (const x of u.db) {
 if (!x || !(+x.mo > 0) || !(+x.dd > 0)) continue;
 const rem = (+x.t || 0) - (Array.isArray(x.py) ? x.py : []).reduce((s, y) => s + (+y.a || 0), 0);
 if (rem <= 0 || (Array.isArray(x.py) ? x.py : []).some((y) => y.m === t.m)) continue;
 const d = Math.min(28, +x.dd) - t.d, me = x.w === 'me', nm = String(x.n || x.p || 'قسط'), body = nm + ' · ' + fmt(Math.min(+x.mo, rem)), k = '-' + x.i + '-' + t.m + sx;
 if (d === 0) out.push({ id: 'due' + k, w: w.id, title: me ? 'النهارده ميعاد قسط' : 'النهارده ميعاد تستلم قسط', body, url: URL_BASE + '#debts' });
 else if (d > 0 && d <= 3) out.push({ id: 'soon' + k, w: w.id, title: (me ? 'قبل القسط بـ' : 'قبل ميعاد استلام القسط بـ') + d + ' أيام', body, url: URL_BASE + '#debts' });
 else if (d < 0) out.push({ id: 'late' + k, w: w.id, title: me ? 'فات ميعاد قسط' : 'فات ميعاد استلام قسط', body, url: URL_BASE + '#debts' });
 }
 if (w.sub && on.t && cfg && cfg.sub === true && sub) {
    const now = Date.now();
    if (sub.plan === 'trial') {
      const end = tms(sub.start) + ((+cfg.trial || 14) + (+sub.ext || 0)) * DAY, left = Math.ceil((end - now) / DAY), k = tms(sub.start);
      if (left <= 0) out.push({ id: 't0-' + k, title: 'التجربة المجانية خلصت', body: cfg.msg || 'كلم الإدارة لتفعيل الاشتراك.', url: URL_BASE });
      else if (left <= 2) out.push({ id: 't2-' + k, title: 'التجربة المجانية بتخلص قريب', body: 'فاضل ' + left + ' يوم على انتهاء التجربة.', url: URL_BASE });
    } else if (sub.plan === 'active' && +sub.until > 0) {
      const left = Math.ceil((+sub.until - now) / DAY);
      if (left <= 0) out.push({ id: 'a0-' + sub.until, title: 'الاشتراك خلص', body: cfg.msg || 'كلم الإدارة لتجديد الاشتراك.', url: URL_BASE });
      else if (left <= 3) out.push({ id: 'a3-' + sub.until, title: 'الاشتراك بيخلص قريب', body: 'فاضل ' + left + ' يوم.', url: URL_BASE });
    }
  }
  return out;
}
async function send(ref, pd, ev) {
  const tokens = Array.isArray(pd.tokens) ? pd.tokens : [], dead = [];
  let ok = 0;
  for (const token of tokens) {
    try {
      await msg.send({ token, data: { title: ev.title, body: ev.body, url: ev.url, tag: ev.id.split('-')[0] + (ev.w && ev.w !== 'main' ? '~' + ev.w : '') }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } }, DRY);
      ok++;
    } catch (err) {
      const c = err.code || '';
      console.log('send error', c);
      if (c.includes('registration-token-not-registered') || c.includes('invalid-registration-token')) dead.push(token);
    }
  }
  if (dead.length) await ref.update({ tokens: admin.firestore.FieldValue.arrayRemove(...dead) });
  return ok;
}
const t = cairo();
const cfgS = await db.doc('config/app').get(), cfg = cfgS.exists ? cfgS.data() : null;
const bcs = TEST ? { docs: [] } : await db.collection('bc').where('done', '==', 0).get();
const all = await db.collection('push').get();
for (const bd of bcs.docs) {
  const x = bd.data(); let n = 0;
  for (const d of all.docs) { if (x.to !== 'all' && x.to !== d.id) continue; const pd = d.data(); if (!Array.isArray(pd.tokens) || !pd.tokens.length) continue; n += await send(d.ref, pd, { id: 'bc-' + bd.id, title: String(x.t || 'فلوسي'), body: String(x.b || ''), url: URL_BASE }); }
  console.log('broadcast', bd.id.slice(0, 4), 'to', x.to === 'all' ? 'all' : 'one', 'devices', n);
  if (!DRY) await bd.ref.update({ done: 1, n, sentAt: Date.now() });
}
console.log('push docs:', all.size, 'cairo', t.ymd, t.h);
for (const d of all.docs) {
  const pd = d.data(), uid = d.id;
  if (!Array.isArray(pd.tokens) || !pd.tokens.length) continue;
  if (TEST) { const ok = await send(d.ref, pd, { id: 'test', title: 'فلوسي', body: 'تجربة التنبيهات شغالة ✓', url: URL_BASE }); console.log('test sent to', ok, 'device(s)'); continue; }
  const [us, ss] = await Promise.all([db.doc('users/' + uid).get(), db.doc('subs/' + uid).get()]);
  if (!us.exists) continue;
  const ud = us.data(), sent = pd.sent || {}, upd = {};
  const wm = {}; if (Array.isArray(ud.ws)) ud.ws.forEach((w, k) => { if (w && w.id && w.d) wm[w.id] = { n: w.n, d: w.d, o: +w.o || k + 1 }; });
  if (ud.wx && typeof ud.wx === 'object') for (const id of Object.keys(ud.wx)) if (ud.wx[id] && ud.wx[id].d) wm[id] = ud.wx[id];
  const ids = Object.keys(wm).sort((a, b) => (+wm[a].o || 0) - (+wm[b].o || 0)), multi = ids.length > 0, sd = ss.exists ? ss.data() : null;
  const evs = events(ud, cfg, sd, pd, t, { id: 'main', name: String(ud.wn || 'محفظتي'), multi, sub: true });
  const recent = (d) => (Array.isArray(d.e) ? d.e : []).some((x) => typeof x.m === 'string' && x.m >= prevM(t.m));
  for (const id of ids) { const d = wm[id].d; if (!recent(d)) continue; evs.push(...events(d, cfg, null, pd, t, { id, name: String(wm[id].n || 'محفظة'), multi: true, sub: false })); }
  for (const ev of evs) {
    if (sent[ev.id]) continue;
    const ok = await send(d.ref, pd, ev);
    console.log('event', ev.id.split('-')[0], 'devices', ok);
    if (ok > 0) { upd['sent.' + ev.id] = Date.now(); if (ev.also) upd['sent.' + ev.also] = Date.now(); }
  }
  for (const k of Object.keys(sent)) if (Date.now() - sent[k] > 45 * DAY) upd['sent.' + k] = admin.firestore.FieldValue.delete();
  if (Object.keys(upd).length) await d.ref.update(upd);
}
console.log('done');
