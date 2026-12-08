// Entry: runs the boot sequence after every module is loaded.
import { S, EMPTY } from './state.js';
import { initializeFirestore, persistentLocalCache, connectFirestoreEmulator, connectAuthEmulator, onAuthStateChanged, onSnapshot, doc } from './firebase.js';
import { fb, auth, watchAd, lkGet, $, app, stopEnts, stopSubs, clean, cleanE, startSubs, lsKey, loadRoot, startPresence, writeStats, cacheLocal, keepLocalOverCache, startEnts, importLate, migrate, loadGold, rootSig, pushOK, myTok, pushOn, offLoad, offApply, pendLoad, lockDue } from './core/config.js';
import { lkShow, micKill, micSay, ADKEY, checkAdmin, logErr, warmCache, paintStatus, openSheet, ic, toast, drawSheet, applyRecurring, flushOffline } from './core/actions.js';
import { qPrev, maybeTour, VRKEY, VRTTL, drawSheet0 } from './core/ui-shell.js';
import { render, layerClosers, closeTop, bootRetry, armBoot, XCSS, syncLayers, ntPushOut } from './core/render.js';
import { loadInShares } from './core/entries.js';
try { S.db = initializeFirestore(fb, { localCache: persistentLocalCache(), experimentalAutoDetectLongPolling: true }); } catch (e) { S.db = initializeFirestore(fb, { experimentalAutoDetectLongPolling: true }); }

if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') { try { connectFirestoreEmulator(S.db, '127.0.0.1', 8085); } catch (e) {} try { connectAuthEmulator(auth, 'http://127.0.0.1:9099'); } catch (e) {} }

window.__fulusiGuard = { rev: () => S.srvRev, seen: () => S.srvSeen, poke: () => { S.srvRev = 0; S.srvSeen = true; } };

try { S.pvAs = localStorage.getItem('fulusi.pvAs') || ''; } catch (e) {}

window.watchAd = null;

try { S.goldP = JSON.parse(localStorage.getItem('fulusi_gold') || 'null'); } catch (e) {}

try { localStorage.removeItem('fulusi.lkb'); } catch (e) {}

// The lock asks again every time the app is opened: a cold start (lkShow below), a full reload,
// a restore from the back/forward cache, and a return from the background after a few seconds.
document.addEventListener('visibilitychange', () => { if (document.hidden) { S.lkHid = Date.now(); return; } if (lkGet() && !S.lkOn && lockDue(S.lkHid ? Date.now() - S.lkHid : Infinity)) lkShow(); });
addEventListener('pageshow', (ev) => { if (ev && ev.persisted && lkGet()) { S.lkHid = 0; lkShow(); } });

lkShow();

document.addEventListener('visibilitychange', () => { if (document.hidden) micKill(); });

addEventListener('pagehide', micKill);

addEventListener('beforeunload', micKill);

addEventListener('freeze', micKill);

try { new MutationObserver(() => { if (!S.recog && !S.recGo) return; const b = $('#qmic'); if (b && !b.classList.contains('rec')) { b.classList.add('rec'); micSay(S.recTxt ? 'سمعت: «' + S.recTxt + '». اضغط سجّل.' : 'بسمعك... اتكلم دلوقتي (اضغط تاني للإيقاف)'); const q = $('#qin'); if (q && !q.value && S.recTxt) { q.value = S.recTxt; qPrev(); } } }).observe(app, { childList: true, subtree: true }); } catch (e) {}

try { const x = JSON.parse(localStorage.getItem(ADKEY) || 'null'); if (x && x.no) S.admNo = +x.no || 0; } catch (e) {}

document.addEventListener('visibilitychange', () => { if (!document.hidden) checkAdmin(); });

window.addEventListener('error', (ev) => logErr('general', ev.error ? { message: ev.message, stack: ev.error.stack, ev } : { message: ev.message, ev }));

window.addEventListener('unhandledrejection', (ev) => logErr('promise', { message: ev.reason && ev.reason.message, code: ev.reason && ev.reason.code, stack: ev.reason && ev.reason.stack }));

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.installEv = e; if (S.user && S.loaded && S.tab === 'settings') render(); });

window.addEventListener('appinstalled', () => { S.installEv = null; try { render(); } catch (e) {} });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

window.addEventListener('load', () => setTimeout(warmCache, 4000));

window.addEventListener('offline', () => { S.syncState = 'أوفلاين: بيتحفظ على جهازك'; paintStatus(); });

window.addEventListener('online', () => { S.syncState = 'رجع النت، بيتزامن...'; paintStatus(); flushOffline().catch(() => {}); });

try { const t0 = localStorage.getItem('fulusi.th'); if (t0) document.documentElement.setAttribute('data-theme', t0); } catch (e) {}

document.addEventListener('click', (e) => {
  const b = e.target && e.target.closest ? e.target.closest('[data-emp]') : null;
  if (!b) return;
  try { openSheet(); } catch (er) {}
}, true);

try { const st = document.createElement('style'); st.textContent = '.qline .mic{flex:0 0 48px;width:48px;height:48px;padding:0;box-sizing:border-box;transition:background .15s,color .15s,box-shadow .15s}.qline .mic .ic{width:22px;height:22px}.qline .mic.on{background:var(--tealbg);color:var(--ink);box-shadow:inset 0 0 0 2px var(--teal)}.qline .mic:active{transform:scale(.96)}'; document.head.appendChild(st); } catch (e) {}

document.addEventListener('click', (e) => { const t = e.target && e.target.closest ? e.target : null; if (!t) return; const w = t.closest('[data-wad]'); if (w) { watchAd(w.dataset.wad); return; } const r = t.closest('[data-bootretry]'); if (r) bootRetry(); });
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-gup]'); if (b && !S.user) { S.authMode = 'up'; S.authWanted = true; S.acctOpen = false; render(); } });

document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#tourbtn')) maybeTour(true); });

(() => { const st = document.createElement('style'); st.textContent = '#tour .tr-b{width:100%;max-width:380px;text-align:center;position:relative;padding-top:40px}#tour .tr-skip{border:1px solid var(--line)!important;border-radius:10px!important;background:var(--card)!important;color:var(--ink2)!important;font-size:14px!important;padding:8px 14px!important}#tour .tr-skip{position:absolute;top:0;left:0;background:none;border:0;color:var(--ink3);font:inherit;font-size:15px;padding:10px 6px}#tour .tr-ic{width:112px;height:112px;border-radius:32px;background:#2a6f5c;color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto 26px}#tour .tr-ic svg{width:54px;height:54px}#tour h2{margin:0 0 10px;font-size:26px}#tour p{margin:0 auto 26px;color:var(--ink2);line-height:1.9;font-size:16px;max-width:300px}#tour .tr-dots{display:flex;direction:rtl;gap:8px;justify-content:center;margin-bottom:26px}#tour .tr-dots i{width:24px;height:8px;display:flex;align-items:center;justify-content:center}#tour .tr-dots i:before{content:"";width:8px;height:8px;border-radius:8px;background:var(--line);transition:width .18s ease}#tour .tr-dots i.on:before{width:24px;background:#2a6f5c}#tour .tr-go{width:100%;min-height:50px;border-radius:14px}'; document.head.appendChild(st); })();

try { const vc = JSON.parse(localStorage.getItem(VRKEY) || 'null'); if (vc && Array.isArray(vc.r) && Date.now() - (+vc.t || 0) < VRTTL) { S.vRules = vc.r; S.vrAt = +vc.t || 0; } } catch (e) {}

try { const st = document.createElement('style'); st.textContent = '.qsc{border-style:dashed!important;color:var(--ink)}.qsbox{margin:8px 0;padding:10px;border:1px dashed var(--line,#bbb);border-radius:14px;background:var(--card)}.qsbox input{margin-bottom:8px}.srcwarn{margin:8px 0;padding:9px 12px;border-radius:12px;background:rgba(224,160,40,.16);color:var(--ink);font-size:13px;line-height:1.6}'; document.head.appendChild(st); } catch (e) {}

setInterval(() => { if (S.tab === 'debts' && !document.hidden && S.user) loadInShares(true); }, 60000);

// Alerts were only built when something re-rendered, so a tab left open on the home screen
// never reached its evening nudge. A minute is enough for a reminder measured in hours.
setInterval(() => { try { if (S.user && S.loaded) ntPushOut(); } catch (e) {} }, 60000);

window.addEventListener('popstate', () => {
  if (S.skipPop > 0) { S.skipPop--; return; }
  if (!layerClosers().length) { S.hdepth = 0; return; }
  const hadSh = !!S.sh;
  S.hdepth = Math.max(S.hdepth - 1, 0);
  closeTop();
  if (hadSh && !S.sh) { try { drawSheet0(); } catch (e) {} }
});

window.addEventListener('hashchange', () => { try { const tel = $('#toast'); if (tel) { tel.className = 'toast'; } clearTimeout(S.toastT); } catch (e) {} S.hdepth = 0; S.wlOpen = false; S.catOpen = null; S.acctOpen = false; S.wdd = false; S.fmsg = ''; S.fed = 0; S.fdel = 0; S.tab = location.hash.replace('#', '') || 'home'; S.flash = ''; S.setMsg = ''; S.confirmImp = false; S.delId = null; S.edId = null; if (S.pendEd) { S.edId = S.pendEd; S.pendEd = null; } S.wst = { del: false, rst: false, undo: false }; S.payOpen = null; S.delDebt = null; S.histOpen = null; S.hEdit = null; S.hDel = null; if (S.sh) { S.sh = null; drawSheet(); } render(); scrollTo(0, 0); });

window.addEventListener('offline', () => { S.bootFails++; });

window.bootRetry = bootRetry;

armBoot();

onAuthStateChanged(auth, (u) => {
  if (S.unsub) { S.unsub(); S.unsub = null; }
  stopEnts(); S.emig = false; S.migBusy = false;
  S.user = u; S.loaded = false;
  if (!u) { stopSubs(); S.store = S.mainStore = EMPTY(); S.wl = { n: 'محفظتي', x: [] }; S.aw = 'main'; S.srvRev = 0; S.srvSeen = false; S.guest = true; try { const g = JSON.parse(localStorage.getItem('fulusi.guest') || 'null'); if (g && Array.isArray(g.e)) { S.mainStore = S.store = clean({ ...g, e: cleanE(g.e) }); } } catch (e) {} S.loaded = true; return render(); }
  S.guest = false; S.authWanted = false; try { localStorage.setItem('fls.tour', '1'); } catch (e) {} { const t = document.getElementById('tour'); if (t) t.remove(); }
  startSubs(u);
  try { const c = localStorage.getItem(lsKey(u.uid)); if (c) { const raw = JSON.parse(c); loadRoot(raw, true); S.srvRev = +raw.updatedAt || S.srvRev; S.loaded = true; } offLoad(); offApply(); pendLoad(); startPresence(u); writeStats(u); } catch (e) {}
  render();
  S.unsub = onSnapshot(doc(S.db, 'users', u.uid), { includeMetadataChanges: true }, (snap) => {
    if (snap.exists()) {
      const snapRev = +snap.data().updatedAt || 0;
      if (!snap.metadata.hasPendingWrites && !keepLocalOverCache(snap.metadata.fromCache, S.loaded, S.srvRev, snapRev)) { loadRoot(snap.data()); S.rootBase = rootSig(snap.data()); cacheLocal(); }
    }
    if (!snap.metadata.fromCache && snap.exists()) { S.srvRev = +snap.data().updatedAt || 0; S.srvSeen = true; S.srvAt = Date.now(); }
    else if (snap.metadata.fromCache && !S.loaded) return;
    else if (!S.loaded) { S.store = S.mainStore = EMPTY(); S.wl = { n: 'محفظتي', x: [] }; S.aw = 'main'; }
    S.loaded = true; writeStats(S.user); S.syncState = snap.metadata.fromCache ? 'شغال أوفلاين' : ((S.offPending || snap.metadata.hasPendingWrites) ? 'بيتزامن...' : 'متزامن ✓'); render();
    if (S.offPending) setTimeout(() => flushOffline().catch(() => {}), 800);
    if (S.emig) startEnts(); else if (S.entUn) stopEnts();  if (S.emig) importLate();
    if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites && snap.exists() && !S.emig) { applyRecurring(); setTimeout(migrate, 1500); }
  }, () => { S.loaded = true; S.syncState = 'مشكلة في الاتصال'; render(); });
});

setTimeout(() => { try { if (!S.goldP || Date.now() - S.goldP.t > 300000) loadGold(); } catch (e) {} }, 1500);

onAuthStateChanged(auth, (u) => {
  if (!u || S.autoAsk || !pushOK()) return;
  S.autoAsk = true;
  if (Notification.permission === 'granted') { if (!myTok()) setTimeout(() => { if (S.user) pushOn(); }, 2500); return; }
  if (Notification.permission !== 'default') return;
  const go = () => { document.removeEventListener('pointerup', go, true); if (S.user && Notification.permission === 'default') pushOn(); };
  document.addEventListener('pointerup', go, true);
});

document.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('[data-catop],#csb,#cno'); if (c) { S.catOpen = c.dataset.catop || null; render(); return; } const b = e.target.closest && e.target.closest('[data-hpay]'); if (!b) return; const id = +b.dataset.hpay; const x = S.store.db.find((y) => y.i === id); if (x) S.dform.w = x.w; location.hash = '#debts'; setTimeout(() => { S.dOpenId = id; S.payOpen = id; S.payKeep = null; S.qsAdd = null; render(); }, 80); });

try { const _xs = document.createElement('style'); _xs.textContent = XCSS().replace(/^<style>/, '').replace(/<\/style>$/, ''); document.head.appendChild(_xs); } catch (e) {}

document.addEventListener('click', (ev) => {
  const b = ev.target && ev.target.closest ? ev.target.closest('[data-xclose]') : null;
  if (!b) return; ev.preventDefault(); ev.stopPropagation(); closeTop();
}, true);

