// Local notification bookkeeping: which alert was seen, snoozed, or already pushed.
import { S } from '../state.js';
import { checkAdmin, save, ic, budgetRows, subUsage, goalBox, pushSection, lockHtml, bindPush, bindLock, toast, addIncSrc, addCustomCat, nid, bindGoalBox, stats, admLoad } from './actions.js';
import { fmt, esc, num, digits, mkey } from '../lib/format.js';
import { gFmt, goldGrams, zakatCalc } from '../lib/gold.js';
import { $, CATS, bOf, acc, subList, catLabel, goldHtml, lifeOn, curName, loadGold, goldTick, subOn, featOk, pfOn, openPro, clean, DAY, tms, admLog, fb, PRESETS, app, myTok, pushOn, pushOK } from './config.js';
import { shell, chipsHtml, nrm, loadVRules } from './ui-shell.js';
import { accDelHtml, bindAccDel, rbKey } from './reports.js';
import { VER, LR } from './entries.js';
import { effIOS, installedMode, iosTipHidden, GCSS, render } from './render.js';
import { setDoc, doc, collection, serverTimestamp, getDocs, deleteDoc, updateDoc } from '../firebase.js';export const ntK = () => 'fulusi.nt.' + (S.user ? S.user.uid : 'x');

export const ntGet = (k, d) => { try { const v = localStorage.getItem(ntK() + '.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };

export const ntSet = (k, v) => { try { localStorage.setItem(ntK() + '.' + k, JSON.stringify(v)); } catch (e) {} };

export const ntSnoozeMap = () => ntGet('sn', {});

export const ntSnooze = (id, days) => { const m = ntSnoozeMap(); m[id] = Date.now() + days * 86400000; ntSet('sn', m); };

export const ntSeen = () => ntGet('seen', []);

export const dfmt = (t) => { const m = tms(t); return m ? new Date(m).toLocaleDateString('en-GB') : '-'; };

// --- The evening nudge -------------------------------------------------------------
// "The day is over and nothing was written." The push worker already sends it at 21:00;
// what the account owns here is the user's own hour and switch, the wording, and the same
// nudge while the app is open (a phone with push blocked, or a tab left open all evening).
// Nothing new is scheduled on a server: the worker reads these two fields off the account
// document, and the alert list below turns them into the in-app notification.

export const EV_HOURS = [17, 18, 19, 20, 21, 22, 23];

export const evHour = () => { const h = +((S.store || {}).nrh); return EV_HOURS.includes(h) ? h : 21; };

export const evOn = () => (S.store || {}).nrev !== 0;

export const evDay = (now) => now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

export const loggedOn = (entries, day) => (entries || []).some((x) => x && x.m === day.slice(0, 7) && x.d === +day.slice(8, 10));

// Whether the nudge is owed right now: is it on, has the hour passed, did anything get
// written today. Pure, so the three answers can be checked without a browser.
export function evDue(now, entries, on, hour) {
  if (!on) return false;
  if (now.getHours() < hour) return false;
  return !loggedOn(entries, evDay(now));
}

export function evHtml() {
  const on = evOn(), h = evHour();
  const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
  const note = perm === 'granted' && myTok()
    ? 'بيوصلك حتى لو التطبيق مقفول.'
    : perm === 'denied'
      ? 'الإشعارات مرفوضة من المتصفح، فهيوصل جوه التطبيق بس لما يكون مفتوح.'
      : 'الإشعارات لسه مش مفعّلة، فهيوصل جوه التطبيق بس. فعّلها من فوق عشان يوصلك والتطبيق مقفول.';
  return `<div class="row" style="align-items:flex-start"><div style="flex:1"><b>تذكير مسائي</b><small>لو اليوم خلص ومفيش حركة مسجلة، فلوسي يفتكرك. مش بيتكرر لو سجلت.</small></div><button class="btn ${on ? 'ghost' : ''}" id="evtog" type="button" style="white-space:nowrap">${on ? 'مفعّل' : 'مقفول'}</button></div>
  ${on ? `<label for="evhr">الساعة اللي يفتكرك فيها</label><select id="evhr">${EV_HOURS.map((x) => `<option value="${x}"${x === h ? ' selected' : ''}>${x > 12 ? x - 12 : x}${x >= 12 ? ' مساءً' : ' عصراً'}</option>`).join('')}</select>` : ''}
  <p class="sub" style="font-size:13px">${esc(note)}</p>`;
}

export function bindEv() {
  const t = $('#evtog');
  if (t) t.onclick = () => {
    const on = evOn();
    // Turning it on without a working permission would leave a switch promising a reminder
    // the phone can never show, so the permission is asked for first and the switch waits.
    if (!on && pushOK() && typeof Notification !== 'undefined' && Notification.permission !== 'granted') { pushOn(); return; }
    toast(on ? 'التذكير المسائي اتقفل' : 'التذكير المسائي اتفعّل');
    save({ ...S.store, nrev: on ? 0 : 1 });
  };
  const h = $('#evhr');
  if (h) h.onchange = () => { const v = +h.value; if (EV_HOURS.includes(v)) save({ ...S.store, nrh: v }); };
}
