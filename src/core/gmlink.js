// The جمعية member link: one random token per جمعية, a public read-only document that the
// member page opens without an account, and the message that carries it on WhatsApp.
// Nothing here collects or pays anything; the page only shows the schedule.
import { S } from '../state.js';
import { setDoc, doc } from '../firebase.js';
import { fmt } from '../lib/format.js';
import { memberView } from '../lib/gmturn.js';

const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const newLinkToken = () => {
  const a = new Uint8Array(20);
  crypto.getRandomValues(a);
  return [...a].map((b) => A[b % 32]).join('');
};

export const LINK_BASE = 'https://fulusiii.vercel.app/gm.html';

export const gmLinkFor = (token, k) => LINK_BASE + '?t=' + token + '&k=' + k;

// The day the جمعية pays on: the chosen day, else the start date's day, clamped to 1..28
// so it exists in February too.
export const payDayOf = (g) => {
  const want = Math.round(+g.dd || 0);
  if (want >= 1 && want <= 28) return want;
  const m = String(g.sd || '').match(/^[0-9]{4}-[0-9]{2}-([0-9]{2})$/);
  const d = m ? +m[1] : 0;
  return d >= 1 && d <= 28 ? d : 1;
};

// What the public document carries. Nothing personal: the جمعية's name and its schedule,
// never the members' names or the owner's email. The numbers are clamped to what the
// database rules accept, so a stray value cannot make the link fail to save.
export const gmPublicPayload = (g) => ({
  o: S.user ? S.user.uid : '',
  n: String(g.n || 'جمعية').slice(0, 24),
  a: Math.max(0, Math.round(+g.a || 0)),
  m: Math.min(60, Math.max(1, Math.round(+g.m || 0))),
  s: String(g.s || S.THIS),
  dd: payDayOf(g),
  u: Date.now(),
});

export async function gmSaveLink(g) {
  if (!S.user) return { ok: false, err: 'اعمل حساب الأول عشان اللينك يشتغل.' };
  const token = (g.gl && g.gl.t) || newLinkToken();
  const payload = gmPublicPayload(g);
  try {
    await setDoc(doc(S.db, 'glinks', token), payload);
    return { ok: true, token };
  } catch (e) {
    return { ok: false, token, err: 'مقدرناش نجهّز اللينك. لو دي أول مرة، ممكن تكون قواعد قاعدة البيانات لسه محتاجة تحديث.' };
  }
}

// Keeps a published link current after the owner edits the جمعية. Runs with the other
// share writes on every save; a failure here must never block saving an entry.
export async function syncGlinks() {
  if (!S.user || !S.store.gm.some((g) => g.gl && g.gl.t)) return;
  const done = S.glLast || (S.glLast = new Map());
  for (const st of [S.mainStore, ...S.wl.x.map((w) => w.d)]) {
    for (const g of st.gm) {
      if (!g.gl || !g.gl.t) continue;
      const p = gmPublicPayload(g);
      const sig = JSON.stringify(p);
      if (done.get(g.gl.t) === sig) continue;
      try {
        await setDoc(doc(S.db, 'glinks', g.gl.t), p);
        done.set(g.gl.t, sig);
      } catch (e) { /* the next save tries again */ }
    }
  }
}

export const gmWaText = (g, k, name) => {
  const v = memberView(gmPublicPayload(g), k, new Date());
  const token = g.gl && g.gl.t;
  const who = String(name || '').trim();
  return 'أهلاً' + (who ? ' يا ' + who : '') + ' 👋\n'
    + 'دي تفاصيل دورك في جمعية «' + v.name + '»:\n'
    + '• دورك: الشهر ' + v.turn + ' من ' + v.months + '\n'
    + '• ميعادك: ' + v.dateText + '\n'
    + '• القسط: ' + fmt(v.amount) + ' في الشهر\n'
    + '• هتقبض في دورك: ' + fmt(v.total) + '\n'
    + (v.nextTurnText ? '• الدور اللي بعدك: ' + v.nextTurnText + '\n' : '')
    + 'افتح لينكك تشوف كل حاجة: ' + (token ? gmLinkFor(token, v.turn) : '');
};

export const waHref = (text) => 'https://wa.me/?text=' + encodeURIComponent(text);
