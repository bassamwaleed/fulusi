// Local notification bookkeeping: which alert was seen, snoozed, or already pushed.
import { S } from '../state.js';
import { checkAdmin, save, ic, budgetRows, subUsage, goalBox, pushSection, lockHtml, bindPush, bindLock, toast, addIncSrc, addCustomCat, nid, bindGoalBox, stats, admLoad } from './actions.js';
import { fmt, esc, num, digits, mkey } from '../lib/format.js';
import { gFmt, goldGrams, zakatCalc } from '../lib/gold.js';
import { $, CATS, bOf, acc, subList, catLabel, goldHtml, lifeOn, curName, loadGold, goldTick, subOn, featOk, pfOn, openPro, clean, DAY, tms, admLog, fb, PRESETS, app } from './config.js';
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
