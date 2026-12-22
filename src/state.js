// Shared mutable app state. Kept in one object so every module can read and write it.
import { mkey } from './lib/format.js';

export const EMPTY = () => ({ inc: 0, gn: '', gt: 0, np: 50, sp: 20, e: [], nx: 1, bg: {}, sbg: {}, rc: [], gl: [], qk: [], db: [], gm: [], wl: [], bk: {}, sc: [], cc: [], ic: [], ro: true, th: 'auto', num: 'en', adU: 0, adF: null, fa: [{ i: 1, n: 'كاش', t: 'cash', b: 0 }], tf: [], fl: 0, fi: 0, sal: null, salm: {}, lt: 0, ltSeen: 0, ltc: '', subSeen: '', fn: 0, nrev: 1, nrh: 21 });

export const S = {};

S.db = undefined;

S.now = new Date();

S.THIS = mkey(S.now);

S.wdd = false;

S.mainStore = EMPTY();
S.wl = { n: 'محفظتي', x: [] };
S.aw = 'main';

S.guest = false;
S.authWanted = false;
S.user = null;
S.store = EMPTY();
S.tab = location.hash.replace('#', '') || 'home';
S.viewMonth = S.THIS;

S.loaded = false;
S.syncState = '';
S.unsub = null;
S.flash = '';
// A visitor with no account lands on the sign-up screen (account wall); returning
// users still land on sign-in through the SIGNIN_FLAG path.
S.authMode = 'up';
S.authErr = '';

S.srvRev = 0;
S.srvSeen = false;
S.srvAt = 0;

S.wlegacy = false;

S.emig = false;

S.eBase = new Map(); // sig of each entry as last seen on the server, for merge-on-write
S.rootBase = ''; // sig of the non-entry fields of users/{uid} as last seen on the server
S.ents = null;
S.entsReady = false;
S.entSnap = new Map();
S.entUn = null;
S.migBusy = false;

S.lateRaw = null;
S.lateBusy = false;

S.cfg = null;
S.sub = null;
S.cfgReady = false;
S.subReady = false;
S.isAdm = false;
S.allSubs = [];
S.subUns = [];
S.admMsg = '';
S.admU = null; // the account open on the admin's detail screen: { uid, email, loading, err, doc, entries }

S.pvAs = '';

S.lifeShown = false;
// The first-expense nudge: closed on this device now, and the account flag (store.fn) keeps it closed.
S.fnX = false;
S.lifeReqMsg = '';

// The key of the subscription notice this session already showed, so a snapshot that lands
// before the write reaches the server cannot open the same one a second time.
S.actShown = '';

S.lifeReq = null;
S.lifeReqUid = '';

S.presT = null;
S.presBeat = null;
S.presVis = false;

S.statE = null;

S.pushDoc = null;
S.pushMsg = '';
S.pushPerm = null;
S.pushBusy = false;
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

S.recTxt = '';
S.recog = null;
S.recEnd = 0;
S.recTO = 0;
S.recWD = 0;
S.recGo = 0;
S.recId = 0;

S.pdiag = [];

S.admChk = 0;
S.offPending = false;   // saved on the device while offline, still waiting for the merge
S.offAdd = [];          // the entries created while offline, still waiting for that merge
S.entPend = new Map();  // split mode: entries changed here and not yet confirmed by the server

S.admX = { push: [], bc: [], stats: [], fb: [], log: [], pres: [], banned: [], err: [], life: [], codes: [], req: [], users: [] };

S.admNo = 0;

S.errLogged = 0;

S.qsAdd = null;

S.goalEd = null;
S.goalErr = '';

S.installEv = null;

S.toastT = null;

S.digBusy = false;

S.sh = null;

S.gImp = false;
S.gTry = 0;

S.qForce = '';
S.qPending = [];

S.vRules = [];
S.vqList = [];
S.qEditFrom = null;
S.vqSent = {};

S.vrAt = 0;
S.vrBusy = false;

S.dty = '';
S.dcgf = '';
S.dcgNew = '';
S.dKeep = {};

S.histOpen = null;
S.hEdit = null;
S.hDel = null;

S.gmOpen = {};

S.gmLinkOpen = null;

S.glMsg = '';
S.gmEdit = null;
S.gmForm = null;

S.payKeep = null;
S.dsrcOn = false;
S.dsrcFa = undefined;

S.dform = { w: 'me' };
S.dOpenId = null;
S.dAddOpen = false;
// The settled debts/جمعيات sit behind one row so a finished item never crowds the list.
S.dSetOpen = false;
S.gmDoneOpen = false;
S.dincFa = undefined;
S.payOpen = null;
S.payBusy = false;
S.payErr = '';
S.dmsg = '';
S.delDebt = null;
S.gmCardOpen = null;
S.inOpen = false;
S.wlDel = null;

S.shAttached = false;

S.shOwn = null;
S.shLast = new Map();
S.shBusy = false;
S.shAgain = false;
S.shOpen = null;
S.shMsg = '';
S.inShares = [];
S.inState = '';
S.inAt = 0;
S.ownAt = 0;
S.codeSt = new Map();
S.memOwn = [];
S.shCodeMsg = '';

S.wst = { del: false, rst: false, undo: false };
S.wmsg = '';

S.fmsg = '';
S.cardPay = null; // the card whose «سداد» form is open on the accounts page
S.fed = 0;
S.fdel = 0;
S.ftype = 'bank';

S.delId = null;
S.edId = null;
S.edErr = '';
S.rowOpen = null;
S.pendEd = null;

S.salEd = false;
S.salEdFa = 0;
S.slmsg = '';

S.rtab = 'moves';
S.lq = '';
S.lc = 'all';
S.lfOpen = false;
S.lfRows = [];

S.confirmImp = false;
S.setMsg = '';
S.rcCat = 'bills';

S.adel = { s: 0, msg: '', busy: false };

S.fastMsg = false;
S.admQ = '';
S.admUQ = '';
S.admUPage = 0;

S.admSec = '';

S.admLQ = '';

S.ntLast = 0;

S.hdepth = 0;
S.skipPop = 0;
S.wlOpen = false;
S.catOpen = null;
S.acctOpen = false;

S.bootT = null;
S.bootFails = 0;

S.autoAsk = false;
