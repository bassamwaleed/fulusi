import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { deleteUser, signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail, createUserWithEmailAndPassword, sendEmailVerification, signInWithEmailAndPassword, signOut, reauthenticateWithPopup, reauthenticateWithCredential, EmailAuthProvider, getAuth, connectAuthEmulator, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getDocs, query, collection, where, deleteDoc, doc, onSnapshot, setDoc, getDoc, writeBatch, increment, serverTimestamp, waitForPendingWrites, updateDoc, getDocFromServer, deleteField, runTransaction, arrayUnion, arrayRemove, initializeFirestore, persistentLocalCache, connectFirestoreEmulator } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { _ as __vitePreload } from "./main-mwtuuD_p.js";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ntok = (s) => s.charCodeAt(0) === 45 ? "⁦" + s + "⁩" : s;
const fmt = (n) => ntok(Math.round(n).toLocaleString("en-US")) + " ج";
const digits = (s) => String(s).replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[٫,]/g, ".");
const num = (s) => {
  const v = parseFloat(digits(s));
  return Number.isFinite(v) && v > 0 ? v : 0;
};
const mkey = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
const mname = (m) => (/* @__PURE__ */ new Date(m + "-01T12:00:00")).toLocaleDateString("ar-EG-u-nu-latn", { month: "long", year: "numeric" });
const S = {};
S.db = void 0;
S.now = /* @__PURE__ */ new Date();
S.THIS = mkey(S.now);
S.wdd = false;
S.mainStore = EMPTY$1();
S.wl = { n: "محفظتي", x: [] };
S.aw = "main";
S.guest = false;
S.authWanted = false;
S.user = null;
S.store = EMPTY$1();
S.tab = location.hash.replace("#", "") || "home";
S.viewMonth = S.THIS;
S.loaded = false;
S.syncState = "";
S.unsub = null;
S.flash = "";
S.authMode = "in";
S.authErr = "";
S.srvRev = 0;
S.srvSeen = false;
S.srvAt = 0;
S.wlegacy = false;
S.emig = false;
S.ents = null;
S.entsReady = false;
S.entSnap = /* @__PURE__ */ new Map();
S.entUn = null;
S.migBusy = false;
S.lateRaw = null;
S.lateBusy = false;
S.cfg = null;
S.sub = null;
S.isAdm = false;
S.allSubs = [];
S.subUns = [];
S.admMsg = "";
S.pvAs = "";
S.lifeShown = false;
S.lifeMsg = "";
S.lifeReq = null;
S.lifeReqUid = "";
S.presT = null;
S.presBeat = null;
S.presVis = false;
S.statE = null;
S.pushDoc = null;
S.pushMsg = "";
S.pushUn = null;
S.goldP = null;
S.goldErr = false;
S.goldBusy = false;
S.goldTry = 0;
S.goldTimer = null;
S.lkOn = false;
S.lkHid = 0;
S.lkFail = 0;
S.lkUntil = 0;
S.lkPress = null;
S.recTxt = "";
S.recog = null;
S.recEnd = 0;
S.recTO = 0;
S.recWD = 0;
S.recGo = 0;
S.recId = 0;
S.pdiag = [];
S.admChk = 0;
S.admX = { push: [], bc: [], stats: [], fb: [], log: [], pres: [], banned: [], err: [], life: [], codes: [], req: [] };
S.admNo = 0;
S.errLogged = 0;
S.qsAdd = null;
S.goalEd = null;
S.goalErr = "";
S.installEv = null;
S.toastT = null;
S.digBusy = false;
S.sh = null;
S.gImp = false;
S.gTry = 0;
S.qForce = "";
S.qPending = [];
S.vRules = [];
S.vqList = [];
S.qEditFrom = null;
S.vqSent = {};
S.vrAt = 0;
S.vrBusy = false;
S.dty = "";
S.dcgf = "";
S.dcgNew = "";
S.dKeep = {};
S.histOpen = null;
S.hEdit = null;
S.hDel = null;
S.gmOpen = {};
S.gmEdit = null;
S.gmForm = null;
S.payKeep = null;
S.dsrcOn = false;
S.dsrcFa = void 0;
S.dform = { w: "me" };
S.dOpenId = null;
S.dAddOpen = false;
S.payOpen = null;
S.dmsg = "";
S.delDebt = null;
S.gmCardOpen = null;
S.inOpen = false;
S.wlDel = null;
S.shAttached = false;
S.shOwn = null;
S.shLast = /* @__PURE__ */ new Map();
S.shBusy = false;
S.shAgain = false;
S.shOpen = null;
S.shMsg = "";
S.inShares = [];
S.inState = "";
S.inAt = 0;
S.ownAt = 0;
S.codeSt = /* @__PURE__ */ new Map();
S.memOwn = [];
S.shCodeMsg = "";
S.wst = { del: false, rst: false, undo: false };
S.wmsg = "";
S.fmsg = "";
S.fed = 0;
S.fdel = 0;
S.ftype = "bank";
S.delId = null;
S.edId = null;
S.edErr = "";
S.rowOpen = null;
S.pendEd = null;
S.salEd = false;
S.salEdFa = 0;
S.slmsg = "";
S.rtab = "moves";
S.lq = "";
S.lc = "all";
S.lfOpen = false;
S.lfRows = [];
S.confirmImp = false;
S.setMsg = "";
S.rcCat = "bills";
S.adel = { s: 0, msg: "", busy: false };
S.fastMsg = false;
S.admQ = "";
S.admSec = "";
S.admLQ = "";
S.ntLast = 0;
S.hdepth = 0;
S.skipPop = 0;
S.wlOpen = false;
S.catOpen = null;
S.acctOpen = false;
S.bootT = null;
S.bootFails = 0;
S.autoAsk = false;
const EMPTY$1 = () => ({ inc: 0, gn: "", gt: 0, np: 50, sp: 20, e: [], nx: 1, bg: {}, sbg: {}, rc: [], gl: [], qk: [], db: [], gm: [], wl: [], bk: {}, sc: [], cc: [], ic: [], ro: true, th: "auto", num: "en", adU: 0, adF: null, fa: [{ i: 1, n: "كاش", t: "cash", b: 0 }], tf: [], fl: 0, fi: 0, sal: null, salm: {}, lt: 0, ltSeen: 0, ltc: "" });
const GSRC = "getdaleelak.com";
try {
  const gs = document.createElement("style");
  gs.textContent = ".gsk .skl{display:block;height:11px;border-radius:6px;background:var(--line,#e6e1d8);opacity:.7;animation:gsh 1.1s ease-in-out infinite}.gsk .skl2{width:70%;margin-top:5px}.gsk .skl3{width:56px;height:15px}@keyframes gsh{0%,100%{opacity:.35}50%{opacity:.8}}";
  document.head.appendChild(gs);
} catch (e) {
}
const GK = [24, 21, 18];
const gFmt = (n) => Math.round(n).toLocaleString("en-US") + " ج";
function goldGrams() {
  try {
    return JSON.parse(localStorage.getItem("fulusi_gg") || "{}");
  } catch (e) {
    return {};
  }
}
const cairoT = (iso) => {
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleTimeString("ar-EG-u-nu-latn", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit" });
};
function zakatCalc(goldP) {
  const g = goldGrams(), kind = localStorage.getItem("fulusi_gk") || "save";
  if (!goldP) return '<p class="sub">استنى الأسعار تتحمل.</p>';
  let eq = 0, val = 0;
  GK.forEach((k) => {
    const w = num(g[k] || "");
    eq += w * k / 21;
    val += w * goldP.p[k].b;
  });
  if (!eq) return '<p class="sub" style="font-size:13px">اكتب وزن دهبك بالجرام (اللي تعرفه بس) وهتشوف قيمته وتقدير الزكاة.</p>';
  const ok = eq >= 85;
  const res = kind === "wear" ? "دهب للبس والزينة: على المختار للفتوى عند دار الإفتاء <b>مفيش زكاة</b> فيه حتى لو وصل النصاب. لو نيتك ادخار أو تجارة غيّر الاختيار فوق." : ok ? `تقدير: لو الدهب ادخار أو تجارة وعدّى عليه <b>سنة هجرية كاملة</b> وهو فوق النصاب، الزكاة حوالي <b>${gFmt(val * 0.025)}</b> (٢٫٥٪ من قيمته بسعر النهارده).` : `تقدير: دهبك أقل من النصاب بحوالي ${(85 - eq).toFixed(1)} جرام عيار 21، فمفيش زكاة بالحساب ده.`;
  return `<div class="card"><div><b>قيمة دهبك لو بعته (تقريبي):</b> ${gFmt(val)}</div><small class="sub">يعادل ${eq.toFixed(1)} جرام عيار 21 · النصاب عند دار الإفتاء 85 جرام عيار 21${eq >= 85 ? " (وصلت له)" : ""}</small>
  <p style="margin:10px 0 0">${res}</p></div>
  <p class="sub" style="font-size:13px">ده تقدير حسابي مش فتوى لحالتك. الشرط: نصاب 85 جرام عيار 21 + مرور سنة هجرية كاملة، والنية (ادخار/تجارة أو زينة) هي اللي بتفرّق. المصدر: <a href="https://www.dar-alifta.org/ar/fatwa/details/20631" target="_blank" rel="noopener">فتوى دار الإفتاء المصرية رقم 20631 (أبريل 2024)</a>. الأفضل تسأل دار الإفتاء أو عالم موثوق لو الحالة مش واضحة.</p>`;
}
const goldWhen = (goldP) => {
  if (!goldP) return "";
  const ag = Math.max(0, Math.round((Date.now() - goldP.t) / 6e4));
  const t = goldP.at ? cairoT(goldP.at) : cairoT(new Date(goldP.t).toISOString());
  return (t ? t + " · " : "") + (ag < 1 ? "دلوقتي" : "من " + ag + " دقيقة");
};
function goldPricesHtml(goldP, goldErr, goldBusy) {
  const rows = goldP ? GK.map((k) => `<div class="row"><div><b>عيار ${k}</b><small>بيشتروه منك ${gFmt(goldP.p[k].b)} · بتشتريه ${gFmt(goldP.p[k].s)}</small><small class="gsrc">المصدر: ${esc(GSRC)} · آخر تحديث ${esc(goldWhen(goldP))}</small></div><b>${gFmt(goldP.p[k].s)}</b></div>`).join("") : GK.map((k) => `<div class="row gsk"><div><b>عيار ${k}</b><small class="skl"></small><small class="skl skl2"></small></div><b class="skl skl3"></b></div>`).join("");
  const ag = goldP ? Math.max(0, Math.round((Date.now() - goldP.t) / 6e4)) : 0;
  const src = goldP && goldP.at ? "وقت بيانات المصدر: " + cairoT(goldP.at) + " · " : "";
  const note = goldErr ? goldP ? "مقدرتش أحدّث (النت أو المصدر). " + src + "آخر فحص نجح من " + ag + " دقيقة." : "مقدرتش أحمّل الأسعار دلوقتي. جرّب تاني بعدين." : goldBusy ? goldP ? "بيحدّث..." : "بجيب الأسعار من المصدر، ثواني..." : goldP ? src + "آخر فحص من التطبيق " + (ag < 1 ? "دلوقتي" : "من " + ag + " دقيقة") + " (بيفحص كل 5 دقايق وانت فاتح الصفحة دي)" : "";
  return `${rows}<p class="sub" style="font-size:13px">${note}${note ? " · " : ""}متوسط ${goldP ? goldP.p[24].n : 4} تجار في مصر، والسعر بدون مصنعية.</p>`;
}
const DCSS = '<style>.dcgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 12px}.dcgrid .mdcat{min-height:46px;padding:8px 12px;border-radius:12px;font-size:14px}.dcgrid .mdcat .ic{width:18px;height:18px;flex:none}.dcgrid .mdcat span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dtags{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}.dtag{display:inline-flex;align-items:center;gap:5px;font-size:13px;line-height:1.4;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--teal) 13%,transparent);color:var(--ink2)}.dtag .ic{width:14px;height:14px;color:var(--teal)}.dtag.w{background:transparent;border:1px solid var(--bd)}.dcs{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px;margin:0 -2px;scrollbar-width:none}.dcs::-webkit-scrollbar{display:none}.dcs .chip{display:flex;align-items:center;gap:6px;flex:none;min-height:0;padding:8px 13px;border-radius:999px;font-size:13px}.dcs .chip .ic{width:16px;height:16px;color:var(--teal)}.dcs .chip.on .ic{color:#fff}.dcard{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin:10px 0}.dcard .dtop2{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;cursor:pointer}.dcard .dtop2 b{font-size:17px}.dcard .drem{text-align:end;font-weight:700}.dcard .drem small{display:block;color:var(--ink2);font-weight:400;font-size:13px}.dnext{display:flex;align-items:center;gap:6px;font-size:13px;margin-top:10px;color:var(--ink2)}.dnext .ic{width:16px;height:16px}.dnext.warn{color:var(--red);font-weight:600}.dpay{display:block;width:100%;margin-top:12px;border:0;border-radius:12px;background:var(--btn);color:var(--btnt);padding:12px;font:inherit;font-weight:700;cursor:pointer}.dback{background:none;border:0;color:var(--ink2);font:inherit;padding:4px 0;cursor:pointer}.dbig{font-size:34px;font-weight:800;margin:4px 0}.dsec{margin:18px 0 6px;font-weight:700}.tl{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:2px 14px}.tl .it{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 0;border-bottom:1px solid var(--line)}.tl .it:last-child{border:0}.tl .it small{display:block;color:var(--ink2)}.tl .dot{width:9px;height:9px;border-radius:50%;background:var(--teal);display:inline-block;margin-inline-end:8px}.tl .it .btn{min-height:36px;padding:4px 12px;font-size:13px}.tl .card.edit{margin:10px 0}.dtyseg{display:flex;gap:6px;margin:6px 0 12px;flex-wrap:wrap}.dtyseg .chip{flex:1;min-width:0;padding:8px 6px;font-size:13px;text-align:center}.tcs{display:flex;flex-direction:column;gap:8px;margin:6px 0 12px}.tc{display:block;width:100%;text-align:start;border:1px solid var(--bd);border-radius:14px;padding:12px 14px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer}.tc.on{border-color:var(--teal);background:var(--tealbg)}.tc b{display:block}.tc small{color:var(--ink2)}.dsheet input{height:50px!important;min-height:0!important;padding:0 14px!important;font-size:20px;margin:6px 0 10px}.dsheet .chips{display:flex;gap:8px;margin:0 0 10px}.dsheet .chip{flex:1;min-height:0!important;height:40px!important;padding:0 6px!important;font-size:13px!important;border-radius:12px}.dsheet .dtg{margin:4px 0 12px}.dsheet h3{margin:0 0 8px;font-size:17px}.dsheet .btn{min-height:0;height:46px;padding:0 22px}.crow{padding:12px;margin:8px 0;cursor:pointer}.crow .dtop2 b{font-size:15px;display:flex;align-items:center;gap:8px}.cic{width:30px;height:30px;border-radius:10px;background:rgba(115,168,154,.18);display:grid;place-items:center;flex:none}.cic svg{width:18px;height:18px}.crow .drem{font-size:16px}.crow .hb{margin-top:8px}.csum{display:flex;justify-content:space-between;margin:2px 0 8px;color:var(--ink2);font-size:13px}.dsheet .row{padding:8px 0}.dsb{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:60}.dsheet{position:fixed;inset-inline:0;bottom:0;z-index:61;background:var(--card);border-radius:22px 22px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.2);padding:16px 16px calc(18px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;max-height:90vh;overflow-y:auto}.dsheet h3{margin:0 0 8px;font-size:16px}.dsheet #pa{font-size:34px;font-weight:800;text-align:center;padding:10px}.dsheet .chips{margin:8px 0 0}.dsheet .chips .chip{flex:1;text-align:center;padding:8px 4px;font-size:13px}.achips{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 14px;width:100%}.achips .chip{flex:0 0 auto;white-space:nowrap;padding:7px 10px;font-size:12.5px;line-height:1.25;text-align:center}.dtg{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0;padding:10px 12px;border:1px dashed var(--bd);border-radius:12px;font-size:13px;width:100%;background:none;color:var(--ink);font-family:inherit;cursor:pointer;text-align:start}.dsw{flex:none;width:42px;height:24px;border-radius:12px;background:var(--bd);position:relative}.dsw:after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:inset .15s}.dtg.on .dsw{background:var(--teal)}.dtg.on .dsw:after{inset-inline-start:21px}</style>';
const shSel = () => {
  const b = document.querySelector("[data-shv].on");
  return b ? b.dataset.shv === "1" : isShV();
};
function debtsView() {
  const me = S.store.db.filter((x) => x.w === "me"), th = S.store.db.filter((x) => x.w === "them");
  const sum = (a) => a.reduce((t, x) => t + debtRem(x), 0);
  const tagsOf = (x) => `<div class="dtags"><span class="dtag w">${x.w === "me" ? "عليك" : "ليك"}</span><span class="dtag w">${x.ty === "open" ? "مفتوح" : x.ty === "lump" ? "مبلغ واحد" : "أقساط"}</span>${x.cg ? `<span class="dtag">${ic(x.cg)}${esc(dcatL(x.cg))}</span>` : ""}</div>`;
  const barOf = (x) => {
    const pd = debtPaid(x), p = Math.min(100, pd / x.t * 100);
    return `<div class="hb"><div class="b"><i style="width:${Math.max(2, p)}%;background:${x.w === "me" ? "#d33a45" : "#73a89a"}"></i></div><div class="t"><span>${x.w === "me" ? "اتدفع" : "اتسدد"} ${fmt(pd)} من ${fmt(x.t)}</span><span>${Math.round(p)}٪</span></div></div>`;
  };
  const nextOf = (x) => {
    const n = nextLine(x);
    return n.t ? `<div class="dnext ${n.w ? "warn" : ""}">${ic("clock")}<span>${esc(n.t)}</span></div>` : "";
  };
  const payBtn = (x) => debtRem(x) > 0 ? `<button class="dpay" data-pay="${x.i}" type="button">${x.w === "me" ? "سجّل دفعة" : "سجّل استلام"}</button>` : "";
  const badge = '<i style="font-style:normal;font-size:13px;padding:1px 6px;border-radius:8px;background:rgba(115,168,154,.18);color:#4d7f72;margin-inline-start:6px;vertical-align:middle">مشترك</i>';
  const card = (x) => {
    const rem = debtRem(x), done = rem === 0;
    return `<div class="dcard"><div class="dtop2" data-dtog="${x.i}" role="button" tabindex="0"><b>${esc(x.p)}${x.sh ? badge : ""}</b><div class="drem ${x.w === "me" ? "bad" : "ok"}">${done ? "تم السداد ✓" : fmt(rem)}${done ? "" : "<small>باقي</small>"}</div></div>${tagsOf(x)}${x.n ? `<small class="sub">${esc(x.n)}</small>` : ""}${barOf(x)}${nextOf(x)}${payBtn(x)}</div>`;
  };
  const detail = (x) => {
    const rem = debtRem(x), done = rem === 0;
    return `<section><button class="dback" data-dback="1" type="button">‹ الديون</button><h2 style="margin:4px 0">${esc(x.p)}${x.sh ? badge : ""}</h2>${tagsOf(x)}${x.n ? `<small class="sub">${esc(x.n)}</small>` : ""}
    <div class="dbig ${x.w === "me" ? "bad" : "ok"}">${done ? "تم السداد ✓" : fmt(rem)}</div>${barOf(x)}${nextOf(x)}${payBtn(x)}</section>
    <section><div class="dsec">${x.w === "me" ? "الدفعات" : "الاستلامات"} (${x.py.length})</div>${histHtml(x)}</section>
    <section><div class="dsec">تعديل الدين</div><small class="sub">التصنيف</small>${dcPick(x.i, x.cg)}<small class="sub">نوع الدين</small><div class="dtyseg">${DTYPES.map((c) => `<button type="button" class="chip ${(x.ty || "") === c[0] ? "on" : ""}" data-dtyb="${c[0]}" data-dtyi="${x.i}">${c[1]}</button>`).join("")}</div>
    ${x.ty === "lump" ? `<label for="dld${x.i}">ميعاد السداد</label><input id="dld${x.i}" type="text" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="10" placeholder="يوم/شهر/سنة" data-dld="${x.i}" value="${esc(dfld(x.ld || ""))}">` : ""}
    <div class="srow2" style="margin-top:12px"><button class="btn ghost" data-dsh="${x.i}" type="button">${S.shOpen === "db:" + x.i ? "اقفل المشاركة" : "مشاركة"}</button><button class="btn ghost" data-ddel="${x.i}" type="button">${S.delDebt === x.i ? "تأكيد الحذف" : "حذف"}</button></div>${S.shOpen === "db:" + x.i ? shBox("db", x) : ""}</section>`;
  };
  const sheetOf = (x) => {
    const on0 = !x.ty;
    const mo = x.mo ? Math.min(x.mo, debtRem(x)) : 0, rem = debtRem(x);
    const t1 = /* @__PURE__ */ new Date(TODAY + "T12:00:00");
    t1.setDate(t1.getDate() - 1);
    const Y = t1.getFullYear() + "-" + String(t1.getMonth() + 1).padStart(2, "0") + "-" + String(t1.getDate()).padStart(2, "0");
    const catn = x.w === "me" ? catOk(x.cg) ? dcatL(x.cg) : "أخرى" : "دخل";
    return `<div class="dsb" id="psb"></div><div class="dsheet" role="dialog">${XH((x.w === "me" ? "تسجيل دفعة" : "تسجيل استلام") + " · " + x.p)}
    <label for="pa" class="sub" style="margin:0">${x.w === "me" ? "المبلغ اللي دفعته" : "المبلغ اللي استلمته"} (باقي ${fmt(rem)})</label><input id="pa" type="text" inputmode="decimal" value="${S.payKeep && S.payKeep.a !== void 0 ? esc(S.payKeep.a) : mo || (x.ty === "open" ? "" : rem)}">
    <div class="chips" data-chips="pq">${mo && mo < rem ? `<button type="button" class="chip" data-pq="${mo}">القسط ${fmt(mo)}</button>` : ""}${rem > 1 ? `<button type="button" class="chip" data-pq="${Math.round(rem / 2)}">النص ${fmt(Math.round(rem / 2))}</button>` : ""}<button type="button" class="chip" data-pq="${rem}">الباقي كله ${fmt(rem)}</button></div>
    <div class="chips" data-chips="pdc"><button type="button" class="chip on" data-pdc="${TODAY}">النهارده</button><button type="button" class="chip" data-pdc="${Y}">امبارح</button><button type="button" class="chip" data-pdc="other">تاريخ تاني</button></div>
    <input id="pdt" type="text" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="10" placeholder="يوم/شهر/سنة" value="${esc(dfld(TODAY))}" hidden style="margin-top:8px">
    <button type="button" class="dtg ${(S.payKeep && S.payKeep.log !== void 0 ? S.payKeep.log : on0) ? "on" : ""}" id="plog"><span>${x.w === "me" ? "سجّلها كمصروف في تصنيف: " : "سجّلها كدخل"}${x.w === "me" ? "<b>" + esc(catn) + "</b>" : ""}</span><span class="dsw"></span></button>
    <div class="subhead"><b>${x.w === "me" ? "دفعت منين؟" : "استلمتها فين؟"}</b><small>لو سجّلتها كحركة</small></div><div data-chips="pfa">${srcPick(S.payKeep && S.payKeep.fa !== void 0 ? S.payKeep.fa : defSrc(), "data-pfa", "pay")}</div><div id="pwarn"></div>
    <button class="btn" id="pgo" type="button">تأكيد</button> <button class="btn ghost" id="pno" type="button">إلغاء</button></div>`;
  };
  const side = S.dform.w === "me" ? me : th;
  dcats().concat(DLEG).map((c) => [c[0], c[1], side.filter((x) => x.cg === c[0]).reduce((t, x) => t + debtRem(x), 0), side.filter((x) => x.cg === c[0]).length]).filter((c) => c[3] > 0);
  const nocg = side.filter((x) => !x.cg);
  const cgUse = dcats().concat(DLEG).filter((c) => side.some((x) => x.cg === c[0]));
  const cgBox = cgUse.length ? `<div class="dcs"><button type="button" class="chip ${!S.dcgf ? "on" : ""}" data-dsf="">الكل</button>${cgUse.map((c) => `<button type="button" class="chip ${S.dcgf === c[0] ? "on" : ""}" data-dsf="${c[0]}">${ic(c[0])}${esc(c[1])}</button>`).join("")}</div>${nocg.length ? `<small class="sub">${nocg.length} من غير تصنيف · افتح الدين واختار تصنيفه</small>` : ""}` : "";
  const list = side.filter((x) => !S.dcgf || x.cg === S.dcgf).map(card).join("");
  const empty = `<div class="warn"><b>${S.dform.w === "me" ? "مفيش ديون عليك" : "مفيش فلوس ليك عند حد"}</b><br>ضيف ${S.dform.w === "me" ? "دين أو قسط" : "حاجة حد مديونها لك"} من فوق.</div>`;
  const dx = S.dOpenId !== null && S.dform.w !== "gm" ? S.store.db.find((y) => y.i === S.dOpenId) : null;
  if (dx && dx.w !== S.dform.w) S.dform.w = dx.w;
  if (S.dOpenId !== null && !dx && S.dform.w !== "gm") S.dOpenId = null;
  const px = S.payOpen !== null ? S.store.db.find((y) => y.i === S.payOpen) : null;
  if (dx) S.histOpen = dx.i;
  shell(`${DCSS}${dx ? detail(dx) : `<section><p class="eyebrow">اللي عليك واللي ليك</p><h2>الديون</h2>
  <div class="facts"><div><span>باقي عليك</span><b class="bad">${fmt(sum(me))}</b></div><div><span>باقي ليك</span><b class="ok">${fmt(sum(th))}</b></div></div></section>
  <section class="dtop">${chipsHtml("dw", [["me", "عليّ"], ["them", "ليّا"], ["gm", "الجمعيات"]], S.dform.w)}<button class="btn" id="dtogadd" type="button">${S.dAddOpen ? "اقفل الإضافة" : "+ إضافة " + (S.dform.w === "gm" ? "جمعية" : "دين أو قسط")}</button></section>
  ${S.dAddOpen ? S.dform.w === "gm" ? gmAddForm() : `<div id="dform"><section>${FXH("إضافة دين أو قسط")}${dformFields()}</section></div>` : ""}
  ${S.dform.w === "gm" ? "" : cgBox}
  ${S.dform.w === "gm" ? gmCards() : list || empty}
  <section><div class="t2" data-intog="1" role="button" tabindex="0"><b>اللي متشارك معاك</b><span class="${S.inShares.length ? "ok" : "sub"}">${S.inShares.length ? S.inShares.length + " حاجة · افتح" : "عندك كود؟"}</span></div><small class="sub">${S.inOpen ? "اقفل" : "دخل بكود حد شاركه معاك، أو ابعت كود من أي بند فوق."}</small></section>
  ${S.inOpen ? inSharesHtml() : ""}`}${px ? sheetOf(px) : ""}`);
  bindGm();
  bindShare();
  loadInShares(false);
  loadOwnShareData(false);
  document.querySelectorAll("[data-shv]").forEach((b) => b.onclick = () => {
    document.querySelectorAll("[data-shv]").forEach((x) => x.classList.toggle("on", x === b));
  });
  document.querySelectorAll("[data-gtog]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.gtog;
    S.gmCardOpen = S.gmCardOpen === id ? null : id;
    render();
  });
  document.querySelectorAll("[data-dsh]").forEach((b) => b.onclick = () => {
    const k = "db:" + b.dataset.dsh;
    S.shOpen = S.shOpen === k ? null : k;
    S.shMsg = "";
    render();
    if (S.shOpen === k) {
      const it = shItem(k);
      if (it && !(it.cd && it.cd.c)) shMakeCode(k, true);
    }
  });
  document.querySelectorAll("[data-gsh]").forEach((b) => b.onclick = () => {
    const k = "gm:" + b.dataset.gsh;
    S.shOpen = S.shOpen === k ? null : k;
    S.shMsg = "";
    render();
    if (S.shOpen === k) {
      const it = shItem(k);
      if (it && !(it.cd && it.cd.c)) shMakeCode(k, true);
    }
  });
  document.querySelectorAll("[data-intog]").forEach((b) => b.onclick = () => {
    S.inOpen = !S.inOpen;
    S.shCodeMsg = "";
    render();
  });
  document.querySelectorAll("[data-chips=dw] .chip").forEach((b) => b.onclick = () => {
    S.dform.w = b.dataset.v;
    S.dmsg = "";
    render();
  });
  const dtg = $("#dtogadd");
  if (dtg) dtg.onclick = () => {
    S.dAddOpen = !S.dAddOpen;
    S.dmsg = "";
    render();
    if (S.dAddOpen) setTimeout(() => {
      const f = $("#dp");
      if (f) f.scrollIntoView({ block: "center" });
    }, 60);
  };
  document.querySelectorAll("[data-dtog]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.dtog;
    if (S.dOpenId === id) {
      S.dOpenId = null;
      S.payOpen = null;
      S.histOpen = null;
      S.delDebt = null;
    } else S.dOpenId = id;
    render();
    window.scrollTo(0, 0);
  });
  document.querySelectorAll("[data-dback]").forEach((b) => b.onclick = () => {
    S.dOpenId = null;
    S.payOpen = null;
    S.histOpen = null;
    S.delDebt = null;
    S.hEdit = null;
    S.hDel = null;
    render();
    window.scrollTo(0, 0);
  });
  document.querySelectorAll("[data-pq]").forEach((b) => b.onclick = () => {
    $("#pa").value = b.dataset.pq;
    document.querySelectorAll("[data-pq]").forEach((x) => x.classList.toggle("on", x === b));
  });
  document.querySelectorAll("[data-pdc]").forEach((b) => b.onclick = () => {
    const v = b.dataset.pdc;
    document.querySelectorAll("[data-pdc]").forEach((x) => x.classList.toggle("on", x === b));
    const di = $("#pdt");
    if (v === "other") {
      di.hidden = false;
      try {
        di.focus();
      } catch (e) {
      }
    } else {
      di.hidden = true;
      di.value = v;
    }
  });
  const psb = $("#psb");
  if (psb) psb.onclick = () => {
    S.payOpen = null;
    S.payKeep = null;
    S.qsAdd = null;
    render();
  };
  document.querySelectorAll("[data-pay]").forEach((b) => b.onclick = () => {
    S.payOpen = +b.dataset.pay;
    S.payKeep = null;
    S.qsAdd = null;
    render();
  });
  document.querySelectorAll("[data-ddel]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.ddel;
    if (S.delDebt === id) {
      S.delDebt = null;
      S.dOpenId = null;
      save({ ...S.store, db: S.store.db.filter((x) => x.i !== id) });
    } else {
      S.delDebt = id;
      render();
    }
  });
  document.querySelectorAll("[data-hist]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.hist;
    S.histOpen = S.histOpen === id ? null : id;
    S.hEdit = null;
    S.hDel = null;
    render();
  });
  document.querySelectorAll("[data-hedit]").forEach((b) => b.onclick = () => {
    S.hEdit = b.dataset.hedit;
    S.hDel = null;
    render();
  });
  document.querySelectorAll("[data-hno]").forEach((b) => b.onclick = () => {
    S.hEdit = null;
    render();
  });
  document.querySelectorAll("[data-hdel]").forEach((b) => b.onclick = () => {
    const [di, k] = b.dataset.hdel.split("_").map(Number), key = b.dataset.hdel;
    if (S.hDel !== key) {
      S.hDel = key;
      S.hEdit = null;
      render();
      return;
    }
    const x = S.store.db.find((y) => y.i === di);
    if (!x || !x.py[k]) return;
    const lk = payLink(x, x.py[k]);
    S.store.db.map((y) => y.i === di ? { ...y, py: y.py.filter((_, j) => j !== k) } : y);
    const e = lk ? S.store.e.filter((en) => en.i !== lk.i) : S.store.e;
    S.hDel = null;
    toast("اتراجعت الدفعة ✓");
    save({ ...S.store, db: S.db, e });
  });
  document.querySelectorAll("[data-hsave]").forEach((b) => b.onclick = () => {
    const [di, k] = b.dataset.hsave.split("_").map(Number), x = S.store.db.find((y) => y.i === di);
    if (!x || !x.py[k]) return;
    const a = num($("#hea").value);
    let dt = $("#hed").value;
    if (!a) {
      $("#hmsg").textContent = "اكتب مبلغ صحيح.";
      return;
    }
    if (!dparse(dt) || dt > TODAY) {
      $("#hmsg").textContent = "اختار تاريخ لحد النهارده.";
      return;
    }
    const others = x.py.reduce((t, p, j) => j === k ? t : t + p.a, 0);
    if (others + a > x.t) {
      $("#hmsg").textContent = "المجموع هيعدّي إجمالي الدين (" + fmt(x.t) + "). أقصى مبلغ " + fmt(x.t - others) + ".";
      return;
    }
    const old = x.py[k], lk = payLink(x, old), np = { ...old, m: dt.slice(0, 7), d: parseInt(dt.slice(8), 10), a };
    if (lk) np.e = lk.i;
    S.store.db.map((y) => y.i === di ? { ...y, py: y.py.map((p, j) => j === k ? np : p) } : y);
    const e = lk ? S.store.e.map((en) => en.i === lk.i ? { ...en, a, m: np.m, d: np.d } : en) : S.store.e;
    S.hEdit = null;
    toast("اتعدلت الدفعة ✓");
    save({ ...S.store, db: S.db, e });
  });
  const lg = $("#plog");
  if (lg) lg.onclick = () => lg.classList.toggle("on");
  const pcur = () => {
    const pb = document.querySelector("[data-pfa].on");
    return pb ? +pb.dataset.pfa : 0;
  };
  const pwarn = () => {
    const w = $("#pwarn"), x = S.store.db.find((y) => y.i === S.payOpen);
    if (!w || !x) return;
    const l = $("#plog");
    w.innerHTML = x.w === "me" && l && l.classList.contains("on") ? srcWarn(pcur(), Math.min(num($("#pa").value) || 0, debtRem(x)) || 0) : "";
  };
  const pkeep = () => {
    S.payKeep = { a: $("#pa").value, log: $("#plog").classList.contains("on"), fa: pcur() };
  };
  document.querySelectorAll("[data-pfa]").forEach((b) => b.onclick = () => {
    const was = b.classList.contains("on");
    document.querySelectorAll("[data-pfa]").forEach((o) => o.classList.remove("on"));
    if (!was) {
      b.classList.add("on");
      const l0 = $("#plog");
      if (l0) l0.classList.add("on");
    }
    pwarn();
  });
  document.querySelectorAll("[data-qsadd]").forEach((b) => b.onclick = () => {
    pkeep();
    S.qsAdd = "pay";
    render();
    setTimeout(() => {
      const q = $("#qsn");
      if (q) q.focus();
    }, 50);
  });
  if ($("#qsno")) $("#qsno").onclick = () => {
    pkeep();
    S.qsAdd = null;
    render();
  };
  if ($("#qsok")) $("#qsok").onclick = () => {
    pkeep();
    const f = qsCreate();
    if (!f) return;
    S.payKeep.fa = f.i;
    S.qsAdd = null;
    save({ ...S.store, fa: [...S.store.fa, f] });
  };
  if ($("#pa")) $("#pa").addEventListener("input", pwarn);
  if (lg) lg.addEventListener("click", pwarn);
  pwarn();
  const no = $("#pno");
  if (no) no.onclick = () => {
    S.payOpen = null;
    S.payKeep = null;
    S.qsAdd = null;
    render();
  };
  const go = $("#pgo");
  if (go) go.onclick = () => {
    const a = num($("#pa").value);
    if (!a) return;
    const x = S.store.db.find((y) => y.i === S.payOpen);
    if (!x) return;
    const amt = Math.min(a, debtRem(x)) || a, logIt = lg.classList.contains("on");
    let pd = dpld($("#pdt").value) || TODAY;
    if (pd > TODAY) pd = TODAY;
    const pm = pd.slice(0, 7), pdy = parseInt(pd.slice(8), 10);
    const eid = logIt ? S.store.nx : 0, np = { m: pm, d: pdy, a: amt };
    if (eid) np.e = eid;
    S.store.db.map((y) => y.i === x.i ? { ...y, py: [...y.py, np] } : y);
    let e = S.store.e, nx = S.store.nx;
    const pfb = document.querySelector("[data-pfa].on"), pfv = pfb ? +pfb.dataset.pfa : 0;
    if (logIt) {
      const ne = { i: nx, m: pm, d: pdy, k: x.w === "me" ? "o" : "i", c: x.w === "me" ? catOk(x.cg) ? x.cg : "other" : "in", a: amt, n: ((x.w === "me" ? "قسط " : "استلام ") + x.p).slice(0, 30) };
      if (pfv && S.store.fa.some((f) => f.i === pfv)) ne.fa = pfv;
      e = [...e, ne];
      nx++;
    }
    S.payOpen = null;
    S.payKeep = null;
    S.qsAdd = null;
    toast("اتسجلت الدفعة ✓");
    save({ ...S.store, db: S.db, e, nx, fl: logIt && pfv ? pfv : S.store.fl });
  };
  document.querySelectorAll('[data-chips="dty"] [data-v]').forEach((b) => b.onclick = () => {
    const o = dFormSnap();
    Object.keys(o).forEach((k) => {
      S.dKeep[k] = o[k];
    });
    S.dty = b.dataset.v;
    render();
    dFormRestore(o);
  });
  ["dp", "dt", "dm", "dd", "dsd", "ded", "dn", "dld"].forEach((id) => {
    const el = $("#" + id);
    if (el) el.addEventListener("input", () => {
      S.dKeep[id] = el.value;
    });
  });
  document.querySelectorAll("[data-dsf]").forEach((b) => b.onclick = () => {
    S.dcgf = b.dataset.dsf === S.dcgf ? "" : b.dataset.dsf;
    render();
  });
  document.querySelectorAll("[data-dcp]").forEach((b) => b.onclick = () => {
    const v = b.dataset.dcp, id = b.dataset.dci;
    if (id === "new") {
      S.dcgNew = S.dcgNew === v ? "" : v;
      document.querySelectorAll('[data-dci="new"]').forEach((e) => e.classList.toggle("on", e.dataset.dcp === S.dcgNew));
      return;
    }
    const k = +id;
    save({ ...S.store, db: S.store.db.map((y) => {
      if (y.i !== k) return y;
      const o = { ...y };
      if (y.cg === v) delete o.cg;
      else o.cg = v;
      return o;
    }) });
  });
  document.querySelectorAll("[data-dtyb]").forEach((b) => b.onclick = () => {
    const k = +b.dataset.dtyi, v = b.dataset.dtyb;
    save({ ...S.store, db: S.store.db.map((y) => {
      if (y.i !== k) return y;
      const o = { ...y };
      if (v) o.ty = v;
      else delete o.ty;
      if (v !== "lump") delete o.ld;
      return o;
    }) });
  });
  document.querySelectorAll("[data-dld]").forEach((inp) => inp.onchange = () => {
    const id = +inp.dataset.dld, v = dpld(inp.value) || "";
    save({ ...S.store, db: S.store.db.map((y) => y.i === id ? { ...y, ld: dparse(v) ? v : "" } : y) });
  });
  const dprev = () => {
    const el = $("#dprev");
    if (!el) return;
    const V = (id) => {
      const x = $("#" + id);
      return x ? x.value : "";
    };
    const pl = dplan(V("dsd"), V("ded")), t = num(V("dt"));
    const sdv = V("dsd"), edv = V("ded"), mo1 = num(V("dm"));
    if (!sdv && mo1 && t) {
      el.textContent = "اكتب تاريخ أول قسط عشان نحسب تاريخ النهاية لوحده.";
      return;
    }
    if (sdv && !edv && mo1 && t) {
      const ae = autoEnd(sdv, t, mo1);
      if (!ae) {
        el.textContent = "";
        return;
      }
      const p2 = dplan(sdv, ae.ed);
      el.textContent = ae.n + " قسط · آخر قسط يوم " + dlab(ae.ed) + (ae.small ? " (قيمته " + fmt(ae.last) + ")" : "") + (p2.el > 0 ? " · عدّى " + p2.el + " وفاضل " + p2.left + " · الباقي " + fmt(Math.max(0, t - mo1 * p2.el)) : " · لسه ما بدأش");
      return;
    }
    if (!sdv || !edv) {
      el.textContent = "";
      return;
    }
    if (!pl) {
      el.textContent = "تاريخ النهاية لازم يكون بعد البداية.";
      return;
    }
    const mo = mo1 || (t ? Math.ceil(t / pl.n) : 0);
    el.textContent = "المدة " + pl.n + " شهر" + (mo ? " · القسط " + fmt(mo) : "") + (pl.el > 0 ? " · عدّى " + pl.el + " وفاضل " + pl.left + (mo ? " · الباقي " + fmt(Math.max(0, t - mo * pl.el)) : "") : " · لسه ما بدأش");
  };
  if (S.dform.w !== "gm" && $("#dadd")) {
    ["dsd", "ded", "dt", "dm"].forEach((id) => $("#" + id).addEventListener("input", dprev));
    const DKEEP = ["dp", "dt", "dn", "dm", "dd", "dsd", "ded", "dld"];
    const dsnap = () => {
      const o = {};
      DKEEP.forEach((id) => {
        if ($("#" + id)) o[id] = $("#" + id).value;
      });
      return o;
    };
    const drest = (o) => {
      DKEEP.forEach((id) => {
        if ($("#" + id) && o[id] !== void 0) $("#" + id).value = o[id];
      });
      try {
        dprev();
      } catch (e) {
      }
    };
    if ($("#dsrct")) $("#dsrct").onclick = () => {
      const o = dsnap();
      S.dsrcOn = !S.dsrcOn;
      if (!S.dsrcOn) S.qsAdd = null;
      render();
      drest(o);
    };
    document.querySelectorAll("[data-dsrc]").forEach((b) => b.onclick = () => {
      const o = dsnap(), v = +b.dataset.dsrc, cur = S.dsrcFa === void 0 ? defSrc() : S.dsrcFa;
      S.dsrcFa = cur === v ? 0 : v;
      render();
      drest(o);
    });
    document.querySelectorAll("[data-qsadd]").forEach((b) => {
      if (b.dataset.qsadd === "dbt") b.onclick = () => {
        const o = dsnap();
        S.qsAdd = "dbt";
        render();
        drest(o);
        setTimeout(() => {
          const q = $("#qsn");
          if (q) q.focus();
        }, 50);
      };
    });
    if ($("#dsrct") && $("#qsno")) $("#qsno").onclick = () => {
      const o = dsnap();
      S.qsAdd = null;
      render();
      drest(o);
    };
    if ($("#dsrct") && $("#qsok")) $("#qsok").onclick = () => {
      const o = dsnap(), f = qsCreate();
      if (!f) return;
      S.dsrcFa = f.i;
      S.qsAdd = null;
      save({ ...S.store, fa: [...S.store.fa, f] });
      drest(o);
    };
    const dsrcPatch = (p, t) => {
      if (!S.dsrcOn) return {};
      const fs = S.dsrcFa === void 0 ? defSrc() : S.dsrcFa;
      const ne = { i: S.store.nx, m: S.THIS, d: S.now.getDate(), k: S.dform.w === "me" ? "i" : "o", c: S.dform.w === "me" ? "in" : "other", a: t, n: ((S.dform.w === "me" ? "اقتراض " : "سلفة ") + p).slice(0, 30) };
      if (fs && S.store.fa.some((f) => f.i === fs)) ne.fa = fs;
      S.dsrcOn = false;
      S.dsrcFa = void 0;
      S.qsAdd = null;
      return { e: [...S.store.e, ne], nx: S.store.nx + 1, fl: ne.fa || S.store.fl };
    };
    const dpast = $("#dpast");
    dpast.onclick = () => dpast.classList.toggle("on");
    $("#dadd").onclick = () => {
      if (subOn() && pfOn("debts") && !featOk("debts") && S.store.db.length >= Math.max(1, +S.cfg.dfree || 5)) {
        toast("وصلت لحد الديون في النسخة المجانية (" + Math.max(1, +S.cfg.dfree || 5) + ") — افتحها بإعلان أو اشترك");
        openPro();
        return;
      }
      const p = $("#dp").value.trim().slice(0, 30), t = num($("#dt").value), mo0 = num($("#dm").value), ddv = $("#dd").value.trim(), sd = $("#dsd").value;
      let ed = $("#ded").value;
      let dd = ddv ? parseInt(digits(ddv), 10) : 0;
      if (S.dty && (!p || !t)) {
        $("#dmsg").textContent = "اكتب الاسم والمبلغ الكلي.";
        return;
      }
      if (S.dty) {
        const ldv = S.dty === "lump" && $("#dld") ? $("#dld").value : "";
        S.dmsg = "";
        S.dAddOpen = false;
        toast("اتضاف ✓");
        const cgv = S.dcgNew;
        save({ ...S.store, db: [...S.store.db, { i: nid(S.store.db), w: S.dform.w, p, t, mo: 0, dd: 0, n: $("#dn").value.trim().slice(0, 40), sd: "", ed: "", ty: S.dty, ...dparse(ldv) ? { ld: ldv } : {}, ...cgv ? { cg: cgv } : {}, py: [], ...shSel() ? { sh: 1 } : {} }], ...dsrcPatch(p, t) });
        S.dty = "";
        S.dcgNew = "";
        return;
      }
      if (!p || !t) {
        $("#dmsg").textContent = "اكتب الاسم والمبلغ الكلي.";
        return;
      }
      if (ddv && !(dd >= 1 && dd <= 28)) {
        $("#dmsg").textContent = "اليوم من 1 لـ 28.";
        return;
      }
      if (sd && !ed && mo0) {
        const ae = autoEnd(sd, t, mo0);
        if (ae) ed = ae.ed;
      }
      if (sd && !ed || !sd && ed) {
        $("#dmsg").textContent = "اكتب تاريخ النهاية، أو اكتب القسط الشهري مع تاريخ أول قسط.";
        return;
      }
      const pl = sd ? dplan(sd, ed) : null;
      if (sd && !pl) {
        $("#dmsg").textContent = "تاريخ النهاية لازم يكون بعد البداية.";
        return;
      }
      let mo = mo0;
      if (pl && !mo) mo = Math.ceil(t / pl.n);
      if (pl && !dd) dd = Math.min(28, pl.a.getDate());
      let py = [];
      if (pl && pl.el > 0 && dpast.classList.contains("on") && mo > 0) {
        let left = t;
        for (let k = 0; k < pl.el && left > 0; k++) {
          const d = new Date(pl.a.getFullYear(), pl.a.getMonth() + k, 1, 12);
          const a = Math.min(mo, left);
          left -= a;
          py.push({ m: mkey(d), d: Math.min(28, pl.a.getDate()), a });
        }
      }
      const cgv2 = S.dcgNew;
      S.dmsg = "";
      S.dAddOpen = false;
      toast("اتضاف ✓");
      save({ ...S.store, db: [...S.store.db, { i: nid(S.store.db), w: S.dform.w, p, t, mo: Math.min(mo, t), dd, n: $("#dn").value.trim().slice(0, 40), sd: pl ? sd : "", ed: pl ? ed : "", ...cgv2 ? { cg: cgv2 } : {}, py, ...shSel() ? { sh: 1 } : {} }], ...dsrcPatch(p, t) });
    };
  }
}
function wlMoney() {
  const s = stats(S.THIS);
  return s.left - reservedNow();
}
function wlAvail() {
  const m = wlMoney();
  return S.store.wl.filter((x) => !x.got && x.a <= m);
}
function wlAlert() {
  const av = wlAvail();
  if (!av.length) return "";
  return `<div class="warn"><b>تقدر تشتري ${esc(av[0].n)}</b><br>معاك ${fmt(wlMoney())} بعد حجز الأقساط الجاية، وسعره ${fmt(av[0].a)}.${av.length > 1 ? " وفيه " + (av.length - 1) + " حاجة كمان في القايمة." : ""} <a href="#wish">افتح القايمة</a></div>`;
}
function wishView() {
  const m = wlMoney(), items = S.store.wl.filter((x) => !x.got).sort((a, b) => a.a - b.a), got = S.store.wl.filter((x) => x.got);
  const av = items.filter((x) => x.a <= m), tot = items.reduce((t, x) => t + x.a, 0);
  const row = (x) => {
    const can = x.a <= m, p = Math.min(100, Math.max(0, m / x.a * 100));
    return `<div class="dcard"><div class="dtop2"><b>${esc(x.n)}</b><div class="drem ${can ? "ok" : "bad"}">${fmt(x.a)}<small>${can ? "تقدر تشتريه دلوقتي ✓" : "ناقص " + fmt(x.a - Math.max(0, m))}</small></div></div>
    <div class="hb"><div class="b"><i style="width:${Math.max(2, p)}%;background:${can ? "#73a89a" : "#d33a45"}"></i></div><div class="t"><span>معاك ${fmt(Math.max(0, m))} من ${fmt(x.a)}</span><span>${Math.round(p)}٪</span></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><button class="dpay" data-wgot="${x.i}" type="button" style="margin:0">اشتريته</button><button class="btn ghost" data-wdel="${x.i}" type="button">${S.wlDel === x.i ? "تأكيد الحذف" : "حذف"}</button></div></div>`;
  };
  shell(`${DCSS}<section><p class="eyebrow">حاجات نفسك فيها</p><h2>المشتريات المؤجلة</h2>
  <div class="facts"><div><span>معاك دلوقتي</span><b class="${m > 0 ? "ok" : "bad"}">${fmt(m)}</b></div><div><span>إجمالي القايمة</span><b>${fmt(tot)}</b></div></div>
  <small class="sub">المتاح بعد حجز الثابت والأقساط الجاية.</small></section>
  ${av.length ? `<div class="warn"><b>تقدر تشتري ${av.length === 1 ? esc(av[0].n) : av.length + " حاجات"} دلوقتي</b><br>${av.slice(0, 3).map((x) => esc(x.n) + " · " + fmt(x.a)).join(" · ")}</div>` : ""}
  <button class="btn" id="wopen" type="button" style="width:100%;margin:8px 0">+ حاجة جديدة</button>
  ${items.length ? `<section>${items.map(row).join("")}</section>` : `<div class="warn"><b>القايمة فاضية</b><br>ضيف حاجة نفسك فيها وسعرها، وهنقولك إمتى تقدر تشتريها.</div>`}
  ${got.length ? `<section><p class="eyebrow">خلصت</p><h2>اشتريتها</h2>${got.map((x) => `<div class="row"><div><b>${esc(x.n)}</b><small>${x.d ? dlab(x.d) : "اتشريت"}</small></div><span class="ok">${fmt(x.a)}</span></div>`).join("")}</section>` : ""}
${S.wlOpen ? `<div class="dsb" id="wsb"></div><div class="dsheet" role="dialog">${XH("حاجة جديدة")}<label for="wn" class="sub" style="margin:0">اسم الحاجة</label><input id="wn" type="text" maxlength="40"><label for="wa" class="sub" style="margin:0">سعرها (جنيه)</label><input id="wa" type="text" inputmode="decimal"><p class="sub bad" id="wmsg"></p><button class="btn" id="wadd" type="button">ضيف للقايمة</button> <button class="btn ghost" id="wno" type="button">إلغاء</button></div>` : ""}`);
  const wo = $("#wopen");
  if (wo) wo.onclick = () => {
    S.wlOpen = true;
    render();
    setTimeout(() => {
      const f = $("#wn");
      if (f) f.focus();
    }, 60);
  };
  [$("#wsb"), $("#wno")].forEach((b) => {
    if (b) b.onclick = () => {
      S.wlOpen = false;
      render();
    };
  });
  document.querySelectorAll("[data-wgot]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.wgot;
    const it = S.store.wl.find((x) => x.i === id);
    if (!it) return;
    S.sh = { kind: "o", auto: true, cat: guessCat(it.n) || "other", goal: 0, date: ymd$1(/* @__PURE__ */ new Date()), amt: String(it.a), note: String(it.n || "").slice(0, 30), sub: 0, adding: false, nl: "", ng: "", wg: id };
    drawSheet();
  });
  document.querySelectorAll("[data-wdel]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.wdel;
    if (S.wlDel === id) {
      S.wlDel = null;
      save({ ...S.store, wl: S.store.wl.filter((x) => x.i !== id) });
    } else {
      S.wlDel = id;
      render();
    }
  });
  const add = $("#wadd");
  if (add) add.onclick = () => {
    const n = $("#wn").value.trim().slice(0, 40), a = num($("#wa").value);
    if (!n) {
      $("#wmsg").textContent = "اكتب اسم الحاجة.";
      return;
    }
    if (!a) {
      $("#wmsg").textContent = "اكتب سعرها.";
      return;
    }
    S.wlDel = null;
    S.wlOpen = false;
    toast("اتضافت ✓");
    save({ ...S.store, wl: [...S.store.wl, { i: nid(S.store.wl), n, a, d: TODAY }] });
  };
}
const hasData = (d) => d.e.length || d.rc.length || d.gl.length || d.db.length || d.gm.length || (d.wl || []).length || d.qk.length || d.inc > 0 || Object.keys(d.bg || {}).length;
function doRestore(mode, p) {
  const snap = clean(p.d), cur = S.store, key = rbKey(), had = hasData(cur);
  let next = snap;
  let mergeConf = 0;
  if (mode === "merge") {
    const sig = (x) => [x.src || x.i, x.m, x.d, x.a, x.k, x.c, x.n || "", x.r || "", x.g || "", x.s || ""].join("|");
    const seen = new Set(snap.e.map(sig));
    const used = new Set(snap.e.map((x) => x.i));
    let nx = Math.max(snap.nx, ...snap.e.map((x) => +x.i + 1), ...cur.e.map((x) => +x.i + 1));
    const add = [];
    for (const x of cur.e) {
      if (seen.has(sig(x))) continue;
      if (snap.e.some((y) => y.i === x.i && y.m === x.m)) mergeConf++;
      const clash = used.has(x.i);
      const id = clash ? nx++ : x.i;
      used.add(id);
      add.push(clash ? { ...x, i: id, src: x.src || x.i } : { ...x, i: id });
    }
    next = { ...snap, e: [...snap.e, ...add], nx };
  }
  S.wst.undo = false;
  S.wmsg = mode === "merge" ? "اترجعت البيانات القديمة وضفنا عليها الحركات الجديدة ✓" + (mergeConf ? " · فيه " + mergeConf + " حركة رقمها متكرر في النسخة القديمة بس تفاصيلها مختلفة — سيبتهم الاتنين عشان مفيش حذف، راجعهم في السجل." : "") : "اترجعت البيانات القديمة ✓";
  save(next).then((ok) => {
    if (!ok) return;
    try {
      if (had) localStorage.setItem(key, JSON.stringify({ at: Date.now(), n: curName(), d: cur }));
      else localStorage.removeItem(key);
    } catch (e) {
    }
  });
}
const rbKey = () => "fulusi.rb." + (S.user ? S.user.uid : "") + "." + S.aw;
function switchW(id) {
  S.aw = id;
  try {
    localStorage.setItem(awKey(S.user.uid), id);
  } catch (e) {
  }
  S.store = id === "main" ? S.mainStore : S.wl.x.find((w) => w.id === id).d;
  S.viewMonth = S.THIS;
  S.wst = { del: false, rst: false, undo: false };
}
function sourcesView() {
  setTimeout(ensureSrcInit, 250);
  const rec = [...S.store.tf].sort((a, b) => (b.m + String(b.d).padStart(2, "0")).localeCompare(a.m + String(a.d).padStart(2, "0")) || b.i - a.i).slice(0, 5);
  const nm = (i) => {
    const f = S.store.fa.find((y) => y.i === i);
    return f ? esc(f.n) : "؟";
  };
  shell(`<a class="backl" href="#home">${ic("chev")}<span>الرئيسية</span></a>
  <section><p class="eyebrow">كل محفظة ليها مصادرها</p><h2>مصادر الفلوس</h2>
  ${S.store.fa.map((f) => S.fed === f.i ? `<div class="card debt"><label for="fen">الاسم</label><input id="fen" type="text" maxlength="20" value="${esc(f.n)}"><label for="feb">الرصيد الافتتاحي</label><input id="feb" type="text" inputmode="decimal" value="${f.b || ""}" placeholder="0"><label for="fec">الرصيد الحالي دلوقتي (تصحيح)</label><input id="fec" type="text" inputmode="decimal" value="${srcBal(f.i)}" placeholder="0"><small class="sub" style="font-size:13px">لو الرصيد الحقيقي مختلف، اكتبه هنا وبيتسجّل كتسوية من غير ما يتحسب مصروف.</small><div class="srow2"><button class="btn" data-fsv="${f.i}" type="button">حفظ</button><button class="btn ghost" id="fecx" type="button">إلغاء</button></div></div>` : `<div class="card debt"><div class="t2"><b>${esc(f.n)}</b><b class="${srcBal(f.i) < 0 ? "bad" : "ok"}">${fmtS(srcBal(f.i))}</b></div><small class="sub">${FTYPE[f.t] || ""} · افتتاحي ${fmt(f.b || 0)}${f.adj ? " · تسوية " + fmtS(f.adj) : ""}</small><div class="srow2"><button class="btn sec" data-fed="${f.i}" type="button">تعديل</button>${S.store.fa.length > 1 ? S.fdel === f.i ? `<button class="btn" data-fdel2="${f.i}" type="button" style="background:#b3402f;color:#fff">أكيد احذف</button>` : `<button class="btn ghost" data-fdel="${f.i}" type="button">حذف</button>` : ""}</div>${S.fdel === f.i ? '<p class="sub" style="font-size:13px">الحركات اللي عليه هتفضل ومش هتتحسب على أي مصدر.</p>' : ""}</div>`).join("")}
  <div class="row"><div><b>الإجمالي</b></div><b class="${srcTotal() < 0 ? "bad" : "ok"}">${fmtS(srcTotal())}</b></div>
  ${S.fmsg ? `<p class="msg">${esc(S.fmsg)}</p>` : ""}</section>
  ${S.store.fa.length < 8 ? `<section><p class="eyebrow">مصدر جديد</p><h2>إضافة مصدر</h2><label for="fnn">الاسم</label><input id="fnn" type="text" maxlength="20" placeholder="مثلاً: بنك مصر"><div class="chips" data-chips="fty" style="margin-top:8px">${Object.keys(FTYPE).map((k) => `<button type="button" class="chip ${S.ftype === k ? "on" : ""}" data-fty="${k}">${FTYPE[k]}</button>`).join("")}</div><label for="fnb">الرصيد دلوقتي (اختياري)</label><input id="fnb" type="text" inputmode="decimal" placeholder="0"><button class="btn sec" id="fadd" type="button">إضافة</button></section>` : ""}
  ${S.store.fa.length > 1 ? `<section><p class="eyebrow">من غير ما يتحسب مصروف</p><h2>تحويل بين المصادر</h2><label>من</label><div class="chips" data-chips="tff">${S.store.fa.map((f, k) => `<button type="button" class="chip ${k === 0 ? "on" : ""}" data-tff="${f.i}">${esc(f.n)}</button>`).join("")}</div><label>إلى</label><div class="chips" data-chips="tft">${S.store.fa.map((f, k) => `<button type="button" class="chip ${k === 1 ? "on" : ""}" data-tft="${f.i}">${esc(f.n)}</button>`).join("")}</div><label for="tfa">المبلغ</label><input id="tfa" type="text" inputmode="decimal" placeholder="0"><button class="btn sec" id="tfgo" type="button">حوّل</button>
  ${rec.length ? '<h3 class="mg">آخر التحويلات</h3>' + rec.map((x) => `<div class="row"><div><b>${nm(x.f)} ← ${nm(x.t)}</b><small>${x.d}/${x.m.slice(5)}</small></div><span>${fmt(x.a)} <button class="btn ghost" data-tfdel="${x.i}" type="button" style="min-height:0;padding:4px 10px;margin:0">مسح</button></span></div>`).join("") : ""}</section>` : ""}`);
  const sv = (patch, msg) => {
    S.fmsg = msg || "";
    save({ ...S.store, ...patch });
  };
  document.querySelectorAll("[data-fed]").forEach((b) => b.onclick = () => {
    S.fed = +b.dataset.fed;
    S.fdel = 0;
    render();
  });
  const cx = $("#fecx");
  if (cx) cx.onclick = () => {
    S.fed = 0;
    render();
  };
  document.querySelectorAll("[data-fsv]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.fsv, n = $("#fen").value.replace(/[<>&"'`]/g, "").trim().slice(0, 20);
    if (!n) {
      S.fmsg = "اكتب اسم.";
      return render();
    }
    const bv = parseFloat(digits($("#feb").value));
    const cv = parseFloat(digits($("#fec") ? $("#fec").value : ""));
    S.fed = 0;
    sv({ fa: S.store.fa.map((f) => {
      if (f.i !== id) return f;
      const o = { ...f, n, b: Number.isFinite(bv) ? bv : 0 };
      if (Number.isFinite(cv)) {
        const base = srcBal(id) - (+f.adj || 0);
        const aj = Math.round((cv - base) * 100) / 100;
        if (aj) o.adj = aj;
        else delete o.adj;
      }
      return o;
    }) }, "اتحفظ ✓");
  });
  document.querySelectorAll("[data-fdel]").forEach((b) => b.onclick = () => {
    S.fdel = +b.dataset.fdel;
    render();
  });
  document.querySelectorAll("[data-fdel2]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.fdel2;
    S.fdel = 0;
    sv({ fa: S.store.fa.filter((f) => f.i !== id), tf: S.store.tf.filter((x) => x.f !== id && x.t !== id), e: S.store.e.map((x) => {
      if (x.fa !== id) return x;
      const { fa, ...r } = x;
      return r;
    }), fl: S.store.fl === id ? 0 : S.store.fl }, "اتحذف المصدر ✓");
  });
  document.querySelectorAll("[data-fty]").forEach((b) => b.onclick = () => {
    S.ftype = b.dataset.fty;
    document.querySelectorAll("[data-fty]").forEach((o) => o.classList.toggle("on", o === b));
  });
  const ad = $("#fadd");
  if (ad) ad.onclick = () => {
    const n = $("#fnn").value.replace(/[<>&"'`]/g, "").trim().slice(0, 20);
    if (!n) {
      S.fmsg = "اكتب اسم المصدر.";
      return render();
    }
    if (S.store.fa.some((f) => f.n === n)) {
      S.fmsg = "الاسم ده موجود.";
      return render();
    }
    const bv = parseFloat(digits($("#fnb").value));
    sv({ fa: [...S.store.fa, { i: nid(S.store.fa), n, t: S.ftype, b: Number.isFinite(bv) ? bv : 0 }] }, "اتضاف «" + n + "» ✓");
  };
  ["tff", "tft"].forEach((g) => document.querySelectorAll("[data-" + g + "]").forEach((b) => b.onclick = () => {
    document.querySelectorAll("[data-" + g + "]").forEach((o) => o.classList.toggle("on", o === b));
  }));
  const tg = $("#tfgo");
  if (tg) tg.onclick = () => {
    const f = +(document.querySelector("[data-tff].on") || {}).dataset.tff, t = +(document.querySelector("[data-tft].on") || {}).dataset.tft, a = num($("#tfa").value);
    if (!a) {
      S.fmsg = "اكتب مبلغ.";
      return render();
    }
    if (!f || !t || f === t) {
      S.fmsg = "اختار مصدرين مختلفين.";
      return render();
    }
    refreshClock();
    sv({ tf: [...S.store.tf, { i: nid(S.store.tf), m: S.THIS, d: S.now.getDate(), f, t, a }] }, "اتحوّل ✓");
  };
  document.querySelectorAll("[data-tfdel]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.tfdel;
    sv({ tf: S.store.tf.filter((x) => x.i !== id) }, "اتمسح التحويل ✓");
  });
}
function walletsView() {
  const all = [{ id: "main", n: S.wl.n, d: S.mainStore }, ...S.wl.x];
  let rb = null;
  try {
    rb = localStorage.getItem(rbKey());
  } catch (e) {
  }
  const cnt = (d) => d.e.length + " حركة";
  shell(`<a class="backl" href="#home">${ic("chev")}<span>الرئيسية</span></a>
  <section><p class="eyebrow">كل محفظة ليها حساباتها وحركاتها لوحدها</p><h2>محافظي</h2>
  ${all.map((w) => `<div class="card debt"><div class="t2"><b>${esc(w.n)}</b><span class="ok">${w.id === S.aw ? "المفتوحة دلوقتي ✓" : ""}</span></div><small class="sub">${cnt(w.d)}${w.d.inc ? " · دخل " + fmt(w.d.inc) : ""}</small>${w.id === S.aw ? "" : `<div class="srow2"><button class="btn sec" data-wsel="${w.id}" type="button">افتح المحفظة دي</button></div>`}</div>`).join("")}
  ${!S.store.e.length ? emptyCard("المحفظة دي لسه فاضية", "لسه مفيش حركات في «" + curName() + "». ابدأ بأول حركة.", "سجّل أول حركة") : ""}
  ${S.wl.x.length < 4 ? `<label for="wnn">محفظة جديدة (اسمها)</label><input id="wnn" type="text" maxlength="20" placeholder="مثلاً: الشغل، البيت"><button class="btn sec" id="wadd" type="button">إضافة محفظة</button>` : '<p class="sub" style="font-size:13px">وصلت لأقصى عدد محافظ (5).</p>'}
  <p class="msg">${esc(S.wmsg)}</p></section>
  <section><p class="eyebrow">المحفظة المفتوحة: ${esc(curName())}</p><h2>إدارة المحفظة دي</h2>
  <label for="wrn">اسم المحفظة</label><input id="wrn" type="text" maxlength="20" value="${esc(curName())}"><button class="btn sec" id="wren" type="button">حفظ الاسم</button>
  ${rb ? S.wst.undo ? `<div class="warn"><b>المحفظة فيها بيانات دلوقتي (${cnt(S.store)})</b><br>اختار: ندمج الحركات الجديدة مع القديمة المحفوظة (الأهداف والديون والجمعيات والميزانية والدخل بترجع زي القديم)، أو نستبدل كل حاجة بالقديم (الجديد هيتحفظ كنسخة أمان تقدر ترجعله). النسخة المحفوظة بتاريخ ${new Date(JSON.parse(rb).at).toLocaleString("ar-EG", { timeZone: "Africa/Cairo" })} وبتتحفظ على الجهاز ده بس.<div class="srow2"><button class="btn" id="wundom" type="button">ارجّع القديم وخلّي الجديد كمان</button><button class="btn sec" id="wundor" type="button">استبدل بالقديم</button><button class="btn ghost" id="wundox" type="button">إلغاء</button></div></div>` : '<button class="btn sec" id="wundo" type="button">رجّع آخر مسح للمحفظة دي (نسخة أمان على الجهاز ده)</button>' : ""}
  ${S.wst.rst ? `<div class="warn"><b>تمسح كل بيانات «${esc(curName())}»؟</b><br>هتتمسح ${cnt(S.store)} وكل الأهداف والجمعيات والديون اللي فيها وتبدأ من الصفر. المحافظ التانية مش هتتأثر. تقدر ترجّعها بعد كده من زر «رجّع آخر مسح» على الجهاز ده.<div class="srow2"><button class="btn" id="wrst2" type="button" style="background:#b3402f;color:#fff">أيوه، امسح وابدأ من جديد</button><button class="btn ghost" id="wrstx" type="button">لأ، سيبها</button></div></div>` : '<button class="btn ghost" id="wrst" type="button">مسح المحفظة والبدء من جديد</button>'}
  ${S.aw !== "main" ? S.wst.del ? `<div class="warn"><b>تحذف محفظة «${esc(curName())}» نهائياً؟</b><div class="srow2"><button class="btn" id="wdel2" type="button" style="background:#b3402f;color:#fff">أيوه، احذفها</button><button class="btn ghost" id="wdelx" type="button">لأ</button></div></div>` : '<button class="btn ghost" id="wdel" type="button">حذف المحفظة دي</button>' : ""}
  </section>`);
  document.querySelectorAll("[data-wsel]").forEach((b) => b.onclick = () => {
    switchW(b.dataset.wsel);
    S.wmsg = "";
    applyRecurring();
    location.hash = "#home";
    render();
  });
  if ($("#wadd")) $("#wadd").onclick = () => {
    if (subOn() && pfOn("wallets") && !featOk("wallets")) {
      openPro();
      return;
    }
    const n = $("#wnn").value.trim().slice(0, 20);
    if (!n) {
      S.wmsg = "اكتب اسم المحفظة.";
      return render();
    }
    const id = "w" + Date.now().toString(36);
    S.wl.x.push({ id, n, d: { ...EMPTY(), th: S.mainStore.th }, o: Date.now() });
    switchW(id);
    S.wmsg = "اتعملت محفظة «" + n + "» وفتحتها ✓";
    commit(["w:" + id]);
  };
  $("#wren").onclick = () => {
    const n = $("#wrn").value.trim().slice(0, 20);
    if (!n) {
      S.wmsg = "اكتب اسم.";
      return render();
    }
    if (S.aw === "main") S.wl.n = n;
    else S.wl.x.find((w) => w.id === S.aw).n = n;
    S.wmsg = "اتحفظ الاسم ✓";
    commit([S.aw === "main" ? "meta" : "w:" + S.aw]);
  };
  if ($("#wrst")) $("#wrst").onclick = () => {
    S.wst.rst = true;
    S.wst.del = false;
    render();
  };
  if ($("#wrstx")) $("#wrstx").onclick = () => {
    S.wst.rst = false;
    render();
  };
  if ($("#wrst2")) $("#wrst2").onclick = async () => {
    const key = rbKey(), val = JSON.stringify({ at: Date.now(), n: curName(), d: S.store });
    let okS = false;
    try {
      localStorage.setItem(key, val);
      okS = localStorage.getItem(key) === val;
    } catch (e) {
    }
    S.wst.rst = false;
    if (!okS) {
      S.wmsg = "مقدرتش أحفظ نسخة أمان على جهازك، فمسحتش حاجة. انسخ نسخة احتياطية من «الضبط» الأول وجرّب تاني.";
      return render();
    }
    S.wmsg = "اتمسحت المحفظة وبدأت من جديد ✓ (نسخة الأمان محفوظة على الجهاز ده)";
    save({ ...EMPTY(), th: S.store.th });
  };
  if ($("#wundo")) $("#wundo").onclick = () => {
    let p = null;
    try {
      p = JSON.parse(rb);
      clean(p.d);
    } catch (e) {
      S.wmsg = "مقدرتش أقرأ نسخة الأمان.";
      return render();
    }
    if (hasData(S.store)) {
      S.wst.undo = true;
      return render();
    }
    doRestore("replace", p);
  };
  if ($("#wundox")) $("#wundox").onclick = () => {
    S.wst.undo = false;
    render();
  };
  if ($("#wundom")) $("#wundom").onclick = () => doRestore("merge", JSON.parse(rb));
  if ($("#wundor")) $("#wundor").onclick = () => doRestore("replace", JSON.parse(rb));
  if ($("#wdel")) $("#wdel").onclick = () => {
    S.wst.del = true;
    S.wst.rst = false;
    render();
  };
  if ($("#wdelx")) $("#wdelx").onclick = () => {
    S.wst.del = false;
    render();
  };
  if ($("#wdel2")) $("#wdel2").onclick = () => {
    const id = S.aw;
    S.wl.x = S.wl.x.filter((w) => w.id !== id);
    switchW("main");
    S.wmsg = "اتحذفت المحفظة ✓";
    commit(["x:" + id]);
  };
}
function dayHead(x, list) {
  const i = list.indexOf(x);
  if (i > 0 && list[i - 1].d === x.d && list[i - 1].m === x.m) return "";
  const tot = list.filter((y) => y.d === x.d && y.m === x.m && y.k === "o" && y.c !== "save").reduce((t, y) => t + y.a, 0);
  const isThis = S.viewMonth === S.THIS;
  const td = S.now.getDate();
  const nm = isThis && x.d === td ? "النهارده" : isThis && x.d === td - 1 ? "امبارح" : "يوم " + x.d + (x.m !== S.viewMonth ? " " + mname(x.m) : "");
  return '<div class="dayh"><b>' + nm + "</b><span>" + (tot > 0 ? "صرف " + fmt(tot) : "") + "</span></div>";
}
const lfHtml = () => `<style>.lfrow{display:flex;gap:8px;margin:10px 0 6px;align-items:stretch}.lfrow input{flex:1;min-width:0;width:auto;margin:0}.lfbtn{white-space:nowrap;display:inline-flex;align-items:center;gap:6px;min-height:46px}.lfbtn .ic{width:16px;height:16px}.lfbtn.on{border-color:var(--acc,#5fbfa8);color:var(--acc,#5fbfa8)}.hl{background:color-mix(in srgb,#5fbfa8 38%,transparent);color:inherit;border-radius:3px;padding:0 1px}</style><div class="lfrow"><input id="lq" type="text" placeholder="ابحث بالاسم أو المبلغ (بيعمل في كل الأشهر)" value="${esc(S.lq)}"><button type="button" class="btn sec lfbtn ${S.lc !== "all" ? "on" : ""}" id="lfb">${ic("sliders")}<span>${S.lc === "all" ? "كل الفئات" : S.lc === "inc" ? "دخل" : catLabel(S.lc)}</span></button></div>${S.lfOpen ? `<div class="chips" data-chips="lc">${[["all", "الكل"], ...CATS.map((c) => [c.v, c.l]), ["inc", "دخل"]].map(([v, l]) => `<button type="button" class="chip ${v === S.lc ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>` : ""}`;
function logView(pre = "") {
  const s = stats(S.viewMonth);
  const q = S.lq.trim();
  let list = (q ? [...S.store.e] : [...s.mine]).filter((x) => (S.lc === "all" || (S.lc === "inc" ? x.k === "i" : x.k === "o" && x.c === S.lc)) && (!q || ((x.n || "") + " " + (x.nt || "") + " " + catLabel(x.c) + " " + x.a).includes(q))).sort((a, b) => b.m.localeCompare(a.m) || b.d - a.d || b.i - a.i);
  S.lfRows = list;
  shell(pre + `<section><p class="eyebrow">${mname(S.viewMonth)}</p><h2>كل حركاتك</h2>${monthPicker()}${lfHtml()}
  ${list.length === 0 ? '<p class="sub">' + (q || S.lc !== "all" ? "مفيش نتايج مطابقة — جرّب كلمة تانية أو فلتر مختلف." : "مفيش حركات في الشهر ده.") + "</p>" : list.map((x) => S.edId === x.i ? `<div class="card edit">${FXH("تعديل حركة")}<label for="eda">المبلغ (جنيه)</label><input id="eda" type="text" inputmode="decimal" value="${x.a}"><label for="edn">الملاحظة (اختياري)</label><input id="edn" type="text" maxlength="30" value="${esc(isGmE(x) ? x.nt || "" : x.n || "")}"><label for="edm">التاريخ (غيّره لو الحركة في شهر تاني)</label><input id="edm" type="date" min="2020-01-01" max="${(/* @__PURE__ */ new Date()).getFullYear() + 1}-12-31" value="${x.m}-${String(x.d).padStart(2, "0")}">${x.c === "save" && S.store.gl.length ? `<label for="edg">الهدف</label><select id="edg"><option value="0"${x.g ? "" : " selected"}>بدون هدف</option>${S.store.gl.map((g) => `<option value="${g.i}"${x.g === g.i ? " selected" : ""}>${esc(g.n)}</option>`).join("")}</select>` : ""}${x.k === "i" && (S.store.ic || []).length ? `<label for="edic">مصدر الدخل</label><select id="edic"><option value="in">بدون</option>${S.store.ic.map((i) => `<option value="${i.v}" ${i.v === x.c ? "selected" : ""}>${esc(i.l)}</option>`).join("")}</select>` : ""}${x.k === "o" ? `<label for="edc">التصنيف</label><select id="edc">${CATS.map((c) => `<option value="${c.v}" ${c.v === x.c ? "selected" : ""}>${c.l}</option>`).join("")}</select>${subList(x.c).length ? `<label for="eds">الفرع</label><select id="eds"><option value="0">بدون فرع</option>${subList(x.c).map((b) => `<option value="${b.i}" ${b.i === x.s ? "selected" : ""}>${esc(b.l)}</option>`).join("")}</select>` : ""}` : ""}<p class="msg">${esc(S.edErr)}</p><div class="srow2"><button class="btn" id="edsv" type="button">حفظ التعديل</button><button class="btn ghost" id="edcx" type="button">إلغاء</button></div></div>` : `${dayHead(x, list)}<div class="row lrow ${S.rowOpen === x.i || S.delId === x.i ? "open" : ""}" data-open="${x.i}"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${q ? hlQ(rowT(x), q) : rowT(x)}</b></div></div><div style="text-align:end"><b class="${x.k === "i" ? "ok" : ""}">${x.k === "i" ? "+" : "-"}${fmt(x.a)}</b>${S.rowOpen === x.i || S.delId === x.i ? `<div class="lact"><button class="btn ghost" data-ed="${x.i}" type="button">تعديل</button> <button class="btn ghost" data-del="${x.i}" type="button">${S.delId === x.i ? "تأكيد الحذف" : "حذف"}</button></div>` : ""}</div></div>`).join("")}
  ${(q || S.lc !== "all") && list.length ? '<button type="button" class="btn ghost" id="lfx" style="min-height:38px;font-size:13px;margin-bottom:6px">تحميل النتايج Excel (CSV)</button>' : ""}<p class="sub" style="font-size:13px">${list.length === 1 ? "حركة واحدة" : list.length === 2 ? "حركتين" : list.length <= 10 ? list.length + " حركات" : list.length + " حركة"}${q ? " في نتايج البحث" : " في الشهر ده"}.</p></section>`);
  bindMonth();
  const qEl = $("#lq");
  if (qEl) qEl.oninput = () => {
    const pos = qEl.selectionStart;
    S.lq = qEl.value;
    render();
    const nq = $("#lq");
    if (nq) {
      nq.focus();
      try {
        nq.setSelectionRange(pos, pos);
      } catch (e) {
      }
    }
  };
  const lfBtn = $("#lfb");
  if (lfBtn) lfBtn.onclick = () => {
    S.lfOpen = !S.lfOpen;
    render();
  };
  const fxBtn = $("#lfx");
  if (fxBtn) fxBtn.onclick = exportFilteredCsv;
  document.querySelectorAll("[data-chips=lc] .chip").forEach((b) => b.onclick = () => {
    S.lc = b.dataset.v;
    S.lfOpen = false;
    render();
  });
  document.querySelectorAll("[data-open]").forEach((r) => r.onclick = (ev) => {
    if (ev.target.closest("button")) return;
    const id = +r.dataset.open;
    S.rowOpen = S.rowOpen === id ? null : id;
    S.delId = null;
    render();
  });
  document.querySelectorAll("[data-ed]").forEach((b) => b.onclick = () => {
    S.edId = +b.dataset.ed;
    S.edErr = "";
    S.delId = null;
    S.rowOpen = null;
    render();
  });
  if ($("#edcx")) $("#edcx").onclick = () => {
    S.edId = null;
    render();
  };
  if ($("#edsv")) $("#edsv").onclick = () => {
    const a = num($("#eda").value), dv = $("#edm").value;
    if (!a) {
      S.edErr = "اكتب مبلغ صحيح.";
      return render();
    }
    if (!dparse(dv)) {
      S.edErr = "اكتب تاريخ صحيح.";
      return render();
    }
    const d = +dv.slice(8, 10), m2 = dv.slice(0, 7);
    const id = S.edId, n = $("#edn").value.trim().slice(0, 30), c = $("#edc") ? $("#edc").value : $("#edic") ? $("#edic").value : null;
    S.edId = null;
    const gsel = $("#edg") ? +$("#edg").value : null;
    if (m2 !== S.viewMonth) toast("اتنقلت لشهر " + mname(m2));
    save({ ...S.store, e: S.store.e.map((x) => {
      if (x.i !== id) return x;
      const y = isGmE(x) ? { ...x, a, d, m: m2, c: c || x.c } : { ...x, a, d, m: m2, n, c: c || x.c };
      if (isGmE(x)) {
        if (n) y.nt = n;
        else delete y.nt;
      }
      if (gsel !== null) {
        if (gsel) y.g = gsel;
        else delete y.g;
      }
      const sv = $("#eds") ? +$("#eds").value : x.s;
      if (y.c !== x.c || !sv) delete y.s;
      else y.s = sv;
      return y;
    }) });
  };
  document.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.del;
    if (S.delId === id) {
      S.delId = null;
      save({ ...S.store, e: S.store.e.filter((x) => x.i !== id) });
    } else {
      S.delId = id;
      render();
    }
  });
}
function lineSvg(pts, limit) {
  const W = 340, H = 170, p = 22;
  const max = Math.max(limit, ...pts.map((q) => q.y), 10) * 1.1;
  const X = (i) => p + (W - 2 * p) * (pts.length === 1 ? 0 : i / (pts.length - 1)), Y = (v) => H - p - (H - 2 * p) * v / max;
  const path = pts.map((q, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(q.y).toFixed(1)).join(" ");
  const lim = limit > 0 ? `<line x1="${p}" x2="${W - p}" y1="${Y(limit)}" y2="${Y(limit)}" stroke="#d33a45" stroke-dasharray="4 4" opacity=".7"/><text x="${W - p}" y="${Y(limit) - 4}" font-size="13" fill="#d33a45" text-anchor="end">الحد ${fmt(limit)}</text>` : "";
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="المصروف المتراكم يوم بيوم"><line x1="${p}" x2="${W - p}" y1="${H - p}" y2="${H - p}" stroke="#eae9ea"/>${lim}<path d="${path}" fill="none" stroke="#73a89a" stroke-width="2.5" stroke-linejoin="round"/><text x="${p}" y="${H - 6}" font-size="13" fill="#6f676a">يوم 1</text><text x="${W - p}" y="${H - 6}" font-size="13" fill="#6f676a" text-anchor="end">يوم ${pts.length}</text><text x="${X(pts.length - 1)}" y="${Y(pts[pts.length - 1].y) - 6}" font-size="13" font-weight="700" fill="#251f21" text-anchor="end">${fmt(pts[pts.length - 1].y)}</text></svg>`;
}
const hbars = (rows) => {
  const mx = Math.max(...rows.map((r) => r.v), 1);
  return rows.map((r) => `<div class="hb"><div class="t"><span>${esc(r.l)}</span><b>${fmt(r.v)}</b></div><div class="b"><i style="width:${Math.max(3, r.v / mx * 100)}%"></i></div></div>`).join("");
};
const segHtml = () => `<div class="seg" style="margin-top:14px">${[["moves", "الحركات"], ["charts", "الرسوم"], ["month", "تقرير الشهر"]].map(([v, l]) => `<button type="button" class="${S.rtab === v ? "on" : ""}" data-rt="${v}">${l}</button>`).join("")}</div>`;
const bindSeg = () => document.querySelectorAll("[data-rt]").forEach((b) => b.onclick = () => {
  S.rtab = b.dataset.rt;
  render();
});
function exportMonthCsv() {
  const s = stats(S.viewMonth);
  const rows = [["التاريخ", "النوع", "التصنيف", "البيان", "المبلغ", "المحفظة"]];
  s.mine.slice().sort((a2, b) => a2.d - b.d || a2.i - b.i).forEach((x) => rows.push([S.viewMonth + "-" + String(x.d).padStart(2, "0"), x.k === "i" ? "دخل" : "مصروف", catLabel(x.c), rowT(x), x.a, curName()]));
  rows.push([], ["المصروف", "", "", "", s.spent, ""], ["الادخار", "", "", "", s.sv, ""], ["رصيد مرحّل", "", "", "", s.open, ""], ["المتبقي", "", "", "", s.left, ""]);
  const csv = "\uFEFF" + rows.map((r) => r.map((c) => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "fulusi-" + S.viewMonth + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
}
function exportAllCsv() {
  const rows = [["التاريخ", "النوع", "التصنيف", "البيان", "المبلغ", "المحفظة"]];
  [...S.store.e].sort((a2, b) => a2.m.localeCompare(b.m) || a2.d - b.d || a2.i - b.i).forEach((x) => rows.push([x.m + "-" + String(x.d).padStart(2, "0"), x.k === "i" ? "دخل" : "مصروف", catLabel(x.c), rowT(x), x.a, curName()]));
  const csv = "\uFEFF" + rows.map((r) => r.map((c) => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "fulusi-all.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
}
function exportFilteredCsv() {
  const rows = [["التاريخ", "النوع", "التصنيف", "البيان", "المبلغ", "المحفظة"]];
  S.lfRows.forEach((x) => rows.push([x.m + "-" + String(x.d).padStart(2, "0"), x.k === "i" ? "دخل" : "مصروف", catLabel(x.c), rowT(x), x.a, curName()]));
  const csv = "\uFEFF" + rows.map((r) => r.map((c) => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "fulusi-search.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
}
function monthReport() {
  const s = stats(S.viewMonth), y = +S.viewMonth.slice(0, 4), mo = +S.viewMonth.slice(5);
  const pk = mkey(new Date(y, mo - 2, 1)), ps = stats(pk);
  const dim = new Date(y, mo, 0).getDate(), days = S.viewMonth === S.THIS ? S.now.getDate() : dim;
  const diff = ps.spent > 0 ? Math.round((s.spent - ps.spent) / ps.spent * 100) : null;
  const cats = CATS.filter((c) => c.v !== "save").map((c) => ({ c: c.v, l: c.l, v: s.byCat(c.v) })).filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  const big = s.outs.filter((x) => x.c !== "save").sort((a, b) => b.a - a.a).slice(0, 3);
  const cdiff = CATS.filter((c) => c.v !== "save").map((c) => ({ l: c.l, d: s.byCat(c.v) - ps.byCat(c.v) })).filter((x) => x.d !== 0).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
  const br = budgetRows(S.viewMonth), left = s.left;
  return `<div class="report"><section><p class="eyebrow">تقرير شهري</p><h2>${mname(S.viewMonth)}</h2>${monthPicker()}</section>
  ${s.mine.length === 0 && !S.store.inc ? '<div class="warn">مفيش بيانات للشهر ده.</div>' : `
  ${roHtml(s)}
  <div class="card"><div class="facts"><div><span>إجمالي الدخل</span><b>${fmt(s.total)}</b></div><div><span>المصروف</span><b>${fmt(s.spent)}</b></div><div><span>الادخار</span><b>${fmt(s.sv)}</b></div><div><span>المتبقي</span><b class="${left < 0 ? "bad" : "ok"}">${fmt(left)}</b></div><div><span>متوسط المصروف في اليوم</span><b>${fmt(s.spent / Math.max(1, days))}</b></div><div><span>عدد الحركات</span><b>${s.mine.length}</b></div></div>
  <p class="sub">${diff === null ? "مفيش شهر قبله للمقارنة." : diff > 0 ? "صرفت أكتر من الشهر اللي فات بـ " + diff + "٪ (" + fmt(s.spent - ps.spent) + ")." : diff < 0 ? "صرفت أقل من الشهر اللي فات بـ " + -diff + "٪ (" + fmt(ps.spent - s.spent) + ")." : "نفس مصروف الشهر اللي فات."}</p></div>
  ${ps.spent > 0 && cdiff.length ? `<section><h2>التغيّر عن الشهر اللي فات</h2><div class="card">${cdiff.map((x) => `<div class="row"><span>${esc(x.l)}</span><b class="${x.d > 0 ? "bad" : "ok"}">${x.d > 0 ? "زيادة " : "أقل بـ "}${fmt(Math.abs(x.d))}</b></div>`).join("")}</div></section>` : ""}
  ${cats.length ? `<section><h2>راح فين</h2><div class="card">${hbars(cats)}</div></section>` : ""}
  ${(() => {
    const bm = {};
    s.outs.filter((x) => x.c !== "save" && subOf(x)).forEach((x) => {
      bm[x.s] = (bm[x.s] || 0) + x.a;
    });
    const rows = Object.keys(bm).map((k) => ({ b: S.store.sc.concat(Object.keys(PRESETS).flatMap(subList)).find((b) => b.i === +k), v: bm[k] })).filter((r) => r.b).sort((p, q) => q.v - p.v);
    return rows.length ? `<section><h2>الفروع</h2>${rows.map((r) => `<div class="row"><div class="ri"><span class="ico">${ic(r.b.g || r.b.c)}</span><div><b>${esc(r.b.l)}</b><small>${esc(catLabel(r.b.c))}${S.store.sbg[r.b.i] ? " · من " + fmt(S.store.sbg[r.b.i]) + " (" + Math.round(r.v / S.store.sbg[r.b.i] * 100) + "٪)" : ""}</small></div></div><b>${fmt(r.v)}</b></div>`).join("")}</section>` : "";
  })()}
  ${big.length ? `<section><h2>أكبر مصاريف</h2>${big.map((x) => `<div class="row"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${rowT(x)}</b><small>يوم ${x.d}</small></div></div><b>${fmt(x.a)}</b></div>`).join("")}</section>` : ""}
  ${br.length ? `<section><h2>الميزانية</h2>${br.map((x) => `<div class="row"><div><b>${esc(x.l)}</b><small>${fmt(x.used)} من ${fmt(x.lim)}</small></div><span class="${x.pct > 100 ? "bad" : "ok"}">${x.pct > 100 ? "عدّيت بـ " + fmt(x.used - x.lim) : "باقي " + fmt(x.lim - x.used)}</span></div>`).join("")}</section>` : ""}
  ${S.store.gl.length ? `<section><h2>أهداف الادخار</h2>${S.store.gl.map((g, ix) => {
    const sv = goalSaved(g, ix);
    return `<div class="row"><div><b>${esc(g.n)}</b><small>${fmt(sv)} من ${fmt(g.t)}${g.d && sv < g.t ? " · " + goalNote(g, sv) : ""}</small></div><b>${Math.min(100, Math.round(sv / g.t * 100))}٪</b></div>`;
  }).join("")}</section>` : ""}
  ${S.store.db.length ? `<section><h2>الديون</h2>${S.store.db.map((x) => `<div class="row"><div><b>${esc(x.p)}</b><small>${x.w === "me" ? "عليك" : "ليك"} · الإجمالي ${fmt(x.t)}</small></div><b class="${x.w === "me" ? "bad" : "ok"}">باقي ${fmt(debtRem(x))}</b></div>`).join("")}</section>` : ""}`}
  <div class="noprint"><button class="btn" id="pdf" type="button">${ic("print")} حفظ كـ PDF / طباعة</button><button class="btn sec" id="csv" type="button">تحميل الشهر Excel (CSV)</button><button class="btn sec" id="csvall" type="button">تحميل كل الأشهر Excel (CSV)</button><p class="sub" style="font-size:13px">هيفتح نافذة الطباعة، اختار «حفظ كـ PDF». ملف Excel بينزل بكل حركات الشهر.</p></div></div>`;
}
function reportsView() {
  if (S.rtab === "moves") {
    logView(segHtml());
    bindSeg();
    return;
  }
  if (S.rtab === "month") {
    const teaser = subOn() && pfOn("reports") && !featOk("reports");
    shell(segHtml() + (teaser ? teaserHtml() : monthReport()));
    bindSeg();
    if (!teaser) {
      bindMonth();
      $("#pdf").onclick = () => {
        if (subOn() && pfOn("pdf") && !featOk("pdf")) {
          openPro();
          return;
        }
        window.print();
      };
      $("#csv").onclick = exportMonthCsv;
      $("#csvall").onclick = exportAllCsv;
    }
    const rw = $("#rwad");
    if (rw) rw.onclick = () => watchAd("reports");
    return;
  }
  const s = stats(S.viewMonth), isNow = S.viewMonth === S.THIS;
  const last = isNow ? S.now.getDate() : new Date(+S.viewMonth.slice(0, 4), +S.viewMonth.slice(5), 0).getDate();
  let run = 0;
  const pts = Array.from({ length: last }, (_, k) => {
    run += s.outs.filter((x) => x.d === k + 1 && x.c !== "save").reduce((t, x) => t + x.a, 0);
    return { y: run };
  });
  const limit = s.total * (100 - S.store.sp) / 100;
  const cats = CATS.filter((c) => c.v !== "save").map((c) => ({ l: c.l, v: s.outs.filter((x) => x.c === c.v).reduce((t, x) => t + x.a, 0) })).filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  const tot = s.spent + s.sv;
  const parts = tot > 0 ? [["ضروريات", s.bucket("need"), "#6f5f62"], ["رغبات", s.bucket("want"), "#a99b99"], ["ادخار", s.bucket("save"), "#73a89a"]] : [];
  const months = Array.from(new Set(S.store.e.map((x) => x.m))).sort().slice(-6).map((m) => ({ l: mname(m), v: stats(m).spent }));
  shell(`${segHtml()}<section><p class="eyebrow">اختار الشهر</p><h2>التقارير</h2>${monthPicker()}<p class="sub">${mname(S.viewMonth)}</p></section>
  ${s.outs.length === 0 ? '<div class="warn"><b>لسه مفيش مصاريف</b><br>سجّل أول واحد وهتظهر الرسوم هنا.</div>' : `
  ${pts.length >= 2 ? `<section><p class="eyebrow">تراكمي</p><h2>مصروفك يوم بيوم</h2><div class="card">${lineSvg(pts, limit)}</div>${limit > 0 ? `<p class="sub" style="font-size:13px">الخط الأحمر هو حد المصروف بعد استقطاع هدف الادخار.</p>` : ""}</section>` : ""}
  ${parts.length ? `<section><p class="eyebrow">النسب الفعلية</p><h2>توزيع فلوسك</h2><div class="card"><div class="bar">${parts.map(([l, v, c]) => `<i style="width:${v / tot * 100}%;background:${c}"></i>`).join("")}</div><div class="legend">${parts.map(([l, v, c]) => `<span style="--c:${c}">${l} ${Math.round(v / tot * 100)}٪</span>`).join("")}</div></div></section>` : ""}
  ${cats.length ? `<section><p class="eyebrow">راح فين</p><h2>حسب التصنيف</h2><div class="card">${hbars(cats)}</div></section>` : ""}`}
  ${months.length >= 2 ? `<section><p class="eyebrow">مقارنة</p><h2>الشهور</h2><div class="card">${hbars(months)}</div></section>` : ""}<section><button class="btn sec" id="shwk" type="button" style="width:100%;min-height:46px;border-radius:12px">شارك مصروفي الأسبوع</button></section>`);
  bindMonth();
  bindSeg();
  {
    const sw = $("#shwk");
    if (sw) sw.onclick = shareWeek;
  }
}
function accDelHtml() {
  const s = S.adel.s;
  return `<section class="adel"><p class="eyebrow">حسابك</p><h2>حذف الحساب</h2>` + (s === 0 ? `<p class="sub" style="font-size:13px">بيمسح حسابك وبيانات محفظتك من فلوسي نهائياً.</p><button class="btn ghost" id="adel0" type="button">حذف حسابي نهائياً</button>` : `<div class="warn"><b>تحذف حسابك ${esc(S.user && S.user.email || "")} نهائياً؟</b><br>هيتمسح الحساب وكل المحافظ والحركات والديون والجمعيات والأهداف، ومش هتقدر ترجّعهم. لو محتاج بياناتك، خد نسخة احتياطية الأول.<label for="adelc">اكتب كلمة «احذف» للتأكيد</label><input id="adelc" type="text" autocomplete="off"><div class="srow2"><button class="btn" id="adel2" type="button" style="background:#b3402f;color:#fff" ${S.adel.busy ? "disabled" : ""}>احذف حسابي نهائياً</button><button class="btn ghost" id="adelx" type="button" ${S.adel.busy ? "disabled" : ""}>لأ، ارجع</button></div></div>`) + `<p class="msg">${esc(S.adel.msg)}</p></section>`;
}
async function doAccDel() {
  const u = auth.currentUser;
  if (!u || S.adel.busy) return;
  const aw2 = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms || 12e3))]);
  S.adel.busy = true;
  S.adel.msg = "بنحذف حسابك...";
  render();
  const uid = u.uid;
  try {
    try {
      if (S.unsub) {
        S.unsub();
        S.unsub = null;
      }
    } catch (e) {
    }
    try {
      stopSubs();
    } catch (e) {
    }
    for (const c of ["shares", "codes", "mem"]) {
      try {
        const sn = await aw2(getDocs(query(collection(S.db, c), where("o", "==", uid))));
        for (const d of sn.docs) await aw2(deleteDoc(d.ref));
      } catch (e) {
      }
    }
    try {
      stopEnts();
      const es = await aw2(getDocs(collection(S.db, "users", uid, "entries")));
      for (const d of es.docs) await aw2(deleteDoc(d.ref));
    } catch (e) {
    }
    await aw2(deleteDoc(doc(S.db, "users", uid)), 15e3);
    for (const c of ["push", "subs", "stats", "presence"]) {
      try {
        await aw2(deleteDoc(doc(S.db, c, uid)));
      } catch (e) {
      }
    }
    try {
      Object.keys(localStorage).filter((k) => k.includes(uid)).forEach((k) => localStorage.removeItem(k));
      localStorage.removeItem("fulusi.pt");
    } catch (e) {
    }
    await aw2(deleteUser(u), 15e3);
    S.adel = { s: 0, msg: "", busy: false };
    try {
      toast("اتمسح حسابك نهائياً ✓");
    } catch (e) {
    }
    try {
      S.tab = "home";
      location.hash = "#home";
    } catch (e) {
    }
    try {
      render();
    } catch (e) {
    }
  } catch (e) {
    S.adel.busy = false;
    S.adel.s = 1;
    const cd = e && e.code || "";
    S.adel.msg = cd === "auth/requires-recent-login" ? "لأمانك لازم تسجل دخول من جديد الأول: اضغط خروج وادخل تاني وجرّب." : cd ? "مقدرناش نحذف الحساب (" + cd + "). جرّب تاني." : "مقدرناش نكمّل الحذف دلوقتي. اتأكد من النت وجرّب تاني.";
    try {
      render();
    } catch (e2) {
    }
  }
}
function bindAccDel() {
  const b0 = $("#adel0"), b2 = $("#adel2"), bx = $("#adelx");
  if (b0) b0.onclick = () => {
    S.adel = { s: 1, msg: "", busy: false };
    render();
  };
  if (bx) bx.onclick = () => {
    S.adel = { s: 0, msg: "", busy: false };
    render();
  };
  if (b2) b2.onclick = () => {
    if (($("#adelc").value || "").trim() !== "احذف") {
      S.adel.msg = "اكتب كلمة «احذف» الأول.";
      const m = document.querySelector(".adel .msg");
      if (m) m.textContent = S.adel.msg;
      return;
    }
    doAccDel();
  };
}
function addEntry(p) {
  if (!S.loaded) {
    toast("ثانية واحدة، لسه بنحمّل بياناتك... جرّب تاني.");
    return;
  }
  refreshClock();
  const e = { i: S.store.nx, m: S.THIS, d: S.now.getDate(), k: p.kind, c: p.cat, a: p.amt, n: p.note };
  {
    const _fs = defSrc();
    if (_fs && S.store.fa.some((f) => f.i === _fs)) e.fa = _fs;
  }
  if (p.kind === "o" && p.cat !== "save" && p.sub && subList(p.cat).some((b) => b.i === p.sub)) e.s = p.sub;
  if (p.kind === "o" && p.cat === "save" && S.store.gl.length) e.g = S.store.gl[0].i;
  let over = "";
  if (p.kind === "o" && p.cat !== "save") {
    const s0 = stats(S.THIS);
    if (s0.total > 0) {
      const dim0 = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate(), left0 = dim0 - S.now.getDate() + 1, td = s0.outs.filter((x) => x.d === S.now.getDate() && x.c !== "save").reduce((t, x) => t + x.a, 0), al = (s0.left - reservedNow() + td) / left0 - td;
      if (p.amt > al) over = " · ده أكتر من المسموح النهارده (" + fmt(Math.max(0, al)) + ")";
    }
  }
  const sb1 = e.s ? subById(e.s) : null;
  toast("اتسجل: " + fmt(p.amt) + " · " + (p.kind === "i" ? "دخل" : catLabel(p.cat) + (sb1 ? " › " + sb1.l : "")) + (p.note ? " · " + p.note : "") + (p.kind === "o" ? budgetNote(p.cat, p.amt) + (e.s ? subBudgetNote(e.s, p.amt) : "") : "") + over);
  save({ ...S.store, e: [...S.store.e, e], nx: S.store.nx + 1, fl: e.fa || S.store.fl });
}
const LOADER = (l) => '<div class="boot"><svg class="wl" viewBox="0 0 120 110" width="132" height="121" aria-hidden="true"><defs><clipPath id="wlc"><rect x="14" y="44" width="92" height="56" rx="12"/></clipPath></defs><g class="coin c1"><circle cx="46" cy="0" r="9"/><text x="46" y="4" text-anchor="middle">£</text></g><g class="coin c2"><circle cx="64" cy="0" r="9"/><text x="64" y="4" text-anchor="middle">£</text></g><g class="coin c3"><circle cx="82" cy="0" r="9"/><text x="82" y="4" text-anchor="middle">£</text></g><rect class="wb" x="14" y="44" width="92" height="56" rx="12"/><g clip-path="url(#wlc)"><rect class="wf" x="14" y="44" width="92" height="56"/></g><path class="wfl" d="M14 56 Q14 44 26 44 H94 Q106 44 106 56" fill="none"/><rect class="wt" x="78" y="62" width="34" height="22" rx="8"/><circle class="wd" cx="92" cy="73" r="3.5"/></svg><p class="bl">' + l + "</p></div>";
const VER = "0.1.33-pre";
const LOADLINES = ["فلوسك في أمان، لحظة ونرتّبها لك 💚", "كل جنيه بيتحسب.. ثواني ونبدأ", "بنجهّز محفظتك، ثواني وتبقى جاهزة", "خطوة صغيرة النهارده، راحة بالك بكرة"];
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const dparse = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? /* @__PURE__ */ new Date(v + "T12:00:00") : null;
const mbetween = (a, b) => {
  let n = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (b.getDate() < a.getDate() && b.getDate() !== new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate()) n--;
  return n;
};
const dplan = (sd, ed) => {
  const a = dparse(sd), b = dparse(ed);
  if (!a || !b || b < a) return null;
  const n = Math.max(1, mbetween(a, b) + 1), el = Math.min(n, Math.max(0, mbetween(a, S.now) + 1));
  return { a, n, el, left: n - el };
};
const ymd$1 = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const autoEnd = (sd, t, mo) => {
  const a = dparse(sd);
  if (!a || !(t > 0) || !(mo > 0)) return null;
  const n = Math.max(1, Math.ceil(t / mo - 1e-9)), tm = new Date(a.getFullYear(), a.getMonth() + n - 1, 1, 12), dim = new Date(tm.getFullYear(), tm.getMonth() + 1, 0).getDate();
  tm.setDate(Math.min(a.getDate(), dim));
  const last = Math.round((t - mo * (n - 1)) * 100) / 100;
  return { ed: ymd$1(tm), n, last, small: last > 0 && last < mo - 5e-3 };
};
const dlab = (v) => (/* @__PURE__ */ new Date(v + "T12:00:00")).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });
function gmInfo(g) {
  const [sy, sm] = (g.fs || g.s || S.THIS).split("-").map(Number), k = Math.min(g.m, Math.max(1, S.now.getFullYear() * 12 + S.now.getMonth() + 1 - (sy * 12 + sm) + 1));
  const over = S.now.getFullYear() * 12 + S.now.getMonth() + 1 - (sy * 12 + sm) >= g.m;
  const tag = ("جمعية: " + g.n).slice(0, 30);
  return { k, over, tag, paid: S.store.e.some((x) => x.m === S.THIS && x.n === tag && x.k === "o"), got: S.store.e.some((x) => x.n === ("قبض " + g.n).slice(0, 30) && x.k === "i"), mine: k === g.t };
}
const roHtml = (s) => {
  if (S.store.ro === false || !s.rp.length) return "";
  const sg = (v) => "⁦" + (v < 0 ? "-" : "+") + Math.round(Math.abs(v)).toLocaleString("en-US") + "⁩ ج";
  const rows = s.rp.map((p) => `<div style="${LR}"><span>${mname(p.k)}</span><span class="sub" style="font-size:13px">دخل ${fmt(p.inc)} − مصروف ${fmt(p.sp)} − ادخار ${fmt(p.sv)}</span><b class="${p.net < 0 ? "bad" : "ok"}">${p.net < 0 ? "-" : ""}${fmt(Math.abs(p.net))}</b></div>`).join("");
  return `<details class="card"><summary><b>رصيد مرحّل من الشهور اللي فاتت:</b> <b class="${s.open < 0 ? "bad" : "ok"}">${s.open < 0 ? "-" : ""}${fmt(Math.abs(s.open))}</b></summary>
  <p class="sub" style="font-size:13px">المتبقي = دخل الشهر ${fmt(s.total)} ${sg(s.open)} (مرحّل) − مصروف ${fmt(s.spent)} − ادخار ${fmt(s.sv)} = <b>${fmt(s.left)}</b></p>${rows}
  <p class="sub" style="font-size:13px">المرحّل = مجموع (دخل − مصروف − ادخار) للشهور اللي قبل، والشهور اللي فيها حركات بس. بيتحدّث لوحده لو عدّلت أو نقلت حركة قديمة. تقدر توقفه من «إعدادات».</p></details>`;
};
const gmMiss = (g) => {
  const tag = gmInfo(g).tag;
  return gmKeys(g).filter((k) => k < S.THIS && !S.store.e.some((x) => x.m === k && x.n === tag && x.k === "o"));
};
const gmRetro = (g, nx) => {
  const tag = gmInfo(g).tag;
  return gmMiss(g).map((k, j) => ({ i: nx + j, m: k, d: Math.min(dimOf(k), gmDay(g) || (g.sd && k === g.s ? +g.sd.slice(8, 10) : 1)), k: "o", c: "jam", a: g.a, n: tag, nt: "بأثر رجعي", gi: g.i }));
};
const gmOwn = (g) => {
  const tp = gmInfo(g).tag, tr = ("قبض " + g.n).slice(0, 30), uniq = S.store.gm.filter((y) => gmInfo(y).tag === tp || ("قبض " + y.n).slice(0, 30) === tr).length === 1;
  return S.store.e.filter((x) => x.gi === g.i || !x.gi && uniq && (x.n === tp && x.k === "o" || x.n === tr && x.k === "i"));
};
const gmBal = (e) => {
  const pv = S.store;
  S.store = { ...S.store, e: [...S.store.e, e] };
  try {
    return stats(S.THIS).left;
  } finally {
    S.store = pv;
  }
};
const isGmE = (x) => S.store.gm.some((g) => x.n === ("جمعية: " + g.n).slice(0, 30) || x.n === ("قبض " + g.n).slice(0, 30));
const addM = (sd, n) => {
  const a = dparse(sd);
  if (!a) return "";
  const t = new Date(a.getFullYear(), a.getMonth() + n, 1, 12), dim = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(a.getDate(), dim));
  return ymd$1(t);
};
const gmKeys = (g) => {
  const [sy, sm] = (g.fs || g.s || S.THIS).split("-").map(Number);
  return Array.from({ length: g.m }, (_, j) => mkey(new Date(sy, sm - 1 + j, 1, 12)));
};
const gmNextK = (g) => {
  const tp = gmInfo(g).tag, un = gmKeys(g).filter((k) => !S.store.e.some((x) => x.m === k && x.n === tp && x.k === "o")), fw = un.filter((k) => k >= S.THIS);
  return fw.length ? fw[0] : un.length ? un[0] : "";
};
const mnShort = (k) => (/* @__PURE__ */ new Date(k + "-01T12:00:00")).toLocaleDateString("ar-EG-u-nu-latn", { month: "long" });
const gmDay = (g) => g.dd || (dparse(g.sd) ? Math.min(28, dparse(g.sd).getDate()) : 0);
const dimOf = (k) => {
  const [y, m] = k.split("-").map(Number);
  return new Date(y, m, 0).getDate();
};
const LR = "display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:8px 0;border-top:1px solid rgba(128,128,128,.25)";
function gmFormHtml(g) {
  const f = S.gmForm, t0 = ymd$1(/* @__PURE__ */ new Date()), t1 = dOff(1);
  return `<div class="card edit">${FXH((f.k === "p" ? "سجّل دفع القسط" : "سجّل القبض") + " · " + g.n)}<label for="gfa">المبلغ (جنيه)</label><input id="gfa" type="text" inputmode="decimal" value="${esc(f.a)}"><div class="chips" style="margin-top:10px"><button type="button" class="chip ${f.date === t0 ? "on" : ""}" data-gfd="0">النهارده</button><button type="button" class="chip ${f.date === t1 ? "on" : ""}" data-gfd="1">امبارح</button></div>${f.k === "r" && (S.store.ic || []).length ? `<label for="gfi">مصدر الدخل</label><select id="gfi"><option value="in">بدون</option>${S.store.ic.map((i) => `<option value="${i.v}" ${i.v === f.c ? "selected" : ""}>${esc(i.l)}</option>`).join("")}</select>` : ""}${f.k === "p" ? `<label for="gfc">التصنيف</label><select id="gfc">${CATS.filter((c) => c.v !== "save").map((c) => `<option value="${c.v}" ${c.v === (f.c || "jam") ? "selected" : ""}>${esc(c.l)}</option>`).join("")}</select>` : ""}<label for="gfd">التاريخ</label><input id="gfd" type="date" min="2020-01-01" max="${(/* @__PURE__ */ new Date()).getFullYear() + 1}-12-31" value="${esc(f.date)}"><div class="subhead"><b>${f.k === "p" ? "دفعت منين؟" : "استلمتها فين؟"}</b><small>اختياري</small></div>${srcPick(f.fa === void 0 ? defSrc() : f.fa, "data-gfsrc", "gm")}${f.k === "p" ? srcWarn(f.fa === void 0 ? defSrc() : f.fa, num(f.a)) : ""}<label for="gfn">ملاحظة (اختياري)</label><input id="gfn" type="text" maxlength="30" value="${esc(f.note)}"><p class="msg bad">${esc(f.err || "")}</p><div class="srow2"><button class="btn" id="gfs" type="button">حفظ</button><button class="btn ghost" id="gfx" type="button">إلغاء</button></div></div>`;
}
function gmLog(g) {
  const tag = gmInfo(g).tag;
  const rows = gmKeys(g).map((k, j) => {
    const en = S.store.e.find((x) => x.m === k && x.n === tag && x.k === "o"), key = g.i + ":" + k, fut = k > S.THIS, mine = j + 1 === g.t;
    const lab = `<span><b>${mname(k)}</b>${mine ? " · دورك" : ""}</span>`;
    if (en && S.gmEdit === key) return `<div style="${LR}">${lab}<span class="srow2"><input id="gmea" type="text" inputmode="decimal" value="${en.a}" aria-label="المبلغ" style="width:90px"><input id="gmeday" type="text" inputmode="numeric" value="${en.d}" aria-label="اليوم" style="width:60px"><input id="gmen" type="text" maxlength="30" value="${esc(en.nt || "")}" aria-label="ملاحظة" placeholder="ملاحظة" style="width:120px"><button class="btn" data-gmes="${key}" type="button">حفظ</button><button class="btn ghost" data-gmec="1" type="button">إلغاء</button></span></div>`;
    if (en) return `<div style="${LR}">${lab}<span class="ok">اتدفع ${fmt(en.a)} · يوم ${en.d}${en.nt ? " · " + esc(en.nt) : ""}</span><span class="srow2"><button class="btn sec" data-gmedit="${key}" type="button">تعديل</button><button class="btn ghost" data-gmrm="${key}" type="button">حذف</button></span></div>`;
    return `<div style="${LR}">${lab}<span class="sub">${fut ? "لسه" : "مش متسجل"}</span>${fut ? "" : `<button class="btn sec" data-gmlog="${key}" type="button">سجّل</button>`}</div>`;
  }).join("");
  return `<div class="gmlog">${rows}</div>`;
}
function limCard() {
  const st = stats(S.THIS), rows = budgetRows(S.THIS);
  new Set(rows.map((x) => x.c));
  const nol = CATS.filter((c) => c.v !== "save" && !S.lc.has(c.v)).map((c) => ({ c: c.v, l: c.l, used: st.byCat(c.v) })).filter((c) => c.used > 0).sort((a, b) => b.used - a.used);
  const head = '<p class="eyebrow">حدودك أنت</p><h2>الصرف حسب كل بند</h2>';
  if (!rows.length && !nol.length) return `<section>${head}<p class="sub">لسه ما حطيتش حدود. حط حد شهري لكل بند وهتشوف هنا صرفت قد إيه.</p><a class="btn sec" href="#setup:bg">حط حد لكل بند</a></section>`;
  const top = (x, r) => `<div class="dtop2"><b><span class="cic">${ic(x.c)}</span>${esc(x.l)}</b>${r}</div>`;
  const lim = (x) => {
    const rem = x.lim - x.used, over = rem < 0;
    return `<div class="dcard crow" data-catop="${x.c}" role="button" tabindex="0">${top(x, `<div class="drem ${over ? "bad" : "ok"}">${fmt(Math.abs(rem))}<small>${over ? "عدّيت" : "فاضل"}</small></div>`)}<div class="hb"><div class="b"><i style="width:${Math.min(100, Math.max(2, x.pct))}%${over ? ";background:#d33a45" : ""}"></i></div><div class="t"><span>صرفت ${fmt(x.used)} من ${fmt(x.lim)}</span><span>${Math.round(x.pct)}٪</span></div></div></div>`;
  };
  const free = (x) => `<div class="dcard crow" data-catop="${x.c}" role="button" tabindex="0">${top(x, `<div class="drem">${fmt(x.used)}<small>صرفت</small></div>`)}</div>`;
  let sheet = "";
  if (S.catOpen) {
    const L = rows.find((x) => x.c === S.catOpen), list = st.outs.filter((x) => x.c === S.catOpen).sort((a, b) => b.d - a.d || b.i - a.i), tot = list.reduce((t, x) => t + x.a, 0);
    sheet = `<div class="dsb" id="csb"></div><div class="dsheet" role="dialog" style="max-height:80vh">${XH(catLabel(S.catOpen) + " · " + mname(S.THIS))}<div class="csum"><span>${list.length} حركة</span><b>${fmt(tot)}${L ? " من " + fmt(L.lim) : ""}</b></div>${list.length ? list.map((x) => `<div class="row"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${rowT(x)}</b><small>يوم ${x.d}</small></div></div><b>${fmt(-x.a)}</b></div>`).join("") : '<p class="sub">مفيش حركات في البند ده الشهر ده.</p>'}<button class="btn ghost" id="cno" type="button" style="width:100%;margin-top:8px">قفل</button></div>`;
  }
  return `<section>${head}${rows.map(lim).join("")}${nol.map(free).join("")}<p class="sub" style="font-size:13px"><a href="#budget">كل تفاصيل الحدود</a> · <a href="#setup:bg">تعديل الحدود</a></p></section>${sheet}`;
}
function budgetView() {
  const s = stats(S.THIS), dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate(), day = S.now.getDate(), dl = dim - day + 1;
  const rows = budgetRows(S.THIS), ls = rows.reduce((t, x) => t + x.lim, 0), us = rows.reduce((t, x) => t + x.used, 0);
  const nol = CATS.filter((c) => c.v !== "save" && !(S.store.bg || {})[c.v]).map((c) => ({ l: c.l, v: s.byCat(c.v) })).filter((c) => c.v > 0).sort((a, b) => b.v - a.v);
  const due = S.store.db.filter((x) => x.mo > 0 && debtRem(x) > 0 && !x.py.some((p) => p.m === S.THIS)).filter((x) => !x.dd || S.now.getDate() >= x.dd - 3);
  const gdue = S.store.gm.map((g) => ({ g, ...gmInfo(g) })).filter((x) => !x.over && !x.paid);
  const card = (x) => {
    const rem = x.lim - x.used, over = rem < 0, pace = x.used / Math.max(1, day) * dim;
    return `<div class="card"><div class="hb"><div class="t"><span><b>${esc(x.l)}</b></span><b class="${over ? "bad" : "ok"}">${over ? "عدّيت بـ " + fmt(-rem) : "فاضل " + fmt(rem)}</b></div><div class="b"><i style="width:${Math.min(100, Math.max(2, x.pct))}%${over ? ";background:#d33a45" : ""}"></i></div><div class="t"><span>صرفت ${fmt(x.used)} من ${fmt(x.lim)}</span><span>${Math.round(x.pct)}٪</span></div></div>${!over && rem > 0 ? `<small class="sub">تقدر تصرف ${fmt(rem / dl)} في اليوم لحد آخر الشهر</small>` : ""}${!over && day >= 5 && x.used > 0 && pace > x.lim * 1.05 ? '<br><small class="sub bad">بالمعدل ده هتعدّي الحد قبل آخر الشهر</small>' : ""}</div>`;
  };
  shell(`<section><p class="eyebrow">${mname(S.THIS)}</p><h2>حدود الميزانية</h2>
  ${roHtml(s)}
  ${rows.length ? `<div class="facts"><div><span>مجموع حدودك</span><b>${fmt(ls)}</b></div><div><span>صرفت منها</span><b>${fmt(us)}</b></div><div><span>الفاضل</span><b>${fmt(ls - us)}</b></div></div>` : '<div class="warn"><b>لسه ما حطيتش حدود</b><br>حدد لكل نوع مصروف حد شهري وهتشوف هنا صرفت قد إيه من كل حد.</div>'}
  <p class="sub" style="font-size:13px"><a href="#setup:bg">${rows.length ? "تعديل الحدود" : "حط حد لكل بند"}</a></p></section>
  ${rows.length ? `<section>${rows.map(card).join("")}</section>` : ""}
  ${nol.length ? `<section><p class="eyebrow">من غير حد</p><h2>مصاريف الشهر ده</h2>${nol.map((c) => `<div class="row"><div><b>${esc(c.l)}</b></div><b>${fmt(c.v)}</b></div>`).join("")}</section>` : ""}
  ${due.length || gdue.length ? `<section><p class="eyebrow">ديون وجمعيات</p><h2>أقساط الشهر ده</h2>${due.map((x) => `<div class="row"><div><b>قسط ${x.w === "me" ? "عليك" : "ليك"}: ${esc(x.p)}</b>${x.dd ? `<small>يوم ${x.dd}</small>` : ""}</div><b>${fmt(x.mo)}</b></div>`).join("")}${gdue.map((x) => `<div class="row"><div><b>جمعية ${esc(x.g.n)}</b><small>الشهر ${x.k} من ${x.g.m}${gmDay(x.g) ? " · يوم " + gmDay(x.g) : ""}</small></div><b>${fmt(x.g.a)}</b></div>`).join("")}<p class="sub" style="font-size:13px">${dlink([...due, ...gdue.map((x) => x.g)])}</p></section>` : ""}`);
}
function srcCardHtml() {
  const rows = S.store.fa.map((f) => `<div class="row"><div><b>${esc(f.n)}</b><small>${FTYPE[f.t] || ""}</small></div><b class="${srcBal(f.i) < 0 ? "bad" : ""}">${fmtS(srcBal(f.i))}</b></div>`).join("");
  setTimeout(ensureSrcInit, 250);
  return `<section id="srccard"><p class="eyebrow">فلوسي فين؟</p><h2>مصادر فلوسك</h2>${rows}<div class="row"><div><b>الإجمالي</b></div><b class="${srcTotal() < 0 ? "bad" : "ok"}">${fmtS(srcTotal())}</b></div><a class="btn sec" href="#sources" style="display:block;text-align:center;text-decoration:none">إدارة المصادر</a></section>`;
}
const salFaName = () => {
  const f = S.store.fa.find((y) => S.store.sal && y.i === S.store.sal.fa);
  return f ? f.n : (S.store.fa[0] || { n: "كاش" }).n;
};
function salConfirm(a, upd, fa) {
  const d = Math.min(S.store.sal.d, S.now.getDate());
  const e = { i: S.store.nx, m: S.THIS, d, k: "i", c: "in", a, n: ("مرتب " + mname(S.THIS)).slice(0, 30) };
  if (fa > 0 && S.store.fa.some((f) => f.i === fa)) e.fa = fa;
  const patch = { e: [...S.store.e, e], nx: S.store.nx + 1, salm: { ...S.store.salm || {}, [S.THIS]: { st: "ok", a, d, fa: e.fa || 0 } } };
  if (upd) patch.sal = { ...S.store.sal, a, fa: fa || S.store.sal.fa };
  S.salEd = false;
  toast("اتسجل المرتب ✓");
  save({ ...S.store, ...patch });
}
const SALCSS = "<style>.salcard{background:var(--card);border:1px solid #73a89a;border-radius:18px;padding:14px 16px;margin:0 0 12px;box-shadow:0 4px 18px rgba(115,168,154,.18)}.salcard .salst{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.salcard .salst>b{font-size:22px;white-space:nowrap}.salcard .salsub{font-size:13px;color:var(--ink2)}.salcard .salbtns{display:flex;gap:8px;margin-top:10px}.salcard .salbtns .btn{flex:1;min-height:44px;padding:6px 4px;font-size:14px}.saltag{display:inline-block;background:rgba(115,168,154,.18);color:#2a7a66;font-size:13px;font-weight:700;border-radius:999px;padding:3px 10px;margin-bottom:6px}.salck{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px}.salck input{width:20px;height:20px;accent-color:#2a7a66}</style>";
const salPending = () => S.store.sal && !(S.store.salm || {})[S.THIS] && S.now.getDate() >= S.store.sal.d;
function salCardHtml() {
  if (!salPending()) return "";
  return `${SALCSS}<div class="salcard"><span class="saltag">تأكيد المرتب</span><div class="salst"><div><b>مرتب ${mname(S.THIS)}</b><div class="salsub">بينزل في «${esc(salFaName())}» · يوم ${S.store.sal.d}</div></div><b>${fmt(S.store.sal.a)} ج</b></div><div class="salbtns"><button class="btn" id="salok" type="button">تأكيد الاستلام</button><button class="btn sec" id="saled" type="button">تعديل المبلغ</button><button class="btn ghost" id="salskip" type="button">مش الشهر ده</button></div></div>`;
}
function salEdSheet() {
  if (!S.salEd || !S.store.sal) return "";
  return `<div class="sdscrim" id="salcx"></div><div class="sheet" style="position:fixed;bottom:0;left:0;right:0;z-index:71;background:var(--card);border-radius:22px 22px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.18);padding:18px 18px 26px;max-width:480px;margin:0 auto">${XCSS()}${XH("تعديل مرتب " + mname(S.THIS))}<p class="sub" style="font-size:13px">التعديل ده للشهر ده بس، المرتب الأساسي (${fmt(S.store.sal.a)}) مش هيتغير.</p><label for="slea">مبلغ الشهر ده (جنيه)</label><input id="slea" type="text" inputmode="decimal" value="${S.store.sal.a}"><label>بينزل في</label><div class="chips" data-chips="sle">${S.store.fa.map((f) => `<button type="button" class="chip ${S.salEdFa === f.i ? "on" : ""}" data-sle="${f.i}">${esc(f.n)}</button>`).join("")}</div><label class="salck"><input type="checkbox" id="sleu"> حدّث المرتب الأساسي كمان للشهور الجاية</label><div class="srow2" style="margin-top:14px"><button class="btn" id="sleok" type="button">تأكيد</button><button class="btn ghost" id="slecx" type="button">إلغاء</button></div></div>`;
}
function salaryView() {
  const sm0 = S.store.salm || {};
  const months = Object.keys(sm0).sort().reverse();
  shell(`${SALCSS}<a class="backl" href="#home">${ic("chev")}<span>الرئيسية</span></a>
  <section><p class="eyebrow">كل شهر بتأكده قبل ما يتحسب</p><h2>المرتب</h2>
  ${S.store.sal ? `<div class="card debt"><div class="t2"><b>المرتب الأساسي</b><b class="ok">${fmt(S.store.sal.a)} ج</b></div><small class="sub">يوم القبض: ${S.store.sal.d} من كل شهر · بينزل في «${esc(salFaName())}»</small></div>` : '<p class="sub">عرّف مرتبك مرة واحدة، وكل شهر في يوم القبض هنفتكرك تأكده أو تعدّله. لو شهر عدّى من غير تأكيد، مبيتحسبش مرتب فيه.</p>'}
  ${salPending() ? '<p class="sub" style="font-size:13px">كارت تأكيد مرتب ' + mname(S.THIS) + ' مستنيك على <a href="#home">الرئيسية</a>.</p>' : ""}
  <label for="slaa">المبلغ (جنيه)</label><input id="slaa" type="text" inputmode="decimal" value="${S.store.sal ? S.store.sal.a : S.store.inc || ""}">
  <label for="slad">يوم القبض (من 1 لـ 28)</label><input id="slad" type="text" inputmode="decimal" value="${S.store.sal ? S.store.sal.d : 1}">
  <label>بينزل في</label><div class="chips" data-chips="slf">${S.store.fa.map((f, k) => `<button type="button" class="chip ${(S.store.sal && S.store.sal.fa ? S.store.sal.fa : (S.store.fa[0] || {}).i) === f.i ? "on" : ""}" data-slf="${f.i}">${esc(f.n)}</button>`).join("")}</div>
  <button class="btn" id="slsave" type="button" style="margin-top:10px">${S.store.sal ? "حفظ المرتب" : "تفعيل المرتب"}</button>
  ${S.store.sal ? '<button class="btn ghost" id="slstop" type="button" style="margin-top:8px">إيقاف المرتب</button>' : ""}
  <p class="msg">${esc(S.slmsg)}</p></section>
  ${months.length ? `<section><p class="eyebrow">الشهور اللي فاتت</p><h2>سجل التأكيدات</h2><div class="card" style="padding:4px 14px">${months.map((k) => {
    const v = sm0[k];
    return `<div class="row"><div><b>${mname(k)}</b></div>${v.st === "ok" ? `<b class="ok">${fmt(v.a)} ✓</b>` : '<span class="sub">اتخطى</span>'}</div>`;
  }).join("")}</div><p class="sub" style="font-size:13px">التأكيد بينزّل المرتب كحركة دخل عادية في حركاتك، تقدر تعدّلها أو تمسحها من هناك برضه.</p></section>` : ""}`);
  document.querySelectorAll("[data-slf]").forEach((b) => b.onclick = () => {
    document.querySelectorAll("[data-slf]").forEach((o) => o.classList.toggle("on", o === b));
  });
  $("#slsave").onclick = () => {
    const a = num($("#slaa").value), d = parseInt(digits($("#slad").value), 10), fa = +((document.querySelector("[data-slf].on") || {}).dataset || {}).slf || 0;
    if (!a || !(d >= 1 && d <= 28)) {
      S.slmsg = "اكتب مبلغ صحيح ويوم من 1 لـ 28.";
      return render();
    }
    const first = !S.store.sal;
    const sal = { a, d, fa, sm: first ? S.THIS : S.store.sal.sm };
    S.slmsg = first ? S.store.inc > 0 ? "اتفعل المرتب ✓ الدخل الثابت القديم هيفضل محسوب للشهور اللي فاتت بس، ومن الشهر ده دخلك بييجي من تأكيد المرتب." : "اتفعل المرتب ✓" : "اتحفظ المرتب ✓";
    save({ ...S.store, sal });
  };
  const st = $("#slstop");
  if (st) st.onclick = () => {
    if (!confirm("توقف المرتب؟ تأكيدات الشهور اللي فاتت وحركاتها بتفضل زي ما هي.")) return;
    S.slmsg = "اتوقف المرتب ✓";
    save({ ...S.store, sal: null });
  };
}
const emptyCard = (t, d, btn) => `<div class="empty"><b>${esc(t)}</b><p>${esc(d)}</p><button class="btn" type="button" data-emp="add">${esc(btn)}</button></div>`;
function homeView() {
  const s = stats(S.THIS);
  const dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate(), left = dim - S.now.getDate() + 1;
  const todaySp = s.outs.filter((x) => x.d === S.now.getDate() && x.c !== "save").reduce((t, x) => t + x.a, 0), rs = reservedSplit(), res = rs.fx + rs.sv, free = s.left - res, allow = Math.max(0, (free + todaySp) / left - todaySp);
  const gdue = S.store.gm.map((g) => ({ g, ...gmInfo(g) })).filter((x) => !x.over && !x.paid);
  const need = s.total * S.store.np / 100, want = s.total * (100 - S.store.np - S.store.sp) / 100, sg = s.total * S.store.sp / 100;
  const r = (n, name, detail, val, good) => `<div class="row"><div><b>${n}. ${name}</b><small>${detail}</small></div><span class="${good ? "ok" : "bad"}">${val}</span></div>`;
  const due = S.store.db.filter((x) => x.mo > 0 && debtRem(x) > 0 && !x.py.some((p) => p.m === S.THIS)).filter((x) => !x.dd || S.now.getDate() >= x.dd - 3);
  const recent = [...s.mine].sort((a, b) => b.d - a.d || b.i - a.i).slice(0, 4);
  shell(`${DCSS}
  ${salCardHtml()}
  ${s.total > 0 ? `<div class="allow"><small>تقدر تصرف النهارده</small><b class="${allow > 0 ? "" : "low"}">${fmt(allow)}</b>${allow > 0 ? "" : '<small class="lowt">وصلت لحد النهارده، خلّي الباقي للأيام الجاية</small>'}<small>صرفت النهارده ${fmt(todaySp)} · باقي ${left} يوم في الشهر</small>${res > 0 ? `<small>محجوز: ${fmt(res)}${rs.sv > 0 ? " (فواتير وأقساط وثابت " + fmt(rs.fx) + " · ادخار " + fmt(rs.sv) + ")" : " للفواتير والأقساط والثابت القادم"}</small>` : ""}${free < 0 ? '<small class="bad">المتبقي مش كفاية للثابت والأقساط اللي جاية.</small>' : ""}</div>` : ""}
  ${offerHtml()}${adBannerHtml()}
  <form class="qline" id="qf" autocomplete="off"><input id="qin" type="text" placeholder="أو اكتب: صرفت 50 مواصلات" enterkeyhint="send">${SR ? `<button type="button" class="mic" id="qmic" aria-label="سجّل بصوتك">${ic("mic")}</button>` : ""}${smsOn() ? `<button type="button" class="mic" id="qsms" aria-label="الصق رسالة البنك" title="الصق رسالة البنك">${ic("clip")}</button>` : ""}<button type="submit" class="go">سجّل</button></form><p class="qhint" id="qmsg">اكتب أو اتكلم: «50 مواصلات» · أو دوس + تحت للتسجيل بالتفاصيل</p><div id="qprev"></div>
  ${!S.store.e.length ? emptyCard("أول يوم في فلوسي", "لسه مفيش حركات في المحفظة دي. سجّل أول مصروف أو دخل في ثانية.", "سجّل أول حركة") : s.spent === 0 ? emptyCard("مفيش مصاريف الشهر ده", "الدخل متسجل، بس لسه مفيش مصروف. ابدأ بأول مصروف.", "سجّل مصروف") : ""}
  ${S.store.qk.length ? `<div class="chips qk">${S.store.qk.map((q) => `<button type="button" class="chip" data-qk="${q.i}">${ic(q.c)}<span>${esc(q.l)} · ${fmt(q.a)}</span></button>`).join("")}</div>` : ""}
  <section><p class="eyebrow">${mname(S.THIS)}</p><h2>وضعك دلوقتي</h2>
  <div class="facts"><div><span>إجمالي الدخل</span><b>${fmt(s.total)}</b></div><div><span>مصروف</span><b>${fmt(s.spent)}</b></div><div><span>ادخرته</span><b>${fmt(s.sv)}</b></div><div><span>المتبقي</span><b>${fmt(s.left)}</b></div><div><span>تصرف في اليوم (${left} يوم باقي)</span><b>${fmt(Math.max(0, free) / left)}</b></div></div>
  ${roHtml(s)}
  ${srcCardHtml()}
  ${s.left < 0 ? `<div class="warn"><b>الرصيد بالسالب</b><br>مصروفك وادخارك أكتر من المتاح (دخل الشهر + المرحّل) بـ ${fmt(-s.left)}.</div>` : ""}</section>
  ${wlAlert()}
  ${(() => {
    const bad = budgetRows(S.THIS).filter((x) => x.pct >= 80);
    return bad.length ? `<div class="warn">${bad.map((x) => `<b>${x.pct >= 100 ? "عديت" : "قربت من"} ميزانية ${esc(x.l)}</b>: ${fmt(x.used)} من ${fmt(x.lim)} (${Math.round(x.pct)}٪)`).join("<br>")}</div>` : "";
  })()}
  ${gdue.length ? `<div class="warn">${gdue.map((x) => `<b>قسط جمعية ${esc(x.g.n)}</b> ${fmt(x.g.a)} (الشهر ${x.k} من ${x.g.m})${gmNextK(x.g) ? " · الدور على " + mname(gmNextK(x.g)) : ""}${gmDay(x.g) ? " · ميعاده يوم " + gmDay(x.g) : ""}${x.mine ? " · الشهر ده دورك تقبض " + fmt(x.g.a * x.g.m) : ""}`).join("<br>")}<br>${dlink(gdue.map((x) => x.g))}</div>` : ""}
  ${due.length ? `<section><p class="eyebrow">أقساط مستحقة</p><h2>الشهر ده</h2>${due.map((x) => `<div class="dcard"><div class="dtop2"><b>${esc(x.p)}</b><div class="drem ${x.w === "me" ? "bad" : "ok"}">${fmt(x.mo)}<small>القسط${x.dd ? " · يوم " + x.dd : ""}</small></div></div><div class="dtags"><span class="dtag w">${x.w === "me" ? "عليك" : "ليك"}</span>${x.cg ? `<span class="dtag">${ic(x.cg)}${esc(dcatL(x.cg))}</span>` : ""}</div><button class="dpay" data-hpay="${x.i}" type="button">${x.w === "me" ? "سجّل دفعة" : "سجّل استلام"}</button></div>`).join("")}</section>` : ""}
  ${recent.length ? `<section><p class="eyebrow">آخر حركاتك</p><h2>الأخيرة</h2><div class="dcard" style="padding:4px 14px">${recent.map((x) => `<div class="row"><div class="ri"><span class="ico">${ic(rowIc(x))}</span><div><b>${rowT(x)}</b><small>يوم ${x.d}</small></div></div><div style="text-align:end"><b class="${x.k === "i" ? "ok" : ""}">${x.k === "i" ? "+" : "-"}${fmt(x.a)}</b><div class="hact"><button class="btn ghost" data-hedit="${x.i}" type="button">تعديل</button><button class="btn ghost" data-hdel="${x.i}" type="button">حذف</button></div></div></div>`).join("")}</div></section>` : ""}
  ${limCard()}
  ${S.store.gl.length ? `<section><p class="eyebrow">أهدافك</p><h2>الادخار</h2><div class="card">${S.store.gl.map((g, ix) => goalBox(g, ix)).join("")}</div></section>` : ""}
  ${s.total > 0 && !budgetRows(S.THIS).length ? `<section><p class="eyebrow">الحدود المقترحة</p><h2>ضروريات ورغبات وادخار</h2>
  ${r(1, `ضروريات (${S.store.np}٪)`, `الحد ${fmt(need)}، صرفت ${fmt(s.bucket("need"))}`, fmt(need - s.bucket("need")), s.bucket("need") <= need)}
  ${r(2, `رغبات (${100 - S.store.np - S.store.sp}٪)`, `الحد ${fmt(want)}، صرفت ${fmt(s.bucket("want"))}`, fmt(want - s.bucket("want")), s.bucket("want") <= want)}
  ${r(3, `ادخار (${S.store.sp}٪)`, `الهدف ${fmt(sg)}، ادخرت ${fmt(s.bucket("save"))}`, fmt(s.bucket("save")), s.bucket("save") >= sg)}
  <p class="sub" style="font-size:13px">الرقم على الشمال هو المتبقي من الحد. غيّر النسب من «إعدادات».</p></section>` : ""}${salEdSheet()}`);
  {
    const ha = $("#heroadd");
    if (ha) ha.onclick = openSheet;
  }
  bindGoalBox();
  document.querySelectorAll("[data-hedit]").forEach((b) => b.onclick = () => {
    S.pendEd = +b.dataset.hedit;
    location.hash = "#reports";
  });
  document.querySelectorAll("[data-hdel]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.hdel, x = S.store.e.find((y) => y.i === id);
    if (!x) return;
    if (isGmE(x)) {
      toast("حركة الجمعية تتعدل من تاب الجمعيات");
      return;
    }
    if (!confirm("تحذف الحركة دي؟")) return;
    save({ ...S.store, e: S.store.e.filter((y) => y.i !== id) });
    toast("اتحذفت");
  });
  {
    const qs = $("#qsms");
    if (qs) qs.setAttribute("aria-pressed", "false");
    qs.onclick = () => {
      try {
        micKill();
        micRec(false);
      } catch (e) {
      }
      qs.classList.add("on");
      qs.setAttribute("aria-pressed", "true");
      const g = smsGate();
      if (!g.ok) {
        const m = $("#qmsg");
        if (m) m.textContent = g.why;
        return;
      }
      S.sh = { kind: "o", auto: true, cat: "other", goal: 0, date: ymd$1(/* @__PURE__ */ new Date()), amt: "", note: "", sub: 0, adding: false, nl: "", ng: "", smsbox: true };
      drawSheet();
      setTimeout(() => {
        const t = $("#smsta");
        if (t) t.focus();
      }, 80);
    };
  }
  $("#qf").onsubmit = (ev) => {
    ev.preventDefault();
    quickAdd($("#qin").value);
  };
  const mb = $("#qmic");
  if (mb) mb.onclick = () => micToggle();
  const adx = $("#adx");
  if (adx) adx.onclick = () => {
    try {
      localStorage.setItem("fulusi.adx", (/* @__PURE__ */ new Date()).toDateString());
    } catch (e) {
    }
    render();
  };
  {
    const qi = $("#qin");
    if (qi) qi.oninput = () => {
      S.qForce = "";
      qPrev();
    };
  }
  document.querySelectorAll("[data-qk]").forEach((b) => b.onclick = () => {
    const q = S.store.qk.find((x) => x.i === +b.dataset.qk);
    if (!q) return;
    const e = { i: S.store.nx, m: S.THIS, d: S.now.getDate(), k: "o", c: q.c, a: q.a, n: q.l.slice(0, 30) };
    toast("اتسجل " + q.l + " ✓" + budgetNote(q.c, q.a));
    save({ ...S.store, e: [...S.store.e, e], nx: S.store.nx + 1 });
  });
  const sok = $("#salok");
  if (sok) sok.onclick = () => salConfirm(S.store.sal.a, false, S.store.sal.fa || 0);
  const ssk = $("#salskip");
  if (ssk) ssk.onclick = () => {
    toast("اتخطى مرتب " + mname(S.THIS));
    save({ ...S.store, salm: { ...S.store.salm || {}, [S.THIS]: { st: "skip" } } });
  };
  const sed = $("#saled");
  if (sed) sed.onclick = () => {
    S.salEd = true;
    S.salEdFa = S.store.sal.fa || (S.store.fa[0] || {}).i || 0;
    render();
  };
  const scx = $("#salcx");
  if (scx) scx.onclick = () => {
    S.salEd = false;
    render();
  };
  const secx = $("#slecx");
  if (secx) secx.onclick = () => {
    S.salEd = false;
    render();
  };
  document.querySelectorAll("[data-sle]").forEach((b) => b.onclick = () => {
    S.salEdFa = +b.dataset.sle;
    document.querySelectorAll("[data-sle]").forEach((o) => o.classList.toggle("on", o === b));
  });
  const seok = $("#sleok");
  if (seok) seok.onclick = () => {
    const a = num($("#slea").value);
    if (!a) return;
    salConfirm(a, $("#sleu").checked, S.salEdFa);
  };
}
const DLEG = [["fam", "أهل وأصحاب"], ["loan", "قرض بنك"], ["card", "بطاقة ائتمان"], ["dev", "جهاز أو شراء بالتقسيط"], ["work", "شغل وتجارة"], ["med", "علاج"], ["edu", "دراسة"], ["oth", "أخرى"]];
const dcats = () => CATS.filter((c) => c.v !== "save").map((c) => [c.v, c.l]);
const dOpts = (cur) => dcats().concat(DLEG.filter((c) => c[0] === cur));
const dcgOk = (k, s) => DLEG.some((c) => c[0] === k) || CATS.slice(0, N0).some((c) => c.v === k && k !== "save") || (s && s.cc || []).some((c) => c.v === k);
const dcatL = (k) => {
  const a = CATS.find((c) => c.v === k);
  if (a) return a.l;
  const b = DLEG.find((c) => c[0] === k);
  return b ? b[1] : "";
};
const DTYPES = [["", "أقساط"], ["lump", "مبلغ واحد بميعاد"], ["open", "مفتوح (براحتي)"]];
const DFORM_IDS = ["dp", "dt", "dm", "dd", "dsd", "ded", "dn", "dld"];
const dFormSnap = () => {
  const o = {};
  DFORM_IDS.forEach((id) => {
    const el = $("#" + id);
    if (el) o[id] = el.value;
  });
  return o;
};
const dFormRestore = (o) => {
  DFORM_IDS.forEach((id) => {
    const el = $("#" + id);
    if (el && o[id] !== void 0) el.value = o[id];
  });
};
const dcPick = (id, cur) => '<div class="dcgrid">' + dOpts(cur).map((c) => `<button type="button" class="mdcat ${c[0] === cur ? "on" : ""}" data-dcp="${c[0]}" data-dci="${id}">${ic(c[0])}<span>${esc(c[1])}</span></button>`).join("") + "</div>";
const catOk = (c) => CATS.some((x) => x.v === c && x.v !== "save");
const nextLine = (x) => {
  const rem = debtRem(x);
  if (rem <= 0) return { t: "تم السداد ✓", w: 0 };
  const last = x.py.length ? [...x.py].sort((q, w) => (q.m + String(q.d).padStart(2, "0")).localeCompare(w.m + String(w.d).padStart(2, "0"))).pop() : null;
  if (x.ty === "lump") {
    const d = lumpDays(x);
    if (d === null) return { t: "مبلغ واحد · من غير ميعاد", w: 0 };
    return d < 0 ? { t: "فات الميعاد " + -d + " يوم", w: 1 } : d === 0 ? { t: "الميعاد النهارده", w: 1 } : { t: "الميعاد بعد " + (d === 1 ? "يوم" : d === 2 ? "يومين" : d + " أيام"), w: d <= 3 ? 1 : 0 };
  }
  if (x.ty === "open") return { t: last ? "مفتوح · آخر دفعة " + last.d + "/" + last.m.slice(5) : "مفتوح · لسه ما اتدفعش حاجة", w: 0 };
  if (x.mo && x.dd) {
    const paidNow = x.py.some((y) => y.m === S.THIS), t0 = /* @__PURE__ */ new Date(TODAY + "T12:00:00"), mo = Math.min(x.mo, rem);
    if (!paidNow) {
      const due = new Date(t0.getFullYear(), t0.getMonth(), Math.min(28, x.dd), 12), d = Math.round((due - t0) / 864e5);
      if (d < 0) return { t: "فات ميعاد القسط " + -d + " يوم · " + fmt(mo), w: 1 };
      if (d === 0) return { t: "القسط النهارده · " + fmt(mo), w: 1 };
      return { t: "القسط الجاي يوم " + x.dd + " (بعد " + d + " يوم) · " + fmt(mo), w: d <= 3 ? 1 : 0 };
    }
    const nx = new Date(t0.getFullYear(), t0.getMonth() + 1, 1, 12);
    return { t: "القسط الجاي يوم " + x.dd + " " + nx.toLocaleDateString("ar-EG-u-nu-latn", { month: "long" }) + " · " + fmt(mo), w: 0 };
  }
  return { t: x.mo ? "قسط " + fmt(x.mo) : last ? "آخر دفعة " + last.d + "/" + last.m.slice(5) : "", w: 0 };
};
const lumpDays = (x) => {
  if (x.ty !== "lump" || !x.ld) return null;
  const a = /* @__PURE__ */ new Date(x.ld + "T12:00:00"), b = /* @__PURE__ */ new Date(TODAY + "T12:00:00");
  return Math.round((a - b) / 864e5);
};
const debtPaid = (x) => x.py.reduce((t, p) => t + p.a, 0);
const debtRem = (x) => Math.max(0, x.t - debtPaid(x));
const TODAY = S.THIS + "-" + String(S.now.getDate()).padStart(2, "0");
const payTag = (x) => ((x.w === "me" ? "قسط " : "استلام ") + x.p).slice(0, 30);
const payCand = (x, p) => S.store.e.filter((en) => en.k === (x.w === "me" ? "o" : "i") && en.n === payTag(x) && en.m === p.m && en.d === p.d && en.a === p.a);
const payLink = (x, p) => {
  if (p.e) return S.store.e.find((en) => en.i === p.e) || null;
  const c = payCand(x, p);
  if (c.length !== 1) return null;
  const same = S.store.db.reduce((t, y) => t + y.py.filter((q) => payTag(y) === payTag(x) && q.m === p.m && q.d === p.d && q.a === p.a).length, 0);
  return same === 1 ? c[0] : null;
};
const payAmb = (x, p) => !p.e && !payLink(x, p) && payCand(x, p).length > 0;
const histHtml = (x) => {
  if (S.histOpen !== x.i) return "";
  const rows = x.py.map((p, k) => ({ p, k })).sort((a, b) => (b.p.m + String(b.p.d).padStart(2, "0")).localeCompare(a.p.m + String(a.p.d).padStart(2, "0")) || b.k - a.k);
  if (!rows.length) return '<div class="tl"><div class="it"><small>مفيش دفعات متسجلة لسه.</small></div></div>';
  return `<div class="tl">${rows.map(({ p, k }) => {
    const lk = payLink(x, p), ds = p.d + "/" + p.m.slice(5) + "/" + p.m.slice(0, 4), key = x.i + "_" + k;
    if (S.hEdit === key) return `<div class="card edit"><b>تعديل دفعة ${ds}</b><label for="hea">المبلغ (جنيه)</label><input id="hea" type="text" inputmode="decimal" value="${p.a}"><label for="hed">التاريخ</label><input id="hed" type="date" value="${p.m}-${String(p.d).padStart(2, "0")}" max="${TODAY}">${lk ? `<small class="sub">الحركة المرتبطة في الحركات هتتعدل معاها.</small>` : ""}<div class="srow2"><button class="btn" data-hsave="${key}" type="button">حفظ</button><button class="btn ghost" data-hno="1" type="button">إلغاء</button></div><p class="msg" id="hmsg"></p></div>`;
    return `<div class="it"><div><b><span class="dot"></span>${fmt(p.a)}</b><small>${ds}${lk ? " · مسجلة في الحركات" : payAmb(x, p) ? " · فيه حركة شبهها مش مؤكد إنها ليها، هتفضل زي ما هي" : ""}</small></div><div class="srow2"><button class="btn ghost" data-hedit="${key}" type="button">تعديل</button><button class="btn ghost" data-hdel="${key}" type="button">${S.hDel === key ? "تأكيد التراجع" : "تراجع"}</button></div></div>`;
  }).join("")}</div>`;
};
function dformFields() {
  return `  <label for="dp">${S.dform.w === "me" ? "لمين؟ (اسم الشخص أو الجهة)" : "مين عليه؟"}</label><input id="dp" type="text" maxlength="30" value="${esc(S.dKeep.dp || "")}">
  <label for="dt">المبلغ الكلي (جنيه)</label><input id="dt" type="text" inputmode="decimal" value="${esc(S.dKeep.dt || "")}">
  <label>نوع الدين</label><div class="tcs" data-chips="dty">${[["", "أقساط", "قسط شهري ثابت وتواريخ بداية ونهاية"], ["lump", "مبلغ واحد بميعاد", "تسدده كله أو على دفعات قبل الميعاد"], ["open", "مفتوح", "من غير ميعاد ولا قسط، سدد براحتك"]].map(([v, l, d]) => `<button type="button" class="tc ${v === S.dty ? "on" : ""}" data-v="${v}"><b>${l}</b><small>${d}</small></button>`).join("")}</div>
  <label>التصنيف (اختياري)</label>${dcPick("new", S.dcgNew)}
  ${S.dty === "lump" ? `<label for="dld">ميعاد السداد (اختياري)</label><input id="dld" type="date" value="${esc(S.dKeep.dld || "")}">` : ""}
  <div id="dinst"${S.dty ? " hidden" : ""}>
  <label for="dm">القسط الشهري (اختياري)</label><input id="dm" type="text" inputmode="decimal" value="${esc(S.dKeep.dm || "")}">
  <label for="dd">يوم القسط من الشهر (اختياري، 1 لـ 28)</label><input id="dd" type="text" inputmode="numeric" value="${esc(S.dKeep.dd || "")}">
  <label for="dsd">تاريخ أول قسط / البداية (اختياري)</label><input id="dsd" type="date" value="${esc(S.dKeep.dsd || "")}">
  <label for="ded">تاريخ النهاية (اختياري، لو كتبت القسط الشهري وأول قسط بيتحسب لوحده)</label><input id="ded" type="date" value="${esc(S.dKeep.ded || "")}">
  <p class="sub" id="dprev"></p>
  <div class="chips" style="margin-top:8px"><button type="button" class="chip on" id="dpast">لو البداية فاتت: اعتبر الأقساط اللي عدّت اتسددت</button></div></div>
  <label for="dn">ملاحظة (اختياري)</label><input id="dn" type="text" maxlength="40" value="${esc(S.dKeep.dn || "")}">
  <button type="button" class="dtg ${S.dsrcOn ? "on" : ""}" id="dsrct"><span>${S.dform.w === "me" ? "الفلوس دخلت معاك دلوقتي؟ سجّلها كدخل" : "الفلوس خرجت منك دلوقتي؟ سجّلها كمصروف"}</span><span class="dsw"></span></button>
  ${S.dsrcOn ? `<div class="subhead"><b>${S.dform.w === "me" ? "دخلت على أنهي مصدر؟" : "خرجت من أنهي مصدر؟"}</b><small>بتتسجل حركة بنفس مبلغ الدين</small></div>${srcPick(S.dsrcFa === void 0 ? defSrc() : S.dsrcFa, "data-dsrc", "dbt")}` : ""}
  ${shChips()}<button class="btn" id="dadd" type="button">إضافة</button><p class="msg" id="dmsg">${esc(S.dmsg)}</p>`;
}
function gmAddForm() {
  return `<div id="gform"><section>${FXH("إضافة جمعية")}
  <label for="gmn">اسم الجمعية</label><input id="gmn" type="text" maxlength="24">
  <label for="gma">القسط الشهري (جنيه)</label><input id="gma" type="text" inputmode="decimal">
  <label for="gmsd">تاريخ البداية (اختياري)</label><input id="gmsd" type="date">
  <label for="gmfsnow" class="sub" style="display:flex;gap:8px;align-items:center;font-size:14px;margin:8px 0"><input type="checkbox" id="gmfsnow" style="width:20px;height:20px;flex:none"> احسب من الشهر الحالي (الشهور اللي فاتت متتحسبش ومتظهرش كمتأخرة)</label>
  <label for="gmm">عدد الأشهر (عدد الأعضاء)</label><input id="gmm" type="text" inputmode="numeric">
  <label for="gmed">تاريخ النهاية (بيتحسب لوحده من البداية وعدد الأشهر)</label><input id="gmed" type="date">
  <p class="sub" id="gmprev"></p>
  <div class="chips" id="gmretrow" style="display:none"><button type="button" class="chip on" id="gmretro"></button></div>
  <label for="gmdd">يوم الدفع في الشهر</label><select id="gmdd"><option value="0">نفس يوم البداية</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("")}</select>
  <label for="gmt">دورك في الشهر رقم كام</label><input id="gmt" type="text" inputmode="numeric">
  ${shChips()}<button class="btn sec" id="addgm" type="button">إضافة جمعية</button><p class="sub bad" id="smsg"></p></section></div>`;
}
const gmPayD = (g, k) => {
  const d0 = dparse(g.sd) || /* @__PURE__ */ new Date();
  const day = gmDay(g) || d0.getDate();
  const [by, bm] = (g.fs || g.s || S.THIS).split("-").map(Number);
  const dt = new Date(by, bm - 1 + (k - 1), 1);
  const dim = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
  return Math.min(day, dim) + "/" + (dt.getMonth() + 1);
};
const gmTurn = (g, f) => {
  const mine = f.mine && !f.got;
  const pd = gmPayD(g, f.k);
  return f.over ? "" : `<div style="position:absolute;left:12px;top:14px;width:70px;text-align:center;line-height:1.2;pointer-events:none"><b style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0 auto;border-radius:12px;background:${mine ? "#4d7f72" : "rgba(115,168,154,.18)"};color:${mine ? "#fff" : "#4d7f72"};font-size:20px;font-weight:800">${f.k}</b><small style="display:block;font-size:13px;white-space:nowrap;color:#4d7f72;opacity:.9">${mine ? "دورك" : "الدور"} · ${pd}</small></div>`;
};
function gmCards() {
  if (!S.store.gm.length) return `<div class="warn"><b>مفيش جمعيات مسجلة</b><br>ضيف جمعية من فوق.</div>`;
  const badge = '<i style="font-style:normal;font-size:13px;padding:1px 6px;border-radius:8px;background:rgba(115,168,154,.18);color:#4d7f72;margin-inline-start:6px;vertical-align:middle">مشترك</i>';
  return `<section>${S.store.gm.map((g) => {
    const f = gmInfo(g), op = S.gmCardOpen === g.i, left = Math.max(0, g.m - f.k + 1 - (f.paid ? 1 : 0));
    return `<div class="card debt ${op ? "open" : ""}" style="position:relative">
    ${gmTurn(g, f)}
    <div class="t2" data-gtog="${g.i}" role="button" tabindex="0"${f.over ? "" : ' style="margin-left:80px"'}><b>${esc(g.n)}${g.sh ? badge : ""}</b><span class="ok">تقبض ${fmt(g.a * g.m)}</span></div>
    <small class="sub">قسط ${fmt(g.a)} شهرياً · ${g.m} أشهر${f.over ? " · خلصت" : " · فاضل " + left + " قسط"}</small>
    <div class="hb" style="margin-inline-end:${f.over ? "0" : "80px"}"><div class="b"><i style="width:${Math.max(2, f.k / g.m * 100)}%"></i></div><div class="t"><span>${f.over ? "خلصت" : ""}</span><span>${f.mine && !f.got ? "دورك دلوقتي" : f.got ? "قبضت ✓" : ""}</span></div></div>
    ${f.over ? "" : (() => {
      const nk = gmNextK(g);
      return nk ? `<div class="dnext">${ic("clock")}<span>الدور الجاي: شهر ${mnShort(nk)} · ${fmt(g.a)}</span></div>` : `<div class="dnext">${ic("clock")}<span>كل الأقساط اتسجلت ✓</span></div>`;
    })()}
    <div class="dbody"${op ? "" : " hidden"}>
    ${g.fs && g.fs !== g.s ? `<small class="sub" style="display:block">بيتحسب من ${mname(g.fs)} · ${g.m} شهر</small>` : g.sd ? `<small class="sub" style="display:block">من ${dlab(g.sd)} لحد ${dlab(g.ed)} · بدأت ${mname(g.s || S.THIS)}</small>` : ""}
    ${f.over ? "" : g.fs && g.fs !== g.s ? `<div class="srow2"><button class="btn ghost" data-gmfsset="${g.i}" type="button">رجّع الحساب من تاريخ البداية</button></div>` : `<div class="srow2"><button class="btn sec" data-gmfsset="${g.i}" type="button">احسب من الشهر الحالي (الشهور الفايتة متتحسبش)</button></div>`}
    ${f.over ? "" : `<small class="sub" style="display:block">باقي تدفع ${fmt(g.a * left)}</small>`}
    <label>يوم الدفع في الشهر</label><select data-gmdd="${g.i}" aria-label="يوم الدفع"><option value="0"${gmDay(g) ? "" : " selected"}>لسه ما حددتش</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}"${gmDay(g) === i + 1 ? " selected" : ""}>${i + 1}</option>`).join("")}</select>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${f.over ? "" : `<button class="btn sec" data-gmpay="${g.i}" type="button" ${f.paid ? "disabled" : ""}>${f.paid ? "قسط الشهر اتسجل ✓" : "سجّل قسط الشهر"}</button>`}${f.mine && !f.got ? `<button class="btn" data-gmrecv="${g.i}" type="button">استلمت ${fmt(g.a * g.m)}</button>` : ""}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><button class="btn ghost" data-gmlogt="${g.i}" type="button">${S.gmOpen[g.i] ? "اقفل سجل الدفع" : "سجل الدفع (" + gmOwn(g).length + ")"}</button><button class="btn ghost" data-gsh="${g.i}" type="button">${S.shOpen === "gm:" + g.i ? "اقفل المشاركة" : "مشاركة"}</button><button class="btn ghost" data-gmdel="${g.i}" type="button">حذف</button></div>
    ${S.gmOpen[g.i] ? gmLog(g) : ""}
    ${S.shOpen === "gm:" + g.i ? shBox("gm", g) : ""}
    ${gmMiss(g).length ? `<div class="srow2"><button class="btn sec" data-gmretro="${g.i}" type="button">سجّل الأقساط الفايتة (${gmMiss(g).length} × ${fmt(g.a)})</button></div>` : ""}
    ${S.gmForm && S.gmForm.i === g.i ? gmFormHtml(g) : ""}
    </div></div>`;
  }).join("")}</section>`;
}
function bindGm() {
  const gprev = () => {
    const pl = dplan($("#gmsd").value, $("#gmed").value), el = $("#gmprev"), a = num($("#gma").value);
    if (!$("#gmsd").value || !$("#gmed").value) {
      el.textContent = "";
      return;
    }
    if (!pl) {
      el.textContent = "تاريخ النهاية لازم يكون بعد البداية.";
      return;
    }
    if (pl.n >= 2 && pl.n <= 60) $("#gmm").value = pl.n;
    el.textContent = "المدة " + pl.n + " شهر" + (pl.el > 0 ? " · عدّى " + pl.el + " وفاضل " + pl.left + (a ? " · باقي تدفع " + fmt(a * pl.left) : "") : " · لسه ما بدأتش");
  };
  const gmFromStart = () => {
    const m = parseInt(digits($("#gmm").value), 10);
    if ($("#gmsd").value && m >= 2 && m <= 60) $("#gmed").value = addM($("#gmsd").value, m - 1);
    gprev();
  };
  const gretro = () => {
    const sd = dparse($("#gmsd").value), a = num($("#gma").value), m = parseInt(digits($("#gmm").value), 10), row = $("#gmretrow");
    if (!sd || !a || !(m >= 2 && m <= 60)) {
      row.style.display = "none";
      return;
    }
    const g0 = { s: mkey(sd), sd: $("#gmsd").value, m, n: $("#gmn").value.trim() || "جمعية" };
    const n = gmKeys(g0).filter((k) => k < S.THIS).length;
    if (!n) {
      row.style.display = "none";
      return;
    }
    row.style.display = "";
    $("#gmretro").textContent = "سجّل الأقساط اللي عدّت (" + n + " × " + fmt(a) + " = " + fmt(n * a) + ") واخصمها من رصيدك";
  };
  if ($("#addgm")) {
    $("#gmretro").onclick = () => $("#gmretro").classList.toggle("on");
    ["gmsd", "gmm", "gma", "gmed", "gmn"].forEach((id) => $("#" + id).addEventListener("input", gretro));
    $("#gmsd").addEventListener("input", gmFromStart);
    $("#gmm").addEventListener("input", gmFromStart);
    ["gmed", "gma"].forEach((id) => $("#" + id).addEventListener("input", gprev));
    if ($("#gmprev")) $("#gmprev").dataset.orig = $("#gmprev").innerHTML;
    if ($("#gmfsnow")) $("#gmfsnow").onchange = () => {
      const on = $("#gmfsnow").checked, rr = $("#gmretrow"), pv = $("#gmprev");
      if (rr) {
        if (on) {
          rr.dataset.disp = rr.style.display || "none";
          rr.style.display = "none";
        } else if (rr.dataset.disp !== void 0) rr.style.display = rr.dataset.disp;
      }
      if (pv) pv.innerHTML = on ? "بيتحسب من " + mname(S.THIS) + " · " + (parseInt(digits($("#gmm").value), 10) || "") + " شهر" : pv.dataset.orig || pv.innerHTML;
    };
    $("#addgm").onclick = () => {
      const gsd = $("#gmsd").value, ged = $("#gmed").value, gpl = gsd && ged ? dplan(gsd, ged) : null;
      if ((gsd || ged) && !gpl) {
        $("#smsg").textContent = "اكتب تاريخ البداية والنهاية صح (النهاية بعد البداية).";
        return;
      }
      if (gpl && gpl.n >= 2 && gpl.n <= 60) $("#gmm").value = gpl.n;
      const a = num($("#gma").value), m = parseInt(digits($("#gmm").value), 10), t = parseInt(digits($("#gmt").value), 10), n = $("#gmn").value.trim() || "جمعية";
      if (!a || !(m >= 2 && m <= 60) || !(t >= 1 && t <= m)) {
        $("#smsg").textContent = "اكتب القسط وعدد الأشهر (2 أو أكتر) ودورك من 1 لحد عدد الأشهر.";
        return;
      }
      const g1 = { i: nid(S.store.gm), n: n.slice(0, 24), a, m, t, dd: +$("#gmdd").value || (gpl ? Math.min(28, gpl.a.getDate()) : 0), s: gpl ? mkey(gpl.a) : S.THIS, sd: gpl ? gsd : "", ed: gpl ? ged : "", ...$("#gmfsnow") && $("#gmfsnow").checked ? { fs: S.THIS } : {}, ...shSel() ? { sh: 1 } : {} };
      const retro = $("#gmretrow").style.display !== "none" && $("#gmretro").classList.contains("on") ? gmRetro(g1, S.store.nx) : [];
      toast("اتضافت الجمعية ✓" + (retro.length ? " · اتسجل " + retro.length + " قسط فات" : ""));
      save({ ...S.store, gm: [...S.store.gm, g1], e: [...S.store.e, ...retro], nx: S.store.nx + retro.length });
    };
  }
  document.querySelectorAll("[data-gmretro]").forEach((b) => b.onclick = () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.gmretro);
    if (!g) return;
    const add = gmRetro(g, S.store.nx);
    if (!add.length) return;
    if (!confirm("هتسجل " + add.length + " قسط فات × " + fmt(g.a) + " = " + fmt(add.length * g.a) + " وتتخصم من رصيدك في شهورها. تكمّل؟")) return;
    toast("اتسجل " + add.length + " قسط ✓");
    save({ ...S.store, e: [...S.store.e, ...add], nx: S.store.nx + add.length });
  });
  document.querySelectorAll("[data-gmdel]").forEach((b) => b.onclick = () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.gmdel);
    if (!g) return;
    const own = gmOwn(g), pay = own.filter((x) => x.k === "o").reduce((t, x) => t + x.a, 0), rec = own.filter((x) => x.k === "i").reduce((t, x) => t + x.a, 0), ids = new Set(own.map((x) => x.i));
    const msg = own.length ? "هتحذف جمعية «" + g.n + "» و " + own.length + " حركة مرتبطة بيها (دفعات " + fmt(pay) + (rec ? " · قبض " + fmt(rec) : "") + "). الرصيد والترحيل والتقارير هيتحدّثوا. تكمّل؟" : "تحذف الجمعية دي؟ مفيش حركات مرتبطة بيها.";
    if (!confirm(msg)) return;
    save({ ...S.store, gm: S.store.gm.filter((x) => x.i !== g.i), e: S.store.e.filter((x) => !ids.has(x.i)) });
  });
  const gfKeep = () => {
    if (!S.gmForm) return;
    if ($("#gfa")) S.gmForm.a = $("#gfa").value;
    if ($("#gfn")) S.gmForm.note = $("#gfn").value;
    if ($("#gfc")) S.gmForm.c = $("#gfc").value;
    if ($("#gfi")) S.gmForm.c = $("#gfi").value;
    if ($("#gfd") && /^\d{4}-\d{2}-\d{2}$/.test($("#gfd").value)) S.gmForm.date = $("#gfd").value;
  };
  document.querySelectorAll("[data-gmpay]").forEach((b) => b.onclick = () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.gmpay);
    if (!g) return;
    S.gmForm = { i: g.i, k: "p", a: String(g.a), date: ymd$1(/* @__PURE__ */ new Date()), note: "", err: "" };
    render();
  });
  document.querySelectorAll("[data-gmrecv]").forEach((b) => b.onclick = () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.gmrecv);
    if (!g) return;
    S.gmForm = { i: g.i, k: "r", a: String(g.a * g.m), date: ymd$1(/* @__PURE__ */ new Date()), note: "", err: "" };
    render();
  });
  document.querySelectorAll("[data-gfsrc]").forEach((b) => b.onclick = () => {
    gfKeep();
    const v = +b.dataset.gfsrc, cur = S.gmForm.fa === void 0 ? defSrc() : S.gmForm.fa;
    S.gmForm.fa = cur === v ? 0 : v;
    render();
  });
  document.querySelectorAll("[data-qsadd]").forEach((b) => {
    if (b.dataset.qsadd === "gm") b.onclick = () => {
      gfKeep();
      S.qsAdd = "gm";
      render();
      setTimeout(() => {
        const q = $("#qsn");
        if (q) q.focus();
      }, 50);
    };
  });
  if (S.gmForm && $("#qsno")) $("#qsno").onclick = () => {
    gfKeep();
    S.qsAdd = null;
    render();
  };
  if (S.gmForm && $("#qsok")) $("#qsok").onclick = () => {
    gfKeep();
    const f = qsCreate();
    if (!f) return;
    S.gmForm.fa = f.i;
    S.qsAdd = null;
    save({ ...S.store, fa: [...S.store.fa, f] });
  };
  document.querySelectorAll("[data-gfd]").forEach((b) => b.onclick = () => {
    gfKeep();
    S.gmForm.date = dOff(+b.dataset.gfd);
    render();
  });
  if ($("#gfd")) $("#gfd").onchange = () => {
    gfKeep();
    render();
  };
  if ($("#gfx")) $("#gfx").onclick = () => {
    S.gmForm = null;
    render();
  };
  if ($("#gfs")) $("#gfs").onclick = () => {
    gfKeep();
    const f = S.gmForm, g = S.store.gm.find((x) => x.i === f.i);
    if (!g) {
      S.gmForm = null;
      return render();
    }
    const a = num(f.a);
    if (!a) {
      f.err = "اكتب مبلغ صحيح.";
      return render();
    }
    if (!dparse(f.date)) {
      f.err = "اكتب تاريخ صحيح.";
      return render();
    }
    const m = f.date.slice(0, 7), tag = gmInfo(g).tag;
    if (f.k === "p" && S.store.e.some((x) => x.m === m && x.n === tag && x.k === "o")) {
      f.err = "القسط ده متسجل قبل كده في شهر " + mname(m) + ". عدّله من سجل الدفع.";
      return render();
    }
    const e = f.k === "p" ? { i: S.store.nx, m, d: +f.date.slice(8, 10), k: "o", c: CATS.some((x) => x.v === f.c && x.v !== "save") ? f.c : "jam", a, n: tag } : { i: S.store.nx, m, d: +f.date.slice(8, 10), k: "i", c: (S.store.ic || []).some((x) => x.v === f.c) ? f.c : "in", a, n: ("قبض " + g.n).slice(0, 30) };
    const nt = (f.note || "").trim().slice(0, 30);
    if (nt) e.nt = nt;
    e.gi = g.i;
    {
      const fs = f.fa === void 0 ? defSrc() : f.fa;
      if (fs && S.store.fa.some((y) => y.i === fs)) e.fa = fs;
    }
    const fl2 = e.fa || 0;
    S.qsAdd = null;
    S.gmForm = null;
    toast((f.k === "p" ? "اتسجل الدفع ✓" : "اتسجل القبض ✓") + " · المتبقي " + fmt(gmBal(e)));
    save({ ...S.store, fl: fl2 || S.store.fl, e: [...S.store.e, e], nx: S.store.nx + 1 });
  };
  document.querySelectorAll("[data-gmlogt]").forEach((b) => b.onclick = () => {
    const i = +b.dataset.gmlogt;
    S.gmOpen[i] = !S.gmOpen[i];
    S.gmEdit = null;
    render();
  });
  document.querySelectorAll("[data-gmfsset]").forEach((b) => b.onclick = () => {
    const g = S.store.gm.find((x) => x.i === +b.dataset.gmfsset);
    if (!g) return;
    const on = !(g.fs && g.fs !== g.s);
    if (on && !confirm("هيبدأ الحساب من الشهر الحالي؟ الشهور اللي فاتت مش هتتحسب ومش هتظهر متأخرة.")) return;
    save({ ...S.store, gm: S.store.gm.map((x) => {
      if (x.i !== g.i) return x;
      const y = { ...x };
      if (on) y.fs = S.THIS;
      else delete y.fs;
      return y;
    }) });
    toast(on ? "الحساب بقى من " + mname(S.THIS) : "رجع من تاريخ البداية");
  });
  document.querySelectorAll("[data-gmdd]").forEach((b) => b.onchange = () => {
    const i = +b.dataset.gmdd, v = +b.value || 0;
    save({ ...S.store, gm: S.store.gm.map((g) => g.i === i ? { ...g, dd: v } : g) });
  });
  const gmFind = (key) => {
    const [gi, k] = key.split(":"), g = S.store.gm.find((x) => x.i === +gi);
    return g && gmKeys(g).includes(k) ? { g, k, tag: gmInfo(g).tag } : null;
  };
  document.querySelectorAll("[data-gmlog]").forEach((b) => b.onclick = () => {
    const r = gmFind(b.dataset.gmlog);
    if (!r || r.k > S.THIS || S.store.e.some((x) => x.m === r.k && x.n === r.tag && x.k === "o")) return;
    const e = { i: S.store.nx, m: r.k, d: Math.min(dimOf(r.k), gmDay(r.g) || (r.k === S.THIS ? S.now.getDate() : 1)), k: "o", c: "jam", a: r.g.a, n: r.tag, gi: r.g.i };
    toast("اتسجل ✓");
    save({ ...S.store, e: [...S.store.e, e], nx: S.store.nx + 1 });
  });
  document.querySelectorAll("[data-gmedit]").forEach((b) => b.onclick = () => {
    S.gmEdit = b.dataset.gmedit;
    render();
  });
  document.querySelectorAll("[data-gmec]").forEach((b) => b.onclick = () => {
    S.gmEdit = null;
    render();
  });
  document.querySelectorAll("[data-gmes]").forEach((b) => b.onclick = () => {
    const r = gmFind(b.dataset.gmes);
    if (!r) return;
    const a = num($("#gmea").value), d = parseInt(digits($("#gmeday").value), 10);
    if (!a || !(d >= 1 && d <= dimOf(r.k))) {
      toast("اكتب مبلغ ويوم صح");
      return;
    }
    const en = S.store.e.find((x) => x.m === r.k && x.n === r.tag && x.k === "o");
    if (!en) return;
    S.gmEdit = null;
    toast("اتعدل ✓");
    const nt = $("#gmen") ? $("#gmen").value.trim().slice(0, 30) : "";
    save({ ...S.store, e: S.store.e.map((x) => {
      if (x !== en) return x;
      const y = { ...x, a, d };
      if (nt) y.nt = nt;
      else delete y.nt;
      return y;
    }) });
  });
  document.querySelectorAll("[data-gmrm]").forEach((b) => b.onclick = () => {
    const r = gmFind(b.dataset.gmrm);
    if (!r) return;
    const en = S.store.e.find((x) => x.m === r.k && x.n === r.tag && x.k === "o");
    if (!en) return;
    if (!confirm("تمسح دفعة شهر " + mname(r.k) + "؟ هتتشال من مصروف الشهر ده كمان.")) return;
    S.gmEdit = null;
    save({ ...S.store, e: S.store.e.filter((x) => x !== en) });
  });
}
function shClean(x) {
  const o = {};
  if (typeof x.sid === "string" && /^[A-Za-z0-9]{6,40}$/.test(x.sid)) o.sid = x.sid;
  if (x.cd && typeof x.cd.c === "string" && /^[A-Z2-9]{8}([A-Z2-9]{8})?$/.test(x.cd.c)) o.cd = { c: x.cd.c, l: +x.cd.l === 1 ? 1 : 0 };
  return o;
}
const newSid = () => {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return "s" + [...a].map((b) => (b % 36).toString(36)).join("");
};
const newCode = () => {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return [...a].map((b) => A[b % 32]).join("");
};
const fmtCode = (c) => c.match(/.{4}/g).join("-");
function shPayloads() {
  const out = /* @__PURE__ */ new Map();
  for (const st of [S.mainStore, ...S.wl.x.map((w) => w.d)]) {
    const pv = S.store;
    S.store = st;
    try {
      for (const g of st.gm) if (g.sid && g.cd) {
        const own = gmOwn(g);
        out.set(g.sid, { k: "gm", d: { n: g.n, a: g.a, m: g.m, t: g.t, s: g.s || "", sd: g.sd || "", ed: g.ed || "", dd: g.dd || 0, paid: own.filter((x) => x.k === "o").map((x) => x.m).sort(), got: own.filter((x) => x.k === "i").map((x) => x.m).sort() } });
      }
      for (const x of st.db) if (x.sid && x.cd) out.set(x.sid, { k: "db", d: { w: x.w, p: x.p, t: x.t, mo: x.mo, dd: x.dd || 0, sd: x.sd || "", ed: x.ed || "", py: x.py.slice(-60).map((y) => ({ m: y.m, d: y.d, a: y.a })) } });
    } finally {
      S.store = pv;
    }
  }
  return out;
}
async function syncShares() {
  if (!S.user || offNow() || S.shOwn === null) return;
  if (S.shBusy) {
    S.shAgain = true;
    return;
  }
  S.shBusy = true;
  try {
    const want = shPayloads();
    for (const [id, p] of want) {
      const key = JSON.stringify(p);
      if (S.shLast.get(id) === key && S.shOwn.has(id)) continue;
      await setDoc(doc(S.db, "shares", id), { o: S.user.uid, oe: S.user.email || "", k: p.k, d: p.d, u: Date.now() });
      S.shLast.set(id, key);
      S.shOwn.add(id);
    }
    for (const id of [...S.shOwn]) if (!want.has(id)) {
      for (const m of S.memOwn.filter((m2) => m2.s === id)) await deleteDoc(doc(S.db, "mem", m.id));
      await deleteDoc(doc(S.db, "shares", id));
      S.shOwn.delete(id);
      S.shLast.delete(id);
    }
  } catch (e) {
  }
  S.shBusy = false;
  if (S.shAgain) {
    S.shAgain = false;
    syncShares();
  }
}
function subShares() {
  if (!S.user || S.shAttached) return;
  const u = S.user;
  S.shAttached = true;
  S.subUns.push(onSnapshot(query(collection(S.db, "shares"), where("o", "==", u.uid)), (sn) => {
    if (sn.metadata.fromCache) return;
    S.shOwn = new Set(sn.docs.map((d) => d.id));
    syncShares();
  }, (e) => {
    S.shOwn = null;
  }));
  S.subUns.push(onSnapshot(query(collection(S.db, "codes"), where("o", "==", u.uid)), (sn) => {
    if (sn.metadata.fromCache) return;
    S.codeSt = new Map(sn.docs.map((d) => [d.id, d.data()]));
    if (S.tab === "debts") render();
  }, (e) => {
  }));
  S.subUns.push(onSnapshot(query(collection(S.db, "mem"), where("o", "==", u.uid)), (sn) => {
    if (sn.metadata.fromCache) return;
    S.memOwn = sn.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (S.tab === "debts") render();
  }, (e) => {
  }));
}
function fsVal(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return +v.integerValue;
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if (v.arrayValue) return (v.arrayValue.values || []).map(fsVal);
  if (v.mapValue) {
    const o = {};
    for (const k in v.mapValue.fields || {}) o[k] = fsVal(v.mapValue.fields[k]);
    return o;
  }
  return null;
}
const fsBase = () => "https://firestore.googleapis.com/v1/projects/" + firebaseConfig.projectId + "/databases/(default)/documents";
async function loadOwnShareData(force) {
  if (!S.user) return;
  if (!force && Date.now() - S.ownAt < 2e4) return;
  S.ownAt = Date.now();
  const uid = S.user.uid;
  try {
    const tok = await S.user.getIdToken(), H = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
    const q = async (coll) => {
      const r = await fetch(fsBase() + ":runQuery", { method: "POST", cache: "no-store", headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: "o" }, op: "EQUAL", value: { stringValue: uid } } }, limit: 200 } }) });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      return (j || []).filter((x) => x.document).map((x) => {
        const o = {};
        const f = x.document.fields || {};
        for (const k in f) o[k] = fsVal(f[k]);
        return { id: x.document.name.split("/").pop(), ...o };
      });
    };
    const [cs, ms] = await Promise.all([q("codes"), q("mem")]);
    if (!S.user || S.user.uid !== uid) return;
    S.codeSt = new Map(cs.map((d) => [d.id, d]));
    S.memOwn = ms;
    if (S.tab === "debts" || S.tab === "nt") render();
  } catch (e) {
  }
}
async function loadInShares(force) {
  if (!S.user) return;
  if (!force && Date.now() - S.inAt < 3e4) return;
  S.inAt = Date.now();
  const before = JSON.stringify([S.inShares, S.inState]);
  try {
    const tok = await S.user.getIdToken(), H = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
    const r = await fetch(fsBase() + ":runQuery", { method: "POST", cache: "no-store", headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "mem" }], where: { fieldFilter: { field: { fieldPath: "u" }, op: "EQUAL", value: { stringValue: S.user.uid } } }, limit: 50 } }) });
    if (!r.ok) throw new Error(String(r.status));
    const mems = (await r.json()).filter((x) => x.document).map((x) => {
      const f = x.document.fields || {}, o = {};
      for (const k in f) o[k] = fsVal(f[k]);
      return o;
    });
    const out = [];
    for (const m of mems) {
      try {
        const g = await fetch(fsBase() + "/shares/" + encodeURIComponent(m.s), { cache: "no-store", headers: H });
        if (!g.ok) continue;
        const j = await g.json(), f = j.fields || {}, o = {};
        for (const k in f) o[k] = fsVal(f[k]);
        out.push(o);
      } catch (e2) {
      }
    }
    S.inShares = out;
    S.inState = "ok";
  } catch (e) {
    S.inState = "err";
  }
  if (JSON.stringify([S.inShares, S.inState]) !== before && S.tab === "debts") render();
}
function inCard(s) {
  const d = s.d || {}, who = esc(s.oe || "");
  if (s.k === "gm") {
    const paid = (d.paid || []).length, m = d.m || 1;
    return `<div class="card debt"><div class="t2"><b>${esc(d.n)}</b><span class="ok">من ${who}</span></div><small class="sub">قسط ${fmt(d.a)} شهرياً · ${m} أشهر · دور صاحبها الشهر ${d.t}${d.sd ? " · من " + dlab(d.sd) + " لحد " + dlab(d.ed) : ""}</small><div class="hb"><div class="b"><i style="width:${Math.max(2, Math.min(100, paid / m * 100))}%"></i></div><div class="t"><span>اتدفع ${paid} من ${m}</span><span>${(d.got || []).length ? "قبض ✓" : ""}</span></div></div></div>`;
  }
  const py = d.py || [], pd = py.reduce((t, y) => t + (+y.a || 0), 0), rem = Math.max(0, (d.t || 0) - pd);
  return `<div class="card debt"><div class="t2"><b>${esc(d.p)}</b><span class="${d.w === "me" ? "bad" : "ok"}">${rem ? "باقي " + fmt(rem) : "تم السداد ✓"}</span></div><small class="sub">${d.w === "me" ? "على" : "لـ"} ${who} · الإجمالي ${fmt(d.t)}${d.mo ? " · قسط " + fmt(d.mo) : ""}${d.sd ? " · من " + dlab(d.sd) + " لحد " + dlab(d.ed) : ""}</small><div class="hb"><div class="b"><i style="width:${Math.max(2, Math.min(100, d.t ? pd / d.t * 100 : 0))}%"></i></div><div class="t"><span>اتسدد ${fmt(pd)}</span><span>${py.length} دفعة</span></div></div></div>`;
}
function inSharesHtml() {
  if (!S.user) return "";
  return `<section><p class="eyebrow">اتشارك معاك (عرض فقط)</p><h2>عندك كود؟</h2><label for="jc">اكتب الكود اللي جالك</label><input id="jc" type="text" dir="ltr" autocomplete="off" autocapitalize="characters" maxlength="24" placeholder="XXXX-XXXX"><button class="btn" id="jgo" type="button">ادخل</button><p class="sub ${S.shCodeMsg.startsWith("✓") ? "" : "bad"}" id="jmsg">${esc(S.shCodeMsg)}</p>${S.inShares.length ? S.inShares.map(inCard).join("") : ""}${S.inShares.length ? '<p class="sub" style="font-size:13px"><button class="link" id="inref" type="button">حدّث</button></p>' : ""}</section>`;
}
const shBox = (kind, it) => {
  if (subOn() && pfOn("share") && !featOk("share")) return lockCard("share");
  const key = kind + ":" + it.i, c = it.cd && it.cd.c, st = c && S.codeSt.get(c), mem = it.sid ? S.memOwn.filter((m) => m.s === it.sid) : [];
  let h = `<div class="shbox"><p class="sub" style="margin:10px 0 4px">المشاركة بكود (اللي بيدخل بيشوف بس)</p>`;
  if (c) h += `<div class="row"><div><b dir="ltr" style="letter-spacing:1px;font-size:17px" id="shcode">${fmtCode(c)}</b><small>${st ? st.act ? st.lim ? st.n >= st.lim ? "الكود اتستخدم" : "كود لشخص واحد" : "كود مفتوح (أي حد معاه الكود)" : "الكود موقوف" : "بيتجهز..."}${st ? " · دخلوا " + st.n : ""}</small></div><button class="btn sec" data-shcopy="${c}" type="button">انسخ</button></div><div class="srow2"><button class="btn sec" data-shnew="${key}" type="button">كود جديد</button>${st && st.act ? `<button class="btn sec" data-shoff="${key}" type="button">وقف الكود</button>` : ""}<button class="btn sec" data-shopenb="${key}" type="button">${it.cd.l ? "خلّيه مفتوح" : "خلّيه لشخص واحد"}</button></div>`;
  else h += `<button class="btn" data-shgen="${key}" type="button">اعمل كود مشاركة</button>`;
  h += mem.length ? `<p class="sub" style="margin:10px 0 4px">اللي دخلوا</p>` + mem.map((m) => `<div class="row"><div><b>${esc(m.n || m.e)}</b><small>${esc(m.e)}</small></div><button class="btn sec" data-shrm="${m.id}" type="button">شيله</button></div>`).join("") : c ? '<small class="sub">لسه محدّش دخل.</small>' : "";
  return h + `<p class="sub bad" id="sumsg">${esc(S.shMsg)}</p></div>`;
};
function shUpdate(key, fn) {
  const [kind, id] = key.split(":");
  const L = kind === "gm" ? "gm" : "db";
  return save({ ...S.store, [L]: S.store[L].map((x) => x.i === +id ? fn(x) : x) });
}
const shItem = (key) => {
  const [k, id] = key.split(":");
  return (k === "gm" ? S.store.gm : S.store.db).find((x) => x.i === +id);
};
async function shMakeCode(key, single) {
  const it = shItem(key);
  if (!it || !S.user) return;
  const sid = it.sid || newSid(), c = newCode(), old = it.cd && it.cd.c;
  try {
    await setDoc(doc(S.db, "codes", c), { s: sid, o: S.user.uid, lim: single ? 1 : 0, n: 0, act: true });
    if (old) {
      try {
        await deleteDoc(doc(S.db, "codes", old));
      } catch (e) {
      }
    }
    S.shMsg = "";
    shUpdate(key, (x) => ({ ...x, sid, cd: { c, l: single ? 1 : 0 }, sh: 1 }));
  } catch (e) {
    S.shMsg = "مقدرتش أعمل الكود دلوقتي. تأكد إنك أونلاين وجرب تاني.";
    render();
  }
}
function bindShare() {
  document.querySelectorAll("[data-shgen]").forEach((b) => b.onclick = () => shMakeCode(b.dataset.shgen, true));
  document.querySelectorAll("[data-shnew]").forEach((b) => b.onclick = () => {
    if (!confirm("الكود القديم هيبطل. اللي دخلوا قبل كده هيفضلوا شايفين.")) return;
    const it = shItem(b.dataset.shnew);
    shMakeCode(b.dataset.shnew, !!(it && it.cd && it.cd.l));
  });
  document.querySelectorAll("[data-shopenb]").forEach((b) => b.onclick = () => {
    const it = shItem(b.dataset.shopenb);
    if (it && it.cd) shMakeCode(b.dataset.shopenb, !it.cd.l);
  });
  document.querySelectorAll("[data-shoff]").forEach((b) => b.onclick = async () => {
    const it = shItem(b.dataset.shoff);
    if (!it || !it.cd) return;
    const st = S.codeSt.get(it.cd.c);
    if (!st) return;
    try {
      await setDoc(doc(S.db, "codes", it.cd.c), { ...st, act: false });
      toast("الكود اتوقف");
    } catch (e) {
      toast("مقدرتش أوقفه دلوقتي");
    }
  });
  document.querySelectorAll("[data-shcopy]").forEach((b) => b.onclick = async () => {
    try {
      await navigator.clipboard.writeText(fmtCode(b.dataset.shcopy));
      toast("اتنسخ ✓");
    } catch (e) {
      toast("انسخه بإيدك");
    }
  });
  document.querySelectorAll("[data-shrm]").forEach((b) => b.onclick = async () => {
    if (!confirm("تشيل الشخص ده؟ مش هيشوف أي تحديثات بعد كده.")) return;
    try {
      await deleteDoc(doc(S.db, "mem", b.dataset.shrm));
      toast("اتشال");
    } catch (e) {
      toast("مقدرتش أشيله دلوقتي");
    }
  });
  const jg = $("#jgo");
  if (jg) jg.onclick = async () => {
    const c = ($("#jc").value || "").toUpperCase().replace(/[^A-Z2-9]/g, ""), say = (t) => {
      S.shCodeMsg = t;
      const m = $("#jmsg");
      if (m) {
        m.textContent = t;
        m.className = "sub " + (t.startsWith("✓") ? "" : "bad");
      }
    };
    if (c.length !== 8 && c.length !== 16) {
      say("الكود 8 حروف وأرقام. راجعه.");
      return;
    }
    if (!S.user) return;
    say("لحظة...");
    try {
      const cs = await getDoc(doc(S.db, "codes", c));
      if (!cs.exists()) {
        say("الكود ده مش صح.");
        return;
      }
      const k = cs.data();
      if (k.o === S.user.uid) {
        say("ده كودك أنت.");
        return;
      }
      if (!k.act) {
        say("الكود ده موقوف.");
        return;
      }
      if (k.lim && k.n >= k.lim) {
        say("الكود ده اتستخدم قبل كده.");
        return;
      }
      const mid = k.s + "_" + S.user.uid, b = writeBatch(S.db);
      b.set(doc(S.db, "mem", mid), { s: k.s, u: S.user.uid, o: k.o, e: S.user.email || "", n: String(S.user.displayName || "").slice(0, 40), t: Date.now(), c });
      b.update(doc(S.db, "codes", c), { n: increment(1) });
      await b.commit();
      say("✓ دخلت");
      S.inAt = 0;
      await loadInShares(true);
      render();
    } catch (e) {
      say("مقدرتش أدخل بالكود. ممكن يكون اتستخدم أو اتوقف، أو فيه مشكلة اتصال.");
    }
  };
  const rf = $("#inref");
  if (rf) rf.onclick = () => loadInShares(true);
}
const dlink = (arr) => arr && arr.length ? '<a href="#debts">افتح الديون</a>' : "";
const isShV = () => false;
const shChips = () => `<p class="sub" style="margin:10px 0 4px">النوع</p><div class="chips">${[["0", "خاص بيّ"], ["1", "مشترك"]].map(([v, l]) => `<button type="button" class="chip ${"0" === v ? "on" : ""}" data-shv="${v}">${l}</button>`).join("")}</div>`;
function drawSheet0() {
  const el = $("#sheet");
  if (!el) return;
  if (!S.sh) {
    el.innerHTML = "";
    document.body.classList.remove("lock");
    return;
  }
  document.body.classList.add("lock");
  if (S.sh.pick) {
    const fb2 = $("#fab"), fr = fb2 ? fb2.getBoundingClientRect() : null, cx = fr ? Math.round(fr.left + fr.width / 2) : Math.round(innerWidth / 2), bt = fr ? Math.round(innerHeight - fr.top + 12) : 100;
    const svg = (p) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"><path d="${p}"/></svg>`;
    el.innerHTML = `<style>.sdscrim{position:fixed;inset:0;background:rgba(20,28,25,.24);z-index:70;animation:sdf .2s ease both}.sddial{position:fixed;transform:translateX(-50%);z-index:71;display:flex;flex-direction:column;align-items:stretch;gap:10px;width:156px}.sdb{display:flex;align-items:center;gap:12px;height:50px;border:0;border-radius:25px;padding:0 8px;background:var(--card);color:var(--ink);font-family:inherit;font-size:16px;font-weight:700;box-shadow:0 10px 28px rgba(0,0,0,.2),0 1px 3px rgba(0,0,0,.12);cursor:pointer;opacity:0;transform-origin:50% 100%;transform:translateY(34px) scale(.5);animation:sdp .34s cubic-bezier(.22,1.25,.36,1) forwards}.sdb.inc{animation-delay:.03s}.sdb.out{animation-delay:.09s}.sdb:active{transform:scale(.97)}.sdb span{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;flex:none}.sdb b{flex:1;text-align:center;padding-inline-end:26px}.sdb.out span{background:#d33a45}.sdb.inc span{background:#4f9a88}@keyframes sdp{to{opacity:1;transform:none}}@keyframes sdf{from{opacity:0}}</style><div class="sdscrim" id="scrim"></div><div class="sddial" style="left:${cx}px;bottom:${bt}px"><button type="button" class="sdb inc" data-pk="i"><span>${svg("M12 5v14M5 12h14")}</span><b>دخل</b></button><button type="button" class="sdb out" data-pk="o"><span>${svg("M5 12h14")}</span><b>مصروف</b></button></div>`;
    $("#scrim").onclick = closeSheet;
    document.querySelectorAll("[data-pk]").forEach((b) => b.onclick = () => {
      S.sh.kind = b.dataset.pk;
      S.sh.pick = false;
      drawSheet();
      setTimeout(() => {
        const a = $("#samt");
        if (a) a.focus();
      }, 60);
    });
    return;
  }
  const goalChips = S.sh.kind === "o" && S.sh.cat === "save" && S.store.gl.length ? `<label>على أنهي هدف؟</label>${chipsHtml("sgoal", S.store.gl.map((g) => [g.i, g.n]), S.sh.goal || S.store.gl[0].i)}` : "";
  el.innerHTML = `<div class="scrim" id="scrim"></div><div class="sheet" role="dialog" aria-label="تسجيل حركة"><div class="grab"></div>${XCSS()}${XH(S.sh.kind === "i" ? "تسجيل دخل" : S.sh.cat === "save" ? "تسجيل ادخار" : "تسجيل مصروف")}
  ${smsHtml()}
  ${S.sh.wg ? "" : `<div class="chips" style="margin:0 0 6px"><span class="dtag w" style="font-weight:700">${S.sh.kind === "i" ? "دخل" : "مصروف"}</span><button type="button" class="chip" data-sk="${S.sh.kind === "i" ? "o" : "i"}">غيّر لـ ${S.sh.kind === "i" ? "مصروف" : "دخل"}</button></div>`}
  <div class="amtbox"><input id="samt" class="amt" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(S.sh.amt)}"><span>جنيه</span></div>
  <div class="chips qamt">${[10, 20, 50, 100, 200].map((v) => `<button type="button" class="chip ${String(S.sh.amt) === String(v) ? "on" : ""}" data-qamt="${v}">${v}</button>`).join("")}</div>
  ${S.sh.kind === "o" ? mdHtml() : incHtml()}
  ${goalChips}
  <div class="subhead"><b>${S.sh.kind === "i" ? "دخل على أنهي مصدر؟" : "دفعت منين؟"}</b><small>اختياري</small></div>${srcPick(S.sh.fa === void 0 ? defSrc() : S.sh.fa, "data-fsrc", "sheet")}<div id="swarn">${S.sh.kind === "o" ? srcWarn(S.sh.fa === void 0 ? defSrc() : S.sh.fa, num(S.sh.amt)) : ""}</div>
  <input id="snote" type="text" maxlength="30" autocomplete="off" placeholder="${S.sh.kind === "o" ? "اسم المصروف (مثلا: غاز) والتصنيف يتحدد لوحده" : "ملاحظة (اختياري)"}" value="${esc(S.sh.note)}">
  ${S.sh.kind === "o" && S.sh.cat !== "save" ? `<p class="sub" style="font-size:13px;margin:4px 0">${S.sh.auto ? "التصنيف بيتحدد لوحده من الاسم. تقدر تغيّره لو عايز." : "التصنيف اللي اخترته."}</p>` : ""}
  <div class="chips" style="margin-top:10px"><button type="button" class="chip ${S.sh.date === dOff(0) ? "on" : ""}" data-sd="0">النهارده</button><button type="button" class="chip ${S.sh.date === dOff(1) ? "on" : ""}" data-sd="1">امبارح</button></div><label for="sdate" class="sub" style="font-size:13px">تاريخ الحركة (يوم/شهر/سنة)</label><input id="sdate" type="text" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="10" placeholder="يوم/شهر/سنة" value="${esc(dfld(S.sh.date))}">
  <div class="sheetfoot"><button class="btn big2" id="ssave" type="button">سجّل ${S.sh.kind === "i" ? "الدخل" : S.sh.cat === "save" ? "الادخار" : "المصروف"}</button>
  <div class="srow">${S.sh.kind === "o" && S.sh.cat !== "save" ? '<button class="btn ghost" id="sqk" type="button">احفظه كزر سريع</button>' : "<span></span>"}<button class="btn ghost" id="sx" type="button">إلغاء</button></div></div>
  <p class="msg bad" id="smsg2"></p></div>`;
  $("#scrim").onclick = closeSheet;
  $("#sx").onclick = closeSheet;
  smsWire();
  document.querySelectorAll("[data-fsrc]").forEach((b) => b.onclick = () => {
    keepSheet();
    const v = +b.dataset.fsrc, cur = S.sh.fa === void 0 ? defSrc() : S.sh.fa;
    S.sh.fa = cur === v ? 0 : v;
    drawSheet();
  });
  document.querySelectorAll("[data-qsadd]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.qsAdd = "sheet";
    drawSheet();
    setTimeout(() => {
      const q2 = $("#qsn");
      if (q2) q2.focus();
    }, 50);
  });
  if ($("#qsno")) $("#qsno").onclick = () => {
    keepSheet();
    S.qsAdd = null;
    drawSheet();
  };
  if ($("#qsok")) $("#qsok").onclick = () => {
    keepSheet();
    const f = qsCreate();
    if (!f) return;
    S.sh.fa = f.i;
    S.qsAdd = null;
    save({ ...S.store, fa: [...S.store.fa, f] });
    drawSheet();
  };
  if ($("#samt")) $("#samt").addEventListener("input", () => {
    const w = $("#swarn");
    if (w && S.sh && S.sh.kind === "o") w.innerHTML = srcWarn(S.sh.fa === void 0 ? defSrc() : S.sh.fa, num($("#samt").value));
  });
  document.querySelectorAll("[data-sk]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.kind = b.dataset.sk;
    drawSheet();
  });
  document.querySelectorAll("[data-sc]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.cat = b.dataset.sc;
    S.sh.auto = false;
    S.sh.sub = 0;
    S.sh.adding = false;
    drawSheet();
  });
  const sn2 = $("#snote");
  if (sn2) sn2.addEventListener("input", () => {
    if (!S.sh || !S.sh.auto || S.sh.kind !== "o" || S.sh.cat === "save") return;
    const g = guessCat(sn2.value);
    if (g && g !== S.sh.cat) {
      sn2.value;
      const c0 = sn2.selectionStart;
      keepSheet();
      S.sh.cat = g;
      S.sh.sub = 0;
      drawSheet();
      const n = $("#snote");
      if (n) {
        n.focus();
        try {
          n.setSelectionRange(c0, c0);
        } catch (e) {
        }
      }
    }
  });
  document.querySelectorAll("[data-sub]").forEach((b) => b.onclick = () => {
    keepSheet();
    const v = +b.dataset.sub;
    S.sh.sub = S.sh.sub === v ? 0 : v;
    drawSheet();
  });
  const sn = $("#snew");
  if (sn) sn.onclick = () => {
    keepSheet();
    S.sh.adding = true;
    drawSheet();
    setTimeout(() => {
      const i = $("#snl");
      if (i) i.focus();
    }, 60);
  };
  document.querySelectorAll("[data-isrc]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.isrc = S.sh.isrc === b.dataset.isrc ? "" : b.dataset.isrc;
    drawSheet();
  });
  const ni = $("#newinc");
  if (ni) ni.onclick = () => {
    keepSheet();
    S.sh.addi = true;
    drawSheet();
    setTimeout(() => {
      const i = $("#inn");
      if (i) i.focus();
    }, 60);
  };
  const icx = $("#icx");
  if (icx) icx.onclick = () => {
    keepSheet();
    S.sh.addi = false;
    drawSheet();
  };
  const iadd = $("#iadd");
  if (iadd) iadd.onclick = () => {
    keepSheet();
    const r = addIncSrc($("#inn").value);
    if (!r.ok) {
      $("#smsg2").textContent = r.err;
      return;
    }
    S.sh.isrc = r.v;
    S.sh.addi = false;
    S.sh.inn = "";
    drawSheet();
    save(r.next);
  };
  const nc = $("#newcat");
  if (nc) nc.onclick = () => {
    keepSheet();
    S.sh.addc = true;
    drawSheet();
    setTimeout(() => {
      const i = $("#cnn");
      if (i) i.focus();
    }, 60);
  };
  const ccx = $("#ccx");
  if (ccx) ccx.onclick = () => {
    keepSheet();
    S.sh.addc = false;
    drawSheet();
  };
  document.querySelectorAll("[data-cbk]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.cn = $("#cnn").value;
    S.sh.cb = b.dataset.cbk;
    drawSheet();
  });
  const cadd = $("#cadd");
  if (cadd) cadd.onclick = () => {
    keepSheet();
    const r = addCustomCat($("#cnn").value, S.sh.cb);
    if (!r.ok) {
      $("#smsg2").textContent = r.err;
      return;
    }
    S.sh.cat = r.v;
    S.sh.sub = 0;
    S.sh.addc = false;
    S.sh.cn = "";
    drawSheet();
    save(r.next);
  };
  const sx2 = $("#sacx");
  if (sx2) sx2.onclick = () => {
    keepSheet();
    S.sh.adding = false;
    drawSheet();
  };
  document.querySelectorAll("[data-sg]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.nl = $("#snl").value;
    S.sh.ng = S.sh.ng === b.dataset.sg ? "" : b.dataset.sg;
    drawSheet();
  });
  const sa = $("#sadd");
  if (sa) sa.onclick = () => {
    keepSheet();
    const l = $("#snl").value.trim().slice(0, 20);
    if (!l) {
      $("#smsg2").textContent = "اكتب اسم الفرع.";
      return;
    }
    const ex = subList(S.sh.cat).find((b) => b.l === l);
    if (ex && ex.i >= 1e5) {
      S.sh.sub = ex.i;
      S.sh.adding = false;
      drawSheet();
      return;
    }
    const id = ex ? ex.i : nid(S.store.sc);
    S.sh.sub = id;
    S.sh.adding = false;
    S.sh.nl = "";
    const g = S.sh.ng;
    S.sh.ng = "";
    drawSheet();
    if (!ex) save({ ...S.store, sc: [...S.store.sc, { i: id, c: S.sh.cat, l, g }] });
  };
  document.querySelectorAll("[data-qamt]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.amt = b.dataset.qamt;
    drawSheet();
  });
  document.querySelectorAll("[data-sd]").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.date = dOff(+b.dataset.sd);
    drawSheet();
  });
  document.querySelectorAll("[data-chips=sgoal] .chip").forEach((b) => b.onclick = () => {
    keepSheet();
    S.sh.goal = +b.dataset.v;
    drawSheet();
  });
  const q = $("#sqk");
  if (q) q.onclick = () => {
    keepSheet();
    const a = num(S.sh.amt), n = S.sh.note.trim().slice(0, 20);
    if (!a || !n) {
      $("#smsg2").textContent = "اكتب المبلغ واسم في الملاحظة الأول.";
      return;
    }
    const c = S.sh.cat;
    S.sh = null;
    drawSheet();
    toast("اتحفظ زر سريع: " + n);
    save({ ...S.store, qk: [...S.store.qk, { i: nid(S.store.qk), l: n, c, a }] });
  };
  $("#sdate").onchange = () => {
    const el2 = $("#sdate");
    if (el2 && String(el2.value || "").trim() && !dpld(el2.value)) toast("التاريخ كده: يوم/شهر/سنة");
    keepSheet();
    drawSheet();
  };
  $("#ssave").onclick = () => {
    keepSheet();
    if (S.sh.kind === "o" && S.sh.auto && S.sh.cat !== "save") {
      const g = guessCat(S.sh.note);
      if (g) S.sh.cat = g;
    }
    refreshClock();
    const a = num(S.sh.amt);
    if (!a) {
      $("#smsg2").textContent = "اكتب مبلغ أكبر من صفر.";
      return;
    }
    if (!dparse(S.sh.date)) {
      $("#smsg2").textContent = "اكتب تاريخ صحيح.";
      return;
    }
    const m = S.sh.date.slice(0, 7), d = +S.sh.date.slice(8, 10);
    const e = { i: S.store.nx, m, d, k: S.sh.kind, c: S.sh.kind === "i" ? (S.store.ic || []).some((i) => i.v === S.sh.isrc) ? S.sh.isrc : "in" : S.sh.cat, a, n: S.sh.note.trim().slice(0, 30) };
    if (S.sh.kind === "o" && S.sh.cat !== "save" && S.sh.sub && subList(S.sh.cat).some((b) => b.i === S.sh.sub)) e.s = S.sh.sub;
    if (S.sh.kind === "o" && S.sh.cat === "save" && S.store.gl.length) e.g = S.store.gl.some((g) => g.i === S.sh.goal) ? S.sh.goal : S.store.gl[0].i;
    try {
      if (e.k === "o") localStorage.setItem("fulusi.lc", e.c);
    } catch (er) {
    }
    const fsel = S.sh.fa === void 0 ? defSrc() : S.sh.fa;
    if (fsel && S.store.fa.some((f) => f.i === fsel)) e.fa = fsel;
    if (S.qEditFrom) {
      vqLog("edit", S.qEditFrom.raw, { amt: a, cat: e.c, sub: e.s || 0, note: e.n });
      S.qEditFrom = null;
    }
    const wg0 = S.sh.wg || 0;
    toast((wg0 ? "مبروك ✓ " : "") + "اتسجل ✓" + (e.k === "o" ? budgetNote(e.c, a) + (e.s ? subBudgetNote(e.s, a) : "") : ""));
    S.sh = null;
    drawSheet();
    save({ ...S.store, fl: e.fa || 0, e: [...S.store.e, e], nx: S.store.nx + 1, wl: wg0 ? S.store.wl.map((x) => x.i === wg0 ? { ...x, got: 1 } : x) : S.store.wl });
  };
  try {
    applyDigits();
  } catch (e) {
  }
}
function authView() {
  const up = S.authMode === "up";
  app.innerHTML = `<div class="auth auth2"><style>.auth2{padding:34px 20px 40px;text-align:center}.a2-logo{width:64px;height:64px;margin:0 auto 10px;border-radius:20px;display:flex;align-items:center;justify-content:center}.auth2 h1{margin:0}.auth2>.sub{margin:4px 0 22px}.a2-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px 18px 14px;text-align:start;box-shadow:0 6px 24px rgba(37,31,33,.05)}.a2-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin:0!important;border-radius:12px;min-height:48px}.a2-or{display:flex;align-items:center;gap:10px;color:var(--ink3);font-size:13px;margin:16px 0 2px}.a2-or:before,.a2-or:after{content:"";flex:1;height:1px;background:var(--line)}.a2-card label{margin:10px 0 4px}.a2-card input{border-radius:12px;min-height:48px}.a2-g{margin-top:0}.a2-card .btn[type=submit]{border-radius:12px;min-height:48px;margin-top:16px;width:100%}.a2-card .msg{text-align:center;min-height:22px;margin:6px 0 0;font-size:14px}.a2-links{margin:12px 0 0;display:flex;flex-direction:column;align-items:center}.auth2 .note{border:0;background:var(--sand);border-radius:12px;padding:10px 14px;margin:14px 0 0;font-size:13px;text-align:center;color:var(--ink2)}</style><div class="a2-logo"><img src="icon.png" width="64" height="64" alt="فلوسي" style="border-radius:20px;display:block"></div><h1>فلوسي</h1><p class="sub">${up ? "اعمل حساب عشان بياناتك تتحفظ وتتزامن على كل أجهزتك." : "سجّل دخولك عشان تشوف فلوسك."}</p><div class="a2-card"><form id="af" novalidate><label for="em">الإيميل</label><input id="em" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="name@example.com" required><label for="pw">كلمة السر ${up ? "(6 حروف على الأقل)" : ""}</label><input id="pw" type="password" autocomplete="${up ? "new-password" : "current-password"}" dir="ltr" required><button class="btn" type="submit">${up ? "إنشاء الحساب" : "دخول"}</button></form><div class="a2-or"><span>أو</span></div><button class="btn sec a2-g" id="gbtn" type="button"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg><span>دخول بحساب جوجل</span></button><p class="msg bad" id="aerr">${esc(S.authErr)}</p></div><div class="a2-links"><button class="link" id="swap" type="button">${up ? "عندي حساب، دخول" : "معنديش حساب، إنشاء حساب"}</button>${up ? "" : '<button class="link" id="reset" type="button">نسيت كلمة السر</button>'}</div><div class="note">🔒 بياناتك مرتبطة بحسابك أنت بس، ومحدش تاني يقدر يشوفها.</div><p class="sub" style="font-size:13px;text-align:center;margin:14px 0 0"><a href="about.html">من نحن</a> · <a href="blog.html">مقالات</a> · <a href="privacy.html">الخصوصية</a> · <a href="terms.html">الشروط</a> · <a href="refund.html">الاسترجاع</a> · <a href="contact.html">تواصل معنا</a></p></div>`;
  $("#gbtn").onclick = async () => {
    $("#aerr").className = "msg";
    $("#aerr").textContent = "لحظة...";
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (e) {
      S.authErr = (e && e.code || "").includes("popup-closed") ? "قفلت نافذة جوجل قبل ما تكمّل." : authMsg(e);
      $("#aerr").className = "msg bad";
      $("#aerr").textContent = S.authErr;
    }
  };
  $("#swap").onclick = () => {
    S.authMode = up ? "in" : "up";
    S.authErr = "";
    authView();
  };
  const r = $("#reset");
  if (r) r.onclick = async () => {
    const em = $("#em").value.trim();
    if (!em) {
      $("#aerr").textContent = "اكتب الإيميل الأول.";
      return;
    }
    try {
      await sendPasswordResetEmail(auth, em);
      $("#aerr").className = "msg";
      $("#aerr").textContent = "بعتنالك رسالة على الإيميل لتغيير كلمة السر.";
    } catch (e) {
      $("#aerr").className = "msg bad";
      $("#aerr").textContent = authMsg(e);
    }
  };
  $("#af").onsubmit = async (ev) => {
    ev.preventDefault();
    const em = $("#em").value.trim(), pw = $("#pw").value;
    if (!em || !pw) {
      $("#aerr").textContent = "اكتب الإيميل وكلمة السر.";
      return;
    }
    $("#aerr").className = "msg";
    $("#aerr").textContent = "لحظة...";
    try {
      if (up) {
        const cr = await createUserWithEmailAndPassword(auth, em, pw);
        try {
          await sendEmailVerification(cr.user);
        } catch (e2) {
        }
      } else await signInWithEmailAndPassword(auth, em, pw);
    } catch (e) {
      S.authErr = authMsg(e);
      $("#aerr").className = "msg bad";
      $("#aerr").textContent = S.authErr;
    }
  };
}
async function shareWeek() {
  refreshClock();
  const days = [];
  for (let k = 6; k >= 0; k--) {
    const d = new Date(S.now.getFullYear(), S.now.getMonth(), S.now.getDate() - k, 12);
    const m = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    days.push({ d, v: S.store.e.filter((x) => x.m === m && x.d === d.getDate() && x.k === "o" && x.c !== "save").reduce((t, x) => t + x.a, 0) });
  }
  const tot = days.reduce((t, x) => t + x.v, 0);
  if (!(tot > 0)) {
    toast("سجّل مصاريف الأسبوع الأول وبعدين شاركها.");
    return;
  }
  try {
    await Promise.race([document.fonts.load("700 40px Cairo"), new Promise((r) => setTimeout(r, 1500))]);
  } catch (e) {
  }
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.direction = "rtl";
  g.textAlign = "center";
  const F = (w, z) => w + " " + z + "px Cairo, Tahoma, sans-serif";
  g.fillStyle = "#fcfaf7";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#2a6f5c";
  g.fillRect(0, 0, W, 14);
  try {
    const im = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = "icon.png";
    });
    g.save();
    g.beginPath();
    g.roundRect(W / 2 - 60, 70, 120, 120, 34);
    g.clip();
    g.drawImage(im, W / 2 - 60, 70, 120, 120);
    g.restore();
  } catch (e) {
  }
  g.fillStyle = "#251f21";
  g.font = F("700", 64);
  g.fillText("مصروفي الأسبوع", W / 2, 300);
  const f1 = days[0].d.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" }), f2 = days[6].d.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" });
  g.fillStyle = "#7a6f70";
  g.font = F("400", 38);
  g.fillText("من " + f1 + " إلى " + f2, W / 2, 365);
  g.fillStyle = "#2a6f5c";
  g.font = F("700", 150);
  g.fillText(Math.round(tot).toLocaleString("en-US") + " ج", W / 2, 560);
  const mx = Math.max(...days.map((x) => x.v)), bw = 96, gap = 32, x0 = (W - (7 * bw + 6 * gap)) / 2, base = 1040, hmax = 340;
  days.forEach((x, k) => {
    const h = Math.max(x.v > 0 ? 14 : 6, x.v / mx * hmax), xx = x0 + (6 - k) * (bw + gap);
    g.fillStyle = x.v === mx ? "#2a6f5c" : "#b9d3ca";
    g.beginPath();
    g.roundRect(xx, base - h, bw, h, 18);
    g.fill();
    g.fillStyle = "#7a6f70";
    g.font = F("400", 30);
    g.fillText(x.d.toLocaleDateString("ar-EG", { weekday: "short" }), xx + bw / 2, base + 52);
  });
  g.fillStyle = "#251f21";
  g.font = F("700", 56);
  g.fillText("فلوسي", W / 2, 1200);
  g.fillStyle = "#7a6f70";
  g.font = F("400", 36);
  g.fillText("اعرف فلوسك راحت فين", W / 2, 1255);
  g.direction = "ltr";
  g.fillStyle = "#2a6f5c";
  g.font = "600 38px Cairo, Tahoma, sans-serif";
  g.fillText("fulusiii.vercel.app", W / 2, 1310);
  const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
  if (!blob) {
    toast("معرفناش نجهز الصورة، جرّب تاني.");
    return;
  }
  const file = new File([blob], "fulusi-week.png", { type: "image/png" }), txt = "مصروفي الأسبوع على فلوسي 👇 https://fulusiii.vercel.app";
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: txt });
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "fulusi-week.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
  toast("نزّلنا الصورة، ابعتها على واتساب أو الستوري.");
}
const TOUR = [
  ["mic", "سجّل مصروفك بصوتك", "اضغط المايك وقول «50 مواصلات»، والتطبيق يفهمك ويسجّلها."],
  ["clip", "الصق رسالة البنك", "انسخ رسالة البنك والصقها، والتطبيق يطلّع المبلغ والتاريخ. الرسالة نفسها مبتتخزنش."],
  ["wallet", "سجل الديون", "اللي ليك واللي عليك في مكان واحد: سجّل كل دين وقسط وتابع المتبقي وتواريخ السداد."],
  ["clock", "الجمعية", "سجّل جمعيتك وتابع الأقساط المتبقية والدور بتاعك كل شهر."],
  ["chart", "شارك مصروفك الأسبوع", "اعمل صورة بمصروف أسبوعك وابعتها على واتساب أو الستوري."]
];
function maybeTour(force) {
  if (document.getElementById("tour")) return;
  if (!force) {
    if (S.user) return;
    try {
      if (localStorage.getItem("fls.tour")) return;
    } catch (e) {
      return;
    }
  }
  let n = 0;
  const o = document.createElement("div");
  o.id = "tour";
  const done = () => {
    try {
      localStorage.setItem("fls.tour", "1");
    } catch (e) {
    }
    o.remove();
  };
  const draw = () => {
    const [i, t, d] = TOUR[n], last = n === TOUR.length - 1;
    o.innerHTML = '<div class="tr-b"><button type="button" class="tr-skip" id="tskip">تخطي</button><div class="tr-ic">' + ic(i) + "</div><h2>" + esc(t) + "</h2><p>" + esc(d) + '</p><div class="tr-dots">' + TOUR.map((_, k) => "<i" + (k === n ? ' class="on"' : "") + "></i>").join("") + '</div><button type="button" class="btn tr-go" id="tgo">' + (last ? "ابدأ" : "التالي") + "</button></div>";
    $("#tskip").onclick = done;
    $("#tgo").onclick = () => {
      if (last) done();
      else {
        n++;
        draw();
      }
    };
  };
  o.style.cssText = "position:fixed;inset:0;z-index:200;background:var(--page);display:flex;align-items:center;justify-content:center;padding:24px";
  document.body.appendChild(o);
  draw();
}
async function guestImport() {
  if (S.gImp || !S.user || !S.loaded || S.aw !== "main") return;
  let raw = null;
  try {
    raw = localStorage.getItem("fulusi.guest");
  } catch (e) {
    return;
  }
  if (!raw) return;
  if (S.emig && !S.entsReady) return;
  let G = null;
  try {
    G = JSON.parse(raw);
  } catch (e) {
    G = null;
  }
  if (!G || typeof G !== "object") {
    try {
      localStorage.removeItem("fulusi.guest");
    } catch (e) {
    }
    return;
  }
  const g = cleanE(G.e || []);
  const LISTS = ["gm", "db", "gl", "wl", "qk", "rc", "cc", "sc"];
  const listsIn = LISTS.filter((k) => Array.isArray(G[k]) && G[k].length > 0);
  const miscIn = !!(G.inc > 0 || G.sal && G.sal.a > 0 || G.bg && Object.keys(G.bg).length || G.sbg && Object.keys(G.sbg).length || G.gn && String(G.gn).trim());
  if (!g.length && !listsIn.length && !miscIn) {
    try {
      localStorage.removeItem("fulusi.guest");
    } catch (e) {
    }
    return;
  }
  S.gImp = true;
  try {
    const st = { ...S.store };
    const base = st.nx || 1;
    const ne = g.map((x, k) => {
      const o = { ...x, i: base + k };
      delete o.g;
      return o;
    });
    st.e = [...st.e || [], ...ne];
    st.nx = base + ne.length;
    let moved = 0;
    LISTS.forEach((k) => {
      const srcl = Array.isArray(G[k]) ? G[k] : [];
      if (!srcl.length) return;
      const cur = Array.isArray(st[k]) ? st[k].slice() : [];
      let mx = cur.reduce((m, x) => Math.max(m, +(x && x.i || 0)), 0);
      srcl.forEach((x) => {
        if (!x || typeof x !== "object") return;
        cur.push({ ...x, i: ++mx });
        moved++;
      });
      st[k] = cur;
    });
    ["bg", "sbg"].forEach((k) => {
      if (G[k] && typeof G[k] === "object") {
        const t = { ...st[k] || {} };
        Object.keys(G[k]).forEach((kk) => {
          if (!(kk in t)) t[kk] = G[k][kk];
        });
        st[k] = t;
      }
    });
    if (!(st.inc > 0) && G.inc > 0) st.inc = G.inc;
    if (!(st.sal && st.sal.a > 0) && G.sal && G.sal.a > 0) st.sal = G.sal;
    if (!(st.gn && String(st.gn).trim()) && G.gn) {
      st.gn = G.gn;
      st.gt = G.gt || 0;
      if (G.gd) st.gd = G.gd;
    }
    if (Array.isArray(G.ic) && G.ic.length && !(Array.isArray(st.ic) && st.ic.length)) st.ic = G.ic;
    const freshAcct = !(st.e || []).some((x) => !ne.includes(x)) && !(Array.isArray(st.tf) && st.tf.length) && (Array.isArray(st.fa) ? st.fa.length <= 1 && !(+(st.fa[0] || {}).b || 0) : true);
    if (freshAcct && Array.isArray(G.fa) && G.fa.length) {
      st.fa = G.fa.map((f) => ({ ...f }));
      st.tf = Array.isArray(G.tf) ? G.tf.map((x) => ({ ...x })) : [];
      if (G.fl) st.fl = G.fl;
      st.fi = 1;
    }
    if (!(st.np > 0) && G.np > 0) st.np = G.np;
    if (!(st.sp > 0) && G.sp > 0) st.sp = G.sp;
    const ok = await save(st);
    if (ok !== false) {
      try {
        localStorage.removeItem("fulusi.guest");
      } catch (e) {
      }
      const bits = [];
      if (ne.length) bits.push(ne.length + " حركة");
      if (moved) bits.push(moved + " عنصر");
      toast(bits.length ? "نقلنا " + bits.join(" و") + " من تجربتك لحسابك ✓" : "نقلنا بيانات تجربتك لحسابك ✓");
    } else if (S.gTry++ < 5) setTimeout(() => {
      S.gImp = false;
      guestImport();
    }, 4e3);
  } catch (e) {
    if (S.gTry++ < 5) setTimeout(() => {
      S.gImp = false;
      guestImport();
    }, 4e3);
  }
  S.gImp = false;
}
function authMsg(e) {
  const c = e && e.code || "";
  if (c.includes("invalid-email")) return "الإيميل مش مكتوب صح.";
  if (c.includes("weak-password")) return "كلمة السر ضعيفة، لازم 6 حروف على الأقل.";
  if (c.includes("email-already-in-use")) return "الإيميل ده عليه حساب بالفعل، جرب دخول.";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "الإيميل أو كلمة السر غلط.";
  if (c.includes("too-many")) return "محاولات كتير، استنى شوية وجرب تاني.";
  if (c.includes("network")) return "مفيش إنترنت.";
  return "حصلت مشكلة، جرب تاني.";
}
const TABS = [["home", "الرئيسية", "home"], ["debts", "الديون", "wallet"], ["wish", "المؤجلة", "bag"], ["reports", "التقارير", "chart"], ["settings", "الإعدادات", "sliders"]];
function shell(body) {
  if (!S.user) body = '<div class="gbar"><span>وضع التجربة: بياناتك على جهازك بس، وحركاتك هتتنقل لحسابك لما تسجّل.</span><button type="button" data-gup>إنشاء حساب</button></div>' + body;
  if (S.cfg && S.cfg.maint && S.cfg.maint.on && !S.isAdm && S.user) {
    app.innerHTML = '<div class="wrap"><div class="banner" style="margin:24px 0"><b>صيانة مؤقتة</b><span>' + esc(S.cfg.maint && S.cfg.maint.msg || "التطبيق تحت الصيانة، نرجع بعد شوية إن شاء الله.") + "</span></div></div>";
    checkAdmin();
    return;
  }
  const s = stats(S.THIS);
  const na = ntAlerts().length, ini = esc(String(S.user ? S.user.displayName || S.user.email || "ف" : "ض").trim().charAt(0).toUpperCase()), ish = S.tab === "home";
  const mname0 = mname(S.THIS);
  const wAll = [{ id: "main", n: S.wl.n }, ...S.wl.x];
  const lifeBadge = lifeOn() ? '<span style="display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:700;line-height:1;padding:4px 9px;border-radius:999px;background:var(--tealbg);color:var(--teald);white-space:nowrap">مدى الحياة ✓</span>' : "";
  const wchip = `<span class="hxw${S.wdd ? " op" : ""}"><button class="hxp" id="wchip" type="button" aria-haspopup="menu" aria-expanded="${S.wdd}">${esc(curName())} ${S.wdd ? "▴" : "▾"}</button>${S.wdd ? `<div class="wdd" role="menu">${wAll.map((w) => `<button class="wdi${w.id === S.aw ? " cur" : ""}" type="button" role="menuitem" data-wd="${w.id}"><span>${esc(w.n)}</span>${w.id === S.aw ? "<i>✓</i>" : ""}</button>`).join("")}${S.wl.x.length < 4 ? '<a class="wdi wnew" href="#wallets" role="menuitem"><span>+ إنشاء محفظة</span></a>' : ""}<a class="wdi wmg" href="#wallets"><span>إدارة المحافظ</span><small>›</small></a></div>` : ""}</span>`;
  const hero = ish ? s.total > 0 ? `<div class="hx"><div class="hxm"><span>${mname0}</span><span style="display:inline-flex;align-items:center;gap:6px">${wchip}${lifeBadge}</span></div><div class="hxb ${s.left < 0 ? "neg" : ""}">${fmt(s.left)}</div><div class="hxm"><small>المتبقي</small><span><i class="hxd"></i><span id="status">${esc(S.syncState)}</span></span></div></div>` : `<div class="hx"><div class="hxm"><span>${mname0}</span><span style="display:inline-flex;align-items:center;gap:6px">${wchip}${lifeBadge}</span></div><div class="hxb" style="font-size:20px">ابدأ بدخلك الشهري</div><div class="hxm"><a class="btn sec" href="#settings" style="padding:8px 16px;min-height:0">اكتب دخلك</a><span><i class="hxd"></i><span id="status">${esc(S.syncState)}</span></span></div></div>` : "";
  const wscrim = S.wdd ? '<div class="sdscrim" id="wdsc"></div>' : "";
  const menu = wscrim + (S.acctOpen ? `<div class="sdscrim" id="acsc"></div><div class="acm" role="menu"><div class="acr"><b>${S.user ? esc(S.user.email) : "وضع التجربة"}</b><small>${S.user ? "حسابك" : "بياناتك على جهازك بس"}</small></div><a class="acr" href="#wallets"><span>المحافظ (${esc(curName())})</span><small>›</small></a><a class="acr" href="#sources"><span>مصادر الفلوس</span><small>›</small></a><a class="acr" href="#salary"><span>المرتب</span><small>›</small></a><a class="acr" href="#settings"><span>الإعدادات</span><small>›</small></a>${!installedMode() && !/iP(hone|ad|od)/.test(navigator.userAgent) ? '<a class="acr" href="apk.html"><span>تحميل التطبيق (APK)</span><small>›</small></a>' : ""}<div class="acr acl"><a href="about.html">من نحن</a><a href="blog.html">مقالات</a><a href="privacy.html">الخصوصية</a><a href="terms.html">الشروط</a><a href="refund.html">الاسترجاع</a><a href="contact.html">تواصل معنا</a></div>${S.user ? '<a class="acr" href="delete-account.html"><span>حذف الحساب والبيانات</span><small>›</small></a><button class="acr acx" id="out" type="button">' + ic("logout") + "<span>تسجيل الخروج</span></button>" : '<button class="acr acx" data-gup type="button"><span>إنشاء حساب</span></button>'}</div>` : "");
  app.innerHTML = `<style>.hxw{position:relative;display:inline-block}.hxw.op{z-index:72}.wdd{position:absolute;top:calc(100% + 6px);left:0;right:auto;min-width:190px;max-width:70vw;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.22);padding:4px 12px;z-index:72}.wdi{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;padding:11px 0;border:0;border-bottom:1px solid var(--line);background:none;font-family:inherit;font-size:15px;color:var(--ink);text-decoration:none;text-align:start;cursor:pointer}.wdi:last-child{border-bottom:0}.wdi.cur{font-weight:800;color:#2a7a66}.wdi i{font-style:normal}.wdi.wnew{color:#2a7a66;font-weight:700}.wdi.wmg{color:var(--ink2);font-size:13px}.ntt{display:block;margin-top:4px;color:var(--ink2);font-size:13px}.hd{display:flex;align-items:center;justify-content:space-between;padding:6px 0 10px}.brand{display:flex;align-items:center;gap:8px;font-weight:800;font-size:22px}.brand img{width:30px;height:30px;border-radius:9px}.brand small{display:block;font-size:13px;font-weight:600;color:var(--ink2)}.acts{display:flex;gap:10px;align-items:center}.ib{position:relative;width:40px;height:40px;border-radius:50%;background:var(--card);border:1px solid var(--line);display:grid;place-items:center;color:var(--ink);text-decoration:none;font-family:inherit;padding:0;cursor:pointer}.ib b{position:absolute;top:-3px;inset-inline-start:-3px;min-width:18px;height:18px;border-radius:9px;background:#d33a45;color:#fff;font-size:13px;display:grid;place-items:center}.ib.av{background:#2a7a66;color:#fff;font-weight:700;font-size:17px;border:0}.hx{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;margin:2px 0 12px}.hx small{color:var(--ink2)}.hxb{font-size:34px;font-weight:800;margin:2px 0}.hxb.neg{color:#d33a45}.hxm{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--ink2)}.hxp{padding:5px 12px;border-radius:999px;background:rgba(115,168,154,.2);font-size:13px;font-weight:600;color:var(--ink);text-decoration:none;white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis}.hxd{display:inline-block;width:8px;height:8px;border-radius:50%;background:#4f9a88;margin-inline-end:5px}.sdscrim{position:fixed;inset:0;background:rgba(20,28,25,.24);z-index:70}.acm{position:fixed;top:64px;inset-inline-start:16px;width:min(300px,calc(100vw - 32px));z-index:71;background:var(--card);border-radius:18px;box-shadow:0 12px 34px rgba(0,0,0,.22);padding:4px 14px}.acr{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 0;border:0;border-bottom:1px solid var(--line);background:none;font-family:inherit;font-size:15px;color:var(--ink);text-decoration:none;width:100%;text-align:start}.acr small{color:var(--ink2)}.acr b{font-size:13px;word-break:break-all}.acl{flex-wrap:wrap;justify-content:flex-start;gap:6px 12px;font-size:13px}.acl a{color:var(--ink2)}.acx{color:#d33a45;border:0;justify-content:flex-start;gap:8px;cursor:pointer}</style><div class="wrap"><div class="hd"><div class="brand"><img src="icon.png" alt="">${ish ? "<span>فلوسي</span>" : `<span>فلوسي<small>${esc(curName())}</small></span>`}</div><div class="acts"><a class="ib" href="#nt" aria-label="تنبيهات"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5zM10 20h4"/></svg>${na ? `<b>${na}</b>` : ""}</a><button class="ib av" id="acbtn" type="button" aria-label="حسابك">${ini}</button></div></div>${hero}${subBar()}${body}</div>
    <nav class="tabbar">${TABS.map(([k, l, i], n) => (n === 2 ? `<span class="tabadd"><button id="fab" type="button" aria-label="سجّل حركة">${ic("plus")}</button><small>سجّل</small></span>` : "") + `<a href="#${k}" class="${(S.tab.startsWith("setup") ? "home" : S.tab) === k ? "on" : ""}"><i class="tic">${ic(i)}</i><span>${l}${k === "wish" && wlAvail().length ? " •" : ""}</span></a>`).join("")}</nav>${menu}`;
  if ($("#out")) $("#out").onclick = async () => {
    const outBtn = $("#out");
    if (outBtn && outBtn.dataset.busy) return;
    if (outBtn) outBtn.dataset.busy = "1";
    try {
      await Promise.race([waitForPendingWrites(S.db), new Promise((r) => setTimeout(r, 2500))]);
    } catch (e) {
    }
    if (!navigator.onLine && !confirm("النت واقف. لو سجلت خروج دلوقتي، أي حاجة لسه ما اتحفظتش على حسابك ممكن تضيع. تحب تكمل؟")) {
      if (outBtn) delete outBtn.dataset.busy;
      return;
    }
    try {
      await signOut(auth);
    } catch (e) {
      if (outBtn) delete outBtn.dataset.busy;
      toast("مقدرناش نسجل الخروج، جرّب تاني.");
      return;
    }
    try {
      Object.keys(localStorage).forEach((k) => {
        if (/^fulusi/.test(k)) localStorage.removeItem(k);
      });
    } catch (e) {
    }
    try {
      Object.keys(sessionStorage).forEach((k) => {
        if (/^fulusi/.test(k)) sessionStorage.removeItem(k);
      });
    } catch (e) {
    }
    try {
      if (window.caches) {
        const ks = await caches.keys();
        await Promise.all(ks.map((k) => caches.delete(k)));
      }
    } catch (e) {
    }
    try {
      if (indexedDB.databases) {
        const dbs = await indexedDB.databases();
        dbs.forEach((d) => {
          if (d && d.name) {
            try {
              indexedDB.deleteDatabase(d.name);
            } catch (e) {
            }
          }
        });
      }
    } catch (e) {
    }
    try {
      location.replace("./");
    } catch (e) {
    }
  };
  if ($("#acbtn")) $("#acbtn").onclick = () => {
    S.acctOpen = true;
    render();
  };
  if ($("#wchip")) $("#wchip").onclick = () => {
    S.wdd = !S.wdd;
    render();
  };
  if ($("#wdsc")) $("#wdsc").onclick = () => {
    S.wdd = false;
    render();
  };
  document.querySelectorAll("[data-wd]").forEach((b) => b.onclick = () => {
    const id = b.dataset.wd;
    S.wdd = false;
    if (id !== S.aw) {
      switchW(id);
      applyRecurring();
    }
    render();
  });
  if ($("#acsc")) $("#acsc").onclick = () => {
    S.acctOpen = false;
    render();
  };
  if ($("#fab")) $("#fab").onclick = openSheet;
}
const chipsHtml = (name, opts, val) => `<div class="chips" data-chips="${name}">${opts.map(([v, l]) => `<button type="button" class="chip ${v === val ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>`;
function monthPicker() {
  const ms = Array.from(/* @__PURE__ */ new Set([S.THIS, ...S.store.e.map((x) => x.m)])).sort().reverse().slice(0, 6);
  if (ms.length < 2) return "";
  return `<label>الشهر</label>${chipsHtml("month", ms.map((m) => [m, mname(m)]), S.viewMonth)}`;
}
function bindMonth() {
  document.querySelectorAll("[data-chips=month] .chip").forEach((b) => b.onclick = () => {
    S.viewMonth = b.dataset.v;
    render();
  });
}
const nrm = (t) => digits(String(t)).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ًٌٍَُِّْ]/g, "").trim();
const KW = {
  food: "اكل اكلت غدا غداء فطار فطور عشا عشاء قهوه شاي مطعم سوبر ماركت هايبر بقاله بقال عصير ساندوتش سندوتش وجبه وجبات طلبات شاورما كشري فول طعميه فلافل بيتزا برجر حلويات خضار خضروات فاكهه لحمه لحم فراخ دجاج سمك ارز مكرونه زيت سكر لبن جبنه جبن عيش خبز بيض شيبسي بسكوت شيكولاته ايسكريم مشروب مشروبات بيبسي كولا دليفري كفته كباب فطيره عسل نسكافيه كابتشينو تمر مكسرات فسيخ رمضان سحور",
  move: "مواصلات موصلات مواصله مواصلت تاكسي اوبر مترو ميكروباص بنزين بنزينه سولار ركوب توك توكتوك كريم اتوبيس باص موتوسيكل سواق اجره تذكره تذاكر قطر قطار طياره ملاكي جراج ركنه ديزل عربيه ميكانيكي كاوتش بنشر سكوتر ديدي انديرايف انديرايف",
  bills: "فاتوره فواتير كهرباء كهربا نت انترنت ايجار غاز مياه ميه موبايل رصيد اشتراك اشتراكات تليفون شحن واي فاي قسط وي فودافون اورنج اتصالات باقه يوتيوب سبوتيفاي انغامي رسوم تامين",
  study: "كورس كورسات تعليم مدرسه جامعه كتب كتاب دروس درس دراسه سنتر مذاكره دراسيه امتحان امتحانات شهاده اكاديميه ملزمه ملازم طباعه برنت دبلومه ماجستير محاضره محاضرات مدرس",
  fun: "سينما ترفيه لعب العاب خروجه فسحه نتفليكس كافيه بلايستيشن رحله هدايا هديه مسرح حفله فرح عزومه كوره ماتش بلاي بابجي ببجي لعبه جيمز نادي سهره شيشه بولينج ملاهي مول بحر مصيف اجازه فيلم",
  home: "بيت منزل صيانه سباك سباكه نجار نضافه منظفات ادوات مطبخ عفش دهان كهربائي تنظيف خدامه شغاله بوتجاز ثلاجه غساله سجاد ستاير مفروشات مكنسه لمبه قفل بواب",
  jam: "جمعيه جمعيات",
  pers: "حلاقه حلاق لبس هدوم ملابس جيم عطر كوافير جزمه حذاء نضاره دوا دواء ادويه دكتور صيدليه علاج كشف تحاليل تحليل اشعه مستشفي عياده فيتامين فيتامينات مكياج شنطه ساعه قصه صالون اسنان تقويم بدله قميص بنطلون تيشرت فستان حجاب"
};
const IN_KW = "استلمت قبضت جالي دخل مرتب مرتبي راتب اتحول كسبت زياده بونص حافز عيديه استلام قبض".split(" ").map(nrm);
const IN_KW2 = "عموله ارباح ربح استرداد مرتجع فريلانس مكافاه".split(" ");
const INSRC = [[["مرتب", "مرتبي", "راتب"], "مرتب"], [["بونص", "حافز", "مكافاه"], "مكافأة"], [["عيديه"], "عيدية"], [["اتحول"], "تحويل"], [["عموله"], "عمولة"], [["ارباح", "ربح"], "أرباح"], [["هديه", "هدايا"], "هدية"], [["فريلانس"], "شغل إضافي"], [["استرداد", "مرتجع"], "استرداد"]].map(([k, l]) => [k.map(nrm), l]);
const SAVE_KW = "ادخرت حوشت حوّشت ادخار حوش".split(" ").map(nrm);
const NW = { عشره: 10, عشرين: 20, تلاتين: 30, ثلاثين: 30, اربعين: 40, خمسين: 50, ستين: 60, سبعين: 70, تمانين: 80, ثمانين: 80, تسعين: 90, ميه: 100, ميت: 100, مايه: 100, ميتين: 200, ميتان: 200, تلتميه: 300, ربعميه: 400, خمسميه: 500, الف: 1e3, الفين: 2e3 };
const VRKEY = "fulusi.vrules.v1", VRTTL = 864e5;
async function loadVRules(force) {
  if (S.vrBusy) return;
  if (!force && S.vrAt && Date.now() - S.vrAt < VRTTL) return;
  S.vrBusy = true;
  try {
    const sn = await getDocs(collection(S.db, "vrules"));
    S.vRules = sn.docs.map((x) => ({ id: x.id, ...x.data() }));
    S.vrAt = Date.now();
    try {
      const j = JSON.stringify({ t: S.vrAt, r: S.vRules });
      if (j.length < 2e5) localStorage.setItem(VRKEY, j);
    } catch (e) {
    }
  } catch (e) {
  } finally {
    S.vrBusy = false;
  }
}
async function loadVQ() {
  try {
    const sn = await getDocs(collection(S.db, "vq"));
    S.vqList = sn.docs.map((x) => ({ id: x.id, ...x.data() })).sort((a, b) => tms(b.ts) - tms(a.ts));
  } catch (e) {
  }
}
function vqLog(why, raw, parsed) {
  try {
    const t = String(raw || "").trim().slice(0, 120);
    if (!t || !S.user) return;
    const key = why + "|" + nrm(t);
    if (S.vqSent[key]) return;
    S.vqSent[key] = 1;
    setDoc(doc(collection(S.db, "vq")), { t, why, f: parsed ? { amt: +parsed.amt || 0, cat: parsed.cat || "", sub: +parsed.sub || 0, note: String(parsed.note || "").slice(0, 30) } : null, ts: serverTimestamp(), uid: S.user.uid, em: String(S.user.email || "").slice(0, 60) }).catch(() => {
    });
  } catch (e) {
  }
}
function vrMatch(raw) {
  try {
    const t = nrm(raw);
    if (!t || !S.vRules.length) return null;
    for (const r of S.vRules) {
      if (!r || !r.t) continue;
      const pat = nrm(r.t);
      if (!pat) continue;
      if (t !== pat && !(pat.length > 3 && t.includes(pat))) continue;
      const amt = +r.amt;
      if (!(amt > 0) || amt > 1e9) continue;
      const cat = String(r.cat || "");
      if (cat !== "in" && !CATS.some((c) => c.v === cat)) continue;
      const kind = cat === "in" ? "i" : "o";
      let sub = +r.sub || 0;
      if (S.sub && kind === "o" && !subList(cat).some((b) => b.i === S.sub)) S.sub = 0;
      if (S.sub && kind === "i") S.sub = 0;
      return [{ h: true, kind, cat: kind === "i" ? "in" : cat, amt, note: String(r.note || "").slice(0, 30), sub: S.sub }];
    }
  } catch (e) {
  }
  return null;
}
const NWU = {
  واحد: 1,
  واحده: 1,
  اتنين: 2,
  اثنين: 2,
  تلاته: 3,
  تلات: 3,
  ثلاثه: 3,
  اربعه: 4,
  اربع: 4,
  خمسه: 5,
  خمس: 5,
  سته: 6,
  سبعه: 7,
  سبع: 7,
  تمانيه: 8,
  ثمانيه: 8,
  تمن: 8,
  تسعه: 9,
  تسع: 9,
  حداشر: 11,
  احداشر: 11,
  اتناشر: 12,
  اثناشر: 12,
  تلتاشر: 13,
  ثلاثتاشر: 13,
  اربعتاشر: 14,
  خمستاشر: 15,
  ستاشر: 16,
  سبعتاشر: 17,
  تمنتاشر: 18,
  تسعتاشر: 19,
  ميه: 100,
  ميت: 100,
  مايه: 100,
  مئه: 100,
  ميتين: 200,
  ميتان: 200,
  تلتميه: 300,
  تلاتميه: 300,
  ثلاثميه: 300,
  ربعميه: 400,
  اربعميه: 400,
  خمسميه: 500,
  خمسمية: 500,
  خمسميت: 500,
  ستميه: 600,
  سبعميه: 700,
  تمنميه: 800,
  تسعميه: 900,
  تسعمية: 900,
  الف: 1e3,
  الفين: 2e3,
  الاف: 1e3,
  تلاف: 1e3,
  مليون: 1e6,
  مليونين: 2e6,
  ملايين: 1e6,
  مليار: 1e9,
  نص: 0.5,
  ربع: 0.25
};
const BIGW = { الف: 1e3, الاف: 1e3, تلاف: 1e3, k: 1e3, مليون: 1e6, مليونين: 2e6, ملايين: 1e6, مليار: 1e9 };
const PREF = /^(وب|ول|بال|لل|كال|فال|ال|و|ف|ب|ل)/;
const nwVal = (w) => {
  const k = String(w).replace(PREF, "");
  return NW[k] || NWU[k] || NW[w] || 0;
};
const numSpan = (words, i) => {
  let cur = 0, total = 0, j = i, any = false;
  while (j < words.length) {
    const v = nwVal(words[j]);
    if (!v) break;
    if (v >= 1e3) {
      total += (cur || 1) * v;
      cur = 0;
    } else cur += v;
    any = true;
    j++;
  }
  if (!any) return null;
  const amt = Math.round((total + cur) * 100) / 100;
  return amt > 0 ? { amt, start: i, end: j } : null;
};
function scanAmounts(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/^و/, "");
    const dm = w.match(/^(\d+(?:[.,]\d+)?)(k|الف|مليون|مليونين)?$/);
    if (dm) {
      let a = parseFloat(dm[1].replace(",", "."));
      let j = i + 1;
      const suf = dm[2] || "";
      if (suf && BIGW[suf]) a *= BIGW[suf];
      else {
        while (j < words.length) {
          const mv = BIGW[words[j].replace(/^و/, "")];
          if (!mv) break;
          a *= mv;
          j++;
        }
      }
      out.push({ amt: Math.round(a * 100) / 100, start: i, end: j });
      i = j - 1;
      continue;
    }
    const sp = numSpan(words, i);
    if (sp) {
      out.push(sp);
      i = sp.end - 1;
    }
  }
  return out;
}
function segParse(seg, amt) {
  const words = seg.filter(Boolean);
  let kind = "o", cat = "other", hit = "";
  if (words.some((w) => IN_KW.includes(w) || IN_KW2.includes(w))) kind = "i";
  else if (words.some((w) => SAVE_KW.includes(w))) cat = "save";
  else for (const c of Object.keys(KW)) {
    const ks = KW[c].split(" ");
    const h = words.find((w) => ks.includes(w.replace(PREF, "")) || ks.includes(w));
    if (h) {
      cat = c;
      hit = h;
      break;
    }
  }
  if (kind === "o" && cat === "bills" && words.some((w) => /^(ال|ل|ب)?(بيت|منزل)$/.test(w))) cat = "home";
  if (kind === "o" && cat === "other" && !hit) {
    const near = (a, b) => {
      if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
      let i = 0;
      while (i < a.length && a[i] === b[i]) i++;
      const x = a.slice(i), y = b.slice(i);
      return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1);
    };
    outer: for (const c of Object.keys(KW)) {
      const ks = KW[c].split(" ");
      for (const w of words) {
        const w2 = w.replace(PREF, "");
        if (ks.some((k) => near(k, w2) || near(k, w) || k.length >= 3 && w2.length > k.length && w2.startsWith(k))) {
          cat = c;
          hit = w;
          break outer;
        }
      }
    }
  }
  if (kind === "o" && cat !== "save") {
    const tw = words.map((w) => w.replace(PREF, "")).filter((w) => w.length > 1 && !/^\d/.test(w));
    const STP = ["في", "علي", "من", "عن", "مع", "و", "على"];
    let best = null, bs = 0;
    const all = [];
    for (const c0 of Object.keys(PRESETS)) for (const b of subList(c0)) all.push(b);
    for (const b of S.store && S.store.sc || []) all.push(b);
    for (const b of all) {
      const bt = nrm(b.l).split(/\s+/).map((w) => w.replace(PREF, "")).filter((w) => w.length > 1 && !STP.includes(w));
      const sc0 = bt.filter((w) => tw.includes(w) || tw.some((t) => t.length > 1 && w.includes(t) && w.length > t.length)).length;
      if (sc0 > bs || sc0 === bs && sc0 > 0 && best && b.l.length > best.l.length) {
        bs = sc0;
        best = b;
      }
    }
    if (best && bs > 0 && (best.c === cat || cat === "other" || bs >= 2)) {
      S.sub = best.i;
      if (cat === "other" || bs >= 2) {
        cat = best.c;
        hit = best.l;
      }
    }
  }
  if (typeof S.qForce !== "undefined" && S.qForce && kind === "o") {
    cat = S.qForce;
    hit = S.qForce;
  }
  const skip = new Set(["صرفت", "دفعت", "دفعنا", "جبت", "اشتريت", "حجزت", "سددت", "سلفت", "حولت", "علي", "على", "في", "ب", "بـ", "جنيه", "ج", "جنيها", "لل", "من", "ال", "مصروف", "مبلغ", "كمان", "برضه", "النهارده", "النهاردة", "امبارح", "اليوم", "دلوقتي", "حالا", "امس", "بس", "يعني", "ومسحت", ...IN_KW, ...IN_KW2, ...INSRC.flatMap(([k]) => k), ...SAVE_KW].map(nrm));
  const src = kind === "i" ? (INSRC.find(([ks]) => words.some((w) => ks.includes(w))) || [0, ""])[1] : "";
  const catKw = kind === "o" && KW[cat] ? KW[cat].split(" ") : [];
  let note = words.filter((w) => !skip.has(w) && !/^\d/.test(w) && nwVal(w) === 0 && !catKw.includes(w.replace(PREF, "")) && w !== hit && w.replace(PREF, "") !== hit).join(" ").slice(0, 30);
  if (src) note = (src + (note && note !== src ? " " + note : "")).slice(0, 30);
  if (S.sub) {
    const sbx = subById(S.sub);
    if (sbx && note === nrm(sbx.l)) note = "";
  }
  if (kind === "o" && note === nrm(catLabel(cat))) note = "";
  return { h: !!hit, kind, cat: kind === "i" ? "in" : cat, amt, note, sub: kind === "o" ? S.sub : 0 };
}
function vclean(t) {
  return String(t).replace(/(\d),(\d{3})(?!\d)/g, "$1$2").replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff\u0640]/g, "").replace(/[\u00a0\u2009\u202f]/g, " ").replace(/(\d)\s*[.,٫]\s*(?=\d)/g, "$1").replace(/[.,،؛;:!?؟"'()\[\]{}\-_\/\\*+=]/g, " ").replace(/\u0001/g, ".").replace(/(\d)([^\d\s.])/g, "$1 $2").replace(/(^|\s)(و)(\d)/g, "$1$3").replace(/([^\d\s.\u0002])(\d)/g, "$1 $2").replace(/\u0002/g, "و").replace(/\s+/g, " ").trim();
}
function parseAll(raw) {
  const hitR = vrMatch(raw);
  if (hitR) return { list: hitR };
  const t = vclean(nrm(String(raw).replace(/([\d٠-٩])[,٬]([\d٠-٩]{3})(?![\d٠-٩])/g, "$1$2"))).replace(/(\d),(\d{3})(?!\d)/g, "$1$2");
  if (!t) return { err: "اكتب أو اتكلم الأول." };
  const words = t.split(/\s+/);
  const spans = scanAmounts(words);
  if (!spans.length) return { needAmt: segParse(words, 0) };
  const list = spans.map((sp, k) => {
    k === 0 ? 0 : spans[k - 1].end;
    const nextStart = k + 1 < spans.length ? spans[k + 1].start : words.length;
    const seg = (k === 0 ? words.slice(0, sp.start) : []).concat(words.slice(sp.end, nextStart));
    return segParse(seg, sp.amt);
  });
  return { list };
}
function parseQuick(raw) {
  const r = parseAll(raw);
  if (r.err) return { err: r.err };
  if (r.needAmt) return { err: "ما لقيتش مبلغ. اكتب مثلاً: صرفت 50 مواصلات" };
  return r.list[0];
}
function guessCat(text) {
  const t = String(text || "").trim();
  if (!t) return "";
  const p = parseQuick("1 " + t);
  return p && !p.err && p.kind === "o" && p.h && p.cat && p.cat !== "save" && p.cat !== "other" ? p.cat : "";
}
function qChipHtml(e, k) {
  let lab = e.kind === "i" ? "دخل" : catLabel(e.cat);
  if (e.kind === "o" && e.sub) {
    const sb0 = subById(e.sub);
    if (sb0) lab += " › " + sb0.l;
  }
  return '<button type="button" class="qpv qpc" data-qe="' + k + '"><b>هسجّل:</b> ' + esc(fmt(e.amt)) + " · " + esc(lab) + (e.note ? " · " + esc(e.note) : "") + ' <span class="qpe">تعديل</span></button>';
}
function qPrev() {
  const el = $("#qprev"), q = $("#qin");
  if (!el || !q) return;
  const raw = q.value.trim();
  if (!raw) {
    el.innerHTML = "";
    S.qPending = [];
    return;
  }
  const r = parseAll(raw);
  if (r.err || r.needAmt) {
    el.innerHTML = "";
    S.qPending = [];
    return;
  }
  S.qPending = r.list;
  let html = r.list.map((e, k) => qChipHtml(e, k)).join("");
  if (r.list.length === 1 && r.list[0].kind === "o" && !r.list[0].h && r.list[0].cat === "other" && !r.list[0].note) html += '<div class="qpv">على إيه؟ اختار تصنيف:</div>';
  if (r.list.length === 1 && (r.list[0].cat === "other" || r.list[0].h)) html += '<div class="chips">' + CATS.map((c) => '<button type="button" class="chip ' + (c.v === r.list[0].cat ? "on" : "") + '" data-qc="' + c.v + '">' + esc(c.l) + "</button>").join("") + "</div>";
  el.innerHTML = html;
  el.querySelectorAll("[data-qc]").forEach((b) => b.onclick = () => {
    S.qForce = b.dataset.qc;
    qPrev();
  });
  el.querySelectorAll("[data-qe]").forEach((b) => b.onclick = () => {
    const e = S.qPending[+b.dataset.qe];
    if (!e) return;
    S.qEditFrom = { raw: String(q.value || ""), parsed: e };
    S.sh = { kind: e.kind, auto: true, cat: e.cat, goal: 0, date: ymd$1(/* @__PURE__ */ new Date()), amt: String(e.amt), note: String(e.note || ""), sub: e.sub || 0, adding: false, nl: "", ng: "" };
    const q2 = $("#qin");
    if (q2) q2.value = "";
    const pv = $("#qprev");
    if (pv) pv.innerHTML = "";
    S.qPending = [];
    drawSheet();
  });
}
const AMT_CHIPS = [10, 20, 50, 100, 200, 500];
function qAsk(pend, mode, amt) {
  const el = $("#qprev");
  if (!el) return;
  if (mode === "amt") {
    el.innerHTML = '<div class="qpv"><b>' + esc(pend.note || (pend.kind === "i" ? "دخل" : catLabel(pend.cat))) + '</b> كام؟</div><div class="chips">' + AMT_CHIPS.map((v) => '<button type="button" class="chip" data-qamt="' + v + '">' + v + " ج</button>").join("") + '</div><form class="qline" id="qaf"><input id="qai" type="text" inputmode="decimal" placeholder="مبلغ تاني"><button type="submit" class="go">سجّل</button></form>';
    const done = (a) => {
      el.innerHTML = "";
      const q = $("#qin");
      if (q) q.value = "";
      addEntry({ ...pend, amt: a });
    };
    el.querySelectorAll("[data-qamt]").forEach((b) => b.onclick = () => done(+b.dataset.qamt));
    const f = $("#qaf");
    f.onsubmit = (ev) => {
      ev.preventDefault();
      const a = num($("#qai").value);
      if (!(a > 0)) {
        micSay("اكتب المبلغ بالأرقام.");
        return;
      }
      done(a);
    };
    $("#qai").focus();
    micSay("فهمت «" + (pend.note || catLabel(pend.cat)) + "». كام المبلغ؟");
  } else {
    el.innerHTML = '<div class="qpv"><b>' + esc(fmt(amt)) + '</b> على إيه؟</div><div class="chips">' + CATS.map((c) => '<button type="button" class="chip" data-qa="' + c.v + '">' + esc(c.l) + "</button>").join("") + '<button type="button" class="chip" data-qa="in">دخل</button></div>';
    el.querySelectorAll("[data-qa]").forEach((b) => b.onclick = () => {
      const c = b.dataset.qa;
      el.innerHTML = "";
      const q = $("#qin");
      if (q) q.value = "";
      addEntry(c === "in" ? { kind: "i", cat: "in", amt, note: "" } : { kind: "o", cat: c, amt, note: "" });
    });
    micSay("مش عارف ده صرف على إيه. اختار:");
  }
}
function quickAdd(raw) {
  const msg = $("#qmsg");
  S.qForce = "";
  const pv0 = $("#qprev");
  if (pv0) pv0.innerHTML = "";
  S.qPending = [];
  const t0 = String(raw || "").trim();
  if (!t0) {
    if (msg) msg.textContent = "اكتب أو اتكلم الأول، مثلا: 50 مواصلات.";
    return;
  }
  const r = parseAll(t0);
  if (r.err) {
    vqLog("fail", t0, null);
    if (msg) msg.textContent = "مفهمتش «" + t0.slice(0, 20) + "». اكتب المبلغ مع الكلمة، مثلا: 50 مواصلات.";
    return;
  }
  if (r.needAmt) {
    const p = r.needAmt;
    if (p && (p.h || p.kind === "i")) {
      vqLog("fail", t0, p);
      return qAsk({ kind: p.kind, cat: p.cat, note: p.note }, "amt");
    }
    if (msg) msg.textContent = "مفهمتش «" + t0.slice(0, 20) + "». اكتب المبلغ مع الكلمة، مثلا: 50 مواصلات.";
    return;
  }
  const list = r.list;
  if (list.length === 1 && list[0].kind === "o" && list[0].cat === "other" && !list[0].h && !list[0].note) return qAsk(null, "cat", list[0].amt);
  if (list.length === 1) {
    const q2 = $("#qin");
    if (q2) q2.value = "";
    addEntry(list[0]);
    return;
  }
  const q = $("#qin");
  if (q) q.value = "";
  let n = 0;
  list.forEach((e, k) => {
    setTimeout(() => addEntry(e), k * 260);
    n++;
  });
  if (msg) msg.textContent = "هسجّل " + n + " حركات...";
}
function settingsView() {
  checkAdmin();
  S.store.e.filter((x) => x.k === "o" && x.c === "save").reduce((s, x) => s + x.a, 0);
  const backup = JSON.stringify(S.store);
  const part = S.tab === "setup" ? "main" : S.tab.startsWith("setup:") ? S.tab.slice(6) : "main";
  const gz = (n) => n > 0 ? n + " ✓" : "مفيش";
  const menuGroups = [
    ["فلوسك كل شهر", [
      ["inc", "wallet", "دخلي الشهري", "كام بتقبض، وتتقسم إزاي بين ضروريات ورغبات وادخار", S.store.inc ? fmt(S.store.inc) + " · " + S.store.np + "٪ / " + (100 - S.store.np - S.store.sp) + "٪ / " + S.store.sp + "٪" : "لسه ما حددتش"],
      ["bg", "chart", "حد لكل نوع مصروف", "مثلا: أكل لحد 2000 ج في الشهر، وهنبهك لو قربت", Object.keys(S.store.bg || {}).length ? Object.keys(S.store.bg).length + " نوع له حد" : "مفيش حدود"],
      ["rc", "list", "مصاريف ثابتة", "اللي بتتدفع كل شهر زي الإيجار والاشتراكات", gz(S.store.rc.length)]
    ]],
    ["أهدافك", [
      ["gl", "save", "أهداف الادخار", "حط هدف وبنحسبلك قد إيه لازم تحوش", gz(S.store.gl.length)],
      ["gm", "wallet", "الجمعيات", "قسط الجمعية وميعاد قبضك", gz(S.store.gm.length)]
    ]],
    ["أدوات مساعدة", [
      ["qk", "plus", "أزرار تسجيل سريعة", "زرار واحد لمصروف بتكرره (قهوة، مواصلات…)", gz(S.store.qk.length)],
      ["gd", "chart", "الدهب والزكاة", "سعر الجرام النهارده وحاسبة الزكاة", S.goldP ? "عيار 21: " + gFmt(S.goldP.p[21].s) : ""]
    ]]
  ];
  const menuHtml = `<section class="setmenu"><p class="eyebrow">اختار اللي عايز تضبطه</p><h2>ضبط ميزانيتك</h2>${menuGroups.map(([g, items]) => `<h3 class="mg">${g}</h3><div class="mgl">${items.map(([k, i, t, d, st]) => `<a class="mi mi2" href="#setup:${k}"><span class="ico">${ic(i)}</span><div><b>${t}</b><small>${esc(d)}</small></div><em class="${st && !/^(مفيش|لسه)/.test(st) ? "on" : ""}">${esc(st)}</em>${ic("chev")}</a>`).join("")}</div>`).join("")}</section>`;
  const backBar = part === "main" ? "" : `<a class="backl" href="#settings">${ic("chev")}<span>الإعدادات</span></a>`;
  shell(`${backBar}<div class="parts show-${part}">${part === "main" ? menuHtml + '<section class="ps m"><button class="btn sec" id="tourbtn" type="button" style="display:block;width:100%;margin-bottom:14px">شوف جولة التطبيق</button><p class="eyebrow">رأيك يهمنا</p><h2>عندك اقتراح أو مشكلة؟</h2><a class="btn sec" href="#feedback" style="display:block;text-align:center;text-decoration:none">ابعت رأيك للإدارة</a></section>' + accDelHtml() + '<p class="sub" style="text-align:center;font-size:13px;margin:14px 0 4px">الإصدار ' + VER + "</p>" : ""}${S.isAdm ? '<section class="ps m"><p class="eyebrow">للأدمن</p><h2>لوحة الإدارة</h2><a class="btn" href="#admin" style="display:block;text-align:center;text-decoration:none">افتح لوحة الأدمن</a></section>' : ""}
  <section class="ps p-inc"><p class="eyebrow">الأساسيات</p><h2>دخلك</h2>${S.store.sal ? '<p class="sub" style="font-size:13px">المرتب مفعّل: دخلك الشهري بيتحدد من تأكيد المرتب كل شهر من <a href="#salary">صفحة المرتب</a>.</p>' : ""}
  <label for="inc">${S.store.inc ? "الدخل الحالي " + fmt(S.store.inc) + ". اكتب رقم جديد للتغيير" : "دخلك الشهري الثابت (جنيه)"}</label><input id="inc" type="text" inputmode="decimal">
  <button class="btn" id="saveinc" type="button">حفظ الدخل</button>
  <p class="sub" style="font-size:13px">دخلك بيتغير؟ حط أقل شهر متوقعه، وسجّل أي زيادة كدخل إضافي.</p></section>
  <section class="ps p-inc"><p class="eyebrow">توزيع الدخل</p><h2>النسب</h2>
  <label for="np">ضروريات: <b id="npv">${S.store.np}٪</b></label><input id="np" type="range" min="30" max="70" value="${S.store.np}" style="width:100%">
  <label for="sp">ادخار: <b id="spv">${S.store.sp}٪</b></label><input id="sp" type="range" min="0" max="40" value="${S.store.sp}" style="width:100%">
  <p class="sub" style="font-size:13px" id="wantv">الرغبات هي الباقي: ${100 - S.store.np - S.store.sp}٪. الافتراضي ٥٠ / ٣٠ / ٢٠.</p></section>
  <section class="ps p-inc"><p class="eyebrow">ترحيل الرصيد</p><h2>الفاضل أو الناقص بيتنقل للشهر اللي بعده</h2>
  <p class="sub" style="font-size:13px">لو شغّال، اللي فاضل من الشهور اللي فاتت (أو الناقص) بيتضاف على رصيد الشهر الحالي. مفيش بيانات بتتغير، ده حساب بس.</p>
  <select id="rosel" aria-label="ترحيل الرصيد"><option value="1" ${S.store.ro !== false ? "selected" : ""}>شغّال</option><option value="0" ${S.store.ro === false ? "selected" : ""}>موقوف</option></select></section>
  <section class="ps p-inc"><p class="eyebrow">مصادر دخلي</p><h2>مصادر دخل من عندك</h2>
  <p class="sub" style="font-size:13px">زي حوافز أو راتب. بتختارها لما تسجل دخل، وفي استلام الجمعية.</p>
  ${(S.store.ic || []).map((c) => {
    const used = S.store.e.some((x) => x.c === c.v);
    return `<div style="${LR}"><b>${esc(c.l)}</b>${used ? '<small class="sub">مستخدم</small>' : `<button class="btn ghost" data-icdel="${c.v}" type="button">حذف</button>`}</div>`;
  }).join("")}
  <label for="icn">اسم المصدر</label><input id="icn" type="text" maxlength="20"><button class="btn sec" id="icadd" type="button">إضافة مصدر</button><p class="sub bad" id="icmsg"></p></section>
  <section class="ps p-inc"><p class="eyebrow">تصنيفاتي</p><h2>تصنيفات من عندك</h2>
  <p class="sub" style="font-size:13px">اعمل تصنيف جديد (مثلا حوافز) وبعدها تلاقيه في إضافة المصروف وفي دفع الجمعيات وفي الميزانية.</p>
  ${(S.store.cc || []).map((c) => {
    const used = S.store.e.some((x) => x.c === c.v) || S.store.bg[c.v] || S.store.rc.some((x) => x.c === c.v) || S.store.qk.some((x) => x.c === c.v);
    return `<div style="${LR}"><b>${esc(c.l)}</b><span class="sub">${c.b === "need" ? "ضرورة" : "رغبة"}</span>${used ? '<small class="sub">مستخدم</small>' : `<button class="btn ghost" data-ccdel="${c.v}" type="button">حذف</button>`}</div>`;
  }).join("")}
  <label for="ccn">اسم التصنيف</label><input id="ccn" type="text" maxlength="20"><label for="ccb">النوع</label><select id="ccb"><option value="want">رغبة</option><option value="need">ضرورة</option></select>
  <button class="btn sec" id="ccadd" type="button">إضافة تصنيف</button><p class="sub bad" id="ccmsg"></p></section>
  <section class="ps p-inc"><p class="eyebrow">تصنيف البنود</p><h2>كل بند ضرورة ولا رغبة؟</h2>
  <p class="sub" style="font-size:13px">ده بيحدد البند يتحسب على حد الضروريات ولا الرغبات. غيّره لو اكلك مثلاً أغلبه مطاعم.</p>
  ${CATS.filter((c) => c.v !== "save").map((c) => `<label for="cb_${c.v}">${c.l}</label><select id="cb_${c.v}" data-cb="${c.v}"><option value="need" ${bOf(c.v) === "need" ? "selected" : ""}>ضرورة</option><option value="want" ${bOf(c.v) === "want" ? "selected" : ""}>رغبة</option></select>`).join("")}</section>
  <section class="ps p-bg"><p class="eyebrow">ميزانية لكل بند</p><h2>حد شهري لكل بند</h2>
  <p class="sub" style="font-size:13px">اكتب الحد الشهري، وهينبهك لما توصل 80٪ ولما تعدي. سيبه فاضي لو مش عايز حد.</p><style>.bgbar{height:8px;padding:0;box-sizing:border-box;border-radius:99px;background:var(--line,#e5e0d8);overflow:hidden;margin:6px 0 4px}.bgbar i{display:block;height:100%;background:var(--acc,#5fbfa8);border-radius:99px}.bgbar.warn i{background:#d9a13b}.bgbar.over i{background:var(--red,#d33a45)}.bgnote{display:block;color:var(--ink,#222);opacity:.65;font-size:13px;margin:0 0 8px}.sbd{margin:2px 0 10px}.sbd summary{cursor:pointer;font-size:13px;opacity:.8;margin:6px 0 2px}.sblbl{font-size:13px}</style>
  ${(() => {
    const brows = budgetRows(S.THIS), use = subUsage(S.THIS);
    return CATS.filter((c) => c.v !== "save").map((c) => {
      const br = brows.find((r) => r.c === c.v);
      const bar = S.store.bg[c.v] && br ? `<div class="bgbar ${br.pct >= 100 ? "over" : br.pct >= 80 ? "warn" : ""}"><i style="width:${Math.min(100, Math.max(2, Math.round(br.pct)))}%"></i></div><small class="bgnote">صرفت ${fmt(br.used)} من ${fmt(br.lim)} (${Math.round(br.pct)}٪)</small>` : "";
      const subs = subList(c.v);
      const subHtml = subs.length ? `<details class="sbd" ${subs.some((b) => S.store.sbg[b.i] || use[b.i]) ? "open" : ""}><summary>فروع ${esc(c.l)} (${subs.length})</summary>${subs.map((b) => {
        const lim = S.store.sbg[b.i] || 0, u0 = use[b.i] || 0, pct = lim ? u0 / lim * 100 : 0;
        const sb = lim ? `<div class="bgbar ${pct >= 100 ? "over" : pct >= 80 ? "warn" : ""}"><i style="width:${Math.min(100, Math.max(2, Math.round(pct)))}%"></i></div><small class="bgnote">صرفت ${fmt(u0)} من ${fmt(lim)} (${Math.round(pct)}٪)</small>` : u0 ? `<small class="bgnote">صرفت ${fmt(u0)} — من غير حد</small>` : "";
        return `<label class="sblbl" for="sbg_${b.i}">${esc(b.l)}${lim ? " (الحالي " + fmt(lim) + ")" : ""}</label><input id="sbg_${b.i}" data-sbg="${b.i}" type="text" inputmode="decimal" placeholder="${lim || ""}">${sb}`;
      }).join("")}</details>` : "";
      return `<label for="bg_${c.v}">${c.l}${S.store.bg[c.v] ? " (الحالي " + fmt(S.store.bg[c.v]) + ")" : ""}</label><input id="bg_${c.v}" data-bg="${c.v}" type="text" inputmode="decimal" placeholder="${S.store.bg[c.v] || ""}">${bar}${subHtml}`;
    }).join("");
  })()}
  <button class="btn sec" id="savebg" type="button">حفظ الميزانية</button></section>
  <section class="ps p-rc"><p class="eyebrow">بتتسجل لوحدها كل شهر</p><h2>مصاريف ثابتة</h2>
  ${S.store.rc.map((r) => `<div class="row"><div><b>${esc(r.n || catLabel(r.c))} · ${fmt(r.a)}</b><small>${catLabel(r.c)}، يوم ${r.d} من كل شهر</small></div><button class="btn ghost" data-rcdel="${r.i}" type="button">حذف</button></div>`).join("")}
  <label for="rn">الاسم (إيجار، نت...)</label><input id="rn" type="text" maxlength="30">
  <label for="ra">المبلغ (جنيه)</label><input id="ra" type="text" inputmode="decimal">
  <label for="rd">يوم من الشهر (1 لـ 28)</label><input id="rd" type="text" inputmode="numeric">
  <label>التصنيف</label>${chipsHtml("rcat", CATS.filter((c) => c.v !== "save").map((c) => [c.v, c.l]), S.rcCat)}
  <button class="btn sec" id="addrc" type="button">إضافة مصروف ثابت</button></section>
  <section class="ps p-gl"><p class="eyebrow">أهداف الادخار</p><h2>أهدافك</h2>
  ${S.store.gl.map((g, ix) => goalBox(g, ix)).join("")}
  <label for="gn">اسم هدف جديد (لابتوب، كورس...)</label><input id="gn" type="text" maxlength="40">
  <label for="gt">المبلغ المطلوب (جنيه)</label><input id="gt" type="text" inputmode="decimal">
  <label for="gd">عايز تخلصه في أنهي شهر؟ (اختياري)</label><input id="gd" type="month" min="${S.THIS}">
  <button class="btn sec" id="savegoal" type="button">إضافة هدف</button></section>
  ${goldHtml()}
  <section class="ps p-qk"><p class="eyebrow">الأزرار السريعة</p><h2>تسجيل بضغطة</h2>
  ${S.store.qk.length ? S.store.qk.map((q) => `<div class="row"><div><b>${esc(q.l)} · ${fmt(q.a)}</b><small>${catLabel(q.c)}</small></div><button class="btn ghost" data-qkdel="${q.i}" type="button">حذف</button></div>`).join("") : '<p class="sub" style="font-size:13px">من الرئيسية اكتب مبلغ واسم واضغط «احفظه كزر سريع».</p>'}</section>
  <div class="ps m">${pushSection()}</div>
  ${lockHtml()}
  <section class="ps m"><p class="eyebrow">اشتراكك</p><h2>${lifeOn() ? "مدى الحياة ✓" : "فلوسي Pro"}</h2>${lifeOn() ? '<p class="sub" style="font-size:13px">اشتراكك مفعّل مدى الحياة — كل المميزات مفتوحة ومن غير إعلانات.</p>' : '<p class="sub" style="font-size:13px">فعّل اشتراكك مدى الحياة مجانًا وافتح كل المميزات.</p><a class="btn" href="#life" style="display:block;text-align:center;text-decoration:none">فعّل مدى الحياة</a>'}</section>
  <section class="ps m"><p class="eyebrow">الشكل</p><h2>الوضع الليلي</h2>${chipsHtml("th", [["auto", "تلقائي"], ["light", "فاتح"], ["dark", "ليلي"]], S.store.th)}</section>
  <section class="ps m"><p class="eyebrow">الشكل</p><h2>شكل الأرقام</h2><p class="sub" style="font-size:13px">ده بيغيّر شكل الأرقام في الشاشات بس. المبالغ والحركات زي ما هي.</p>${chipsHtml("num", [["en", "1234"], ["ar", "١٢٣٤"]], S.store.num || "en")}</section>
  <section class="ps m"><p class="eyebrow">على موبايلك</p><h2>ثبّت فلوسي كتطبيق</h2>
  ${S.installEv && !effIOS() ? '<button class="btn" id="inst" type="button">تثبيت التطبيق</button>' : effIOS() && !installedMode() && !iosTipHidden() ? GCSS + '<p class="sub">عشان توصلك إشعارات فلوسي على آيفون، لازم يتثبت على الشاشة الرئيسية (دقيقة واحدة):</p><ol class="gsteps"><li>افتح اللينك في <b>سفاري</b> (مش كروم، عشان التثبيت).</li><li>دوس زرار <b>المشاركة</b> (أيقونة المربع اللي طالع منها سهم) تحت.</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«إضافة»</b>، وبعدها افتح فلوسي من الأيقونة على شاشتك.</li></ol><button class="btn ghost" id="iostiphide" type="button">خلاص، فهمت</button>' : '<p class="sub">على أندرويد (كروم): قايمة النقط التلاتة ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».<br>على آيفون (سفاري): زرار المشاركة ثم «إضافة إلى الشاشة الرئيسية».</p>'}</section>
  <p class="msg" id="smsg">${esc(S.setMsg)}</p>
  <section class="ps m"><p class="eyebrow">نسخة إضافية</p><h2>نسخة احتياطية لمحفظة «${esc(curName())}» بس</h2>
  <p class="sub">النسخة دي فيها بيانات المحفظة المفتوحة دلوقتي بس: «${esc(curName())}» (${S.store.e.length} حركة)، ومش فيها المحافظ التانية. الاستيراد بيستبدل كل بيانات «${esc(curName())}» بس. لنسخ محفظة تانية افتحها الأول.</p>
  <textarea id="bk" readonly rows="4">${esc(backup)}</textarea>
  <button class="btn sec" id="cp" type="button">نسخ النسخة الاحتياطية</button>
  <label for="imp">استيراد داخل «${esc(curName())}» (بيستبدل بياناتها)</label><textarea id="imp" rows="4" placeholder="الصق النسخة الاحتياطية هنا"></textarea>
  <button class="btn sec" id="doimp" type="button">${S.confirmImp ? "اضغط تاني: هستبدل بيانات «" + esc(curName()) + "» بالنسخة" : "استيراد"}</button></section></div>`);
  const upd = () => {
    $("#npv").textContent = $("#np").value + "٪";
    $("#spv").textContent = $("#sp").value + "٪";
  };
  bindPush();
  bindLock();
  $("#np").oninput = () => {
    if (+$("#np").value + +$("#sp").value > 100) $("#sp").value = 100 - $("#np").value;
    upd();
    $("#wantv").textContent = "الرغبات هي الباقي: " + (100 - $("#np").value - $("#sp").value) + "٪.";
  };
  $("#sp").oninput = () => {
    if (+$("#np").value + +$("#sp").value > 100) $("#np").value = 100 - $("#sp").value;
    upd();
    $("#wantv").textContent = "الرغبات هي الباقي: " + (100 - $("#np").value - $("#sp").value) + "٪.";
  };
  $("#np").onchange = $("#sp").onchange = () => save({ ...S.store, np: +$("#np").value, sp: +$("#sp").value });
  if ($("#rosel")) $("#rosel").onchange = () => {
    toast($("#rosel").value === "1" ? "الترحيل شغّال" : "الترحيل اتوقف");
    save({ ...S.store, ro: $("#rosel").value === "1" });
  };
  if ($("#icadd")) $("#icadd").onclick = () => {
    const r = addIncSrc($("#icn").value);
    if (!r.ok) {
      $("#icmsg").textContent = r.err;
      return;
    }
    toast("اتضاف المصدر ✓");
    save(r.next);
  };
  document.querySelectorAll("[data-icdel]").forEach((b) => b.onclick = () => {
    const v = b.dataset.icdel;
    if (S.store.e.some((x) => x.c === v)) return;
    save({ ...S.store, ic: S.store.ic.filter((c) => c.v !== v) });
  });
  if ($("#ccadd")) $("#ccadd").onclick = () => {
    const r = addCustomCat($("#ccn").value, $("#ccb").value);
    if (!r.ok) {
      $("#ccmsg").textContent = r.err;
      return;
    }
    toast("اتضاف التصنيف ✓");
    save(r.next);
  };
  document.querySelectorAll("[data-ccdel]").forEach((b) => b.onclick = () => {
    const v = b.dataset.ccdel;
    if (S.store.e.some((x) => x.c === v) || S.store.bg[v]) return;
    save({ ...S.store, cc: S.store.cc.filter((c) => c.v !== v) });
  });
  document.querySelectorAll("[data-cb]").forEach((el) => el.onchange = () => {
    const bk = { ...S.store.bk };
    const c = el.dataset.cb, d = (CATS.find((x) => x.v === c) || {}).b;
    if (el.value === d) delete bk[c];
    else bk[c] = el.value;
    save({ ...S.store, bk });
  });
  $("#saveinc").onclick = () => {
    const v = num($("#inc").value);
    if (v) {
      S.setMsg = "اتحفظ الدخل ✓";
      save({ ...S.store, inc: v });
    } else $("#smsg").textContent = "اكتب رقم صحيح.";
  };
  if (part === "gd") {
    loadGold(false);
    if (!S.goldTimer) S.goldTimer = setInterval(goldTick, 3e5);
  }
  document.querySelectorAll("[data-chips=gk] .chip").forEach((b) => b.onclick = () => {
    try {
      localStorage.setItem("fulusi_gk", b.dataset.v);
    } catch (e) {
    }
    render();
  });
  $("#gdref").onclick = () => {
    loadGold(true);
    render();
  };
  document.querySelectorAll("[data-gg]").forEach((i) => i.oninput = () => {
    const g = goldGrams();
    g[i.dataset.gg] = i.value;
    localStorage.setItem("fulusi_gg", JSON.stringify(g));
    $("#zres").innerHTML = zakatCalc(S.goldP);
  });
  $("#savegoal").onclick = () => {
    const t = num($("#gt").value), n = $("#gn").value.trim(), gd = $("#gd").value;
    if (gd && (!/^\d{4}-\d{2}$/.test(gd) || gd < S.THIS)) {
      $("#smsg").textContent = "اختار شهر من الشهر ده أو بعده.";
      return;
    }
    if (n && t) {
      S.setMsg = "اتضاف الهدف ✓";
      save({ ...S.store, gl: [...S.store.gl, gd ? { i: nid(S.store.gl), n: n.slice(0, 40), t, d: gd } : { i: nid(S.store.gl), n: n.slice(0, 40), t }] });
    } else $("#smsg").textContent = "اكتب اسم الهدف ومبلغه.";
  };
  bindGoalBox();
  document.querySelectorAll("[data-qkdel]").forEach((b) => b.onclick = () => save({ ...S.store, qk: S.store.qk.filter((q) => q.i !== +b.dataset.qkdel) }));
  document.querySelectorAll("[data-rcdel]").forEach((b) => b.onclick = () => {
    if (!confirm("تحذف المصروف الثابت ده؟ اللي اتسجل قبل كده مش هيتمسح.")) return;
    save({ ...S.store, rc: S.store.rc.filter((r) => r.i !== +b.dataset.rcdel) });
  });
  document.querySelectorAll("[data-chips=rcat] .chip").forEach((b) => b.onclick = () => {
    S.rcCat = b.dataset.v;
    document.querySelectorAll("[data-chips=rcat] .chip").forEach((x) => x.classList.toggle("on", x === b));
  });
  $("#savebg").onclick = () => {
    const bg = { ...S.store.bg };
    document.querySelectorAll("[data-bg]").forEach((el) => {
      const v = el.value.trim();
      if (v === "") return;
      const n = num(v);
      if (n) bg[el.dataset.bg] = n;
      else delete bg[el.dataset.bg];
    });
    const sbg = { ...S.store.sbg || {} };
    document.querySelectorAll("[data-sbg]").forEach((el) => {
      const v = el.value.trim();
      if (v === "") return;
      const n = num(v);
      if (n) sbg[el.dataset.sbg] = n;
      else delete sbg[el.dataset.sbg];
    });
    if (subOn() && !featOk("budgets") && pfOn("budgets") && Object.keys(bg).length > 1) {
      toast("النسخة المجانية فيها ميزانية واحدة بس");
      openPro();
      return;
    }
    S.setMsg = "اتحفظت الميزانية ✓ (اكتب 0 لمسح حد)";
    save({ ...S.store, bg, sbg });
  };
  $("#addrc").onclick = () => {
    const a = num($("#ra").value), n = $("#rn").value.trim().slice(0, 30), d = parseInt(digits($("#rd").value), 10);
    if (!a || !n || !(d >= 1 && d <= 28)) {
      $("#smsg").textContent = "اكتب الاسم والمبلغ ويوم من 1 لـ 28.";
      return;
    }
    S.setMsg = "اتضاف. هيتسجل " + (d < S.now.getDate() ? "من الشهر الجاي" : "تلقائي") + " ✓";
    save({ ...S.store, rc: [...S.store.rc, { i: nid(S.store.rc), c: S.rcCat, a, n, d, sm: d < S.now.getDate() ? mkey(new Date(S.now.getFullYear(), S.now.getMonth() + 1, 1)) : S.THIS }] });
  };
  document.querySelectorAll("[data-chips=th] .chip").forEach((b) => b.onclick = () => save({ ...S.store, th: b.dataset.v }));
  document.querySelectorAll("[data-chips=num] .chip").forEach((b) => b.onclick = () => {
    save({ ...S.store, num: b.dataset.v });
    setTimeout(() => {
      try {
        render();
      } catch (e) {
      }
    }, 30);
  });
  const ib = $("#inst");
  if (ib) ib.onclick = async () => {
    S.installEv.prompt();
    try {
      await S.installEv.userChoice;
    } catch (e) {
    }
    S.installEv = null;
    render();
  };
  const th = $("#iostiphide");
  if (th) th.onclick = () => {
    try {
      localStorage.setItem("fulusi_ios_tip_hide", "1");
    } catch (e) {
    }
    render();
  };
  bindAccDel();
  $("#cp").onclick = async () => {
    try {
      await navigator.clipboard.writeText(backup);
      $("#cp").textContent = "اتنسخ ✓";
    } catch (e) {
      $("#bk").select();
      $("#cp").textContent = "حدد النص وانسخه يدوي";
    }
  };
  $("#doimp").onclick = () => {
    const t = $("#imp").value.trim();
    if (!t) {
      $("#smsg").textContent = "الصق النسخة الأول.";
      return;
    }
    if (!S.confirmImp) {
      S.confirmImp = true;
      render();
      const el = $("#imp");
      if (el) el.value = t;
      return;
    }
    S.confirmImp = false;
    try {
      const p = JSON.parse(t);
      if (!p || !Array.isArray(p.e) || typeof p.inc !== "number") throw 0;
      const c = clean(p);
      try {
        localStorage.setItem(rbKey(), JSON.stringify({ at: Date.now(), n: curName(), d: S.store }));
      } catch (e2) {
        S.setMsg = "مقدرتش أحفظ نسخة أمان قبل الاستيراد، فمستوردتش.";
        return render();
      }
      S.setMsg = "اتستورد " + c.e.length + " حركة جوه «" + curName() + "» ✓ (القديم محفوظ كنسخة أمان على الجهاز)";
      save(c);
    } catch (e) {
      S.setMsg = "النص ده مش نسخة احتياطية صحيحة.";
      render();
    }
  };
}
function stTxt(x) {
  const c = S.cfg || { trial: 14 };
  if (x.plan === "free") return ["مجاني دايم", "ok"];
  if (x.plan === "active") {
    const u = +x.until || 0;
    return u === 0 ? ["مشترك", "ok"] : u > S.now ? ["مشترك، فاضل " + Math.ceil((u - S.now) / DAY) + " يوم", "ok"] : ["اشتراك منتهي", "bad"];
  }
  if (x.plan === "trial") {
    const end = tms(x.start) + ((+c.trial || 14) + (+x.ext || 0)) * DAY;
    return S.now < end ? ["تجربة، فاضل " + Math.ceil((end - S.now) / DAY) + " يوم", "tr"] : ["التجربة خلصت", "bad"];
  }
  return ["موقوف", "bad"];
}
const dfmt = (t) => {
  const m = tms(t);
  return m ? new Date(m).toLocaleDateString("en-GB") : "-";
};
function admAlerts() {
  const out = [];
  let base = {};
  try {
    base = JSON.parse(localStorage.getItem("fulusi.admbase") || "{}");
  } catch (e) {
  }
  const nb = {};
  const emailOf = (id) => {
    const x = S.allSubs.find((y) => y.id === id);
    return x && x.email || id.slice(0, 8);
  };
  S.admX.stats.forEach((s) => {
    const e = +s.e || 0;
    nb[s.id] = { e };
    const b = base[s.id];
    if (!b) return;
    if (e < b.e) out.push({ i: "⚠️", msg: "عدد الحركات قلّ عند " + emailOf(s.id) + " (كان " + b.e + " بقى " + e + ") — ممكن بيانات اتكتب فوقها من نسخة قديمة." });
    else if (e - b.e > 60) out.push({ i: "📈", msg: "نشاط تسجيل غير معتاد عند " + emailOf(s.id) + " (+" + (e - b.e) + " حركة من آخر فحص)." });
  });
  S.allSubs.forEach((x) => {
    if (S.admX.stats.some((s) => s.id === x.id)) return;
    const st = tms(x.start);
    if (!(st > 15778368e5) || st > S.now) {
      out.push({ i: "💤", msg: emailOf(x.id) + " مسجّل ولسه مفيش أي نشاط بيانات — تاريخ التسجيل غير معروف." });
      return;
    }
    const age = S.now - st;
    if (age > DAY) out.push({ i: "💤", msg: emailOf(x.id) + " سجّل من " + Math.floor(age / DAY) + " يوم ولسه مفيش أي نشاط بيانات — ممكن أول مزامنة فشلت." });
  });
  const errRecent = S.admX.err.filter((x) => S.now - tms(x.at) < DAY);
  if (errRecent.length) {
    const byU = {};
    errRecent.forEach((x) => {
      byU[x.by] = (byU[x.by] || 0) + 1;
    });
    out.push({ i: "🐞", msg: errRecent.length + " خطأ تطبيق في آخر 24 ساعة عند " + Object.keys(byU).length + " حساب." });
  }
  try {
    localStorage.setItem("fulusi.admbase", JSON.stringify(nb));
  } catch (e) {
  }
  return out;
}
async function admDo(fn, msg) {
  try {
    await fn();
    S.admMsg = typeof msg === "function" ? msg() : msg;
  } catch (e) {
    S.admMsg = "فشلت العملية: " + (e.code || "");
  }
  render();
}
function feedbackView() {
  shell(`<a class="backl" href="#settings">${ic("chev")}<span>الإعدادات</span></a><section><p class="eyebrow">رأيك يهمنا</p><h2>ابعت رأيك للإدارة</h2>
  <p class="sub" style="font-size:13px">اقتراح، مشكلة، أو أي ملاحظة عن التطبيق. بتوصل للإدارة مباشرة.</p>
  <label for="fbx">رسالتك</label><input id="fbx" type="text" maxlength="300">
  <button class="btn" id="fbs" type="button">إرسال</button><p class="msg" id="fbm"></p></section>`);
  $("#fbs").onclick = async () => {
    const v = $("#fbx").value.trim();
    if (v.length < 3) {
      $("#fbm").textContent = "اكتب رسالتك الأول.";
      return;
    }
    try {
      await setDoc(doc(collection(S.db, "feedback")), { by: S.user.uid, msg: v.slice(0, 300), at: serverTimestamp() });
      $("#fbx").value = "";
      $("#fbm").textContent = "وصلت ✓ شكراً ليك.";
    } catch (e) {
      $("#fbm").textContent = "حصلت مشكلة في الإرسال، جرّب تاني.";
    }
  };
}
const ADMENU = [["", "🏠", "الرئيسية"], ["subs", "👥", "الاشتراكات"], ["life", "💚", "مدى الحياة"], ["req", "📨", "طلبات مدى الحياة"], ["money", "💰", "الربح"], ["notif", "🔔", "الإشعارات"], ["stats", "📊", "الإحصائيات"], ["inbox", "💬", "الرسائل"], ["log", "📋", "السجل"], ["voice", "🎙", "تصحيح الصوت"], ["tools", "🛠", "الأدوات"]];
function admMenuHtml() {
  return `<div class="achips">${ADMENU.map(([k, i, l]) => `<button type="button" class="chip ${S.admSec === k ? "on" : ""}" data-asec="${k}">${i} ${l}</button>`).join("")}</div>`;
}
function reqSecHtml() {
  if (S.admSec !== "req") return "";
  const rows = (S.admX.req || []).slice().sort((a, b) => tms(b.at) - tms(a.at));
  const stT = (s) => s === "pending" ? "معلّق" : s === "approved" ? "اتوافق" : s === "rejected" ? "اترفض" : String(s || "");
  return `<section><p class="eyebrow">الإدارة</p><h2>طلبات مدى الحياة</h2>
  <div class="adm-st"><div><b>${rows.filter((x) => x.status === "pending").length}</b><small>طلب معلّق</small></div><div><b>${rows.filter((x) => x.status === "approved").length}</b><small>اتوافق</small></div><div><b>${rows.filter((x) => x.status === "rejected").length}</b><small>اترفض</small></div></div>
  <p class="sub" id="lmsg" style="min-height:18px">${esc(S.admMsg)}</p>
  <section><p class="eyebrow">الطلبات</p>${rows.map((x) => `<div class="adm-u"><div><b dir="ltr">${esc(x.email || x.id.slice(0, 8))}</b><small>${dfmt(x.at)} · ${stT(x.status)}${x.decidedAt ? " · اتحسم " + dfmt(x.decidedAt) : ""}</small></div><div class="adm-a">${x.status === "pending" ? `<button type="button" data-rq="ok" data-uid="${x.id}">موافقة</button> <button type="button" data-rq="no" data-uid="${x.id}">رفض</button>` : ""}</div></div>`).join("") || '<p class="sub">مفيش طلبات لسه.</p>'}</section></section>`;
}
function bindReqAdmin() {
  if (S.admSec !== "req") return;
  document.querySelectorAll("[data-rq]").forEach((b) => b.onclick = () => {
    const x = (S.admX.req || []).find((y) => y.id === b.dataset.uid);
    if (!x) return;
    const ok = b.dataset.rq === "ok";
    if (!confirm(ok ? "توافق على تفعيل " + (x.email || "") + "؟" : "ترفض طلب " + (x.email || "") + "؟")) return;
    admDo(async () => {
      if (ok) {
        await setDoc(doc(S.db, "users", x.id), { lt: Date.now() }, { merge: true });
        await setDoc(doc(S.db, "life", x.id), { uid: x.id, email: x.email || "", at: Date.now(), by: "admin", code: "" }, { merge: true });
      }
      await setDoc(doc(S.db, "lifereq", x.id), { status: ok ? "approved" : "rejected", decidedAt: Date.now() }, { merge: true });
      admLog(ok ? "موافقة طلب مدى الحياة" : "رفض طلب مدى الحياة", x.email || "");
      const [a, bb] = await Promise.all([getDocs(collection(S.db, "life")), getDocs(collection(S.db, "lifereq"))]);
      S.admX.life = a.docs.map((d) => ({ id: d.id, ...d.data() }));
      S.admX.req = bb.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    }, ok ? "اتوافق ✓" : "اترفض ✓");
  });
}
function lifeSecHtml() {
  if (S.admSec !== "life") return "";
  const lifeRows = (S.admX.life || []).slice().sort((a, b) => tms(b.at) - tms(a.at));
  const lifeQ = S.admLQ.trim().toLowerCase();
  lifeQ ? lifeRows.filter((x) => String(x.email || "").toLowerCase().includes(lifeQ)) : lifeRows;
  const codeRows = (S.admX.codes || []).slice().sort((a, b) => tms(b.at) - tms(a.at));
  return `<section><p class="eyebrow">الإدارة</p><h2>مدى الحياة</h2>
  <div class="adm-st"><div><b>${lifeRows.length}</b><small>حساب مفعّل</small></div><div><b>${lifeRows.filter((x) => x.by === "code").length}</b><small>اتفعّل بكود</small></div><div><b>${codeRows.filter((x) => !x.usedUid).length}</b><small>كود متاح</small></div></div>
  <label for="lq">دور بالإيميل</label><input id="lq" type="text" dir="ltr" placeholder="name@example.com" value="${esc(S.admLQ)}">
  <p class="sub" id="lmsg" style="min-height:18px">${esc(S.admMsg)}</p>
  <section><p class="eyebrow">الحسابات المفعّلة</p>${S.lifeShown.map((x) => `<div class="adm-u"><div><b dir="ltr">${esc(x.email || x.id.slice(0, 8))}</b><small>اتفعّل ${dfmt(x.at)} · ${x.by === "code" ? "بالكود" : x.by === "admin" ? "تفعيل يدوي من الأدمن" : "بالزر"}${x.code ? " · كود " + esc(x.code) : ""}</small></div><div class="adm-a"><button type="button" data-lf="off" data-uid="${x.id}">إلغاء التفعيل</button></div></div>`).join("") || '<p class="sub">مفيش حسابات مفعّلة لسه.</p>'}</section>
  <section><p class="eyebrow">تفعيل يدوي</p><label for="lmn">إيميل الحساب</label><input id="lmn" type="text" dir="ltr" placeholder="name@example.com"><div class="srow2" style="margin-top:8px"><button class="btn" id="lmg" type="button">فعّله مدى الحياة</button></div></section>
  <section><p class="eyebrow">أكواد الاشتراك</p><label for="lc">كود جديد</label><input id="lc" type="text" dir="ltr" placeholder="FULUSI-LIFE-01" style="text-transform:uppercase"><div class="srow2" style="margin-top:8px"><button class="btn sec" id="lcadd" type="button">ضيف الكود</button></div>${codeRows.map((x) => `<div class="adm-u"><div><b dir="ltr">${esc(x.id)}</b><small>${x.usedUid ? "استخدمه " + esc(x.usedEmail || "") + " · " + dfmt(x.usedAt) : "متاح"}</small></div><div class="adm-a"><button type="button" data-lf="delcode" data-code="${esc(x.id)}">حذف</button></div></div>`).join("") || '<p class="sub">مفيش أكواد لسه.</p>'}</section></section>`;
}
function bindLifeAdmin() {
  if (S.admSec !== "life") return;
  const $q = (id) => document.querySelector(id);
  const lfRefresh = async () => {
    try {
      const [a, b] = await Promise.all([getDocs(collection(S.db, "life")), getDocs(collection(S.db, "lifecodes"))]);
      S.admX.life = a.docs.map((x) => ({ id: x.id, ...x.data() }));
      S.admX.codes = b.docs.map((x) => ({ id: x.id, ...x.data() }));
    } catch (e) {
    }
    render();
  };
  const lqEl = $q("#lq");
  if (lqEl) lqEl.oninput = () => {
    S.admLQ = lqEl.value;
    render();
  };
  const lmg = $q("#lmg");
  if (lmg) lmg.onclick = () => {
    const em = ($q("#lmn").value || "").trim().toLowerCase();
    const sub2 = S.allSubs.find((x) => String(x.email || "").toLowerCase() === em);
    if (!em) {
      S.admMsg = "اكتب إيميل الحساب.";
      return render();
    }
    if (!sub2) {
      S.admMsg = "مفيش حساب بالإيميل ده.";
      return render();
    }
    if ((S.admX.life || []).some((x) => x.id === sub2.id)) {
      S.admMsg = "الحساب ده مفعّل أصلًا.";
      return render();
    }
    admDo(async () => {
      await setDoc(doc(S.db, "users", sub2.id), { lt: Date.now() }, { merge: true });
      await setDoc(doc(S.db, "life", sub2.id), { uid: sub2.id, email: em, at: Date.now(), by: "admin", code: "" }, { merge: true });
      admLog("تفعيل مدى الحياة يدوي", em);
      await lfRefresh();
    }, "اتفعّل مدى الحياة ✓");
  };
  const lcadd = $q("#lcadd");
  if (lcadd) lcadd.onclick = () => {
    const c0 = ($q("#lc").value || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 30);
    if (c0.length < 4) {
      S.admMsg = "الكود لازم 4 حروف أو أرقام على الأقل.";
      return render();
    }
    if ((S.admX.codes || []).some((x) => x.id === c0)) {
      S.admMsg = "الكود ده موجود بالفعل.";
      return render();
    }
    admDo(async () => {
      await setDoc(doc(S.db, "lifecodes", c0), { c: c0, at: Date.now(), by: S.user.uid });
      admLog("إضافة كود مدى الحياة", c0);
      await lfRefresh();
    }, "اتضاف الكود ✓");
  };
  document.querySelectorAll("[data-lf]").forEach((b) => b.onclick = () => {
    const act = b.dataset.lf;
    if (act === "off") {
      const x = (S.admX.life || []).find((y) => y.id === b.dataset.uid);
      if (!x) return;
      if (!confirm("تلغي تفعيل مدى الحياة لـ " + (x.email || x.id.slice(0, 8)) + "؟")) return;
      admDo(async () => {
        await setDoc(doc(S.db, "users", x.id), { lt: 0 }, { merge: true });
        await deleteDoc(doc(S.db, "life", x.id));
        admLog("إلغاء تفعيل مدى الحياة", x.email || x.id.slice(0, 8));
        await lfRefresh();
      }, "اتلغى التفعيل ✓");
    } else if (act === "delcode") {
      if (!confirm("تحذف الكود " + b.dataset.code + "؟")) return;
      admDo(async () => {
        await deleteDoc(doc(S.db, "lifecodes", b.dataset.code));
        admLog("حذف كود مدى الحياة", b.dataset.code);
        await lfRefresh();
      }, "اتمسح الكود ✓");
    }
  });
}
function adminView() {
  const c = S.cfg || { sub: false, trial: 14, msg: "" };
  const gn = Object.assign({ r: 1, b: 1, c: 1, t: 1, hr: 21 }, c.n || {});
  gn.hr = +gn.hr || 21;
  const mnt = Object.assign({ on: false, msg: "" }, c.maint || {});
  const rows = S.allSubs.slice().sort((a, b) => tms(b.start) - tms(a.start));
  const emailOf = (id) => {
    const x = S.allSubs.find((y) => y.id === id);
    return x && x.email || "";
  };
  const cnt = { all: rows.length, tr: 0, bad: 0, ok: 0 };
  rows.forEach((x) => {
    const k = stTxt(x)[1];
    if (k === "tr") cnt.tr++;
    else if (k === "bad") cnt.bad++;
    else cnt.ok++;
  });
  const online = S.admX.pres.filter((p) => Date.now() - tms(p.last) < 66e4).length;
  const devU = S.admX.push.length, devN = S.admX.push.reduce((s, x) => s + (x.tokens || []).length, 0);
  const leftOf = (x) => {
    if (x.plan === "trial" || !x.plan) {
      const end = tms(x.start) + ((+c.trial || 14) + (+x.ext || 0)) * DAY;
      return Math.ceil((end - S.now) / DAY);
    }
    if (x.plan === "active") {
      const u = +x.until || 0;
      return u ? Math.ceil((u - S.now) / DAY) : 9999;
    }
    return null;
  };
  const days14 = [...Array(14)].map((v, k) => new Date(Date.now() - (13 - k) * DAY));
  const dk = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const perDay = days14.map((d) => rows.filter((x) => dk(new Date(tms(x.start))) === dk(d)).length);
  const mx = Math.max(1, ...perDay);
  const growth = `<style>.gb{display:inline-block;width:6.2%;margin:0 .3%;text-align:center;vertical-align:bottom}.gb i{display:block;background:#2e9e5b;border-radius:4px 4px 0 0;min-height:3px}.gb small{font-size:13px;color:#8a938a}</style><div style="height:74px;display:flex;align-items:flex-end">${perDay.map((n, k) => `<div class="gb"><i style="height:${Math.max(3, Math.round(n / mx * 60))}px" title="${days14[k].getDate()}/${days14[k].getMonth() + 1}: ${n}"></i><small>${days14[k].getDate()}</small></div>`).join("")}</div>`;
  const funnel = `<div class="adm-st"><div><b>${cnt.all}</b><small>سجّلوا</small></div><div><b>${cnt.tr}</b><small>في التجربة</small></div><div><b>${cnt.ok}</b><small>كمّلوا (مشترك/مجاني)</small></div><div><b>${cnt.bad}</b><small>خلصت</small></div></div>`;
  const expRows = rows.filter((x) => {
    const k = stTxt(x)[1], l = leftOf(x);
    return k === "tr" && l !== null && l <= 3 || x.plan === "active" && l !== null && l <= 5 || k === "bad";
  }).sort((a, b) => (leftOf(a) || 0) - (leftOf(b) || 0)).slice(0, 8);
  const expHtml = expRows.map((x) => {
    const [t, k] = stTxt(x), l = leftOf(x);
    const lt = k === "bad" ? "خلصت" : "فاضل " + l + " يوم";
    const em = esc(x.email || x.id.slice(0, 8));
    return `<div class="adm-u"><div><b dir="ltr">${em}</b><small>${lt}</small><span class="tag ${k}">${t}</span></div><div class="adm-a"><button type="button" data-a="e" data-id="${x.id}">+7 تجربة</button>${x.email ? `<a href="mailto:${em}" style="align-self:center">✉</a>` : ""}</div></div>`;
  }).join("") || '<p class="sub">مفيش حد قرب يخلص. 👌</p>';
  const useRows = S.admX.stats.slice().sort((a, b) => tms(b.last) - tms(a.last)).slice(0, 10);
  const useHtml = useRows.map((s) => `<div class="row"><div><b dir="ltr">${esc(emailOf(s.id) || s.id.slice(0, 8))}</b><small>${+s.e || 0} حركة · ${+s.m || 0} الشهر ده · نشط ${+s.d || 0} يوم · آخر نشاط ${dfmt(s.last)}</small></div></div>`).join("") || '<p class="sub">الإحصائيات بتتجمع مع استخدام الناس للنسخة الجديدة.</p>';
  const tpls = [["ترحيب", "أهلاً بيك في فلوسي 👋", "سجّل مصاريفك يومياً وهتلاقي تقريرك جاهز آخر الشهر."], ["تذكير", "فلوسي 💚", "افتكر تسجّل مصاريف النهاردة، دقيقة واحدة تكفي."], ["عرض", "عرض خاص 🎁", "اشترك دلوقتي واستفيد بالعرض الخاص. كلم الإدارة للتفاصيل."]];
  const bcRows = S.admX.bc.slice().sort((a, b) => tms(b.at) - tms(a.at)).slice(0, 8);
  const bcHtml = bcRows.map((x) => `<div class="row"><div><b>${esc(x.t || "")}</b><small>${x.to === "all" ? "لكل المستخدمين" : "لمستخدم واحد"} · ${x.done ? "وصل " + (+x.n || 0) + " جهاز" : "جاري الإرسال…"} · ${dfmt(x.at)}</small></div></div>`).join("") || '<p class="sub">لسه مفيش إشعارات اتبعتت.</p>';
  const q = S.admQ.trim().toLowerCase();
  const uRows = q ? rows.filter((x) => (x.email || "").toLowerCase().includes(q) || x.id.toLowerCase().includes(q)) : rows;
  const usersHtml = uRows.map((x) => {
    const [t, k] = stTxt(x);
    return `<div class="adm-u"><div><b dir="ltr">${esc(x.email || x.id.slice(0, 8))}</b>${S.admX.banned.some((z) => z.id === x.id) ? ' <span class="tag bad">مقفول</span>' : ""}<small>سجل ${dfmt(x.start)} · آخر دخول ${dfmt(x.last)} · ${+x.n || 0} مرة</small><span class="tag ${k}">${t}</span></div><div class="adm-a"><button type="button" data-a="m" data-id="${x.id}">اشتراك 30 يوم</button><button type="button" data-a="y" data-id="${x.id}">سنة</button><button type="button" data-a="f" data-id="${x.id}">مجاني</button><button type="button" data-a="e" data-id="${x.id}">+7 تجربة</button><button type="button" data-a="x" data-id="${x.id}">+ أيام</button><button type="button" data-a="u" data-id="${x.id}">لتاريخ</button><button type="button" data-a="s" data-id="${x.id}">إيقاف</button>${S.admX.banned.some((z) => z.id === x.id) ? `<button type="button" data-a="unban" data-id="${x.id}">فك القفل</button>` : `<button type="button" data-a="ban" data-id="${x.id}">قفل نهائي</button>`}<button type="button" data-a="d" data-id="${x.id}">حذف بيانات</button></div></div>`;
  }).join("") || '<p class="sub">مفيش نتائج.</p>';
  const fbRows = S.admX.fb.slice().sort((a, b) => tms(b.at) - tms(a.at)).slice(0, 20);
  const fbHtml = fbRows.map((x) => `<div class="row"><div><b>${esc(x.msg || "")}</b><small dir="ltr">${esc(emailOf(x.by) || (x.by || "").slice(0, 8))}</small><small>${dfmt(x.at)}</small></div><button class="btn ghost" type="button" data-fd="${x.id}" style="padding:6px 10px;font-size:13px">حذف</button></div>`).join("") || '<p class="sub">مفيش رسائل لسه.</p>';
  const alerts = admAlerts();
  const alertsHtml = alerts.length ? alerts.map((a) => `<div class="adm-u"><div><b>${a.i} ${esc(a.msg)}</b></div></div>`).join("") : '<p class="sub">مفيش تنبيهات — كل الحسابات شكلها طبيعي ✓</p>';
  const errAgg = {};
  S.admX.err.forEach((x) => {
    const k = (x.by || "") + "|" + String(x.msg || "");
    if (!errAgg[k]) errAgg[k] = { by: x.by, msg: String(x.msg || ""), n: 0, at: x.at, tm: 0 };
    errAgg[k].n++;
    if (tms(x.at) > errAgg[k].tm) {
      errAgg[k].tm = tms(x.at);
      errAgg[k].at = x.at;
    }
  });
  const errRows = Object.values(errAgg).sort((a, b) => b.tm - a.tm).slice(0, 20);
  const errX = { "permission-denied": "صلاحيات: العملية اترفضت من قواعد قاعدة البيانات", "unavailable": "الخدمة مش متاحة مؤقتًا (شبكة أو سيرفر)", "not-found": "البيانات أو الحساب مش موجود", "Script error.": "خطأ برمجي في المتصفح", "script-error": "خطأ برمجي في المتصفح" };
  const errHtml = errRows.length ? `<section><p class="eyebrow">آخر أخطاء التطبيق</p>${errRows.map((x) => {
    const m = x.msg.match(/^([a-z-]+):\s*(.*)$/i);
    const op = m ? m[1] : "general", code = (m ? m[2] : x.msg).slice(0, 80), ex = errX[code] || "";
    return `<div class="row"><div><b dir="ltr">${esc(emailOf(x.by) || (x.by || "").slice(0, 8))}</b><small>العملية: <span dir="ltr">${esc(op)}</span> · الكود: <span dir="ltr">${esc(code)}</span></small>${ex ? `<small>${esc(ex)}</small>` : ""}<small>اتكرر ${x.n} ${x.n > 2 ? "مرات" : "مرة"} · آخرها ${dfmt(x.at)}</small></div></div>`;
  }).join("")}</section>` : "";
  const logRows = S.admX.log.slice().sort((a, b) => tms(b.at) - tms(a.at)).slice(0, 30);
  const logHtml = logRows.map((x) => `<div class="row"><div><small>${dfmt(x.at)} — ${esc(x.a || "")}${x.note ? " · " + esc(x.note) : ""}</small></div></div>`).join("") || '<p class="sub">لسه مفيش عمليات مسجلة.</p>';
  shell(`${admMenuHtml()}${lifeSecHtml()}${reqSecHtml()}${S.admSec === "" ? `<section><p class="eyebrow">نظرة سريعة</p><div class="adm-st"><div><b>${cnt.all}</b><small>سجّلوا</small></div><div><b>${cnt.tr}</b><small>في التجربة</small></div><div><b>${online}</b><small>متصل دلوقتي</small></div></div><section><p class="eyebrow">رصد تلقائي</p><h2>تنبيهات</h2>${alertsHtml}${errHtml}</section><section><p class="eyebrow">متابعة</p><h2>قرب يخلصوا</h2>${expHtml}</section><p class="sub" style="text-align:center;font-size:13px">اختار قسم من الأيقونات فوق ☝️</p></section>` : ""}${S.admSec === "subs" ? `<section><p class="eyebrow">الإدارة</p><h2>الاشتراكات</h2>
  <div class="row"><div><b>وضع الاشتراك: ${c.sub ? "شغال" : "مقفول"}</b><small>${c.sub ? "المستخدمين اللي تجربتهم خلصت مش هيقدروا يسجلوا." : "الكل بيستخدم مجاناً. شغّله لما تحب."}</small></div><button class="btn ${c.sub ? "ghost" : ""}" id="asw" type="button">${c.sub ? "اقفله" : "شغّله"}</button></div>
  <label for="atr">أيام التجربة المجانية</label><input id="atr" type="text" inputmode="numeric" value="${+c.trial || 14}">
  <label for="agr">أيام فترة السماح بعد الانتهاء (استخدام عادي قبل القفل)</label><input id="agr" type="text" inputmode="numeric" value="${+c.grace || 0}">
  <label for="apm">سعر الاشتراك الشهري (جنيه - اختياري)</label><input id="apm" type="text" inputmode="decimal" value="${c.pm ? esc(String(c.pm)) : ""}">
  <label for="apy">سعر الاشتراك السنوي (جنيه - اختياري)</label><input id="apy" type="text" inputmode="decimal" value="${c.py ? esc(String(c.py)) : ""}">
  <label for="awa">رقم واتساب الإدارة بكود الدولة (زر تواصل في رسالة الانتهاء)</label><input id="awa" type="text" inputmode="tel" dir="ltr" value="${esc(c.wa || "")}">
  <label for="amg">الرسالة اللي بتظهر لما الاشتراك يخلص</label><input id="amg" type="text" maxlength="120" value="${esc(c.msg || "")}">
  <button class="btn sec" id="asave" type="button">حفظ الإعدادات</button><p class="sub" id="amsg" style="font-size:13px">${esc(S.admMsg)}</p></section>
` : ""}${S.admSec === "money" ? `<section><p class="eyebrow">Pro والإعلانات</p><h2>الربح والمميزات</h2>
  <div class="row"><div><b>إعلان البانر في الرئيسية</b><small>بيظهر لغير المشتركين بس</small></div><button class="btn ${c.ads === false ? "ghost" : ""}" id="aads" type="button">${c.ads === false ? "مقفول" : "شغال"}</button></div>
  <div class="row"><div><b>افتح يوم Pro بإعلان</b><small>زر مشاهدة إعلان مقابل 24 ساعة Pro</small></div><button class="btn ${c.wad === false ? "ghost" : ""}" id="awad" type="button">${c.wad === false ? "مقفول" : "شغال"}</button></div>
  <div class="row"><div><b>عرض آخر يومين تجربة</b><small>خصم أول شهر لما التجربة تقرب تخلص</small></div><button class="btn ${c.offer === false ? "ghost" : ""}" id="aoff" type="button">${c.offer === false ? "مقفول" : "شغال"}</button></div>
  <label for="apo">سعر أول شهر في العرض (جنيه)</label><input id="apo" type="text" inputmode="decimal" value="${c.po ? esc(String(c.po)) : ""}">
  <label for="awsec">مدة الإعلان التجريبي بالثواني</label><input id="awsec" type="text" inputmode="numeric" value="${+c.wadSec || 30}">
  <p class="sub" style="font-size:13px">الميزات المقفولة على غير المشتركين:</p>
  <div class="row"><div><b>التقارير المتقدمة</b></div><button class="btn ${c.pf && c.pf.reports === false ? "ghost" : ""}" data-pf="reports" type="button">${c.pf && c.pf.reports === false ? "مفتوحة للكل" : "Pro بس"}</button></div>
  <div class="row"><div><b>تصدير PDF</b></div><button class="btn ${c.pf && c.pf.pdf === false ? "ghost" : ""}" data-pf="pdf" type="button">${c.pf && c.pf.pdf === false ? "مفتوحة للكل" : "Pro بس"}</button></div>
  <div class="row"><div><b>ميزانيات ومحافظ بلا حدود</b></div><button class="btn ${c.pf && c.pf.budgets === false ? "ghost" : ""}" data-pf="budgets" type="button">${c.pf && c.pf.budgets === false ? "مفتوحة للكل" : "Pro بس"}</button></div>
  <div class="row"><div><b>ديون بلا حدود</b><small>لو Pro بس، المجاني ليه حد ثابت</small></div><button class="btn ${c.pf && c.pf.debts === false ? "ghost" : ""}" data-pf="debts" type="button">${c.pf && c.pf.debts === false ? "بلا حدود للكل" : "حد للمجاني"}</button></div>
  <div class="row"><div><b>مشاركة الجمعيات والديون</b></div><button class="btn ${c.pf && c.pf.share === false ? "ghost" : ""}" data-pf="share" type="button">${c.pf && c.pf.share === false ? "مفتوحة للكل" : "Pro بس"}</button></div>
  <label for="adfree">عدد الديون المسموح في النسخة المجانية</label><input id="adfree" type="text" inputmode="numeric" value="${+c.dfree || 5}">
  <button class="btn sec" id="apfsave" type="button">حفظ إعدادات الربح</button></section>
` : ""}${S.admSec === "voice" ? `<section><p class="eyebrow">تعلّم من الكلام</p><h2>تصحيح الصوت</h2>
  <p class="sub" style="font-size:13px">الجمل اللي البارس مافهمهاش أو المستخدم عدّلها قبل الحفظ. اكتب الصح واضغط «أضف قاعدة» — القاعدة بتتطبق فورًا من غير نشر.</p>
  ${S.vqList.length ? S.vqList.slice(0, 40).map((x, k) => `<div class="card"><b>«${esc(x.t)}»</b><small>${esc(x.why === "edit" ? "المستخدم عدّلها" : "مالقاش المبلغ")}${x.em ? " · " + esc(x.em) : ""}${x.f && x.f.amt ? " · فهم: " + esc(fmt(x.f.amt)) : ""}</small>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><input id="vqa${k}" type="text" inputmode="decimal" placeholder="المبلغ" value="${x.f && x.f.amt ? x.f.amt : ""}" style="flex:1 1 80px;min-width:70px;padding:9px;border-radius:10px;border:1px solid #d8d2c8">
    <select id="vqc${k}" style="flex:1 1 120px;padding:9px;border-radius:10px;border:1px solid #d8d2c8">${CATS.map((c2) => `<option value="${c2.v}" ${x.f && x.f.cat === c2.v ? "selected" : ""}>${esc(c2.l)}</option>`).join("")}</select>
    <select id="vqs${k}" style="flex:1 1 120px;padding:9px;border-radius:10px;border:1px solid #d8d2c8"><option value="0">بدون فرع</option>${Object.keys(PRESETS).flatMap((c2) => subList(c2)).concat(S.store.sc || []).map((b) => `<option value="${b.i}" ${x.f && x.f.sub === b.i ? "selected" : ""}>${esc(catLabel(b.c) + " › " + b.l)}</option>`).join("")}</select>
    <button class="btn sec" data-vq="${k}" type="button" style="flex:1 1 100%;margin-top:2px">أضف قاعدة</button></div></div>`).join("") : '<p class="sub">مفيش جمل محتاجة تصحيح دلوقتي. 👌</p>'}
  </section>
  <section><p class="eyebrow">شغالة دلوقتي</p><h2>القواعد (${S.vRules.length})</h2>
  ${S.vRules.length ? S.vRules.map((r, k) => `<div class="row"><div><b>«${esc(r.t)}»</b><small>${esc(fmt(+r.amt))} · ${esc(r.cat === "in" ? "دخل" : catLabel(r.cat))}${r.note ? " · " + esc(r.note) : ""}</small></div><button class="btn ghost" data-vr="${k}" type="button">امسح</button></div>`).join("") : '<p class="sub">مفيش قواعد لسه.</p>'}</section>
` : ""}${S.admSec === "tools" ? `<section><p class="eyebrow">تجربة المشاهدة</p><h2>معاينة التطبيق كـ</h2>
  <p class="sub" style="font-size:13px">بتغير شكل التطبيق عندك أنت بس على الجهاز ده عشان تجرب كل الحالات — مبتأثرش على أي مستخدم ولا على البيانات.</p>
  <select id="apv" style="width:100%;padding:10px;border-radius:10px;border:1px solid #d8d2c8;background:#fff">
    <option value="" ${!S.pvAs ? "selected" : ""}>الواقعي (حسابك زي ما هو)</option>
    <option value="free" ${S.pvAs === "free" ? "selected" : ""}>مستخدم تجربته خلصت (مجاني)</option>
    <option value="trial2" ${S.pvAs === "trial2" ? "selected" : ""}>تجربة فاضل فيها يومين</option>
    <option value="ad" ${S.pvAs === "ad" ? "selected" : ""}>مجاني فاتح Pro بإعلان النهارده</option>
  </select></section>
  <section><p class="eyebrow">وضع الصيانة</p><h2>قفل مؤقت للتطبيق</h2>
  <div class="row"><div><b>الصيانة: ${mnt.on ? "شغالة" : "مقفولة"}</b><small>لما تشتغل، أي حد غير الأدمن يشوف رسالة الصيانة بس.</small></div><button class="btn ${mnt.on ? "ghost" : ""}" id="amnt" type="button">${mnt.on ? "اقفلها" : "شغّلها"}</button></div>
  <label for="amnm">رسالة الصيانة</label><input id="amnm" type="text" maxlength="120" value="${esc(mnt.msg || "")}" placeholder="مثال: بنطور التطبيق، نرجع بعد ساعة."></section>
` : ""}${S.admSec === "notif" ? `<section><p class="eyebrow">للكل</p><h2>الإشعارات التلقائية</h2>
  <p class="sub" style="font-size:13px">التحكم هنا بس وبيتطبق على كل المستخدمين.</p>
  <div class="chips">${[["r", "تذكير يومي"], ["b", "الميزانية 80٪"], ["c", "مصروف ثابت"], ["t", "التجربة والاشتراك"]].map(([k, l]) => `<button type="button" class="chip ${gn[k] ? "on" : ""}" data-gn="${k}">${l}</button>`).join("")}</div>
  <label>ساعة التذكير اليومي</label><div class="chips">${[[19, "7 م"], [20, "8 م"], [21, "9 م"], [22, "10 م"]].map(([v, l]) => `<button type="button" class="chip ${gn.hr === v ? "on" : ""}" data-ghr="${v}">${l}</button>`).join("")}</div></section>
` : ""}${S.admSec === "stats" ? `<section><p class="eyebrow">إحصائيات</p><div class="adm-st"><div><b>${cnt.all}</b><small>الكل</small></div><div><b>${cnt.tr}</b><small>تجربة</small></div><div><b>${cnt.ok}</b><small>مشترك/مجاني</small></div><div><b>${cnt.bad}</b><small>منتهي</small></div></div>
  <div class="adm-st" style="margin-top:8px"><div><b>${online}</b><small>متصل دلوقتي</small></div><div><b>${devU}</b><small>مستخدم مفعّل الإشعارات</small></div><div><b>${devN}</b><small>جهاز مسجل</small></div><div><b>${S.admX.fb.length}</b><small>رسالة من المستخدمين</small></div></div>
  <button class="btn ghost" id="aref" type="button" style="margin-top:8px">تحديث البيانات</button></section>
  <section><p class="eyebrow">آخر ١٤ يوم</p><h2>نمو المستخدمين</h2>${growth}
  <p class="sub" style="font-size:13px">عدد التسجيلات الجديدة كل يوم.</p></section>
  <section><p class="eyebrow">رحلة المستخدم</p><h2>قمع التجربة</h2>${funnel}
  <p class="sub" style="font-size:13px">سجّلوا → في التجربة → كمّلوا بعدها أو خلصت.</p></section>
` : ""}${S.admSec === "subs" ? `<section><p class="eyebrow">متابعة</p><h2>قرب يخلصوا</h2>${expHtml}</section>` : ""}${S.admSec === "stats" ? `
  <section><p class="eyebrow">بدون أرقام حسابات</p><h2>استخدام التطبيق</h2>${useHtml}</section>
` : ""}${S.admSec === "notif" ? `<section><p class="eyebrow">إشعار</p><h2>ابعت إشعار</h2>
  <label for="bto">لمين</label><select id="bto"><option value="all">كل المستخدمين</option><option value="seg:trial">اللي في التجربة</option><option value="seg:expired">اللي خلصت تجربتهم</option><option value="seg:active">المشتركين</option>${rows.map((x) => `<option value="${x.id}">${esc(x.email || x.id.slice(0, 8))}</option>`).join("")}</select>
  <div class="chips" style="margin:6px 0">${tpls.map((tp, k) => `<button type="button" class="chip" data-tpl="${k}">${tp[0]}</button>`).join("")}</div>
  <label for="btt">العنوان</label><input id="btt" type="text" maxlength="60">
  <label for="btb">الرسالة</label><input id="btb" type="text" maxlength="160">
  <button class="btn sec" id="bsend" type="button">ابعت</button><p class="sub" style="font-size:13px">بيتبعت مع أقرب دورة إرسال (ممكن تاخد لحد ساعتين) لمين فعّل التنبيهات.</p>
  <h3 class="mg">آخر الإشعارات</h3>${bcHtml}</section>
` : ""}${S.admSec === "subs" ? `<section><p class="eyebrow">المستخدمين</p><input id="bq" type="text" placeholder="دور بالإيميل…" value="${esc(S.admQ)}" style="margin-bottom:8px">${usersHtml}</section>
` : ""}${S.admSec === "inbox" ? `<section><p class="eyebrow">من المستخدمين</p><h2>رسائل ورأي الناس</h2>${fbHtml}</section>
` : ""}${S.admSec === "log" ? `<section><p class="eyebrow">مراجعة</p><h2>سجل عمليات الإدارة</h2>${logHtml}</section>` : ""}`);
  const $q = (id) => $(id) || { set onclick(f) {
  }, set onchange(f) {
  }, set onsubmit(f) {
  }, value: "", textContent: "", classList: { contains: () => false } };
  document.querySelectorAll("[data-asec]").forEach((b) => b.onclick = () => {
    S.admSec = b.dataset.asec;
    render();
  });
  document.querySelectorAll("[data-vq]").forEach((b) => b.onclick = async () => {
    const k = +b.dataset.vq, x = S.vqList[k];
    if (!x) return;
    const a = num(($("#vqa" + k) || {}).value);
    const c2 = ($("#vqc" + k) || {}).value;
    const sb = +(($("#vqs" + k) || {}).value || 0);
    if (!(a > 0)) {
      S.admMsg = "اكتب المبلغ الصح.";
      render();
      return;
    }
    if (!CATS.some((y) => y.v === c2)) {
      S.admMsg = "اختار تصنيف.";
      render();
      return;
    }
    try {
      await setDoc(doc(collection(S.db, "vrules")), { t: nrm(x.t), amt: a, cat: c2, sub: c2 === "in" ? 0 : sb, note: "", ts: serverTimestamp(), by: S.user.uid });
      S.vqList = S.vqList.filter((y) => y.id !== x.id);
      try {
        await deleteDoc(doc(S.db, "vq", x.id));
      } catch (e) {
      }
      await loadVRules(true);
      S.admMsg = "اتضافت قاعدة ✓";
    } catch (e) {
      S.admMsg = "مقدرناش نضيف القاعدة.";
    }
    render();
  });
  document.querySelectorAll("[data-vr]").forEach((b) => b.onclick = async () => {
    const r = S.vRules[+b.dataset.vr];
    if (!r) return;
    try {
      await deleteDoc(doc(S.db, "vrules", r.id));
      await loadVRules(true);
      S.admMsg = "اتمسحت القاعدة.";
    } catch (e) {
      S.admMsg = "مقدرناش نمسح.";
    }
    render();
  });
  $q("#asw").onclick = () => {
    if (!confirm(c.sub ? "تقفل وضع الاشتراك؟ الكل هيرجع يستخدم مجاناً." : "تشغل وضع الاشتراك؟ اللي تجربته خلصت هيتوقف عن التسجيل.")) return;
    admDo(() => {
      admLog(c.sub ? "قفل وضع الاشتراك" : "تشغيل وضع الاشتراك");
      return setDoc(doc(S.db, "config", "app"), { sub: !c.sub }, { merge: true });
    }, c.sub ? "اتقفل ✓" : "اتشغل ✓");
  };
  $q("#asave").onclick = () => {
    const t = parseInt(digits($q("#atr").value), 10);
    if (!(t >= 1 && t <= 365)) {
      S.admMsg = "أيام التجربة من 1 لـ 365.";
      return render();
    }
    const g = parseInt(digits($q("#agr").value), 10) || 0;
    if (g < 0 || g > 30) {
      S.admMsg = "فترة السماح من 0 لـ 30 يوم.";
      return render();
    }
    admDo(() => {
      admLog("حفظ إعدادات الاشتراك");
      return setDoc(doc(S.db, "config", "app"), { sub: !!c.sub, trial: t, grace: g, msg: $q("#amg").value.trim().slice(0, 120), pm: digits($q("#apm").value), py: digits($q("#apy").value), wa: digits($q("#awa").value) }, { merge: true });
    }, "اتحفظت ✓");
  };
  const aTg = (id, k) => {
    const b = $q(id);
    if (b) b.onclick = () => admDo(() => {
      admLog("تبديل " + k);
      return setDoc(doc(S.db, "config", "app"), { [k]: c[k] === false ? true : false }, { merge: true });
    }, "اتحفظ ✓");
  };
  aTg("#aads", "ads");
  aTg("#awad", "wad");
  aTg("#aoff", "offer");
  document.querySelectorAll("[data-pf]").forEach((b) => b.onclick = () => {
    const k = b.dataset.pf, cur = !(c.pf && c.pf[k] === false);
    admDo(() => {
      admLog("تبديل ميزة Pro", k);
      return setDoc(doc(S.db, "config", "app"), { pf: { [k]: !cur } }, { merge: true });
    }, "اتحفظ ✓");
  });
  const apfs = $q("#apfsave");
  if (apfs) apfs.onclick = () => admDo(() => {
    admLog("حفظ إعدادات الربح");
    return setDoc(doc(S.db, "config", "app"), { po: digits($q("#apo").value), wadSec: Math.min(120, Math.max(3, +digits($q("#awsec").value) || 30)), dfree: Math.min(50, Math.max(1, +digits($q("#adfree").value) || 5)) }, { merge: true });
  }, "اتحفظت ✓");
  const apv = $q("#apv");
  if (apv) apv.onchange = () => {
    S.pvAs = apv.value;
    try {
      localStorage.setItem("fulusi.pvAs", S.pvAs);
    } catch (e) {
    }
    render();
  };
  $q("#amnt").onclick = () => {
    const on = !mnt.on;
    if (on && !confirm("تشغل وضع الصيانة؟ المستخدمين هيقفل عندهم التطبيق لحد ما تقفله.")) return;
    admDo(() => {
      admLog(on ? "تشغيل الصيانة" : "إيقاف الصيانة");
      return setDoc(doc(S.db, "config", "app"), { maint: { on, msg: $q("#amnm").value.trim().slice(0, 120) } }, { merge: true });
    }, on ? "الصيانة شغالة ✓" : "الصيانة اتقفلت ✓");
  };
  document.querySelectorAll("[data-gn]").forEach((b) => b.onclick = () => {
    const k = b.dataset.gn;
    admDo(() => {
      admLog("تبديل إشعار تلقائي", k);
      return setDoc(doc(S.db, "config", "app"), { n: { [k]: gn[k] ? 0 : 1 } }, { merge: true });
    }, "اتحفظ ✓");
  });
  document.querySelectorAll("[data-ghr]").forEach((b) => b.onclick = () => admDo(() => {
    admLog("تغيير ساعة التذكير", b.dataset.ghr);
    return setDoc(doc(S.db, "config", "app"), { n: { hr: +b.dataset.ghr } }, { merge: true });
  }, "اتحفظ ✓"));
  $q("#aref").onclick = async () => {
    try {
      const sn = await getDocs(collection(S.db, "subs"));
      S.allSubs = sn.docs.map((x) => ({ id: x.id, ...x.data() }));
    } catch (e) {
    }
    await admLoad();
    render();
  };
  document.querySelectorAll("[data-tpl]").forEach((b) => b.onclick = () => {
    const tp = tpls[+b.dataset.tpl];
    $q("#btt").value = tp[1];
    $q("#btb").value = tp[2];
  });
  $q("#bq").oninput = () => {
    S.admQ = $q("#bq").value;
    render();
  };
  $q("#bsend").onclick = () => {
    const t = $q("#btt").value.trim(), m = $q("#btb").value.trim(), to = $q("#bto").value;
    if (!t || !m) {
      S.admMsg = "اكتب العنوان والرسالة.";
      return render();
    }
    let targets = null, label = "لكل المستخدمين؟";
    if (to === "seg:trial") {
      targets = rows.filter((x) => stTxt(x)[1] === "tr").map((x) => x.id);
      label = "لللي في التجربة (" + targets.length + ")؟";
    } else if (to === "seg:expired") {
      targets = rows.filter((x) => stTxt(x)[1] === "bad").map((x) => x.id);
      label = "لللي خلصت تجربتهم (" + targets.length + ")؟";
    } else if (to === "seg:active") {
      targets = rows.filter((x) => x.plan === "active").map((x) => x.id);
      label = "للمشتركين (" + targets.length + ")؟";
    } else if (to !== "all") {
      targets = [to];
      label = "للمستخدم ده؟";
    }
    if (targets && !targets.length) {
      S.admMsg = "الشريحة دي فاضية، مفيش حد فيها.";
      return render();
    }
    if (!confirm("تبعت الإشعار " + label)) return;
    admDo(async () => {
      const list = targets || ["all"];
      for (const uid of list) {
        await setDoc(doc(collection(S.db, "bc")), { t: t.slice(0, 60), b: m.slice(0, 160), to: uid, at: serverTimestamp(), done: 0 });
      }
      admLog("إشعار يدوي", to === "all" ? "الكل" : targets.length + " مستخدم");
      S.fastMsg = false;
    }, () => S.fastMsg ? "" : "اتسجل، هيوصل مع أقرب دورة إرسال (لحد ساعتين) ✓");
  };
  bindLifeAdmin();
  bindReqAdmin();
  document.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => {
    const x = S.allSubs.find((y) => y.id === b.dataset.id);
    if (!x) return;
    const r = doc(S.db, "subs", x.id), a = b.dataset.a, em = x.email || x.id.slice(0, 8);
    if (a === "m") admDo(() => {
      admLog("اشتراك 30 يوم", em);
      return updateDoc(r, { plan: "active", until: S.now + 30 * DAY });
    }, "اتفعّل 30 يوم ✓");
    else if (a === "y") admDo(() => {
      admLog("اشتراك سنة", em);
      return updateDoc(r, { plan: "active", until: S.now + 365 * DAY });
    }, "اتفعّل سنة ✓");
    else if (a === "f") admDo(() => {
      admLog("تحويل لمجاني", em);
      return updateDoc(r, { plan: "free", until: 0 });
    }, "بقى مجاني ✓");
    else if (a === "e") admDo(() => {
      admLog("تمديد 7 أيام", em);
      return updateDoc(r, { ext: (+x.ext || 0) + 7 });
    }, "اتزودت 7 أيام ✓");
    else if (a === "x") {
      const n = parseInt(digits(prompt("كام يوم إضافي للتجربة؟", "7") || ""), 10);
      if (!(n >= 1 && n <= 365)) return;
      admDo(() => {
        admLog("تمديد " + n + " يوم", em);
        return updateDoc(r, { ext: (+x.ext || 0) + n });
      }, "اتزودت " + n + " يوم ✓");
    } else if (a === "u") {
      const v = prompt("اشتراك لحد تاريخ (YYYY-MM-DD):", new Date(S.now + 30 * DAY).toISOString().slice(0, 10));
      if (!v) return;
      const ts = Date.parse(v + "T23:59:59");
      if (!(ts > S.now)) {
        S.admMsg = "التاريخ مش مظبوط أو عدّى.";
        return render();
      }
      admDo(() => {
        admLog("اشتراك لتاريخ " + v, em);
        return updateDoc(r, { plan: "active", until: ts });
      }, "اتفعّل لحد " + v + " ✓");
    } else if (a === "d") {
      if (!confirm("تحذف بيانات المستخدم ده من السيرفر (الاشتراك والأجهزة والإحصائيات)؟ مفيش رجوع.")) return;
      if (!confirm("متأكد 100%؟ الحساب نفسه في Firebase Auth مش بينمسح من هنا.")) return;
      admDo(async () => {
        for (const cn of ["subs", "push", "stats", "presence", "users"]) {
          try {
            await deleteDoc(doc(S.db, cn, x.id));
          } catch (e) {
          }
        }
        admLog("حذف بيانات مستخدم", em);
        S.allSubs = S.allSubs.filter((y) => y.id !== x.id);
      }, "اتحذفت بياناته ✓");
    } else if (a === "ban") {
      if (!confirm("قفل الحساب ده نهائياً؟ مش هيقدر يقرا أو يكتب بياناته خالص لحد ما تفك القفل.")) return;
      admDo(() => {
        admLog("قفل نهائي لمستخدم", em);
        return setDoc(doc(S.db, "banned", x.id), { at: serverTimestamp() });
      }, "اتقفل نهائي ✓");
    } else if (a === "unban") admDo(() => {
      admLog("فك قفل مستخدم", em);
      return deleteDoc(doc(S.db, "banned", x.id));
    }, "اتفك القفل ✓");
    else if (confirm("توقف المستخدم ده؟")) admDo(() => {
      admLog("إيقاف مستخدم", em);
      return updateDoc(r, { plan: "expired" });
    }, "اتوقف ✓");
  });
  document.querySelectorAll("[data-fd]").forEach((b) => b.onclick = () => {
    if (!confirm("تحذف الرسالة دي؟")) return;
    admDo(() => {
      admLog("حذف رسالة مستخدم");
      return deleteDoc(doc(S.db, "feedback", b.dataset.fd));
    }, "اتحذفت ✓");
  });
}
const ntK = () => "fulusi.nt." + (S.user ? S.user.uid : "x");
const ntGet = (k, d) => {
  try {
    const v = localStorage.getItem(ntK() + "." + k);
    return v ? JSON.parse(v) : d;
  } catch (e) {
    return d;
  }
};
const ntSet = (k, v) => {
  try {
    localStorage.setItem(ntK() + "." + k, JSON.stringify(v));
  } catch (e) {
  }
};
const ntSnoozeMap = () => ntGet("sn", {});
const ntSnooze = (id, days) => {
  const m = ntSnoozeMap();
  m[id] = Date.now() + days * 864e5;
  ntSet("sn", m);
};
const ntSeen = () => ntGet("seen", []);
function ntAlerts() {
  const out = [], sn = ntSnoozeMap();
  const t0 = /* @__PURE__ */ new Date(TODAY + "T12:00:00");
  t0.setHours(12, 0, 0, 0);
  const diff = (a, b) => Math.round((a - b) / 864e5);
  const add = (a) => {
    if (sn[a.id] && sn[a.id] > S.now) return;
    out.push(a);
  };
  for (const x of S.store.db) {
    if (x.ty === "lump" && x.ld) {
      const rem0 = (+x.t || 0) - (x.py || []).reduce((s2, y) => s2 + (+y.a || 0), 0);
      if (rem0 <= 0) continue;
      const d0 = diff(/* @__PURE__ */ new Date(x.ld + "T12:00:00"), t0), nm0 = String(x.n || x.p || "دين"), m0 = fmt(rem0);
      if (d0 === 0) add({ id: "ldue-" + x.i, t: x.w === "me" ? "النهارده ميعاد سداد" : "النهارده ميعاد تستلم فلوسك", b: nm0 + " · باقي " + m0, act: "pay", i: x.i });
      else if (d0 > 0 && d0 <= 3) add({ id: "lsoon-" + x.i, t: (x.w === "me" ? "قبل ميعاد السداد بـ" : "قبل ميعاد الاستلام بـ") + d0 + " أيام", b: nm0 + " · باقي " + m0, act: "pay", i: x.i });
      else if (d0 < 0) add({ id: "llate-" + x.i, t: x.w === "me" ? "فات ميعاد سداد" : "فات ميعاد استلام", b: nm0 + " · باقي " + m0 + " · فات " + Math.abs(d0) + " يوم", act: "pay", i: x.i });
      continue;
    }
    if (!x.mo || !x.dd) continue;
    const rem = (+x.t || 0) - (x.py || []).reduce((s2, y) => s2 + (+y.a || 0), 0);
    if (rem <= 0) continue;
    if ((x.py || []).some((y) => y.m === S.THIS)) continue;
    const due = new Date(t0.getFullYear(), t0.getMonth(), Math.min(28, +x.dd || 1), 12);
    const d = diff(due, t0), money = fmt(Math.min(+x.mo, rem));
    const nm = String(x.n || x.p || "قسط");
    if (d === 0) add({ id: "due-" + x.i + "-" + S.THIS, t: x.w === "me" ? "النهارده ميعاد قسط" : "النهارده ميعاد تستلم قسط", b: nm + " · " + money, act: "pay", i: x.i });
    else if (d > 0 && d <= 3) add({ id: "soon-" + x.i + "-" + S.THIS, t: (x.w === "me" ? "قبل القسط بـ" : "قبل ميعاد استلام القسط بـ") + d + " أيام", b: nm + " · " + money, act: "pay", i: x.i });
    else if (d < 0) add({ id: "late-" + x.i + "-" + S.THIS, t: x.w === "me" ? "فات ميعاد قسط" : "فات ميعاد استلام قسط", b: nm + " · " + money + " · فات " + Math.abs(d) + " يوم", act: "pay", i: x.i });
  }
  {
    const ld = new Date(t0.getFullYear(), t0.getMonth() + 1, 0).getDate(), dn = t0.getDate(), left = ld - dn;
    for (const x of S.store.db) {
      if (x.dd) continue;
      const rem = (+x.t || 0) - (x.py || []).reduce((s2, y) => s2 + (+y.a || 0), 0);
      if (rem <= 0 || (x.py || []).some((y) => y.m === S.THIS)) continue;
      const nm = String(x.n || x.p || "بند"), money = fmt(x.mo ? Math.min(+x.mo, rem) : rem), mine = x.w === "me";
      if (dn <= 3) add({ id: "ms-" + x.i + "-" + S.THIS, t: mine ? "أول الشهر: عليك دفع" : "أول الشهر: ليك فلوس", b: nm + " · " + money + " · لسه ما اتسجلش الشهر ده", act: "pay", i: x.i });
      else if (left <= 3) add({ id: "me-" + x.i + "-" + S.THIS, t: mine ? "الشهر بيخلص: عليك دفع" : "الشهر بيخلص: ليك فلوس", b: nm + " · " + money + " · فاضل " + (left === 0 ? "النهارده" : left + " أيام") + " ولسه ما اتسجلش", act: "pay", i: x.i });
    }
  }
  for (const r of budgetRows(S.THIS)) {
    const bp = Math.round(r.pct);
    if (bp >= 100) add({ id: "b-" + S.THIS + "-" + r.c + "-100", t: "عدّيت الميزانية", b: r.l + ": صرفت " + fmt(r.used) + " من " + fmt(r.lim) + " (" + bp + "٪)", act: "none", i: 0 });
    else if (bp >= 80) add({ id: "b-" + S.THIS + "-" + r.c + "-80", t: "قربت تخلّص الميزانية", b: r.l + ": صرفت " + fmt(r.used) + " من " + fmt(r.lim) + " (" + bp + "٪)", act: "none", i: 0 });
  }
  for (const w of wlAvail().slice(0, 2)) add({ id: "wl-" + w.i + "-" + S.THIS, t: "تقدر تشتري " + String(w.n || ""), b: "معاك " + fmt(wlMoney()) + " وسعره " + fmt(w.a), act: "buy", i: w.i });
  const seen = ntSeen();
  for (const m of S.memOwn) {
    if (!m.t || seen.indexOf(m.id) >= 0) continue;
    const it = S.store.db.find((x) => x.sid && x.sid === m.s);
    if (!it) continue;
    add({ id: "mem-" + m.id, t: "حد دخل على " + String(it.n || it.p || "بند"), b: String(m.e || m.n || "عضو جديد"), act: "mem", i: it.i });
  }
  return out;
}
function ntPushOut() {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted" || !("serviceWorker" in navigator)) return;
    const sent = ntGet("sent", []), al = ntAlerts().filter((a) => sent.indexOf(a.id) < 0);
    if (!al.length) return;
    navigator.serviceWorker.ready.then((r) => {
      al.slice(0, 3).forEach((a) => {
        try {
          r.showNotification(a.t, { body: a.b, tag: a.id, dir: "rtl", lang: "ar", data: { url: "./#nt" } });
          sent.push(a.id);
        } catch (e) {
        }
      });
      ntSet("sent", sent.slice(-80));
    }).catch(() => {
    });
  } catch (e) {
  }
}
function ntAgo(t) {
  const d = Date.now() - t, m = Math.floor(d / 6e4), dt = new Date(t);
  const hm = dt.toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Cairo" });
  let r;
  if (m < 1) r = "الآن";
  else if (m < 60) r = m === 1 ? "منذ دقيقة" : m === 2 ? "منذ دقيقتين" : m <= 10 ? "منذ " + m + " دقايق" : "منذ " + m + " دقيقة";
  else {
    const h = Math.floor(m / 60);
    if (h < 24) r = h === 1 ? "منذ ساعة" : h === 2 ? "منذ ساعتين" : h <= 10 ? "منذ " + h + " ساعات" : "منذ " + h + " ساعة";
    else {
      const dd = Math.floor(h / 24);
      r = dd === 1 ? "أمس" : dd === 2 ? "من يومين" : dd <= 10 ? "منذ " + dd + " أيام" : dt.toLocaleDateString("ar-EG", { day: "numeric", month: "short", timeZone: "Africa/Cairo" });
    }
  }
  return r + " · " + hm;
}
function ntView() {
  const al = ntAlerts();
  const tsm = ntGet("ts", {});
  let tch = false;
  al.forEach((a) => {
    if (!tsm[a.id]) {
      tsm[a.id] = Date.now();
      tch = true;
    }
  });
  if (tch) {
    const ks = Object.keys(tsm);
    if (ks.length > 120) ks.sort((x, y) => tsm[x] - tsm[y]).slice(0, ks.length - 120).forEach((k) => delete tsm[k]);
    ntSet("ts", tsm);
  }
  shell(`<section><p class="eyebrow">من بياناتك على الجهاز</p><h2>التنبيهات</h2>
  ${al.length ? al.map((a) => `<div class="card debt"><div class="t2"><b>${esc(a.t)}</b></div><small class="sub">${esc(a.b)}</small><small class="ntt">${ntAgo(tsm[a.id] || Date.now())}</small><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${a.act === "pay" ? `<button class="btn sec" data-ntpay="${a.i}" type="button">سجّل دفعة</button>` : ""}${a.act === "buy" ? `<button class="btn sec" data-ntbuy="${a.i}" type="button">اشتريته</button>` : ""}${a.act === "mem" ? `<button class="btn sec" data-ntmem="${a.i}" type="button">شوف اللي دخلوا</button>` : ""}<button class="btn ghost" data-ntsn="${a.id}" type="button">أجّله</button></div></div>`).join("") : '<div class="warn"><b>مفيش تنبيهات دلوقتي</b><br>هنقولك قبل الأقساط، ولما تقدر تشتري حاجة من قايمتك، ولما حد يدخل على بند متشارك.</div>'}
  <p class="sub" style="font-size:13px">بتتحسب من بياناتك، وبتوصلك كإشعار على الموبايل لو الإشعارات مسموحة.</p></section>`);
  document.querySelectorAll("[data-ntpay]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.ntpay;
    location.hash = "#debts";
    setTimeout(() => {
      S.dOpenId = id;
      S.payOpen = id;
      S.payKeep = null;
      S.qsAdd = null;
      render();
    }, 80);
  });
  document.querySelectorAll("[data-ntmem]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.ntmem;
    location.hash = "#debts";
    setTimeout(() => {
      S.dOpenId = id;
      S.shOpen = "db:" + id;
      render();
    }, 80);
  });
  document.querySelectorAll("[data-ntbuy]").forEach((b) => b.onclick = () => {
    const id = +b.dataset.ntbuy;
    const it = S.store.wl.find((x) => x.i === id);
    if (!it) return;
    S.sh = { kind: "o", auto: true, cat: guessCat(it.n) || "other", goal: 0, date: ymd$1(/* @__PURE__ */ new Date()), amt: String(it.a), note: String(it.n || "").slice(0, 30), sub: 0, adding: false, nl: "", ng: "", wg: id };
    drawSheet();
  });
  document.querySelectorAll("[data-ntsn]").forEach((b) => b.onclick = () => {
    ntSnooze(b.dataset.ntsn, 3);
    toast("هنفكرك بعد 3 أيام");
    render();
  });
  const seen = ntSeen();
  S.memOwn.forEach((m) => {
    if (m.id && seen.indexOf(m.id) < 0) seen.push(m.id);
  });
  ntSet("seen", seen);
}
const gateForce = new URLSearchParams(location.search).get("ig");
const installedMode = () => window.matchMedia && matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOSUA = () => /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
const isAndroidUA = () => /Android/i.test(navigator.userAgent);
const effIOS = () => gateForce ? gateForce === "ios" : isIOSUA();
const iosTipHidden = () => {
  try {
    return localStorage.getItem("fulusi_ios_tip_hide") === "1";
  } catch (e) {
    return false;
  }
};
const gateNeeded = () => {
  if (installedMode() || gateForce === "off" || effIOS()) return false;
  if (gateForce === "android") return true;
  if (!isAndroidUA()) return false;
  try {
    return localStorage.getItem("fulusi_gate_skip") !== "1";
  } catch (e) {
    return true;
  }
};
const GCSS = "<style>.ggate{min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 24px;gap:14px}.ggate h1{margin:0;font-size:30px}.ggate .gsub{max-width:340px;line-height:1.9;font-size:15px;opacity:.85;margin:0}.gsteps{text-align:right;max-width:340px;line-height:2.1;font-size:15px;margin:4px 0;padding-inline-start:22px;background:var(--card,#1d1a17);border-radius:16px;padding-top:14px;padding-bottom:14px;padding-inline-end:22px;width:100%;box-sizing:border-box}.gsteps b{color:var(--acc,#5fbfa8)}.ggate .btn{min-width:220px}.ggate .gnote{font-size:13px;opacity:.6;max-width:320px;line-height:1.8}</style>";
function gateView() {
  const ios = effIOS();
  const android = gateForce ? gateForce === "android" : isAndroidUA();
  let steps;
  if (ios) {
    steps = '<ol class="gsteps"><li>افتح اللينك في <b>سفاري</b> (مش كروم، عشان التثبيت).</li><li>دوس زرار <b>المشاركة</b> (أيقونة المربع اللي طالع منها سهم) تحت.</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«إضافة»</b>، وبعدها افتح فلوسي من الأيقونة على شاشتك.</li></ol>';
  } else if (S.installEv) {
    steps = '<button class="btn" id="ginst" type="button">ثبّت التطبيق على موبايلك</button><p class="gnote">هيطلعلك تأكيد من المتصفح: دوس «تثبيت»، وبعدها افتح فلوسي من الأيقونة على شاشتك.</p>';
  } else if (android) {
    steps = '<ol class="gsteps"><li>من كروم، دوس قايمة <b>النقط التلاتة ⁝</b> فوق على اليمين.</li><li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>«تثبيت»</b>، وبعدها افتح فلوسي من الأيقونة على شاشتك.</li></ol>';
  } else {
    steps = '<ol class="gsteps"><li>افتح اللينك ده من <b>موبايلك</b>.</li><li>أندرويد (كروم): قايمة <b>النقط التلاتة ⁝</b> ثم <b>«تثبيت التطبيق»</b>.</li><li>آيفون (سفاري): زرار <b>المشاركة</b> ثم <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>';
  }
  app.innerHTML = GCSS + '<div class="ggate"><h1>فلوسي</h1><p class="gsub">خطوة واحدة قبل ما تبدأ: <b>نزّل فلوسي على موبايلك</b>. كده هيفتح من الأيقونة زي أي تطبيق، والإشعارات هتوصلك حتى وهو مقفول.</p>' + steps + '<button class="btn ghost" id="gskip" type="button">كمّل من المتصفح</button></div>';
  const gi = document.getElementById("ginst");
  if (gi && S.installEv) gi.onclick = async () => {
    try {
      S.installEv.prompt();
      await S.installEv.userChoice;
    } catch (e) {
    }
    S.installEv = null;
    if (!installedMode()) render();
  };
  const gs = document.getElementById("gskip");
  if (gs) gs.onclick = () => {
    try {
      localStorage.setItem("fulusi_gate_skip", "1");
    } catch (e) {
    }
    render();
  };
}
function renderBase() {
  if (gateNeeded()) return gateView();
  syncCats();
  refreshClock();
  applyTheme();
  if (!S.user && !(S.guest && !S.authWanted)) {
    S.sh = null;
    drawSheet();
    authView();
    const gc = $(".a2-card");
    if (gc && S.guest) {
      const b = document.createElement("p");
      b.style.cssText = "text-align:center;margin:16px 0 0";
      b.innerHTML = '<button class="btn sec" id="gback" type="button" style="min-height:44px">كمّل من غير حساب</button>';
      gc.after(b);
      $("#gback").onclick = () => {
        S.authWanted = false;
        render();
      };
    }
    return;
  }
  guestImport();
  if (!S.user) setTimeout(maybeTour, 0);
  if (!S.loaded) {
    if (!$(".boot")) app.innerHTML = LOADER(LOADLINES[Math.floor(Math.random() * LOADLINES.length)]);
    return;
  }
  if (S.user && !lifeOn() && !S.store.ltSeen && !S.lifeShown) {
    S.lifeShown = true;
    S.mainStore = { ...S.mainStore, ltSeen: 1 };
    if (S.aw === "main") S.store = S.mainStore;
    commit(["main"]);
    if (S.tab !== "life") {
      location.hash = "#life";
      return;
    }
  }
  if (S.tab === "shared") {
    location.hash = "#debts";
    return;
  }
  if (S.tab === "setup:gm") {
    S.dform.w = "gm";
    location.hash = "#debts";
    return;
  }
  if (S.tab === "log") {
    S.rtab = "moves";
    location.hash = "#reports";
    return;
  }
  if (S.tab === "nt") ntView();
  else if (S.tab === "budget") budgetView();
  else if (S.tab === "debts") debtsView();
  else if (S.tab === "wish") wishView();
  else if (S.tab === "reports") reportsView();
  else if (S.tab === "salary") salaryView();
  else if (S.tab === "wallets") walletsView();
  else if (S.tab === "sources") sourcesView();
  else if (S.tab === "pro") proView();
  else if (S.tab === "life") lifeView();
  else if (S.tab === "admin" && S.isAdm) adminView();
  else if (S.tab === "feedback") feedbackView();
  else if (S.tab === "settings" || S.tab.startsWith("setup")) settingsView();
  else homeView();
  syncLayers();
  if (S.loaded && Date.now() - S.ntLast > 6e4) {
    S.ntLast = Date.now();
    ntPushOut();
  }
  try {
    applyDigits();
  } catch (e) {
  }
}
function layersNow() {
  return layerClosers().length;
}
function syncLayers() {
  const d = layersNow();
  while (S.hdepth < d) {
    S.hdepth++;
    try {
      history.pushState({ fl: S.hdepth }, "");
    } catch (e) {
    }
  }
  if (S.hdepth > d) {
    const n = S.hdepth - d;
    S.hdepth = d;
    S.skipPop++;
    try {
      history.go(-n);
    } catch (e) {
      S.skipPop--;
    }
  }
}
function bootRetry() {
  S.bootFails = 0;
  const b = $(".boot");
  if (b) b.innerHTML = LOADER(LOADLINES[Math.floor(Math.random() * LOADLINES.length)]);
  try {
    if (S.user) {
      S.loaded = false;
      S.srvSeen = false;
    }
    render();
  } catch (e) {
  }
  armBoot();
}
function armBoot() {
  clearTimeout(S.bootT);
  S.bootT = setTimeout(() => {
    const b = $(".boot");
    if (!b) return;
    if (navigator.onLine === false || S.bootFails > 0) {
      b.innerHTML = '<p class="bl">مفيش اتصال بالنت دلوقتي، ومش نقدر نحمّل أو نأكد بياناتك لحد ما النت يرجع.</p><p><button class="btn" type="button" onclick="bootRetry()">حاول تاني</button></p>';
    } else {
      armBoot();
    }
  }, 9e3);
}
function XCSS() {
  return "<style>.xbtn{width:38px;height:38px;min-height:38px;padding:0;border-radius:50%;border:1px solid var(--bd);background:var(--card);color:var(--ink);font:inherit;font-size:15px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none}.xbtn:active{transform:scale(.94)}.shx{position:sticky;top:0;z-index:9;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 0 8px;margin-bottom:2px;background:var(--card)}.sht{font-weight:700;font-size:15px;color:var(--ink)}.fxrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px}.fxrow>b{font-size:15px}.fxrow .eyebrow{margin:0}</style>";
}
function XH(t) {
  return '<div class="shx"><span class="sht">' + esc(t) + '</span><button type="button" class="xbtn" data-xclose="1" aria-label="إغلاق">✕</button></div>';
}
function FXH(t) {
  return '<div class="fxrow"><b>' + esc(t) + '</b><button type="button" class="xbtn" data-xclose="1" aria-label="إغلاق">✕</button></div>';
}
function layerClosers() {
  const L = [];
  if (S.wdd) L.push(() => {
    S.wdd = false;
    render();
  });
  if (S.acctOpen) L.push(() => {
    S.acctOpen = false;
    render();
  });
  if (S.tab === "wish" && S.wlOpen) L.push(() => {
    S.wlOpen = false;
    render();
  });
  if (S.tab === "home" && S.catOpen) L.push(() => {
    S.catOpen = null;
    render();
  });
  if (S.dAddOpen) L.push(() => {
    S.dAddOpen = false;
    render();
  });
  if (S.dOpenId !== null && S.dform.w !== "gm") L.push(() => {
    S.dOpenId = null;
    S.histOpen = null;
    S.hEdit = null;
    S.hDel = null;
    S.delDebt = null;
    render();
  });
  if (S.payOpen !== null) L.push(() => {
    S.payOpen = null;
    render();
  });
  if (S.sh) L.push(() => {
    try {
      closeSheet();
    } catch (e) {
      S.sh = null;
      drawSheet0();
    }
  });
  if (S.salEd) L.push(() => {
    S.salEd = false;
    render();
  });
  if (S.gmForm) L.push(() => {
    S.gmForm = null;
    render();
  });
  if (S.gmEdit) L.push(() => {
    S.gmEdit = null;
    render();
  });
  if (S.goalEd !== null) L.push(() => {
    S.goalEd = null;
    S.goalErr = "";
    render();
  });
  if (S.edId) L.push(() => {
    S.edId = null;
    S.edErr = "";
    S.delId = null;
    render();
  });
  return L;
}
function closeTop() {
  const L = layerClosers();
  if (!L.length) return false;
  L[L.length - 1]();
  return true;
}
function render() {
  const v = renderBase.apply(this, arguments);
  try {
    syncLayers();
  } catch (e) {
  }
  return v;
}
const IC = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  list: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l2-3h12"/><path d="M16 13h3"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>',
  move: '<path d="M3 17h18M3 13l2-6h14l2 6v4H3z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  bills: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  study: '<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2"/><path d="M4 19a2 2 0 0 0 2 2h13"/>',
  fun: '<path d="M12 2l3 7 7 .5-5 5 1.5 7.5-6.5-4-6.5 4L7 14.5l-5-5L9 9z"/>',
  jam: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M15 15a5 5 0 0 1 6 5"/>',
  other: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  save: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>',
  car: '<path d="M3 17h18M5 17l1.5-6h11L19 17M7 17v2M17 17v2"/>',
  cup: '<path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 9h2a2 2 0 0 1 0 4h-2"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M16 5v14M3 12h18"/>',
  gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8h14v-8M12 8v12M12 8c-3 0-4-4-1-4s1 4 1 4zm0 0c3 0 4-4 1-4s-1 4-1 4z"/>',
  wrench: '<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
  pers: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  in: '<path d="M12 4v14M6 12l6 6 6-6"/>',
  print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  clip: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>'
};
function smsNum(s) {
  s = String(s).trim();
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
  else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(",", ".");
  else s = s.replace(/,/g, "");
  const v = parseFloat(s);
  return Number.isFinite(v) && v > 0 && v < 1e9 ? Math.round(v * 100) / 100 : 0;
}
function smsDate(t) {
  const now = /* @__PURE__ */ new Date();
  const ok = (y, m2, d) => {
    if (y < 100) y += 2e3;
    const dt = new Date(y, m2 - 1, d, 12);
    if (dt.getFullYear() !== y || dt.getMonth() !== m2 - 1 || dt.getDate() !== d || y < 2020) return null;
    if (dt > new Date(now.getTime() + 864e5)) return null;
    return { s: ymd(dt), span: 0 };
  };
  let m;
  if (m = t.match(/(?<![\d.\/-])(20\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})(?![\d])/)) {
    const r = ok(+m[1], +m[2], +m[3]);
    if (r) return { s: r.s, raw: m[0] };
  }
  if (m = t.match(/(?<![\d.\/-])(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4}|\d{2})(?![\d])/)) {
    const r = ok(+m[3], +m[2], +m[1]);
    if (r) return { s: r.s, raw: m[0] };
  }
  if (m = t.match(/(?<![\d.\/-])(\d{1,2})[\s-]+([A-Za-z\u0621-\u064a]{3,9})\.?,?[\s-]+(\d{4}|\d{2})(?![\d])/)) {
    const mo = SMS_MON[m[2].toLowerCase()] || SMS_MON[m[2].toLowerCase().slice(0, 3)];
    if (mo) {
      const r = ok(+m[3], mo, +m[1]);
      if (r) return { s: r.s, raw: m[0] };
    }
  }
  if (m = t.match(/(?<![\d.\/-])(\d{1,2})\/(\d{1,2})(?![\d\/.:])/)) {
    let y = now.getFullYear();
    let r = ok(y, +m[2], +m[1]);
    if (!r) r = ok(y - 1, +m[2], +m[1]);
    if (r) return { s: r.s, raw: m[0] };
  }
  return null;
}
function parseBankSms(raw) {
  let t = String(raw || "").replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff\u0640]/g, "").replace(/[\u00a0\u2009\u202f]/g, " ").replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/٬/g, ",").replace(/٫/g, ".").replace(/[إأآ]/g, "ا").replace(/\s+/g, " ").trim();
  if (t.length < 8 || !/\d/.test(t)) return { ok: false };
  if (/(usd|eur|gbp|sar|aed|\$|€|£|دولار|يورو|ريال|درهم)/i.test(t) && !/(egp|l\.?e\b|جنيه|ج\.م|جم)/i.test(t)) return { ok: false, why: "cur" };
  const dt = smsDate(t);
  let body = t;
  if (dt) body = body.replace(dt.raw, " ");
  body = body.replace(/\b\d{1,2}:\d{2}(:\d{2})?\s*(am|pm|ص|م)?\b/gi, " ");
  const N = "(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:[.,]\\d{1,2})?)", CUR = "(?:egp|l\\.?e\\.?|جنيه(?:ا|ات)?|ج\\.?م\\.?|جم)";
  const cands = [];
  let m;
  const reA = new RegExp("(?:" + CUR + "\\s*" + N + "(?![\\d])|" + N + "\\s*" + CUR + "(?![a-z\\u0621-\\u064a]))", "gi");
  while (m = reA.exec(body)) cands.push({ v: smsNum(m[1] || m[2]), at: m.index, txt: m[0] });
  if (!cands.length) {
    const reB = new RegExp("(?:بمبلغ|مبلغ|قيمه|قيمة|amount|amt|of)\\s*[:\\-]?\\s*" + N, "gi");
    while (m = reB.exec(body)) cands.push({ v: smsNum(m[1]), at: m.index, txt: m[0] });
  }
  const good = cands.filter((c) => c.v > 0 && !/(balance|bal\b|avail|رصيد|الرصيد|المتاح|متاح|limit|حد)/i.test(body.slice(Math.max(0, c.at - 28), c.at + 2)) && !/(fee|fees|commission|رسوم|عموله|مصاريف)/i.test(body.slice(Math.max(0, c.at - 16), c.at + 2)));
  const amtC = good[0];
  if (!amtC) return { ok: false };
  const lc = body.toLowerCase();
  if (/(محفظتك|محافظك|حساب اخر لك|حسابك الاخر|بين حساباتك|تحويل داخلي|بين حسابينك|to your (own )?(wallet|account)|between your (own )?(accounts|wallets)|own account|internal transfer|self transfer)/i.test(lc)) return { ok: false, why: "own" };
  const reI = /(received|credited|credit of|deposit|deposited|salary|refund|incoming|ايداع|اضافه|اضافة|استلمت|استلام|استلم|وصلك|وصلتك|تم اضافه|تحويل وارد|مرتب|استرداد|حولك|تحويل من|محول اليك|you got|has been added|added to)/i;
  const reO = /(purchase|spent|debited|debit|withdrawal|withdrawn|paid|payment|pos\b|you sent|sent|transfer to|transferred|bill|خصم|سحب|شراء|دفع|دفعت|سداد|سددت|حولت|تم تحويل|تحويل صادر|تحويل الي|تحويل الى|محول الي|فاتوره|مشتريات|عمليه)/i;
  const iI = lc.search(reI), iO = lc.search(reO);
  let kind = "";
  if (iI < 0 && iO < 0) return { ok: false };
  else if (iO < 0) kind = "i";
  else if (iI < 0) kind = "o";
  else kind = iI < iO ? "i" : "o";
  if (/(تحويل من|from)/i.test(lc) && /(received|استلمت|وصلك|وارد|credited)/i.test(lc)) kind = "i";
  const stop = "(?=\\s+(?:on|at|ref|using|via|card|bal|balance|avail|date|time|from|to|is|has|was|for|with|approved|successful|completed|successfully)\\b|\\s+(?:بتاريخ|يوم|الساعه|رصيد|الرصيد|عبر|بطاقه|كارت|برقم|رقم|عن|في|بمبلغ|بقيمه|مبلغ|تم|و)\\s|[.;,\\n،]|\\s*\\d{1,2}[\\/.-]\\d|\\s*$)";
  const preO = "(?:at|to|لدى|لدي|الى|الي|عند|المستفيد|beneficiary|merchant|payee|تاجر|لصالح)", preI = "(?:from|من|المرسل|sender|by)";
  const reM = new RegExp("(?:^|[\\s:])" + (kind === "i" ? preI : preO) + "\\s*[:\\-]?\\s+([^.;\\n،]{2,60}?)" + stop, "gi");
  let merch = "";
  const bad = /^(card|account|acct|your|my|a\/c|حساب|بطاقه|كارت|الحساب|رصيد|egp|le|جنيه|\d{1,3}(,\d{3})*(\.\d+)?$)/i;
  while (m = reM.exec(body)) {
    const c = m[1].trim().replace(/^(the|ال)\s+/i, "");
    if (c && !bad.test(c) && !/^[\d*x\s-]+$/i.test(c) && !/(card|account|بطاقه|حساب)\s*(ending|no|رقم|\*|\d)/i.test(c)) {
      merch = c;
      break;
    }
  }
  let tr = /(transfer|instapay|انستا|تحويل|حولت|حولك|vodafone cash|فودافون كاش)/i.test(lc);
  merch = merch.replace(/[^\w\u0621-\u064a \-&'.]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);
  merch = merch.replace(/\d[\d\s*xX-]{4,}/g, " ").replace(/\s+/g, " ").trim();
  const bank = (lc.match(/(cib|banque misr|بنك مصر|nbe|الاهلي|الأهلي|instapay|انستاباي|vodafone cash|فودافون كاش|meeza|ميزه|qnb|hsbc|alex ?bank|aaib|fawry|فوري|orange cash|اورنج كاش|etisalat cash|اتصالات كاش)/i) || [])[1] || "";
  return { ok: true, kind, amt: amtC.v, merchant: merch, date: dt ? dt.s : "", transfer: tr, bank };
}
function lkPad(o) {
  lkClose();
  S.lkPress = null;
  if (!document.getElementById("lkcss")) {
    const st = document.createElement("style");
    st.id = "lkcss";
    st.textContent = LKCSS;
    document.head.appendChild(st);
  }
  const len = o.len || 4;
  let buf = "", busy = false;
  const ov = document.createElement("div");
  ov.id = "lkov";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-label", o.title);
  ov.innerHTML = '<h2></h2><p class="lks"></p><div class="lkd">' + "<i></i>".repeat(len) + '</div><p class="lkm" aria-live="polite"></p><div class="lkg">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<button type="button" data-k="' + n + '">' + n + "</button>").join("") + '<button type="button" class="lkx" data-k="" disabled aria-hidden="true"></button><button type="button" data-k="0">0</button><button type="button" class="lkx" data-k="b" aria-label="مسح">⌫</button></div>' + (o.forgot ? '<button type="button" class="lkl" id="lkforgot">نسيت الرمز؟</button>' : "") + (o.cancel ? '<button type="button" class="lkl" id="lkcancel">إلغاء</button>' : "");
  ov.querySelector("h2").textContent = o.title;
  ov.querySelector(".lks").textContent = o.sub || "";
  document.body.appendChild(ov);
  const dots = [...ov.querySelectorAll(".lkd i")], msg = ov.querySelector(".lkm"), dd = ov.querySelector(".lkd");
  const paint = () => dots.forEach((d, i) => d.classList.toggle("on", i < buf.length));
  const press = async (k) => {
    if (busy) return;
    msg.textContent = "";
    if (k === "b") {
      buf = buf.slice(0, -1);
      paint();
      return;
    }
    if (buf.length >= len) return;
    buf += k;
    paint();
    if (buf.length < len) return;
    busy = true;
    const pin = buf;
    let r;
    try {
      r = await o.onPin(pin);
    } catch (e) {
      r = { msg: "حصل خطأ، جرّب تاني." };
    }
    busy = false;
    if (r && r.done) return;
    buf = "";
    paint();
    dd.classList.remove("sh");
    void dd.offsetWidth;
    dd.classList.add("sh");
    msg.textContent = r && r.msg || "";
  };
  S.lkPress = press;
  document.addEventListener("keydown", lkKey, true);
  ov.querySelectorAll("[data-k]").forEach((b) => {
    if (b.dataset.k) b.onclick = () => press(b.dataset.k);
  });
  const c = ov.querySelector("#lkcancel");
  if (c) c.onclick = () => {
    lkClose();
    S.lkPress = null;
  };
  const f = ov.querySelector("#lkforgot");
  if (f) f.onclick = () => {
    const u = auth.currentUser;
    if (!u) {
      msg.textContent = "مش لاقي حساب مسجّل على الجهاز ده.";
      return;
    }
    const prov = (u.providerData || []).map((p) => p.providerId);
    const done = () => {
      localStorage.removeItem(LK);
      lkUnlock();
      toast("تمام، اتأكدنا إنه حسابك");
      lkAskNew(() => {
        toast("الرمز الجديد اتفعّل ✓");
        render();
      });
    };
    const errTxt = (e) => {
      const c2 = e && e.code || "";
      return /wrong-password|invalid-credential|invalid-login/.test(c2) ? "الباسورد غلط." : /too-many/.test(c2) ? "محاولات كتير، استنى شوية وجرّب." : /popup-closed|cancelled/.test(c2) ? "اتلغى." : /network/.test(c2) ? "مفيش نت دلوقتي." : "مقدرناش نتأكد دلوقتي.";
    };
    if (prov.includes("password") && u.email) {
      f.style.display = "none";
      const box = document.createElement("div");
      box.className = "lkrv";
      box.style.cssText = "display:flex;gap:8px;margin:10px 0;align-items:center;justify-content:center";
      box.innerHTML = '<input id="lkpw" type="password" autocomplete="current-password" placeholder="باسورد الحساب" aria-label="باسورد الحساب" style="flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid var(--line,#ccc);font:inherit"><button type="button" id="lkpwgo" style="padding:10px 14px;border-radius:10px;border:0;background:var(--brand,#0a7);color:#fff;font:inherit">تأكيد</button>';
      msg.parentNode.insertBefore(box, msg.nextSibling);
      const go = box.querySelector("#lkpwgo"), inp = box.querySelector("#lkpw");
      inp.focus();
      const run = async () => {
        const pw = inp.value;
        if (!pw) return;
        go.disabled = true;
        msg.style.color = "var(--ink2)";
        msg.textContent = "بنتأكد...";
        try {
          await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, pw));
          inp.value = "";
          done();
        } catch (e) {
          msg.style.color = "";
          msg.textContent = errTxt(e);
          go.disabled = false;
        }
      };
      go.onclick = run;
      inp.onkeydown = (e) => {
        if (e.key === "Enter") run();
      };
    } else if (prov.includes("google.com")) {
      msg.style.color = "var(--ink2)";
      msg.textContent = "اختار حساب جوجل بتاعك...";
      f.disabled = true;
      reauthenticateWithPopup(u, new GoogleAuthProvider()).then(done).catch((e) => {
        msg.style.color = "";
        msg.textContent = errTxt(e);
        f.disabled = false;
      });
    } else {
      msg.textContent = "مقدرناش نتأكد من الحساب ده. سجّل خروج وادخل تاني من الإعدادات.";
    }
  };
}
function lkShow() {
  const r = lkGet();
  if (!r) return;
  S.lkOn = true;
  if (app) {
    app.setAttribute("inert", "");
    app.setAttribute("aria-hidden", "true");
  }
  if (document.getElementById("lkov")) return;
  lkPad({ title: "فلوسي مقفول", sub: "اكتب الرمز عشان تفتح", len: r.n || 4, forgot: true, onPin: async (pin) => {
    if (Date.now() < S.lkUntil) return { msg: "استنى " + Math.ceil((S.lkUntil - Date.now()) / 1e3) + " ثانية وجرّب." };
    if (await lkCheck(pin)) {
      lkUnlock();
      return { done: true };
    }
    S.lkFail++;
    if (S.lkFail >= 5) {
      S.lkUntil = Date.now() + 3e4;
      S.lkFail = 0;
      return { msg: "محاولات كتير. استنى 30 ثانية." };
    }
    return { msg: "الرمز غلط." };
  } });
}
function lkAskNew(done) {
  lkPad({ title: "اختار رمز", sub: "4 أرقام", len: 4, cancel: true, onPin: async (p1) => {
    lkPad({ title: "اكتب الرمز تاني", sub: "للتأكيد", len: 4, cancel: true, onPin: async (p2) => {
      if (p2 !== p1) {
        setTimeout(() => lkAskNew(done), 700);
        return { msg: "الرمزين مش زي بعض." };
      }
      try {
        await lkSetPin(p1);
      } catch (e) {
        return { msg: "الجهاز مش بيدعم القفل." };
      }
      lkClose();
      S.lkPress = null;
      done();
      return { done: true };
    } });
    return { done: true };
  } });
}
function lkAskCur(title, done) {
  const r = lkGet();
  if (!r) return done();
  lkPad({ title, sub: "اكتب الرمز الحالي", len: r.n || 4, cancel: true, onPin: async (p) => {
    if (!await lkCheck(p)) return { msg: "الرمز غلط." };
    lkClose();
    S.lkPress = null;
    done();
    return { done: true };
  } });
}
function lockHtml() {
  if (!lkGet()) return '<section class="ps m"><p class="eyebrow">الأمان</p><h2>قفل التطبيق</h2><p class="sub" style="font-size:13px">رمز من 4 أرقام بيتطلب كل ما تفتح التطبيق. على الجهاز ده بس.</p><button class="btn" id="lkon" type="button">تفعيل القفل</button></section>';
  return '<section class="ps m"><p class="eyebrow">الأمان</p><h2>قفل التطبيق</h2><p class="sub" style="font-size:13px"><b class="ok">القفل شغّال ✓</b></p><div class="chips" style="margin-top:6px"><button class="btn sec" id="lkch" type="button">غيّر الرمز</button><button class="btn ghost" id="lkoff" type="button">إيقاف القفل</button></div></section>';
}
function bindLock() {
  const on = document.getElementById("lkon");
  if (on) on.onclick = () => lkAskNew(() => {
    toast("القفل اتفعّل ✓");
    render();
  });
  const ch = document.getElementById("lkch");
  if (ch) ch.onclick = () => lkAskCur("غيّر الرمز", () => lkAskNew(() => {
    toast("الرمز اتغيّر ✓");
    render();
  }));
  const off = document.getElementById("lkoff");
  if (off) off.onclick = () => lkAskCur("إيقاف القفل", () => {
    localStorage.removeItem(LK);
    toast("القفل اتقفل ✓");
    render();
  });
}
function micKill() {
  clearTimeout(S.recTO);
  clearTimeout(S.recWD);
  clearTimeout(S.recGo);
  S.recId++;
  const r = S.recog;
  S.recog = null;
  if (r) {
    r.onresult = r.onerror = r.onend = r.onstart = null;
    try {
      r.abort();
    } catch (e) {
    }
    try {
      r.stop();
    } catch (e) {
    }
    S.recEnd = Date.now();
  }
  micRec(false);
}
function micSay(t) {
  const el = $("#qmsg");
  if (el) el.textContent = t;
}
function micRec(on) {
  const b = $("#qmic");
  if (b) b.classList.toggle("rec", on);
}
const MICHINT = " تقدر تضغط على خانة الكتابة وتستخدم ميكروفون كيبورد موبايلك.";
function micToggle() {
  if (S.recGo) {
    clearTimeout(S.recGo);
    S.recGo = 0;
    micRec(false);
    micSay("");
    return;
  }
  if (S.recog) {
    const r = S.recog;
    try {
      r.stop();
    } catch (e) {
    }
    clearTimeout(S.recWD);
    S.recWD = setTimeout(() => {
      if (S.recog === r) micKill();
    }, 1500);
    micSay("بوقف...");
    return;
  }
  const wait = Math.max(300, 700 - (Date.now() - S.recEnd));
  micRec(true);
  micSay("ثواني...");
  S.recGo = setTimeout(() => {
    S.recGo = 0;
    micGo(["ar-EG", "ar-SA"], 0);
  }, wait);
}
function micGo(langs, tries) {
  let got = "", err = "", r;
  try {
    r = new SR();
  } catch (e) {
    micRec(false);
    micSay("الميكروفون مش متاح على الجهاز ده." + MICHINT);
    return;
  }
  S.recTxt = "";
  const my = ++S.recId;
  const live = () => S.recog === r && S.recId === my;
  S.recog = r;
  clearTimeout(S.recTO);
  S.recTO = setTimeout(() => {
    if (!live()) return;
    try {
      r.stop();
    } catch (e) {
    }
    clearTimeout(S.recWD);
    S.recWD = setTimeout(() => {
      if (live()) micKill();
    }, 1500);
  }, 15e3);
  r.lang = langs[0];
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 5;
  micRec(true);
  micSay("بسمعك... اتكلم دلوقتي (اضغط تاني للإيقاف)");
  clearTimeout(S.recWD);
  S.recWD = setTimeout(() => {
    if (live() && !got && !r._st) {
      micKill();
      micSay("المايك ما بدأش. جرّب تضغط تاني." + MICHINT);
    }
  }, 6e3);
  r.onstart = () => {
    r._st = 1;
  };
  r.onresult = (ev) => {
    if (!live()) return;
    let t = "";
    for (let k = 0; k < ev.results.length; k++) {
      let best = ev.results[k][0].transcript, bs = -1;
      if (ev.results[k].isFinal) for (let a = 0; a < ev.results[k].length; a++) {
        const tr = ev.results[k][a].transcript, p = parseQuick(tr);
        const sc = p && !p.err ? 2 + (p.cat !== "other" || p.kind === "i" ? 1 : 0) : 0;
        if (sc > bs) {
          bs = sc;
          best = tr;
        }
      }
      t += best + " ";
    }
    got = t.trim();
    S.recTxt = got;
    const q = $("#qin");
    if (q && got) {
      q.value = got;
      S.qForce = "";
      qPrev();
    }
    micSay(got ? "سمعت: «" + got + "». اضغط سجّل." : "بسمعك...");
  };
  r.onerror = (ev) => {
    if (live()) err = ev && ev.error || "x";
  };
  r.onend = () => {
    if (!live()) return;
    S.recog = null;
    clearTimeout(S.recTO);
    clearTimeout(S.recWD);
    S.recEnd = Date.now();
    micRec(false);
    if (got) return;
    if (err === "not-allowed" || err === "service-not-allowed") return micSay("المتصفح مش مدّي الميكروفون إذن. فعّله من إعدادات الموقع." + MICHINT);
    if (err === "aborted") return;
    if ((err === "language-not-supported" || err === "") && langs.length > 1) {
      micRec(true);
      S.recGo = setTimeout(() => {
        S.recGo = 0;
        micGo(langs.slice(1), tries);
      }, 600);
      return;
    }
    if ((err === "audio-capture" || err === "x") && tries < 1) {
      micRec(true);
      S.recGo = setTimeout(() => {
        S.recGo = 0;
        micGo(langs, tries + 1);
      }, 800);
      return;
    }
    if (err === "no-speech") return micSay("ما سمعتش صوت، قرّب من الميكروفون واضغط تاني.");
    if (err === "network") return micSay("خدمة الصوت محتاجة نت." + MICHINT);
    micSay("سمعت صوت بس ما قدرتش أحوّله لكلام (كود: " + (err || "مفيش") + ")." + MICHINT);
  };
  try {
    r.start();
  } catch (e) {
    S.recog = null;
    clearTimeout(S.recWD);
    micRec(false);
    micSay("الميكروفون مش متاح دلوقتي، جرّب تاني بعد ثانية." + MICHINT);
  }
}
function pushSection() {
  const on = !!myTok() && typeof Notification !== "undefined" && Notification.permission === "granted";
  return `<section><p class="eyebrow">تنبيهات على جهازك</p><h2>الإشعارات</h2>
  <p class="sub" style="font-size:13px">بتوصلك حتى لو التطبيق مقفول. على الآيفون لازم تضيف التطبيق للشاشة الرئيسية الأول.</p>
  <div class="row"><div><b>${on ? "شغالة على الجهاز ده" : "مقفولة"}</b></div><button class="btn ${on ? "ghost" : ""}" id="ptog" type="button">${on ? "اقفلها" : "فعّلها"}</button></div>
  <p class="sub" style="font-size:13px">أنواع الإشعارات ومواعيدها بتتحدد من الإدارة.</p>
  <p class="sub" style="font-size:13px">${esc(S.pushMsg)}</p>
  <button class="btn ghost" id="pdiagb" type="button">افحص الإشعارات</button>${S.pdiag.length ? '<ul class="sub" style="font-size:13px;line-height:1.9;padding-inline-start:18px">' + S.pdiag.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : ""}</section>`;
}
async function runPdiag() {
  const o = [];
  S.pdiag = ["بنفحص..."];
  render();
  try {
    o.push("إذن الإشعارات: " + (typeof Notification === "undefined" ? "مش مدعوم" : { granted: "مسموح ✓", denied: "مرفوض ✗", default: "لسه ما اتطلبش" }[Notification.permission] || Notification.permission));
    o.push("مفتوح كتطبيق من الشاشة الرئيسية: " + (window.matchMedia && matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "أيوه ✓" : "لأ (افتحه من أيقونة الشاشة الرئيسية)"));
    o.push("الموقع: " + location.host);
    let reg = null;
    try {
      reg = await navigator.serviceWorker.getRegistration();
    } catch (e) {
    }
    o.push("خدمة الخلفية: " + (reg && reg.active ? "شغالة ✓" : "مش شغالة ✗"));
    let sb = null;
    try {
      sb = reg && await reg.pushManager.getSubscription();
    } catch (e) {
    }
    o.push("اشتراك الجهاز: " + (sb ? "موجود ✓" : "مفيش ✗"));
    const t = myTok();
    o.push("توكن محفوظ على الجهاز: " + (t ? "أيوه ✓" : "لأ ✗"));
    if (S.user) {
      try {
        const sn = await getDoc(doc(S.db, "push", S.user.uid));
        const tk = sn.exists() && Array.isArray(sn.data().tokens) ? sn.data().tokens : [];
        o.push("الأجهزة المسجلة لحسابك: " + tk.length);
        o.push("الجهاز ده من ضمنها: " + (t && tk.includes(t) ? "أيوه ✓" : "لأ ✗ (فعّل الإشعارات من جديد)"));
      } catch (e) {
        o.push("معرفتش أقرا الأجهزة المسجلة.");
      }
    }
  } catch (e) {
    o.push("حصل خطأ في الفحص.");
  }
  S.pdiag = o;
  render();
}
function bindPush() {
  const pd = $("#pdiagb");
  if (pd) pd.onclick = runPdiag;
  const b = $("#ptog");
  if (b) b.onclick = () => {
    const on = !!myTok() && Notification.permission === "granted";
    if (on) pushOff();
    else pushOn();
  };
}
async function admLoad() {
  const grab = async (name, key) => {
    try {
      const sn = await getDocs(collection(S.db, name));
      S.admX[key] = sn.docs.map((x) => ({ id: x.id, ...x.data() }));
    } catch (e) {
    }
  };
  await Promise.all([grab("push", "push"), grab("bc", "bc"), grab("stats", "stats"), grab("feedback", "fb"), grab("admlog", "log"), grab("presence", "pres"), grab("banned", "banned"), grab("errlog", "err"), grab("life", "life"), grab("lifecodes", "codes"), grab("lifereq", "req")]);
  await loadVQ();
  await loadVRules(true);
}
const ADKEY = "fulusi.adm.v1";
async function checkAdmin() {
  loadVRules();
  if (!S.user || S.isAdm) return;
  if (S.admNo && S.now - S.admNo < 864e5) return;
  if (S.now - S.admChk < 6e4) return;
  S.admChk = S.now;
  try {
    const sn = await getDocs(collection(S.db, "subs"));
    if (sn.metadata.fromCache || S.isAdm) return;
    S.isAdm = true;
    S.admNo = 0;
    S.allSubs = sn.docs.map((x) => ({ id: x.id, ...x.data() }));
    await admLoad();
    render();
  } catch (e) {
    S.admNo = S.now;
    try {
      localStorage.setItem(ADKEY, JSON.stringify({ no: S.now }));
    } catch (x) {
    }
  }
}
const ERR_OPS = { commit: 1, promise: 1, migrate: 1, general: 1 };
const ERR_CODES = { "permission-denied": 1, "unavailable": 1, "not-found": 1, "unauthenticated": 1, "already-exists": 1, "resource-exhausted": 1, "failed-precondition": 1, "aborted": 1, "invalid-argument": 1, "deadline-exceeded": 1, "cancelled": 1, "internal": 1, "script-error": 1, "unknown": 1 };
function logErr(op, raw) {
  if (!S.user || S.errLogged >= 3) return;
  const o = ERR_OPS[op] ? op : "general";
  let c = String(raw && raw.code || "").replace(/^[a-z-]+\//, "");
  if (!c) c = /script error/i.test(String(raw && raw.message || raw || "")) ? "script-error" : "unknown";
  if (!ERR_CODES[c]) c = "unknown";
  S.errLogged++;
  try {
    setDoc(doc(collection(S.db, "errlog")), { by: S.user.uid, msg: o + ":" + c, at: serverTimestamp() }).catch(() => {
    });
  } catch (e) {
  }
}
async function save(next) {
  S.store = next;
  if (S.aw === "main") S.mainStore = next;
  else {
    const w = S.wl.x.find((y) => y.id === S.aw);
    if (w) w.d = next;
  }
  return commit([S.aw === "main" ? "main" : "w:" + S.aw]);
}
function buildUpd(kinds) {
  const u = {};
  for (const k of kinds) {
    if (k === "main") {
      Object.assign(u, S.mainStore);
      if (S.emig) {
        delete u.e;
        u["msum.main"] = msumOf(S.mainStore.e);
      }
    } else if (k === "meta") u.wn = S.wl.n;
    else if (k.startsWith("w:")) {
      const w = S.wl.x.find((y) => y.id === k.slice(2));
      if (w) u["wx." + w.id] = { n: w.n, d: w.d, o: w.o };
    } else if (k.startsWith("x:")) u["wx." + k.slice(2)] = deleteField();
  }
  if (S.wlegacy) {
    u.ws = deleteField();
    S.wl.x.forEach((w) => {
      u["wx." + w.id] = { n: w.n, d: w.d, o: w.o };
    });
  }
  return u;
}
async function commit(kinds) {
  cacheLocal();
  render();
  if (!S.user) return true;
  if (S.emig && !S.entsReady && (kinds || ["main"]).includes("main")) {
    S.syncState = "بنحمّل حركاتك... جرب تاني بعد ثواني";
    paintStatus();
    return false;
  }
  const upd = buildUpd(kinds || ["main"]);
  S.syncState = offNow() ? "أوفلاين: اتحفظ على جهازك وهيتزامن لما النت يرجع" : "جاري الحفظ...";
  paintStatus();
  const ref = doc(S.db, "users", S.user.uid);
  let ok = false;
  try {
    try {
      if (!S.srvSeen || Date.now() - S.srvAt > 12e4) {
        const sn = await getDocFromServer(ref);
        const rev = sn.exists() ? +sn.data().updatedAt || 0 : 0;
        S.srvAt = Date.now();
        if (rev > S.srvRev) {
          S.srvRev = rev;
          S.srvSeen = true;
          loadRoot(sn.data());
          cacheLocal();
          S.loaded = true;
          S.syncState = "متزامن ✓";
          paintStatus();
          render();
          toast("لقينا بيانات أحدث محفوظة من جهاز تاني — حدثنا الصفحة. راجعها ولو عايز تسجل حاجة اكتبها تاني.");
          syncShares();
          return false;
        }
      }
    } catch (e) {
    }
    const ts = Date.now();
    if (S.emig && (kinds || ["main"]).includes("main")) await writeEntryDiff();
    try {
      await updateDoc(ref, { ...upd, updatedAt: ts });
    } catch (e) {
      if (e && (e.code === "not-found" || e.code === "permission-denied")) await setDoc(ref, { ...rootRaw(), updatedAt: ts });
      else throw e;
    }
    S.srvRev = ts;
    S.srvSeen = true;
    S.srvAt = Date.now();
    S.wlegacy = false;
    S.syncState = "تم الحفظ ومتزامن ✓";
    ok = true;
  } catch (e) {
    S.syncState = "مش متزامن لسه (هيتحفظ لما الإنترنت يرجع)";
    if (!offNow() && e && e.code !== "unavailable") logErr("commit", e);
  }
  paintStatus();
  syncShares();
  return ok;
}
function paintStatus() {
  const el = $("#status");
  if (el) el.textContent = S.syncState;
}
function stats(m) {
  const mine = S.store.e.filter((x) => x.m === m);
  const extra = mine.filter((x) => x.k === "i").reduce((s, x) => s + x.a, 0);
  const outs = mine.filter((x) => x.k === "o");
  const incBase = (mm) => S.store.sal && S.store.sal.sm && mm >= S.store.sal.sm ? 0 : S.store.inc;
  const total = incBase(m) + extra;
  const sv = outs.filter((x) => x.c === "save").reduce((s, x) => s + x.a, 0);
  const spent = outs.filter((x) => x.c !== "save").reduce((s, x) => s + x.a, 0);
  const bucket = (b) => outs.filter((x) => bOf(x.c) === b).reduce((s, x) => s + x.a, 0);
  const byCat = (c) => outs.filter((x) => x.c === c).reduce((t, x) => t + x.a, 0);
  const rp = S.store.ro === false ? [] : [...new Set(S.store.e.map((x) => x.m))].filter((k) => k < m).sort().map((k) => {
    const mi = S.store.e.filter((x) => x.m === k), ex = mi.filter((x) => x.k === "i").reduce((t, x) => t + x.a, 0), o2 = mi.filter((x) => x.k === "o"), sp2 = o2.filter((x) => x.c !== "save").reduce((t, x) => t + x.a, 0), sv2 = o2.filter((x) => x.c === "save").reduce((t, x) => t + x.a, 0);
    return { k, inc: incBase(k) + ex, sp: sp2, sv: sv2, net: incBase(k) + ex - sp2 - sv2 };
  });
  const open = rp.reduce((t, p) => t + p.net, 0);
  return { mine, outs, total, sv, spent, open, rp, left: total + open - spent - sv, bucket, byCat };
}
function reservedSplit() {
  const s = stats(S.THIS), t = S.now.getDate();
  let fx = 0, sv = 0;
  S.store.rc.forEach((x) => {
    if (!(x.sm && x.sm > S.THIS) && x.d > t && !s.mine.some((e) => e.r === x.i)) fx += x.a;
  });
  S.store.gm.map((g) => ({ g, ...gmInfo(g) })).forEach((x) => {
    if (!x.over && !x.paid) fx += +x.g.a || 0;
  });
  S.store.db.forEach((x) => {
    if (x.w === "me" && x.mo > 0 && debtRem(x) > 0 && !x.py.some((p) => p.m === S.THIS)) fx += Math.min(x.mo, debtRem(x));
  });
  S.store.gl.forEach((g, ix) => {
    if (!g.d || !(g.t > 0)) return;
    const done = s.mine.filter((x) => x.k === "o" && x.c === "save" && (x.g === g.i || !x.g && ix === 0)).reduce((q, x) => q + x.a, 0), rem = g.t - goalSaved(g, ix);
    if (rem <= 0) return;
    const ml = (+g.d.slice(0, 4) - +S.THIS.slice(0, 4)) * 12 + (+g.d.slice(5) - +S.THIS.slice(5));
    if (ml < 0) return;
    sv += Math.max(0, Math.ceil((rem + done) / (ml + 1)) - done);
  });
  return { fx, sv };
}
function reservedNow() {
  const r = reservedSplit();
  return r.fx + r.sv;
}
const FTYPE = { bank: "بنك", cash: "كاش", wallet: "محفظة موبايل", other: "تانية" };
function srcBal(id) {
  const f = S.store.fa.find((y) => y.i === id);
  if (!f) return 0;
  let v = (+f.b || 0) + (+f.adj || 0);
  S.store.e.forEach((x) => {
    if (x.fa === id) v += x.k === "i" ? x.a : -x.a;
  });
  S.store.tf.forEach((x) => {
    if (x.t === id) v += x.a;
    if (x.f === id) v -= x.a;
  });
  return v;
}
const srcTotal = () => S.store.fa.reduce((t, f) => t + srcBal(f.i), 0);
const allSave = () => S.store.e.filter((x) => x.k === "o" && x.c === "save").reduce((t, x) => t + x.a, 0);
const srcGrand = () => stats(S.THIS).left + allSave();
function ensureSrcInit() {
  if (!S.srvSeen) return;
  if (S.store.fi) return;
  if (!(S.store.fa.length === 1 && S.store.fa[0].t === "cash" && !+S.store.fa[0].b)) return;
  const att = S.store.e.filter((x) => x.fa && x.m === S.THIS).reduce((t, x) => t + (x.k === "i" ? x.a : -x.a), 0);
  const g = srcGrand() - att;
  if (!g) return;
  save({ ...S.store, fa: [{ ...S.store.fa[0], b: Math.round(g * 100) / 100 }], fi: 1 });
}
const fmtS = (n) => fmt(n);
const nid = (arr) => arr.reduce((m, x) => Math.max(m, x.i), 0) + 1;
const defSrc = () => S.store.fa.some((f) => f.i === (S.store.fl || 0)) ? S.store.fl : S.store.fa[0] ? S.store.fa[0].i : 0;
const srcGuess = (n) => /فودافون|اتصالات|اورنج|انستا|وي باي|محفظة|wallet|vodafone|orange|etisalat|instapay|we pay/i.test(n) ? "wallet" : /كاش|نقد|cash/i.test(n) ? "cash" : "bank";
const srcPick = (sel, attr, ctx) => `<div class="chips">${S.store.fa.map((f) => `<button type="button" class="chip ${f.i === sel ? "on" : ""}" ${attr}="${f.i}">${esc(f.n)} · ${fmtS(srcBal(f.i))}</button>`).join("")}${S.store.fa.length < 8 && S.qsAdd !== ctx ? `<button type="button" class="chip qsc" data-qsadd="${ctx}">＋ ضيف مصدر</button>` : ""}</div>${S.qsAdd === ctx ? `<div class="qsbox"><input id="qsn" type="text" maxlength="20" placeholder="اسم المصدر (مثلاً: CIB، كاش، فودافون كاش)" autocomplete="off"><input id="qsb" type="text" inputmode="decimal" placeholder="الرصيد الحالي (اختياري)" autocomplete="off"><div class="srow2"><button class="btn sec" id="qsok" type="button">إضافة المصدر</button><button class="btn ghost" id="qsno" type="button">إلغاء</button></div></div>` : ""}`;
const srcWarn = (id, amt) => {
  if (!id || !(amt > 0)) return "";
  const f = S.store.fa.find((y) => y.i === id);
  if (!f) return "";
  const b = srcBal(id);
  if (b >= amt) return "";
  return `<p class="srcwarn">⚠️ رصيد «${esc(f.n)}» ${fmtS(b)} وأقل من ${fmt(amt)}. تقدر تكمّل والرصيد هيبقى ${fmtS(b - amt)}، أو اختار مصدر تاني.</p>`;
};
function qsCreate() {
  const n = ($("#qsn").value || "").replace(/[<>&"'`]/g, "").trim().slice(0, 20);
  if (!n) {
    $("#qsn").focus();
    return 0;
  }
  const bv = parseFloat(String(digits($("#qsb").value || "")).replace(/[^0-9.\-]/g, ""));
  const id = nid(S.store.fa);
  return { i: id, n, t: srcGuess(n), b: Number.isFinite(bv) ? Math.round(bv * 100) / 100 : 0 };
}
const goalNote = (g, sv) => {
  const rem = g.t - sv;
  if (rem <= 0) return "الهدف اتحقق ✓";
  if (!g.d) return "باقي " + fmt(rem);
  const ml = (+g.d.slice(0, 4) - +S.THIS.slice(0, 4)) * 12 + (+g.d.slice(5) - +S.THIS.slice(5));
  return ml < 0 ? "باقي " + fmt(rem) + " · الميعاد (" + mname(g.d) + ") عدّى" : "باقي " + fmt(rem) + " · لحد " + mname(g.d) + " محتاج تحوّش " + fmt(Math.ceil(rem / Math.max(1, ml))) + " في الشهر";
};
const goalSaved = (g, idx) => S.store.e.filter((x) => x.k === "o" && x.c === "save" && (x.g === g.i || !x.g && idx === 0)).reduce((t, x) => t + x.a, 0);
const goalBox = (g, ix) => {
  const sv = goalSaved(g, ix), p = Math.min(100, sv / g.t * 100), ed = S.goalEd === g.i;
  return `<div class="hb"><div class="t"><span>${esc(g.n)}</span><b>${fmt(sv)} / ${fmt(g.t)} (${Math.round(p)}٪)</b></div><div class="b"><i style="width:${Math.max(2, p)}%"></i></div><small class="sub">${goalNote(g, sv)}</small>${ed ? `<div class="gedit">${FXH("تعديل الهدف")}<label for="ge_n">اسم الهدف</label><input id="ge_n" type="text" maxlength="40" value="${esc(g.n)}"><label for="ge_t">المبلغ المطلوب (جنيه)</label><input id="ge_t" type="text" inputmode="decimal" value="${g.t}"><label for="ge_d">عايز تخلصه في شهر؟ (اختياري)</label><input id="ge_d" type="month" min="${S.THIS}" value="${g.d || ""}"><div class="srow2"><button class="btn" id="ge_sv" type="button">حفظ التعديل</button><button class="btn ghost" id="ge_cx" type="button">إلغاء</button></div><p class="msg">${esc(S.goalErr)}</p></div>` : `<div class="srow2"><button class="btn sec" data-gedit="${g.i}" type="button">تعديل</button><button class="btn ghost" data-gdel="${g.i}" type="button">حذف</button></div>`}</div>`;
};
function bindGoalBox() {
  document.querySelectorAll("[data-gedit]").forEach((b) => b.onclick = () => {
    S.goalEd = +b.dataset.gedit;
    S.goalErr = "";
    render();
  });
  document.querySelectorAll("[data-gdel]").forEach((b) => b.onclick = () => {
    if (!confirm("تحذف الهدف ده؟ الادخار المسجل مش هيتمسح.")) return;
    S.goalEd = null;
    save({ ...S.store, gl: S.store.gl.filter((g) => g.i !== +b.dataset.gdel) });
    toast("اتحذف الهدف");
  });
  if ($("#ge_cx")) $("#ge_cx").onclick = () => {
    S.goalEd = null;
    S.goalErr = "";
    render();
  };
  if ($("#ge_sv")) $("#ge_sv").onclick = () => {
    const g = S.store.gl.find((x) => x.i === S.goalEd);
    if (!g) {
      S.goalEd = null;
      return render();
    }
    const n = $("#ge_n").value.trim().slice(0, 40), t = num($("#ge_t").value), gd = $("#ge_d").value;
    if (!n) {
      S.goalErr = "اكتب اسم للهدف.";
      return render();
    }
    if (!t) {
      S.goalErr = "اكتب مبلغ صحيح.";
      return render();
    }
    if (gd && (!/^\d{4}-\d{2}$/.test(gd) || gd < S.THIS)) {
      S.goalErr = "اختار شهر من الشهر ده أو بعده.";
      return render();
    }
    const ng = { ...g, n, t };
    if (gd) ng.d = gd;
    else delete ng.d;
    S.goalEd = null;
    S.goalErr = "";
    save({ ...S.store, gl: S.store.gl.map((x) => x.i === g.i ? ng : x) });
    toast("اتعدل الهدف ✓");
  };
}
function budgetRows(m) {
  const s = stats(m);
  return Object.keys(S.store.bg).map((c) => ({ c, l: catLabel(c), lim: S.store.bg[c], used: s.byCat(c) })).map((r) => ({ ...r, pct: r.used / r.lim * 100 })).sort((a, b) => b.pct - a.pct);
}
const subById = (id) => {
  for (const c of Object.keys(PRESETS)) {
    const b = subList(c).find((x) => x.i === +id);
    if (b) return b;
  }
  return (S.store.sc || []).find((x) => x.i === +id) || null;
};
const subUsage = (m) => {
  const o = {};
  S.store.e.forEach((x) => {
    if (x.m === m && x.k === "o" && x.s) o[x.s] = (o[x.s] || 0) + x.a;
  });
  return o;
};
const subBudgetNote = (sid, add) => {
  const lim = S.store.sbg && S.store.sbg[sid];
  if (!lim) return "";
  const b = subById(sid);
  const used = (subUsage(S.THIS)[sid] || 0) + (+add || 0);
  const pct = used / lim * 100;
  const nm = b ? b.l : "فرع";
  return pct >= 100 ? " · عديت حد فرع " + nm + " (" + fmt(used) + " من " + fmt(lim) + ")" : pct >= 80 ? " · قربت من حد فرع " + nm + " (" + Math.round(pct) + "٪)" : "";
};
const budgetNote = (c, add) => {
  const r0 = budgetRows(S.THIS).find((x) => x.c === c);
  if (!r0) return "";
  const r = { ...r0, used: r0.used + (+add || 0) };
  r.pct = r.used / r.lim * 100;
  return r.pct >= 100 ? " · عديت ميزانية " + r.l + " (" + fmt(r.used) + " من " + fmt(r.lim) + ")" : r.pct >= 80 ? " · قربت من ميزانية " + r.l + " (" + Math.round(r.pct) + "٪)" : "";
};
function applyRecurring() {
  refreshClock();
  const dim = new Date(S.now.getFullYear(), S.now.getMonth() + 1, 0).getDate();
  const add = [];
  for (const r of S.store.rc) {
    if (r.sm && r.sm > S.THIS) continue;
    if (S.now.getDate() < Math.min(r.d, dim)) continue;
    if (S.store.e.some((x) => x.r === r.i && x.m === S.THIS)) continue;
    add.push({ i: S.store.nx + add.length, m: S.THIS, d: Math.min(r.d, dim), k: "o", c: r.c, a: r.a, n: r.n || "متكرر", r: r.i });
  }
  if (add.length) save({ ...S.store, e: [...S.store.e, ...add], nx: S.store.nx + add.length });
}
function warmCache() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.ready.then((reg) => {
    const urls = [.../* @__PURE__ */ new Set([...performance.getEntriesByType("resource").map((x) => x.name), location.href.split("#")[0], new URL("index.html", location.href).href, new URL("manifest.webmanifest", location.href).href])].filter((x) => /^https:/.test(x) && !/firestore|googleapis\.com\/(identitytoolkit|v1)|securetoken|firebaseinstallations|fcm/.test(x));
    const w = reg.active || navigator.serviceWorker.controller;
    if (w) w.postMessage({ t: "warm", urls });
  }).catch(() => {
  });
}
const offNow = () => navigator.onLine === false;
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || (/^cx/.test(n) ? IC.tag : IC.other)}</svg>`;
function toast(t) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = t;
  el.className = "toast show";
  clearTimeout(S.toastT);
  S.toastT = setTimeout(() => {
    el.className = "toast";
  }, 3200);
}
function applyTheme() {
  const t = S.store.th || "auto";
  try {
    localStorage.setItem("fulusi.th", t);
  } catch (e) {
  }
  document.documentElement.setAttribute("data-theme", t);
}
const ARD = "٠١٢٣٤٥٦٧٨٩";
const toArD = (v) => String(v).replace(/[0-9]/g, (d) => ARD[+d]);
function applyDigits() {
  if ((S.store && S.store.num || "en") !== "ar") return;
  if (S.digBusy) return;
  S.digBusy = true;
  try {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    const ns = [];
    let n;
    while (n = w.nextNode()) ns.push(n);
    for (const t of ns) {
      const p = t.parentNode;
      if (!p) continue;
      const tg = p.nodeName;
      if (tg === "SCRIPT" || tg === "STYLE" || tg === "TEXTAREA" || tg === "INPUT") continue;
      if (p.closest && p.closest("[dir=ltr]")) continue;
      if (/[0-9]/.test(t.nodeValue)) t.nodeValue = toArD(t.nodeValue);
    }
    document.querySelectorAll("input[placeholder],textarea[placeholder]").forEach((el) => {
      const ph = el.getAttribute("placeholder");
      if (ph && /[0-9]/.test(ph)) el.setAttribute("placeholder", toArD(ph));
    });
  } catch (e) {
  }
  S.digBusy = false;
}
function openSheet() {
  S.qsAdd = null;
  try {
    const v = localStorage.getItem("fulusi.lc");
    if (CATS.some((c) => c.v === v)) S.lc = v;
  } catch (e) {
  }
  S.sh = { pick: true, kind: "o", auto: true, cat: S.lc, goal: 0, date: ymd$1(/* @__PURE__ */ new Date()), amt: "", note: "", sub: 0, adding: false, nl: "", ng: "" };
  drawSheet();
  setTimeout(() => {
    const a = $("#samt");
    if (a) a.focus();
  }, 60);
}
function closeSheet() {
  S.sh = null;
  drawSheet();
  try {
    const b = $("#qsms");
    if (b) {
      b.classList.remove("on");
      b.setAttribute("aria-pressed", "false");
    }
  } catch (e) {
  }
}
const FEATURES = { sms_paste: { on: true } };
const smsOn = () => !!(FEATURES.sms_paste && FEATURES.sms_paste.on);
function smsGate() {
  const f = FEATURES.sms_paste;
  if (!f || false) return { ok: false, why: "الميزة مقفولة." };
  return { ok: true };
}
function smsCount() {
  try {
    const m = ymd$1(/* @__PURE__ */ new Date()).slice(0, 7);
    const o = JSON.parse(localStorage.getItem("fulusi.smsn") || "{}");
    localStorage.setItem("fulusi.smsn", JSON.stringify({ m, n: (o.m === m ? o.n || 0 : 0) + 1 }));
  } catch (e) {
  }
}
const SMS_BR = [["food", "carrefour|كارفور|spinneys|سبينيس|metro|مترو ماركت|seoudi|سعودي|خير زمان|kheir zaman|hyper|هايبر|talabat|طلبات|breadfast|بريد فاست|mcdonald|ماك|kfc|كنتاكي|elmenus|المنيو|starbucks|ستاربكس|cilantro|سيلانترو|costa|كوستا|dunkin|pizza|بيتزا|restaurant|مطعم|cafe|كافيه|bim|بيم|oscar|اوسكار|gourmet|جورميه"], ["move", "uber|اوبر|careem|كريم|swvl|سويفل|indrive|inDrive|total|توتال|mobil|موبيل|wataniya|وطنيه|chillout|شيل اوت|cooperation|تعاون|ola|bus|petrol|بنزين|gas station|محطه"], ["bills", "vodafone|فودافون|orange|اورنج|etisalat|اتصالات|telecom|المصريه للاتصالات|we |electric|كهرباء|gas|غاز|water|مياه|fawry|فوري|internet|انترنت"], ["fun", "netflix|نتفليكس|shahid|شاهد|spotify|سبوتيفاي|cinema|سينما|vox|فوكس|playstation|steam|anghami|انغامي|youtube"], ["pers", "pharmacy|صيدليه|seif|سيف|el ezaby|العزبي|ezaby|hospital|مستشفي|clinic|عياده|lab|معمل|zara|زارا|h&m|defacto|ديفاكتو|lc waikiki|nike|adidas|gym|جيم"], ["study", "course|كورس|udemy|school|مدرسه|university|جامعه|book|كتب"]];
function smsCat(m) {
  const t = String(m || "").toLowerCase().replace(/[إأآ]/g, "ا");
  if (!t) return "";
  for (const [c, re] of SMS_BR) if (new RegExp("(^|[^a-z])(" + re.toLowerCase() + ")", "i").test(t)) return c;
  return "";
}
function smsHtml() {
  if (!smsOn() || !S.sh || S.sh.wg) return "";
  const ban = S.sh.sms ? `<div class="qpv" style="margin:6px 0"><b>جاية من رسالة البنك.</b> راجع البيانات وأكّد قبل التسجيل. النوع والفئة مقترحين وتقدر تعدّلهم.${(S.sh.smsw || []).map((w) => "<br>• " + esc(w)).join("")}</div>` : "";
  if (!S.sh.smsbox) return ban + `<div class="chips" style="margin:0 0 6px"><button type="button" class="chip" id="ssms">الصق رسالة البنك</button></div>`;
  return `<div class="subadd" id="smsbox"><label for="smsta" class="sub" style="font-size:13px">الصق رسالة البنك أو المحفظة هنا</label><textarea id="smsta" dir="auto" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" style="font:15px/22px inherit;font-family:inherit;direction:rtl;text-align:right" placeholder="مثال: تم خصم 250 جنيه من بطاقتك لدى كارفور بتاريخ 04/12/2026">${esc(S.sh.smst || "")}</textarea><div class="srow2"><button class="btn" id="smsgo" type="button">فهّم الرسالة</button><button class="btn ghost" id="smsx" type="button">إلغاء</button></div><p class="msg bad" id="smsmsg" role="status"></p></div>`;
}
function smsWire() {
  const b0 = $("#ssms");
  if (b0) b0.onclick = () => {
    const g = smsGate();
    if (!g.ok) {
      $("#smsg2").textContent = g.why;
      return;
    }
    keepSheet();
    S.sh.smsbox = true;
    drawSheet();
    setTimeout(() => {
      const t = $("#smsta");
      if (t) t.focus();
    }, 60);
  };
  const x = $("#smsx");
  if (x) x.onclick = () => {
    keepSheet();
    S.sh.smsbox = false;
    S.sh.smst = "";
    drawSheet();
  };
  const go = $("#smsgo");
  if (!go) return;
  go.onclick = () => {
    const ta = $("#smsta"), msg = $("#smsmsg");
    const txt = ta.value;
    S.sh.smst = txt;
    const g = smsGate();
    if (!g.ok) {
      msg.textContent = g.why;
      return;
    }
    const r = parseBankSms(txt);
    if (!r.ok) {
      msg.textContent = r.why === "own" ? "دي شكلها تحويل بين حساباتك، مش مصروف ولا دخل، فمسجلتهاش. " : r.why === "cur" ? "مقدرتش أفهم الرسالة (العملة مش جنيه). ممكن تسجّلها بإيدك. " : "مقدرتش أفهم الرسالة. ممكن تسجّلها بإيدك. ";
      const bt = document.createElement("button");
      bt.type = "button";
      bt.className = "chip";
      bt.textContent = "سجّل يدوي";
      bt.onclick = () => {
        keepSheet();
        S.sh.smsbox = false;
        S.sh.smst = "";
        drawSheet();
      };
      msg.appendChild(bt);
      return;
    }
    keepSheet();
    smsCount();
    let note = r.merchant || (r.transfer ? r.kind === "i" ? "تحويل وارد" : "تحويل" : "");
    note = note.slice(0, 30);
    let cat = "other";
    if (r.kind === "o" && !r.transfer) {
      cat = smsCat(r.merchant) || guessCat(r.merchant) || "other";
    }
    S.sh.kind = r.kind;
    S.sh.amt = String(r.amt);
    S.sh.note = note;
    S.sh.cat = cat;
    S.sh.auto = true;
    S.sh.sub = 0;
    if (r.date) S.sh.date = r.date;
    S.sh.smsbox = false;
    S.sh.smst = "";
    S.sh.sms = true;
    S.sh.smsw = [];
    if (!r.date) S.sh.smsw.push("الرسالة مفيهاش تاريخ، فحطيت تاريخ النهارده. راجعه.");
    if (r.transfer) S.sh.smsw.push("ده تحويل، واتسجل " + (r.kind === "i" ? "دخل" : "مصروف") + " كاقتراح. لو التحويل بين حساباتك إنت، متسجلهوش.");
    ta.value = "";
    drawSheet();
  };
}
function keepSheet() {
  if (!S.sh) return;
  const a = $("#samt"), n = $("#snote"), dt = $("#sdate");
  if (a) S.sh.amt = a.value;
  if (n) S.sh.note = n.value;
  if (dt) {
    const v = dpld(dt.value);
    if (v) S.sh.date = v;
  }
}
const dOff = (k) => ymd$1(new Date((/* @__PURE__ */ new Date()).getFullYear(), (/* @__PURE__ */ new Date()).getMonth(), (/* @__PURE__ */ new Date()).getDate() - k));
const dfld = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : "";
const dpld = (txt) => {
  const m = String(txt || "").trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (!m) return null;
  const y0 = +m[3], y = y0 < 100 ? 2e3 + y0 : y0, mo = +m[2], d = +m[1];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0");
};
function incHtml() {
  const chips = (S.store.ic || []).map((i) => `<button type="button" class="chip ${S.sh.isrc === i.v ? "on" : ""}" data-isrc="${i.v}">${esc(i.l)}</button>`).join("");
  const box = S.sh.addi ? `<div class="subadd"><input id="inn" type="text" maxlength="20" autocomplete="off" placeholder="اسم المصدر (مثلا: حوافز)" value="${esc(S.sh.inn || "")}"><div class="srow2"><button class="btn" id="iadd" type="button">أضف المصدر</button><button class="btn ghost" id="icx" type="button">إلغاء</button></div></div>` : "";
  return `<div class="subhead"><b>مصدر الدخل</b><small>اختياري</small></div><div class="chips">${chips}<button type="button" class="chip" id="newinc">+ مصدر جديد</button></div>${box}`;
}
function addIncSrc(name) {
  const l = String(name || "").replace(/[<>&"'`]/g, "").trim().slice(0, 20);
  if (!l) return { ok: false, err: "اكتب اسم المصدر." };
  if ((S.store.ic || []).some((i) => i.l === l)) return { ok: false, err: "المصدر ده موجود." };
  if ((S.store.ic || []).length >= 30) return { ok: false, err: "وصلت الحد الأقصى." };
  const v = "ix" + ((S.store.ic || []).reduce((m, c) => Math.max(m, +c.v.slice(2) || 0), 0) + 1);
  return { ok: true, v, next: { ...S.store, ic: [...S.store.ic || [], { v, l }] } };
}
function addCustomCat(name, b) {
  const l = String(name || "").replace(/[<>&"'`]/g, "").trim().slice(0, 20);
  if (!l) return { ok: false, err: "اكتب اسم التصنيف." };
  if (CATS.some((c) => c.l === l)) return { ok: false, err: "التصنيف ده موجود." };
  if ((S.store.cc || []).length >= 30) return { ok: false, err: "وصلت الحد الأقصى للتصنيفات." };
  const v = "cx" + ((S.store.cc || []).reduce((m, c) => Math.max(m, +c.v.slice(2) || 0), 0) + 1), bb = b === "need" ? "need" : "want";
  return { ok: true, v, next: { ...S.store, cc: [...S.store.cc || [], { v, l, b: bb }] } };
}
function mdHtml() {
  const cats = CATS.map((c) => `<button type="button" class="mdcat ${c.v === S.sh.cat ? "on" : ""}" data-sc="${c.v}">${ic(c.v)}<span>${esc(c.l)}</span></button>`).join("") + '<button type="button" class="mdcat" id="newcat">' + ic("plus") + "<span>تصنيف جديد</span></button>";
  let det = "";
  if (S.sh.cat === "save") det = '<div class="mdhint">ادخار بدون فروع. اختار الهدف تحت.</div>';
  else {
    const bs = subList(S.sh.cat);
    det = `<div class="subhead"><b>${esc(catLabel(S.sh.cat))}</b><small>فرع (اختياري)</small></div><div class="mdb">` + bs.map((b) => `<button type="button" class="sbtn ${b.i === S.sh.sub ? "on" : ""}" data-sub="${b.i}">${ic(b.g || S.sh.cat)}<span>${esc(b.l)}</span></button>`).join("") + `<button type="button" class="sbtn snew" id="snew">${ic("plus")}<span>فرع جديد</span></button></div>`;
  }
  const add = S.sh.adding && S.sh.cat !== "save" ? `<div class="subadd"><input id="snl" type="text" maxlength="20" autocomplete="off" placeholder="اسم الفرع (مثلا: إنترنت)" value="${esc(S.sh.nl)}"><div class="chips">${SUBIC.map((g) => `<button type="button" class="chip sic ${S.sh.ng === g ? "on" : ""}" data-sg="${g}" aria-label="${g}">${ic(g)}</button>`).join("")}</div><div class="srow2"><button class="btn" id="sadd" type="button">أضف الفرع</button><button class="btn ghost" id="sacx" type="button">إلغاء</button></div></div>` : "";
  const addc = S.sh.addc ? `<div class="subadd"><input id="cnn" type="text" maxlength="20" autocomplete="off" placeholder="اسم التصنيف (مثلا: حوافز)" value="${esc(S.sh.cn || "")}"><div class="chips"><button type="button" class="chip ${S.sh.cb === "need" ? "on" : ""}" data-cbk="need">ضرورة</button><button type="button" class="chip ${S.sh.cb !== "need" ? "on" : ""}" data-cbk="want">رغبة</button></div><div class="srow2"><button class="btn" id="cadd" type="button">أضف التصنيف</button><button class="btn ghost" id="ccx" type="button">إلغاء</button></div></div>` : "";
  return `<div class="md"><div class="mdc">${cats}</div>${det}</div>${add}${addc}`;
}
function drawSheet() {
  drawSheet0();
  syncLayers();
}
const firebaseConfig = {
  apiKey: "AIzaSyApIW9dDX5_Udn39E0OvF5CCzUicT4dUtI",
  authDomain: /\.vercel\.app$/.test(location.hostname) ? location.host : "fulusi-bassam.firebaseapp.com",
  projectId: "fulusi-bassam",
  storageBucket: "fulusi-bassam.firebasestorage.app",
  messagingSenderId: "642713955010",
  appId: "1:642713955010:web:0f32e5e657f0844a25e95b"
};
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const CATS = [
  { v: "food", l: "أكل وشرب", b: "need" },
  { v: "move", l: "مواصلات", b: "need" },
  { v: "bills", l: "فواتير واشتراكات", b: "need" },
  { v: "study", l: "تعليم وكورسات", b: "need" },
  { v: "home", l: "مصاريف المنزل", b: "need" },
  { v: "pers", l: "مصاريف شخصية", b: "want" },
  { v: "fun", l: "ترفيه", b: "want" },
  { v: "other", l: "أخرى", b: "want" },
  { v: "save", l: "ادخار", b: "save" },
  { v: "jam", l: "جمعيات", b: "need" }
];
const N0 = CATS.length;
const syncCats = () => {
  CATS.length = N0;
  (S.store && S.store.cc || []).forEach((c) => CATS.push({ v: c.v, l: c.l, b: c.b }));
};
const SUBIC = ["wifi", "phone", "book", "car", "cup", "home", "bolt", "star", "drop", "flame", "bag", "heart", "film", "gift", "wrench", "tag"];
const PRESETS = {
  food: [["cup", "قهوة وكافيهات"], ["food", "مطاعم"], ["bag", "سوبر ماركت"], ["drop", "مشروبات"], ["gift", "حلويات"]],
  move: [["car", "بنزين"], ["car", "أوبر / تاكسي"], ["car", "مترو / ميكروباص"], ["wrench", "صيانة عربية"], ["tag", "جراج / رسوم"]],
  bills: [["wifi", "إنترنت"], ["bolt", "كهربا"], ["drop", "مياه"], ["flame", "غاز"], ["phone", "موبايل"], ["phone", "خط أرضي"], ["star", "اشتراكات"]],
  study: [["book", "كورسات"], ["book", "كتب"], ["tag", "مصاريف دراسة"], ["star", "دروس"]],
  home: [["home", "إيجار"], ["bag", "احتياجات البيت"], ["wrench", "صيانة"], ["tag", "أدوات منزلية"]],
  pers: [["tag", "ملابس"], ["heart", "صحة"], ["star", "عناية شخصية"], ["gift", "هدايا"]],
  fun: [["film", "سينما"], ["star", "خروجات"], ["film", "ألعاب"], ["tag", "رحلات"]],
  other: [["tag", "متفرقات"], ["heart", "صدقة"], ["gift", "مناسبات"]]
};
const subList = (c) => (PRESETS[c] || []).map((p, k) => ({ i: 1e5 + CATS.findIndex((x) => x.v === c) * 100 + k, c, l: p[1], g: p[0] })).concat((S.store && S.store.sc ? S.store.sc : []).filter((b) => b.c === c));
const subOf = (x) => x && x.s ? subList(x.c).find((b) => b.i === x.s) || null : null;
const rowIc = (x) => {
  if (x.k === "i") return "in";
  const b = subOf(x);
  return b && b.g ? b.g : x.c;
};
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");
const bOf = (c) => S.store && S.store.bk && S.store.bk[c] || (CATS.find((x) => x.v === c) || {}).b;
const incSrc = (x) => (S.store && S.store.ic || []).find((i) => i.v === x.c);
const rowT = (x) => x.k === "i" ? [incSrc(x) ? incSrc(x).l : "", x.n, x.nt].filter(Boolean).map(esc).join(" · ") || "دخل إضافي" : esc(catLabel(x.c)) + (subOf(x) ? " › " + esc(subOf(x).l) : "") + (x.n ? " · " + esc(x.n) : "") + (x.nt ? " · " + esc(x.nt) : "");
const hlQ = (t, q) => {
  const nq = esc(q);
  return nq ? t.split(nq).join('<mark class="hl">' + nq + "</mark>") : t;
};
const catLabel = (c) => (CATS.find((x) => x.v === c) || { l: "دخل إضافي" }).l;
const refreshClock = () => {
  const t = /* @__PURE__ */ new Date();
  if (t.getDate() !== S.now.getDate() || mkey(t) !== S.THIS) {
    S.now = t;
    S.THIS = mkey(t);
  }
};
const lsKey = (uid) => "fulusi.v1." + uid;
const awKey = (uid) => "fulusi.aw." + uid;
const wxMap = () => {
  const o = {};
  S.wl.x.forEach((w) => {
    o[w.id] = { n: w.n, d: w.d, o: w.o };
  });
  return o;
};
const rootRaw = () => ({ ...S.mainStore, wn: S.wl.n, wx: wxMap(), ...S.emig ? { emig: 1 } : {} });
const splitTest = /[?&]split=1/.test(location.search);
const splitOn = () => splitTest || !!(S.cfg && S.cfg.split === true);
const entSig = (x) => JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]]));
const entCol = () => collection(S.db, "users", S.user.uid, "entries");
function msumOf(arr) {
  const o = {};
  for (const x of arr) {
    const m = o[x.m] || (o[x.m] = { i: 0, o: 0, s: 0, c: {}, n: 0, last: "" });
    m.n++;
    if (x.k === "i") m.i += x.a;
    else if (x.c === "save") m.s += x.a;
    else {
      m.o += x.a;
      m.c[x.c] = (m.c[x.c] || 0) + x.a;
    }
    const dd = x.m + "-" + String(x.d).padStart(2, "0");
    if (dd > m.last) m.last = dd;
  }
  return o;
}
async function writeEntryDiff() {
  const cur = new Map(S.mainStore.e.map((x) => [String(x.i), x])), ops = [];
  for (const [id, x] of cur) if (S.entSnap.get(id) !== entSig(x)) ops.push(["s", id, x]);
  for (const id of S.entSnap.keys()) if (!cur.has(id)) ops.push(["d", id]);
  for (let k = 0; k < ops.length; k += 400) {
    const b = writeBatch(S.db);
    ops.slice(k, k + 400).forEach((o) => {
      const r = doc(S.db, "users", S.user.uid, "entries", o[1]);
      if (o[0] === "s") b.set(r, o[2]);
      else b.delete(r);
    });
    await b.commit();
  }
  ops.forEach((o) => {
    if (o[0] === "s") S.entSnap.set(o[1], entSig(o[2]));
    else S.entSnap.delete(o[1]);
  });
}
function startEnts() {
  if (S.entUn || !S.user) return;
  S.entUn = onSnapshot(entCol(), { includeMetadataChanges: true }, (sn) => {
    if (sn.metadata.fromCache && sn.empty && !S.entsReady) return;
    const was = S.entsReady;
    S.ents = sn.docs.map((d) => d.data());
    S.entSnap = new Map(sn.docs.map((d) => [d.id, entSig(d.data())]));
    S.entsReady = !sn.metadata.fromCache || sn.size > 0;
    const e2 = cleanE(S.ents).sort((a, b) => a.i - b.i);
    S.mainStore = { ...S.mainStore, e: e2, nx: Math.max(S.mainStore.nx || 1, e2.reduce((m, x) => Math.max(m, x.i), 0) + 1) };
    if (S.aw === "main") S.store = S.mainStore;
    importLate();
    cacheLocal();
    render();
    if (!was && S.entsReady && !sn.metadata.fromCache) {
      setTimeout(() => {
        try {
          applyRecurring();
          ensureSrcInit();
        } catch (e) {
        }
      }, 300);
    }
  }, () => {
  });
}
function importLate() {
  if (!S.lateRaw || !S.entsReady || S.lateBusy || !S.user) return;
  const emax = +S.lateRaw.emax || 0, late = cleanE(S.lateRaw.e).filter((x) => x.i > emax && !S.entSnap.has(String(x.i)));
  if (!late.length) return;
  S.lateBusy = true;
  const mx = late.reduce((m, x) => Math.max(m, x.i), emax);
  S.mainStore = { ...S.mainStore, e: [...S.mainStore.e, ...late].sort((a, b) => a.i - b.i), nx: Math.max(S.mainStore.nx || 1, mx + 1) };
  if (S.aw === "main") S.store = S.mainStore;
  commit(["main"]).then(() => updateDoc(doc(S.db, "users", S.user.uid), { emax: mx })).catch(() => {
  }).finally(() => {
    S.lateBusy = false;
  });
}
function stopEnts() {
  if (S.entUn) {
    try {
      S.entUn();
    } catch (e) {
    }
    S.entUn = null;
  }
  S.ents = null;
  S.entsReady = false;
  S.entSnap = /* @__PURE__ */ new Map();
}
async function migrate() {
  if (S.migBusy || S.emig || !S.user || !S.loaded || !S.srvSeen || !splitOn()) return;
  S.migBusy = true;
  try {
    const ref = doc(S.db, "users", S.user.uid), sn = await getDocFromServer(ref);
    if (!sn.exists() || sn.data().emig === 1) {
      S.migBusy = false;
      return;
    }
    const raw = sn.data(), arr = cleanE(raw.e), rev = +raw.updatedAt || 0;
    {
      const keep = new Set(arr.map((x) => String(x.i))), old = await getDocs(entCol()), orph = old.docs.filter((d) => !keep.has(d.id));
      for (let k = 0; k < orph.length; k += 400) {
        const b = writeBatch(S.db);
        orph.slice(k, k + 400).forEach((d) => b.delete(d.ref));
        await b.commit();
      }
    }
    for (let k = 0; k < arr.length; k += 400) {
      const b = writeBatch(S.db);
      arr.slice(k, k + 400).forEach((x) => b.set(doc(S.db, "users", S.user.uid, "entries", String(x.i)), x));
      await b.commit();
    }
    const chk = await getDocs(entCol());
    const ids = new Set(chk.docs.map((d) => d.id));
    if (ids.size !== arr.length || !arr.every((x) => ids.has(String(x.i)))) throw new Error("count mismatch");
    const ts = Date.now();
    await runTransaction(S.db, async (tx) => {
      const c = await tx.get(ref);
      if (!c.exists() || (+c.data().updatedAt || 0) !== rev || c.data().emig === 1) throw new Error("changed during migrate");
      tx.update(ref, { emig: 1, emax: arr.reduce((m, x) => Math.max(m, x.i), 0), "msum.main": msumOf(arr), updatedAt: ts });
    });
    S.srvRev = ts;
    S.srvSeen = true;
  } catch (e) {
    console.warn("migrate skipped", e && e.message);
    if (e && e.code !== "unavailable") logErr("migrate", e);
  }
}
function cacheLocal() {
  try {
    if (S.user) localStorage.setItem(lsKey(S.user.uid), JSON.stringify(rootRaw()));
    else if (S.guest) localStorage.setItem("fulusi.guest", JSON.stringify(S.mainStore));
  } catch (e) {
  }
}
function loadRoot(raw, fromCache) {
  S.emig = raw.emig === 1;
  S.lateRaw = S.emig && !fromCache ? raw : null;
  S.mainStore = clean(S.emig && !fromCache ? { ...raw, e: S.ents || S.mainStore && S.mainStore.e || [] } : raw);
  S.wl.n = String(raw.wn || "محفظتي").slice(0, 20);
  const m = {};
  if (Array.isArray(raw.ws)) raw.ws.forEach((w, k) => {
    if (w && w.id && w.d) m[String(w.id)] = { n: w.n, d: w.d, o: +w.o || k + 1 };
  });
  S.wlegacy = Array.isArray(raw.ws) && raw.ws.length > 0;
  if (raw.wx && typeof raw.wx === "object") for (const id of Object.keys(raw.wx)) {
    const w = raw.wx[id];
    if (w && w.d) m[id] = { n: w.n, d: w.d, o: +w.o || 0 };
  }
  S.wl.x = Object.keys(m).map((id) => ({ id, n: String(m[id].n || "محفظة").slice(0, 20), d: clean(m[id].d), o: m[id].o })).sort((a2, b) => a2.o - b.o || (a2.id < b.id ? -1 : 1)).slice(0, 4);
  let a = "main";
  try {
    a = localStorage.getItem(awKey(S.user.uid)) || "main";
  } catch (e) {
  }
  S.aw = a === "main" || S.wl.x.some((w) => w.id === a) ? a : "main";
  S.store = S.aw === "main" ? S.mainStore : S.wl.x.find((w) => w.id === S.aw).d;
}
const curName = () => S.aw === "main" ? S.wl.n : (S.wl.x.find((w) => w.id === S.aw) || { n: S.wl.n }).n;
function cleanE(arr0) {
  const arr = arr0;
  return (Array.isArray(arr) ? arr : []).filter((x) => x && typeof x.a === "number" && typeof x.m === "string" && (x.k === "o" || x.k === "i")).map((x) => {
    const o = { i: +x.i || 0, m: x.m, d: +x.d || 1, k: x.k, c: String(x.c), a: x.a, n: String(x.n || "").slice(0, 30) };
    if (x.nt) o.nt = String(x.nt).slice(0, 30);
    if (+x.gi > 0) o.gi = +x.gi;
    if (x.r) o.r = +x.r;
    if (x.g) o.g = +x.g;
    if (+x.s > 0) o.s = +x.s;
    if (+x.src > 0) o.src = +x.src;
    if (+x.fa > 0) o.fa = +x.fa;
    return o;
  });
}
function clean(p) {
  const s = EMPTY$1();
  s.inc = Math.max(0, +p.inc || 0);
  s.gn = String(p.gn || "").slice(0, 40);
  s.gt = Math.max(0, +p.gt || 0);
  s.np = Math.min(90, Math.max(10, +p.np || 50));
  s.sp = Math.min(60, Math.max(0, +p.sp || 20));
  s.num = p.num === "ar" ? "ar" : "en";
  s.e = cleanE(p.e);
  {
    const ft = ["bank", "cash", "wallet", "other"];
    const fa0 = (Array.isArray(p.fa) ? p.fa : []).filter((x) => x && +x.i > 0 && String(x.n || "").replace(/[<>&"'`]/g, "").trim()).map((x) => ({ i: +x.i, n: String(x.n).replace(/[<>&"'`]/g, "").trim().slice(0, 20), t: ft.includes(x.t) ? x.t : "other", b: Number.isFinite(+x.b) ? Math.round(+x.b * 100) / 100 : 0, ...Number.isFinite(+x.adj) && +x.adj !== 0 ? { adj: Math.round(+x.adj * 100) / 100 } : {} })).slice(0, 8);
    if (fa0.length) s.fa = fa0;
    else if (Array.isArray(p.fa) && p.fa.length) s.fa = EMPTY$1().fa;
  }
  s.tf = (Array.isArray(p.tf) ? p.tf : []).filter((x) => x && +x.a > 0 && s.fa.some((y) => y.i === +x.f) && s.fa.some((y) => y.i === +x.t) && +x.f !== +x.t && /^\d{4}-\d{2}$/.test(String(x.m))).map((x) => ({ i: +x.i || 0, m: String(x.m), d: Math.min(31, Math.max(1, +x.d || 1)), f: +x.f, t: +x.t, a: +x.a })).slice(0, 300);
  s.fl = s.fa.some((y) => y.i === +p.fl) ? +p.fl : 0;
  s.fi = +p.fi ? 1 : 0;
  s.sal = p.sal && typeof p.sal === "object" && +p.sal.a > 0 ? { a: Math.round(+p.sal.a * 100) / 100, d: Math.min(28, Math.max(1, +p.sal.d || 1)), fa: +p.sal.fa || 0, sm: /^\d{4}-\d{2}$/.test(String(p.sal.sm || "")) ? String(p.sal.sm) : "" } : null;
  s.salm = {};
  if (p.salm && typeof p.salm === "object") for (const k2 of Object.keys(p.salm)) {
    const v2 = p.salm[k2];
    if (!/^\d{4}-\d{2}$/.test(k2) || !v2 || typeof v2 !== "object") continue;
    if (v2.st === "ok" && +v2.a > 0) s.salm[k2] = { st: "ok", a: +v2.a, d: Math.min(31, Math.max(1, +v2.d || 1)), fa: +v2.fa || 0 };
    else if (v2.st === "skip") s.salm[k2] = { st: "skip" };
  }
  s.cc = (Array.isArray(p.cc) ? p.cc : []).filter((x) => x && /^cx\d+$/.test(String(x.v)) && String(x.l || "").trim()).map((x) => ({ v: String(x.v), l: String(x.l).replace(/[<>&"'`]/g, "").trim().slice(0, 20), b: x.b === "need" ? "need" : "want" })).slice(0, 30);
  s.ic = (Array.isArray(p.ic) ? p.ic : []).filter((x) => x && /^ix\d+$/.test(String(x.v)) && String(x.l || "").replace(/[<>&"'`]/g, "").trim()).map((x) => ({ v: String(x.v), l: String(x.l).replace(/[<>&"'`]/g, "").trim().slice(0, 20) })).slice(0, 30);
  const okc = (c) => CATS.slice(0, N0).some((x) => x.v === c) || s.cc.some((x) => x.v === c);
  if (p.bg && typeof p.bg === "object") {
    for (const c of Object.keys(p.bg)) if (okc(c) && c !== "save" && +p.bg[c] > 0) s.bg[c] = +p.bg[c];
  }
  if (p.sbg && typeof p.sbg === "object") {
    let n2 = 0;
    for (const k of Object.keys(p.sbg)) {
      if (!/^\d+$/.test(k) || !(+p.sbg[k] > 0)) continue;
      if (++n2 > 300) break;
      s.sbg[k] = +p.sbg[k];
    }
  }
  s.rc = (Array.isArray(p.rc) ? p.rc : []).filter((x) => x && okc(x.c) && +x.a > 0).map((x) => ({ i: +x.i || 0, c: x.c, a: +x.a, n: String(x.n || "").slice(0, 30), d: Math.min(28, Math.max(1, +x.d || 1)), sm: String(x.sm || "") }));
  s.gl = Array.isArray(p.gl) ? p.gl.filter((x) => x && +x.t > 0).map((x) => {
    const o = { i: +x.i || 0, n: String(x.n || "").slice(0, 40), t: +x.t };
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(String(x.d || ""))) o.d = String(x.d);
    return o;
  }) : [];
  if (!Array.isArray(p.gl) && +p.gt > 0 && p.gn) s.gl = [{ i: 1, n: String(p.gn).slice(0, 40), t: +p.gt }];
  s.gn = "";
  s.gt = 0;
  s.adU = Math.max(0, +p.adU || 0);
  s.adF = p.adF && typeof p.adF === "object" && typeof p.adF.k === "string" ? { k: String(p.adF.k), u: +p.adF.u || 0 } : null;
  s.lt = Math.max(0, +p.lt || 0);
  s.ltSeen = +p.ltSeen ? 1 : 0;
  s.ltc = typeof p.ltc === "string" ? p.ltc.slice(0, 40) : "";
  s.qk = (Array.isArray(p.qk) ? p.qk : []).filter((x) => x && okc(x.c) && +x.a > 0).map((x) => ({ i: +x.i || 0, l: String(x.l || "").slice(0, 20), c: x.c, a: +x.a }));
  const idfix = (arr) => {
    let mx = arr.reduce((m, x) => Math.max(m, x.i), 0);
    arr.forEach((x) => {
      if (!x.i) x.i = ++mx;
    });
  };
  s.db = (Array.isArray(p.db) ? p.db : []).filter((x) => x && +x.t > 0 && (x.w === "me" || x.w === "them")).map((x) => ({ i: +x.i || 0, w: x.w, p: String(x.p || "").slice(0, 30), t: +x.t, mo: Math.max(0, +x.mo || 0), dd: Math.min(28, Math.max(0, +x.dd || 0)), n: String(x.n || "").slice(0, 40), sd: dparse(x.sd) ? x.sd : "", ed: dparse(x.ed) ? x.ed : "", ...x.ty === "open" || x.ty === "lump" ? { ty: x.ty } : {}, ...x.ty === "lump" && dparse(x.ld) ? { ld: x.ld } : {}, ...dcgOk(x.cg, s) ? { cg: x.cg } : {}, py: (Array.isArray(x.py) ? x.py : []).filter((y) => y && +y.a > 0).map((y) => {
    const o = { m: String(y.m || ""), d: +y.d || 1, a: +y.a };
    if (+y.e > 0) o.e = +y.e;
    return o;
  }).slice(-300), ...+x.sh === 1 ? { sh: 1 } : {}, ...shClean(x) }));
  s.gm = (Array.isArray(p.gm) ? p.gm : []).filter((x) => x && +x.a > 0 && +x.m >= 2).map((x) => ({ i: +x.i || 0, n: String(x.n || "جمعية").slice(0, 24), a: +x.a, m: Math.min(60, Math.max(2, Math.round(+x.m))), t: Math.min(60, Math.max(1, Math.round(+x.t) || 1)), dd: Math.min(28, Math.max(0, Math.round(+x.dd) || 0)), s: String(x.s || ""), sd: dparse(x.sd) ? x.sd : "", ed: dparse(x.ed) ? x.ed : "", ...+x.sh === 1 ? { sh: 1 } : {}, ...shClean(x) }));
  s.wl = (Array.isArray(p.wl) ? p.wl : []).filter((x) => x && +x.a > 0 && String(x.n || "").trim()).map((x) => ({ i: +x.i || 0, n: String(x.n).trim().replace(/[<>&"'`]/g, "").slice(0, 40), a: +x.a, d: /^\d{4}-\d{2}-\d{2}$/.test(String(x.d || "")) ? x.d : "", ...+x.got === 1 ? { got: 1 } : {} })).slice(0, 100);
  s.bk = {};
  if (p.bk && typeof p.bk === "object") {
    for (const c of Object.keys(p.bk)) if (okc(c) && c !== "save" && (p.bk[c] === "need" || p.bk[c] === "want")) s.bk[c] = p.bk[c];
  }
  s.sc = (Array.isArray(p.sc) ? p.sc : []).filter((x) => x && +x.i > 0 && okc(x.c) && x.c !== "save" && String(x.l || "").trim()).map((x) => ({ i: +x.i, c: x.c, l: String(x.l).trim().slice(0, 20), g: SUBIC.includes(x.g) ? x.g : "" })).slice(0, 200);
  s.ro = p.ro !== false;
  s.th = p.th === "dark" || p.th === "light" ? p.th : "auto";
  s.tf.forEach((x, k) => {
    if (!x.i) x.i = k + 1;
  });
  idfix(s.rc);
  idfix(s.gl);
  idfix(s.qk);
  idfix(s.db);
  idfix(s.gm);
  idfix(s.wl);
  s.nx = Math.max(+p.nx || 1, s.e.reduce((m, x) => Math.max(m, x.i), 0) + 1);
  return s;
}
const DAY = 864e5, tms = (t) => t && t.toMillis ? t.toMillis() : typeof t === "number" ? t : Date.now();
function access() {
  if (!S.cfg || S.cfg.sub !== true || !S.sub) return { ok: true, kind: "off", left: 0 };
  const gr = (+S.cfg.grace || 0) * DAY;
  if (S.sub.plan === "free") return { ok: true, kind: "free", left: 0 };
  if (S.sub.plan === "active") {
    const u = +S.sub.until || 0;
    if (u === 0 || u > S.now) return { ok: true, kind: "active", left: u ? Math.ceil((u - S.now) / DAY) : 0 };
    return u + gr > S.now ? { ok: true, kind: "grace", left: Math.max(1, Math.ceil((u + gr - S.now) / DAY)) } : { ok: false, kind: "expired", left: 0 };
  }
  if (S.sub.plan === "trial") {
    const end = tms(S.sub.start) + ((+S.cfg.trial || 14) + (+S.sub.ext || 0)) * DAY;
    if (S.now < end) return { ok: true, kind: "trial", left: Math.max(1, Math.ceil((end - S.now) / DAY)) };
    return end + gr > S.now ? { ok: true, kind: "grace", left: Math.max(1, Math.ceil((end + gr - S.now) / DAY)) } : { ok: false, kind: "expired", left: 0 };
  }
  return { ok: false, kind: "expired", left: 0 };
}
function acc() {
  const real = access();
  if (S.pvAs && S.isAdm) {
    if (S.pvAs === "free") return { ok: false, kind: "expired", left: 0 };
    if (S.pvAs === "trial2") return { ok: true, kind: "trial", left: 2 };
    if (S.pvAs === "ad") return { ok: false, kind: "expired", left: 0 };
  }
  return real;
}
function subOn() {
  if (S.pvAs && S.isAdm) return true;
  return !!(S.cfg && S.cfg.sub === true);
}
const FN = { reports: "التقارير المتقدمة", pdf: "تصدير PDF", budgets: "ميزانيات بلا حدود", wallets: "محافظ بلا حدود", debts: "ديون بلا حدود", share: "مشاركة الجمعيات والديون" };
const FEATS = [["reports", "التقارير المتقدمة", "تحليل شهري كامل ومقارنات"], ["pdf", "تصدير PDF", "احفظ تقريرك الشهري ملف"], ["budgets", "ميزانيات بلا حدود", "حد لكل بند مصروف"], ["wallets", "محافظ بلا حدود", "قسّم فلوسك على محافظ"], ["debts", "ديون بلا حدود", "أكتر من حد النسخة المجانية"], ["share", "مشاركة الجمعيات والديون", "كود مشاهدة لأهلك وصحابك"]];
function featAny() {
  if (S.pvAs === "ad" && S.isAdm) return "reports";
  const f = S.mainStore.adF;
  return f && typeof f === "object" && +f.u > Date.now() ? f.k : "";
}
const lifeOn = () => !!(S.store && S.store.lt > 0) || !!(S.mainStore && S.mainStore.lt > 0);
function featOk(k) {
  if (!subOn()) return true;
  if (lifeOn()) return true;
  if (acc().ok) return true;
  return featAny() === k;
}
function lockCard(k) {
  return `<div class="card" style="background:#f7f3ea;border-style:dashed"><div class="row"><div style="font-size:22px">🔒</div><div style="flex:1"><b style="font-size:13.5px">${FN[k]} <span class="chip">Pro</span></b><div class="sub" style="font-size:13px">الميزة دي للمشتركين — أو افتحها يوم كامل بإعلان قصير</div></div></div><div class="srow2" style="margin-top:10px"><a class="btn" style="text-decoration:none;text-align:center" href="#pro">اشترك ✨</a>${S.cfg && S.cfg.wad !== false ? `<button class="btn sec" type="button" onclick="watchAd('${k}')">🎬 افتحها يوم</button>` : ""}</div></div>`;
}
function pfOn(k) {
  if (!S.cfg || !S.cfg.pf) return true;
  return S.cfg.pf[k] !== false;
}
function openPro() {
  location.hash = "#pro";
}
function offerHtml() {
  if (!subOn() || S.cfg.offer === false || lifeOn()) return "";
  const a = acc();
  if (a.kind !== "trial" || a.left > 2) return "";
  const pm = digits(S.cfg.pm) || "50", po = digits(S.cfg.po) || "25";
  return `<div class="card" style="border-color:#e8c57c;background:#fdf8ec"><div class="row"><div style="font-size:24px">⏳</div><div style="flex:1"><b style="font-size:13.5px">فاضل ${a.left === 1 ? "يوم واحد" : a.left + " يوم"} على انتهاء تجربتك</b><div class="sub" style="font-size:13px">اشترك دلوقتي وخد أول شهر بـ ${esc(po)} ج بدل ${esc(pm)} ج 🎁</div></div></div><a class="btn" style="margin-top:10px;padding:10px;font-size:13px;display:block;text-align:center;text-decoration:none" href="#pro">استفد بالعرض</a><div class="sub" style="font-size:13px;margin-top:8px;text-align:center">من غير اشتراك هتكمل بالنسخة المجانية عادي</div></div>`;
}
function adBannerHtml() {
  if (!subOn() || acc().ok || S.cfg.ads === false || lifeOn()) return "";
  try {
    if (localStorage.getItem("fulusi.adx") === (/* @__PURE__ */ new Date()).toDateString()) return "";
  } catch (e) {
  }
  return `<div class="card" style="border-style:dashed;background:#f7f3ea"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="chip" style="font-size:13px">إعلان</span><button class="btn ghost" id="adx" type="button" style="padding:2px 10px;font-size:13px">✕</button></div><div class="row"><div style="font-size:26px">🛒</div><div style="flex:1"><b style="font-size:13px">مساحة إعلانية (تجريبية)</b><div class="sub" style="font-size:13px">هنا هيظهر إعلان خفيف لما شبكة الإعلانات تتربط فعلًا.</div></div></div><div class="sub" style="font-size:13px;margin-top:8px;text-align:center"><a href="#pro">شيل الإعلانات مع Pro ✨</a></div></div>`;
}
function teaserHtml() {
  return `<section><div class="card"><b style="font-size:14px">تقريرك الشهري جاهز ✨</b><div class="sub" style="font-size:13px;margin-top:2px">تحليل كامل لشهرك: أعلى تصنيف، أكبر يوم صرف، مقارنة بالشهر اللي فات، ونصايح على مصروفك.</div><div style="filter:blur(6px);pointer-events:none;user-select:none;margin-top:10px;opacity:.7"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="sub">أعلى تصنيف صرف</span><b>أكل وشرب · 1,240 ج</b></div><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="sub">أكبر يوم صرف</span><b>الخميس · 620 ج</b></div><div class="row" style="justify-content:space-between"><span class="sub">مقارنة بالشهر اللي فات</span><b>+18٪</b></div></div></div><div class="card" style="background:#f7f3ea;border-style:dashed"><a class="btn" style="display:block;text-align:center;text-decoration:none" href="#pro">🔓 شوف التقرير كامل مع Pro</a>${S.cfg.wad !== false ? `<button class="btn ghost" id="rwad" type="button" style="width:100%;margin-top:8px">أو افتحه يوم بإعلان 🎬</button>` : ""}</div></section>`;
}
function watchAd(featKey) {
  if (!featKey) {
    openPro();
    return;
  }
  if (!S.cfg || S.cfg.wad === false) {
    openPro();
    return;
  }
  let secs = +S.cfg.wadSec || 30;
  if (!(secs >= 3 && secs <= 120)) secs = 30;
  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px";
  ov.innerHTML = `<div style="background:#fff;border-radius:16px;padding:18px;max-width:340px;width:100%;text-align:center"><div style="font-size:13px;color:#999;margin-bottom:8px">إعلان تجريبي — لسه مش متوصل بشبكة إعلانات حقيقية</div><div style="background:#222;color:#fff;border-radius:12px;height:150px;display:flex;align-items:center;justify-content:center;font-size:38px">📺</div><div id="wadn" style="margin:12px 0;font-weight:700;font-size:14px">اتفضل ${secs} ثانية...</div><button id="wadc" class="btn" type="button" disabled style="width:100%">استنى لحد ما الإعلان يخلص</button><button id="wadq" class="btn ghost" type="button" style="width:100%;margin-top:8px">إلغاء</button></div>`;
  document.body.appendChild(ov);
  window.watchAd = watchAd;
  ov.querySelector("#wadq").onclick = () => ov.remove();
  let left = secs;
  const t = setInterval(() => {
    left--;
    const n = ov.querySelector("#wadn");
    if (n) n.textContent = "اتفضل " + left + " ثانية...";
    if (left <= 0) {
      clearInterval(t);
      const b = ov.querySelector("#wadc");
      b.disabled = false;
      b.textContent = "افتح «" + (FN[featKey] || featKey) + "» ✓";
      b.onclick = () => {
        ov.remove();
        grantAdFeat(featKey);
      };
    }
  }, 1e3);
}
function grantAdFeat(k) {
  S.mainStore.adF = { k, u: Date.now() + DAY };
  toast("اتفتحت «" + (FN[k] || k) + "» لمدة 24 ساعة 🎉");
  commit(["main"]).then(() => render());
}
function proView() {
  const pm = digits(S.cfg && S.cfg.pm) || "50", py = digits(S.cfg && S.cfg.py) || "500", po = digits(S.cfg && S.cfg.po) || "25";
  const a = acc();
  const isTrial2 = a.kind === "trial" && a.left <= 2 && S.cfg && S.cfg.offer !== false;
  const wa = String(S.cfg && S.cfg.wa || "").replace(/[^0-9]/g, "");
  shell(`<section style="text-align:center;margin-top:6px"><div style="font-size:34px">👑</div><h2 style="margin:4px 0">فلوسي Pro</h2><p class="sub">افتح كل المميزات من غير حدود ومن غير إعلانات</p></section>
  <div class="card" style="border-color:#e8c57c;background:#fdf8ec;position:relative"><span class="chip" style="position:absolute;top:10px;left:10px;background:#e8c57c">الأوفر 🔥</span><div class="row" style="justify-content:space-between"><div><b>سنوي</b><div class="sub" style="font-size:13px">شهرين هدية مقارنة بالشهري</div></div><div style="text-align:center"><b style="font-size:20px">${esc(py)} ج</b> <span class="sub">/ سنة</span></div></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><div><b>شهري</b><div class="sub" style="font-size:13px">مرونة كاملة، إلغاء أي وقت</div></div><div style="text-align:center"><b style="font-size:20px">${isTrial2 ? esc(po) + " ج" : esc(pm) + " ج"}</b> <span class="sub">/ شهر</span></div></div>${isTrial2 ? `<div class="sub" style="font-size:13px;margin-top:6px">🎁 عرض انتهاء التجربة: أول شهر بـ ${esc(po)} ج بدل ${esc(pm)} ج</div>` : ""}</div>
  <div class="card"><div style="font-size:13.5px;line-height:2">✅ تقارير متقدمة وتصدير PDF<br>✅ محافظ وميزانيات بلا حدود<br>✅ من غير إعلانات خالص<br>✅ نسخ احتياطي سحابي تلقائي</div></div>
  <button class="btn" id="probuy" type="button" style="width:100%">اشترك دلوقتي</button>
  <div id="pronote"></div>
  ${subOn() && !acc().ok && S.cfg.wad !== false && !lifeOn() ? `<div class="card"><b style="font-size:14px">مش جاهز تشترك؟ افتح ميزة بإعلان 🎬</b><div class="sub" style="font-size:13px;margin:4px 0 10px">شوف إعلان قصير والميزة اللي تختارها تتفتح 24 ساعة — ميزة واحدة في المرة.</div>${FEATS.filter(([k]) => pfOn(k)).map(([k, l, d]) => `<div class="row" style="margin-top:6px"><div style="flex:1"><b style="font-size:13px">${l}</b><div class="sub" style="font-size:13px">${d}</div></div>${featAny() === k ? '<span class="chip">مفتوحة ✓</span>' : `<button class="btn sec" data-feat="${k}" type="button" style="padding:8px 12px;font-size:13px;white-space:nowrap">🎬 افتحها يوم</button>`}</div>`).join("")}</div>` : ""}
  <p class="sub" style="font-size:13px;text-align:center;margin-top:10px">التسجيل اليومي والميزانية الأساسية مجانًا للأبد</p>`);
  $("#probuy").onclick = () => {
    $("#pronote").innerHTML = `<div class="card" style="border-color:#e8c57c"><b style="font-size:13px">⚠️ نسخة تجريبية</b><div class="sub" style="font-size:13px;margin-top:4px">الدفع الحقيقي لسه مش متوصل — مفيش فلوس هتتخصم. لو عايز تشترك فعلًا كلم الإدارة:</div>${wa ? `<a class="btn sec" style="margin-top:10px;display:block;text-align:center;text-decoration:none" href="https://wa.me/${wa}" target="_blank" rel="noopener">كلم الإدارة واتساب</a>` : ""}</div>`;
  };
  document.querySelectorAll("[data-feat]").forEach((b) => b.onclick = () => watchAd(b.dataset.feat));
}
async function requestLife() {
  const msg = (t) => {
    S.lifeMsg = t;
    const m = $("#lrmsg");
    if (m) m.textContent = t;
  };
  if (!S.user) {
    toast("اعمل حساب الأول عشان الطلب يتحفظ.");
    return;
  }
  const em = (($("#lremail") || {}).value || "").trim();
  if (!em) {
    msg("اكتب إيميلك.");
    return;
  }
  msg("بنبعت طلبك...");
  try {
    await setDoc(doc(S.db, "lifereq", S.user.uid), { uid: S.user.uid, email: em, at: Date.now(), status: "pending" });
    S.lifeReq = { uid: S.user.uid, email: em, at: Date.now(), status: "pending" };
    S.lifeMsg = "";
    toast("اتبعث طلبك ✓");
    render();
  } catch (e) {
    msg("مقدرناش نبعت الطلب. جرب تاني.");
  }
}
function lifeView() {
  const on = lifeOn();
  if (S.user && S.lifeReqUid !== S.user.uid) {
    S.lifeReqUid = S.user.uid;
    getDoc(doc(S.db, "lifereq", S.user.uid)).then((sn) => {
      S.lifeReq = sn.exists() ? sn.data() : null;
      render();
    }).catch(() => {
    });
  }
  const rq = S.lifeReq;
  const pend = !!(rq && rq.status === "pending");
  const rej = !!(rq && rq.status === "rejected");
  const reqCard = pend ? `<div class="card" style="border-color:#d9b56b;background:#fdf8ec"><b style="font-size:14px">طلبك تحت المراجعة</b><div class="sub" style="font-size:13px">وصلنا طلبك ${dfmt(rq.at)} وهنراجعه في أقرب وقت. مش محتاج تعمل حاجة.</div></div>` : `${rej ? `<div class="card" style="border-color:#e0a0a0;background:#fdf1f1"><b style="font-size:14px">الطلب اترفض</b><div class="sub" style="font-size:13px">تقدر تبعت طلب تاني لو حابب.</div></div>` : ""}<div class="card"><b style="font-size:14px">اطلب تفعيل مدى الحياة</b><div class="sub" style="font-size:13px;margin:2px 0 8px">ابعت طلبك وهنفعّلهولك على حسابك.</div><label for="lremail">إيميل حسابك</label><input id="lremail" type="email" dir="ltr" value="${esc(S.user && S.user.email || "")}"${S.user ? "" : " disabled"}><div class="srow2" style="margin-top:8px"><button class="btn" id="lrsend" type="button" style="width:100%;min-height:48px">اطلب تفعيل مدى الحياة</button></div><p class="sub bad" id="lrmsg" style="min-height:18px">${esc(S.lifeMsg)}</p></div>`;
  shell(`<section style="text-align:center;margin-top:6px"><div style="width:64px;height:64px;border-radius:20px;background:#2a6f5c;color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;margin:0 auto 6px">✓</div><h2 style="margin:6px 0">فعّل اشتراكك مدى الحياة مجانًا</h2><p class="sub">كل مميزات فلوسي Pro مفتوحة على حسابك — من غير إعلانات ومن غير حدود، وبدون أي دفع.</p></section>
  ${on ? `<div class="card" style="border-color:#7bbf9a;background:#f2faf5"><div class="row"><div style="font-size:24px;color:#2a6f5c">✓</div><div style="flex:1"><b style="font-size:14px">اشتراكك مفعّل مدى الحياة</b><div class="sub" style="font-size:13px">كل المميزات مفتوحة على حسابك دلوقتي.</div></div></div><a class="btn" href="#home" style="display:block;text-align:center;text-decoration:none;margin-top:10px">يلا نبدأ</a></div>` : reqCard}
  <div class="card"><b style="font-size:14px">معاك كود اشتراك؟</b><div class="sub" style="font-size:13px;margin:2px 0 8px">اكتب الكود واتفعّل على طول.</div><input id="ltcode" type="text" placeholder="اكتب الكود" autocomplete="off" dir="ltr" style="text-transform:uppercase"><div class="srow2" style="margin-top:8px"><button class="btn sec" id="ltuse" type="button">تفعيل بالكود</button></div><p class="sub bad" id="ltmsg" style="min-height:18px">${esc(S.lifeMsg)}</p></div>
  <a class="btn ghost" href="#home" style="display:block;text-align:center;text-decoration:none;margin-top:10px">مش دلوقتي</a>`);
  const g = $("#lrsend");
  if (g) g.onclick = () => requestLife();
  const u = $("#ltup");
  if (u) u.onclick = () => {
    S.authMode = "up";
    S.authWanted = true;
    render();
  };
  const b = $("#ltuse");
  if (b) b.onclick = () => lifeActivate(($("#ltcode") || {}).value || "");
}
async function lifeActivate(code) {
  const msg = (t) => {
    S.lifeMsg = t;
    const m = $("#ltmsg");
    if (m) m.textContent = t;
  };
  if (!S.user) {
    toast("اعمل حساب الأول عشان التفعيل يتحفظ.");
    return;
  }
  if (lifeOn()) {
    toast("اشتراكك مفعّل بالفعل ✓");
    location.hash = "#settings";
    return;
  }
  const c = String(code || "").trim().toUpperCase();
  let extra = {};
  if (c) {
    const list = String(S.cfg && S.cfg.ltc || "").split(",").map((x) => x.trim().toUpperCase()).filter(Boolean);
    if (list.includes(c)) {
      extra = { ltc: c };
    } else {
      msg("بنتأكد من الكود...");
      let cd = null;
      try {
        const sn = await getDoc(doc(S.db, "lifecodes", c));
        cd = sn.exists() ? sn.data() : null;
      } catch (e) {
        cd = null;
      }
      if (!cd) {
        msg("الكود مش صح. اتأكد منه وجرب تاني.");
        return;
      }
      if (cd.usedUid) {
        msg("الكود ده اتستخدم قبل كده.");
        return;
      }
      try {
        await updateDoc(doc(S.db, "lifecodes", c), { usedUid: S.user.uid, usedEmail: S.user.email || "", usedAt: Date.now() });
      } catch (e) {
        msg("مقدرناش نستخدم الكود. جرب تاني.");
        return;
      }
      extra = { ltc: c };
    }
  }
  const next = { ...S.mainStore, lt: Date.now(), ltSeen: 1, ...extra };
  S.mainStore = next;
  if (S.aw === "main") S.store = next;
  commit(["main"]).then((ok) => {
    if (ok === false) {
      msg("مقدرناش نفعّل دلوقتي. اتأكد من النت وجرب تاني.");
      return;
    }
    S.lifeMsg = "";
    toast("اتفعّل اشتراكك مدى الحياة ✓");
    location.hash = "#settings";
  }).catch(() => msg("مقدرش يفعّل دلوقتي. جرب تاني."));
}
function startPresence(u) {
  if (S.presT || !u) return;
  const uid = u.uid;
  S.presBeat = () => {
    try {
      setDoc(doc(S.db, "presence", uid), { last: serverTimestamp() }, { merge: true }).catch(() => {
      });
    } catch (e) {
    }
  };
  S.presBeat();
  S.presT = setInterval(() => {
    if (!document.hidden) S.presBeat();
  }, 3e5);
  if (!S.presVis) {
    S.presVis = true;
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && S.presBeat) S.presBeat();
    });
  }
}
async function statWrite(u) {
  const ref = doc(S.db, "stats", u.uid);
  const target = S.store.e.length, m = S.store.e.filter((x) => x.m === S.THIS).length;
  const d = new Set(S.store.e.map((x) => x.m + "-" + x.d)).size;
  if (S.statE === null) {
    try {
      await setDoc(ref, { e: 0, m: 0, d: 0, last: serverTimestamp() }, { merge: true });
    } catch (e) {
    }
    S.statE = 0;
  }
  if (target > S.statE) {
    let cur = S.statE;
    while (cur < target) {
      cur = Math.min(target, cur + 100);
      await setDoc(ref, { e: cur, m: Math.min(m, cur), d: Math.min(d, cur), last: serverTimestamp() }, { merge: true });
    }
  } else if (target < S.statE) {
    await setDoc(ref, { m, d, last: serverTimestamp() }, { merge: true });
  } else {
    await setDoc(ref, { e: target, m, d, last: serverTimestamp() }, { merge: true });
  }
  S.statE = target;
}
function writeStats(u) {
  try {
    if (!u) return;
    const k = "fulusi.stats." + u.uid, today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (localStorage.getItem(k) === today) return;
    localStorage.setItem(k, today);
    statWrite(u).catch(() => {
    });
  } catch (e) {
  }
}
function admLog(a, note) {
  try {
    setDoc(doc(collection(S.db, "admlog")), { a: String(a).slice(0, 60), note: String(note || "").slice(0, 120), at: serverTimestamp() }).catch(() => {
    });
  } catch (e) {
  }
}
function subBar() {
  const a = acc();
  if (!S.cfg || S.cfg.sub !== true) return "";
  if (!a.ok) {
    const f = featAny();
    if (f) return `<div class="pill">«${FN[f]}» مفتوحة ليك النهارده بإعلان 🎬</div>`;
  }
  if (a.kind === "trial") return `<div class="pill">تجربة مجانية: فاضل ${a.left} يوم</div>`;
  if (a.kind === "grace") return `<div class="pill">فترة سماح: فاضل ${a.left} يوم قبل ما التسجيل يتوقف</div>`;
  if (a.kind === "active" && a.left) return `<div class="pill">اشتراكك فاضل فيه ${a.left} يوم</div>`;
  if (!a.ok) {
    const pr = [S.cfg.pm ? "شهري " + S.cfg.pm + " ج" : "", S.cfg.py ? "سنوي " + S.cfg.py + " ج" : ""].filter(Boolean).join(" · ");
    const wa = String(S.cfg.wa || "").replace(/[^0-9]/g, "");
    return `<div class="banner"><b>التجربة المجانية خلصت</b><span>تسجيلك اليومي وبياناتك شغالة عادي — اللي اتقفل هو ميزات Pro بس.</span>${pr ? `<small>الأسعار: ${esc(pr)}</small>` : ""}<a class="btn" style="margin-top:8px;display:inline-block;text-decoration:none" href="#pro">ارجع لـ Pro ✨</a>${S.cfg.wad !== false ? ` <a class="btn sec" style="margin-top:8px;text-decoration:none" href="#pro">أو افتح ميزة يوم بإعلان 🎬</a>` : ""}${wa ? `<div style="margin-top:6px"><a style="font-size:13px" href="https://wa.me/${wa}" target="_blank" rel="noopener">كلم الإدارة واتساب</a></div>` : ""}</div>`;
  }
  return "";
}
function stopSubs() {
  if (S.presT) {
    clearInterval(S.presT);
    S.presT = null;
  }
  S.presBeat = null;
  S.subUns.forEach((f) => f());
  S.subUns = [];
  S.shAttached = false;
  S.cfg = null;
  S.sub = null;
  S.isAdm = false;
  S.allSubs = [];
  S.shOwn = null;
  S.shLast = /* @__PURE__ */ new Map();
  S.inShares = [];
  S.inState = "";
  S.inAt = 0;
  S.codeSt = /* @__PURE__ */ new Map();
  S.memOwn = [];
  S.shCodeMsg = "";
}
async function startSubs(u) {
  stopSubs();
  subShares();
  const ref = doc(S.db, "subs", u.uid);
  try {
    const d = await getDoc(ref);
    if (!d.exists()) await setDoc(ref, { email: u.email || "", start: serverTimestamp(), plan: "trial", ext: 0, last: serverTimestamp(), n: 1 });
    else await updateDoc(ref, { email: u.email || "", last: serverTimestamp(), n: (+d.data().n || 0) + 1 });
  } catch (e) {
  }
  if (!S.user || S.user.uid !== u.uid) {
    return;
  }
  loadOwnShareData(true);
  S.subUns.push(onSnapshot(doc(S.db, "push", u.uid), (sn) => {
    S.pushDoc = sn.exists() ? sn.data() : null;
    if (S.tab === "settings") render();
  }, () => {
  }));
  S.subUns.push(onSnapshot(doc(S.db, "config", "app"), (sn) => {
    S.cfg = sn.exists() ? sn.data() : null;
    render();
  }, () => {
  }));
  S.subUns.push(onSnapshot(ref, (sn) => {
    S.sub = sn.exists() ? sn.data() : null;
    render();
  }, () => {
  }));
  S.subUns.push(onSnapshot(collection(S.db, "subs"), (sn) => {
    if (sn.metadata.fromCache) return;
    S.isAdm = true;
    S.allSubs = sn.docs.map((x) => ({ id: x.id, ...x.data() }));
    admLoad().then(() => render());
  }, () => {
    S.isAdm = false;
    S.allSubs = [];
    render();
  }));
}
const VAPID = "BDMZUBwS0h46DHDfRkFV_BtJAG276CVeX0ag8HHXgDkW_EF4q-StL4Rb1yYZZq7I_W-19Wr2gd_aDZQ9JAoYj2Q";
const pushOK = () => "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
const myTok = () => {
  try {
    return localStorage.getItem("fulusi.pt") || "";
  } catch (e) {
    return "";
  }
};
async function getTok() {
  const { getMessaging, getToken } = await __vitePreload(async () => {
    const { getMessaging: getMessaging2, getToken: getToken2 } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js");
    return { getMessaging: getMessaging2, getToken: getToken2 };
  }, true ? [] : void 0);
  const reg = await navigator.serviceWorker.ready;
  return getToken(getMessaging(fb), { vapidKey: VAPID, serviceWorkerRegistration: reg });
}
async function pushOn() {
  if (!pushOK()) {
    S.pushMsg = "جهازك أو متصفحك مش بيدعم التنبيهات. على الآيفون ضيف التطبيق للشاشة الرئيسية الأول.";
    return render();
  }
  try {
    const p = await Notification.requestPermission();
    if (p !== "granted") {
      S.pushMsg = "التنبيهات مرفوضة من إعدادات المتصفح. اسمح بيها وجرب تاني.";
      return render();
    }
    const t = await getTok();
    if (!t) throw new Error("no token");
    await setDoc(doc(S.db, "push", S.user.uid), { tokens: arrayUnion(t), tz: "Africa/Cairo" }, { merge: true });
    try {
      localStorage.setItem("fulusi.pt", t);
    } catch (e) {
    }
    S.pushMsg = "اتفعلت التنبيهات على الجهاز ده ✓";
  } catch (e) {
    S.pushMsg = "معرفتش أفعّل التنبيهات: " + (e.code || e.message || "");
  }
  render();
}
async function pushOff() {
  const t = myTok();
  try {
    if (t) await setDoc(doc(S.db, "push", S.user.uid), { tokens: arrayRemove(t) }, { merge: true });
    localStorage.removeItem("fulusi.pt");
    S.pushMsg = "اتقفلت على الجهاز ده.";
  } catch (e) {
    S.pushMsg = "فشل القفل.";
  }
  render();
}
const med = (a) => {
  const v = a.filter((x) => x > 0).sort((x, y) => x - y);
  if (!v.length) return 0;
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};
async function loadGold(force) {
  if (S.goldBusy) return;
  if (!force && (S.goldP && Date.now() - S.goldP.t < 3e5 || Date.now() - S.goldTry < 3e4)) return;
  S.goldBusy = true;
  S.goldTry = Date.now();
  S.goldErr = false;
  try {
    const r = await fetch("https://getdaleelak.com/api/v1/feed.json?category=metals", { cache: "no-cache" });
    if (!r.ok) throw 0;
    const j = await r.json();
    const p = {};
    GK.forEach((k) => {
      const a = (j.assets || []).find((x) => x.id === "GOLD" + k + "K-EGP");
      if (!a || !a.sellers || !a.sellers.length) throw 0;
      p[k] = { b: med(a.sellers.map((x) => +x.buy)), s: med(a.sellers.map((x) => +x.sell)), n: a.sellers.length };
      if (!(p[k].b > 0 && p[k].s > 0)) throw 0;
    });
    const a21 = (j.assets || []).find((x) => x.id === "GOLD21K-EGP");
    S.goldP = { t: Date.now(), at: a21 && a21.observedAt || j.generatedAt || "", p };
    localStorage.setItem("fulusi_gold", JSON.stringify(S.goldP));
  } catch (e) {
    S.goldErr = true;
  }
  S.goldBusy = false;
  if (S.tab === "setup:gd") {
    if ($("#gprices")) paintGold();
    else render();
  }
}
function paintGold() {
  const a = $("#gprices");
  if (a) a.innerHTML = goldPricesHtml(S.goldP, S.goldErr, S.goldBusy);
  const z = $("#zres");
  if (z) z.innerHTML = zakatCalc(S.goldP);
}
function goldTick() {
  if (S.tab !== "setup:gd") {
    clearInterval(S.goldTimer);
    S.goldTimer = null;
    return;
  }
  loadGold(true);
}
function goldHtml() {
  const g = goldGrams(), kind = localStorage.getItem("fulusi_gk") || "save";
  return `<section class="ps p-gd"><p class="eyebrow">سعر الجرام النهارده</p><h2>الدهب</h2><div id="gprices">${goldPricesHtml(S.goldP, S.goldErr, S.goldBusy)}</div>
  <button class="btn sec" id="gdref" type="button">تحديث الأسعار</button>
  <p class="sub" style="font-size:13px">الأسعار من <a href="https://getdaleelak.com" target="_blank" rel="noopener">Daleelak (getdaleelak.com)</a>. استرشادي، والفرق عن محل الصاغة ممكن يبان.</p></section>
  <section class="ps p-gd"><p class="eyebrow">تقدير الزكاة</p><h2>الزكاة على دهبك</h2>
  <label>الدهب ده:</label>${chipsHtml("gk", [["save", "ادخار أو تجارة"], ["wear", "زينة للبس"]], kind)}
  ${GK.map((k) => `<label for="gg${k}">جرامات عيار ${k}</label><input id="gg${k}" data-gg="${k}" type="text" inputmode="decimal" value="${esc(g[k] || "")}">`).join("")}
  <div id="zres">${zakatCalc(S.goldP)}</div>
  <p class="sub" style="font-size:13px">الأوزان بتتحفظ على جهازك بس، ومبتتضافش لحساباتك.</p></section>`;
}
const LK = "fulusi.lk";
const lkGet = () => {
  try {
    return JSON.parse(localStorage.getItem(LK) || "null");
  } catch (e) {
    return null;
  }
};
const lkB64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u)));
const lkUn = (x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0));
async function lkHash(pin, salt) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  return lkB64(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 12e4 }, k, 256));
}
async function lkSetPin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  localStorage.setItem(LK, JSON.stringify({ s: lkB64(salt), h: await lkHash(pin, salt), n: pin.length }));
}
async function lkCheck(pin) {
  const r = lkGet();
  if (!r) return true;
  try {
    return await lkHash(pin, lkUn(r.s)) === r.h;
  } catch (e) {
    return false;
  }
}
function lkClose() {
  const o = document.getElementById("lkov");
  if (o) o.remove();
  document.removeEventListener("keydown", lkKey, true);
}
function lkUnlock() {
  S.lkOn = false;
  S.lkFail = 0;
  lkClose();
  if (app) {
    app.removeAttribute("inert");
    app.removeAttribute("aria-hidden");
  }
}
function lkKey(e) {
  if (!S.lkPress) return;
  if (e.target && e.target.id === "lkpw") return;
  if (/^\d$/.test(e.key)) {
    e.preventDefault();
    S.lkPress(e.key);
  } else if (e.key === "Backspace") {
    e.preventDefault();
    S.lkPress("b");
  }
}
const LKCSS = "#lkov{position:fixed;inset:0;z-index:2147483000;background:var(--page);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;direction:rtl;font-family:inherit}#lkov h2{margin:0;font-size:22px}#lkov .lks{color:var(--ink2);margin:0;font-size:14px;min-height:22px}#lkov .lkd{display:flex;gap:16px;margin:14px 0 4px;direction:ltr}#lkov .lkd i{width:16px;height:16px;border-radius:50%;border:2px solid var(--teal);display:block;transition:background .12s}#lkov .lkd i.on{background:var(--teal)}#lkov .lkd.sh{animation:lksh .35s}#lkov .lkm{min-height:22px;color:var(--red);font-size:14px;margin:0}#lkov .lkg{display:grid;grid-template-columns:repeat(3,76px);gap:14px;direction:ltr;margin-top:6px}#lkov .lkg button{width:76px;height:76px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:28px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}#lkov .lkg button:active{background:var(--tealbg)}#lkov .lkg button.lkx{border:0;background:transparent;font-size:22px;color:var(--ink2)}#lkov .lkl{background:none;border:0;color:var(--ink2);font:inherit;font-size:14px;cursor:pointer;padding:10px;min-height:44px}@keyframes lksh{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}";
try {
  S.db = initializeFirestore(fb, { localCache: persistentLocalCache(), experimentalAutoDetectLongPolling: true });
} catch (e) {
  S.db = initializeFirestore(fb, { experimentalAutoDetectLongPolling: true });
}
if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
  try {
    connectFirestoreEmulator(S.db, "127.0.0.1", 8085);
  } catch (e) {
  }
  try {
    connectAuthEmulator(auth, "http://127.0.0.1:9099");
  } catch (e) {
  }
}
window.__fulusiGuard = { rev: () => S.srvRev, seen: () => S.srvSeen, poke: () => {
  S.srvRev = 0;
  S.srvSeen = true;
} };
try {
  S.pvAs = localStorage.getItem("fulusi.pvAs") || "";
} catch (e) {
}
window.watchAd = null;
try {
  S.goldP = JSON.parse(localStorage.getItem("fulusi_gold") || "null");
} catch (e) {
}
try {
  localStorage.removeItem("fulusi.lkb");
} catch (e) {
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    S.lkHid = Date.now();
    return;
  }
  if (lkGet() && !S.lkOn && S.lkHid && Date.now() - S.lkHid > 3e4) lkShow();
});
lkShow();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) micKill();
});
addEventListener("pagehide", micKill);
addEventListener("beforeunload", micKill);
addEventListener("freeze", micKill);
try {
  new MutationObserver(() => {
    if (!S.recog && !S.recGo) return;
    const b = $("#qmic");
    if (b && !b.classList.contains("rec")) {
      b.classList.add("rec");
      micSay(S.recTxt ? "سمعت: «" + S.recTxt + "». اضغط سجّل." : "بسمعك... اتكلم دلوقتي (اضغط تاني للإيقاف)");
      const q = $("#qin");
      if (q && !q.value && S.recTxt) {
        q.value = S.recTxt;
        qPrev();
      }
    }
  }).observe(app, { childList: true, subtree: true });
} catch (e) {
}
try {
  const x = JSON.parse(localStorage.getItem(ADKEY) || "null");
  if (x && x.no) S.admNo = +x.no || 0;
} catch (e) {
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkAdmin();
});
window.addEventListener("error", (ev) => logErr("general", ev.error || ev.message));
window.addEventListener("unhandledrejection", (ev) => logErr("promise", ev.reason));
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  S.installEv = e;
  if (S.user && S.loaded && S.tab === "settings") render();
});
window.addEventListener("appinstalled", () => {
  S.installEv = null;
  try {
    render();
  } catch (e) {
  }
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {
});
window.addEventListener("load", () => setTimeout(warmCache, 4e3));
window.addEventListener("offline", () => {
  S.syncState = "أوفلاين: بيتحفظ على جهازك";
  paintStatus();
});
window.addEventListener("online", () => {
  S.syncState = "رجع النت، بيتزامن...";
  paintStatus();
});
try {
  const t0 = localStorage.getItem("fulusi.th");
  if (t0) document.documentElement.setAttribute("data-theme", t0);
} catch (e) {
}
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("[data-emp]") : null;
  if (!b) return;
  try {
    openSheet();
  } catch (er) {
  }
}, true);
try {
  const st = document.createElement("style");
  st.textContent = ".qline .mic{flex:0 0 48px;width:48px;height:48px;padding:0;box-sizing:border-box;transition:background .15s,color .15s,box-shadow .15s}.qline .mic .ic{width:22px;height:22px}.qline .mic.on{background:var(--tealbg);color:var(--ink);box-shadow:inset 0 0 0 2px var(--teal)}.qline .mic:active{transform:scale(.96)}";
  document.head.appendChild(st);
} catch (e) {
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-gup]");
  if (b && !S.user) {
    S.authMode = "up";
    S.authWanted = true;
    S.acctOpen = false;
    render();
  }
});
document.addEventListener("click", (e) => {
  if (e.target.closest && e.target.closest("#tourbtn")) maybeTour(true);
});
(() => {
  const st = document.createElement("style");
  st.textContent = "#tour .tr-b{width:100%;max-width:380px;text-align:center;position:relative;padding-top:40px}#tour .tr-skip{border:1px solid var(--line)!important;border-radius:10px!important;background:var(--card)!important;color:var(--ink2)!important;font-size:14px!important;padding:8px 14px!important}#tour .tr-skip{position:absolute;top:0;left:0;background:none;border:0;color:var(--ink3);font:inherit;font-size:15px;padding:10px 6px}#tour .tr-ic{width:112px;height:112px;border-radius:32px;background:#2a6f5c;color:#fff;display:flex;align-items:center;justify-content:center;margin:0 auto 26px}#tour .tr-ic svg{width:54px;height:54px}#tour h2{margin:0 0 10px;font-size:26px}#tour p{margin:0 auto 26px;color:var(--ink2);line-height:1.9;font-size:16px;max-width:300px}#tour .tr-dots{display:flex;gap:8px;justify-content:center;margin-bottom:26px}#tour .tr-dots i{width:8px;height:8px;border-radius:8px;background:var(--line)}#tour .tr-dots i.on{width:24px;background:#2a6f5c}#tour .tr-go{width:100%;min-height:50px;border-radius:14px}.gbar{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--sand);border-radius:14px;padding:10px 12px;margin:0 0 12px;font-size:13px;color:var(--ink2);line-height:1.6}.gbar button{flex:none;border:0;border-radius:10px;background:var(--btn);color:var(--btnt);font:inherit;font-size:13px;padding:8px 12px}";
  document.head.appendChild(st);
})();
try {
  const vc = JSON.parse(localStorage.getItem(VRKEY) || "null");
  if (vc && Array.isArray(vc.r) && Date.now() - (+vc.t || 0) < VRTTL) {
    S.vRules = vc.r;
    S.vrAt = +vc.t || 0;
  }
} catch (e) {
}
try {
  const st = document.createElement("style");
  st.textContent = ".qsc{border-style:dashed!important;color:var(--ink)}.qsbox{margin:8px 0;padding:10px;border:1px dashed var(--line,#bbb);border-radius:14px;background:var(--card)}.qsbox input{margin-bottom:8px}.srcwarn{margin:8px 0;padding:9px 12px;border-radius:12px;background:rgba(224,160,40,.16);color:var(--ink);font-size:13px;line-height:1.6}";
  document.head.appendChild(st);
} catch (e) {
}
setInterval(() => {
  if (S.tab === "debts" && !document.hidden && S.user) loadInShares(true);
}, 6e4);
window.addEventListener("popstate", () => {
  if (S.skipPop > 0) {
    S.skipPop--;
    return;
  }
  if (!layerClosers().length) {
    S.hdepth = 0;
    return;
  }
  const hadSh = !!S.sh;
  S.hdepth = Math.max(S.hdepth - 1, 0);
  closeTop();
  if (hadSh && !S.sh) {
    try {
      drawSheet0();
    } catch (e) {
    }
  }
});
window.addEventListener("hashchange", () => {
  try {
    const tel = $("#toast");
    if (tel) {
      tel.className = "toast";
    }
    clearTimeout(S.toastT);
  } catch (e) {
  }
  S.hdepth = 0;
  S.wlOpen = false;
  S.catOpen = null;
  S.acctOpen = false;
  S.wdd = false;
  S.fmsg = "";
  S.fed = 0;
  S.fdel = 0;
  S.tab = location.hash.replace("#", "") || "home";
  S.flash = "";
  S.setMsg = "";
  S.confirmImp = false;
  S.delId = null;
  S.edId = null;
  if (S.pendEd) {
    S.edId = S.pendEd;
    S.pendEd = null;
  }
  S.wst = { del: false, rst: false, undo: false };
  S.payOpen = null;
  S.delDebt = null;
  S.histOpen = null;
  S.hEdit = null;
  S.hDel = null;
  if (S.sh) {
    S.sh = null;
    drawSheet();
  }
  render();
  scrollTo(0, 0);
});
window.addEventListener("offline", () => {
  S.bootFails++;
});
window.bootRetry = bootRetry;
armBoot();
onAuthStateChanged(auth, (u) => {
  if (S.unsub) {
    S.unsub();
    S.unsub = null;
  }
  stopEnts();
  S.emig = false;
  S.migBusy = false;
  S.user = u;
  S.loaded = false;
  if (!u) {
    stopSubs();
    S.store = S.mainStore = EMPTY$1();
    S.wl = { n: "محفظتي", x: [] };
    S.aw = "main";
    S.srvRev = 0;
    S.srvSeen = false;
    S.guest = true;
    try {
      const g = JSON.parse(localStorage.getItem("fulusi.guest") || "null");
      if (g && Array.isArray(g.e)) {
        S.mainStore = S.store = clean({ ...g, e: cleanE(g.e) });
      }
    } catch (e) {
    }
    S.loaded = true;
    return render();
  }
  S.guest = false;
  S.authWanted = false;
  try {
    localStorage.setItem("fls.tour", "1");
  } catch (e) {
  }
  {
    const t = document.getElementById("tour");
    if (t) t.remove();
  }
  startSubs(u);
  try {
    const c = localStorage.getItem(lsKey(u.uid));
    if (c) {
      loadRoot(JSON.parse(c), true);
      S.loaded = true;
    }
    startPresence(u);
    writeStats(u);
  } catch (e) {
  }
  render();
  S.unsub = onSnapshot(doc(S.db, "users", u.uid), { includeMetadataChanges: true }, (snap) => {
    if (snap.exists()) {
      if (!snap.metadata.hasPendingWrites) {
        loadRoot(snap.data());
        cacheLocal();
      }
    }
    if (!snap.metadata.fromCache && snap.exists()) {
      S.srvRev = +snap.data().updatedAt || 0;
      S.srvSeen = true;
      S.srvAt = Date.now();
    } else if (snap.metadata.fromCache && !S.loaded) return;
    else if (!S.loaded) {
      S.store = S.mainStore = EMPTY$1();
      S.wl = { n: "محفظتي", x: [] };
      S.aw = "main";
    }
    S.loaded = true;
    writeStats(S.user);
    S.syncState = snap.metadata.fromCache ? "شغال أوفلاين" : snap.metadata.hasPendingWrites ? "بيتزامن..." : "متزامن ✓";
    render();
    if (S.emig) startEnts();
    else if (S.entUn) stopEnts();
    if (S.emig) importLate();
    if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites && snap.exists() && !S.emig) {
      applyRecurring();
      setTimeout(migrate, 1500);
    }
  }, () => {
    S.loaded = true;
    S.syncState = "مشكلة في الاتصال";
    render();
  });
});
setTimeout(() => {
  try {
    if (!S.goldP || Date.now() - S.goldP.t > 3e5) loadGold();
  } catch (e) {
  }
}, 1500);
onAuthStateChanged(auth, (u) => {
  if (!u || S.autoAsk || !pushOK()) return;
  S.autoAsk = true;
  if (Notification.permission === "granted") {
    if (!myTok()) setTimeout(() => {
      if (S.user) pushOn();
    }, 2500);
    return;
  }
  if (Notification.permission !== "default") return;
  const go = () => {
    document.removeEventListener("pointerup", go, true);
    if (S.user && Notification.permission === "default") pushOn();
  };
  document.addEventListener("pointerup", go, true);
});
document.addEventListener("click", (e) => {
  const c = e.target.closest && e.target.closest("[data-catop],#csb,#cno");
  if (c) {
    S.catOpen = c.dataset.catop || null;
    render();
    return;
  }
  const b = e.target.closest && e.target.closest("[data-hpay]");
  if (!b) return;
  const id = +b.dataset.hpay;
  const x = S.store.db.find((y) => y.i === id);
  if (x) S.dform.w = x.w;
  location.hash = "#debts";
  setTimeout(() => {
    S.dOpenId = id;
    S.payOpen = id;
    S.payKeep = null;
    S.qsAdd = null;
    render();
  }, 80);
});
try {
  const _xs = document.createElement("style");
  _xs.textContent = XCSS().replace(/^<style>/, "").replace(/<\/style>$/, "");
  document.head.appendChild(_xs);
} catch (e) {
}
document.addEventListener("click", (ev) => {
  const b = ev.target && ev.target.closest ? ev.target.closest("[data-xclose]") : null;
  if (!b) return;
  ev.preventDefault();
  ev.stopPropagation();
  closeTop();
}, true);
