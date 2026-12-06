// Bank SMS parsing: turns a bank message into amount/date/merchant.

// Local helpers. ymd is duplicated from core04 on purpose: this module must not
// import the core modules (they import it), and the split left these two names
// undefined here, which broke any bank SMS that carried a date (fixed in task 10).
const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export const SMS_MON = { يناير: 1, فبراير: 2, مارس: 3, ابريل: 4, أبريل: 4, إبريل: 4, مايو: 5, يونيو: 6, يوليو: 7, اغسطس: 8, أغسطس: 8, سبتمبر: 9, اكتوبر: 10, أكتوبر: 10, نوفمبر: 11, ديسمبر: 12, jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };

export function smsNum(s) {
  s = String(s).trim(); if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.'); else s = s.replace(/,/g, '');
  const v = parseFloat(s); return Number.isFinite(v) && v > 0 && v < 1e9 ? Math.round(v * 100) / 100 : 0;
}

export function smsDate(t) {
  const now = new Date(); const ok = (y, m, d) => { if (y < 100) y += 2000; const dt = new Date(y, m - 1, d, 12); if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d || y < 2020) return null; if (dt > new Date(now.getTime() + 864e5)) return null; return { s: ymd(dt), span: 0 }; };
  let m;
  if ((m = t.match(/(?<![\d.\/-])(20\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})(?![\d])/))) { const r = ok(+m[1], +m[2], +m[3]); if (r) return { s: r.s, raw: m[0] }; }
  if ((m = t.match(/(?<![\d.\/-])(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4}|\d{2})(?![\d])/))) { const r = ok(+m[3], +m[2], +m[1]); if (r) return { s: r.s, raw: m[0] }; }
  if ((m = t.match(/(?<![\d.\/-])(\d{1,2})[\s-]+([A-Za-z\u0621-\u064a]{3,9})\.?,?[\s-]+(\d{4}|\d{2})(?![\d])/))) { const mo = SMS_MON[m[2].toLowerCase()] || SMS_MON[m[2].toLowerCase().slice(0, 3)]; if (mo) { const r = ok(+m[3], mo, +m[1]); if (r) return { s: r.s, raw: m[0] }; } }
  if ((m = t.match(/(?<![\d.\/-])(\d{1,2})\/(\d{1,2})(?![\d\/.:])/))) { let y = now.getFullYear(); let r = ok(y, +m[2], +m[1]); if (!r) r = ok(y - 1, +m[2], +m[1]); if (r) return { s: r.s, raw: m[0] }; }
  return null;
}

export function parseBankSms(raw) {
  let t = String(raw || '').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c\ufeff\u0640]/g, '').replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/٬/g, ',').replace(/٫/g, '.').replace(/[إأآ]/g, 'ا').replace(/\s+/g, ' ').trim();
  if (t.length < 8 || !/\d/.test(t)) return { ok: false };
  if (/(usd|eur|gbp|sar|aed|\$|€|£|دولار|يورو|ريال|درهم)/i.test(t) && !/(egp|l\.?e\b|جنيه|ج\.م|جم)/i.test(t)) return { ok: false, why: 'cur' };
  const dt = smsDate(t); let body = t; if (dt) body = body.replace(dt.raw, ' ');
  body = body.replace(/\b\d{1,2}:\d{2}(:\d{2})?\s*(am|pm|ص|م)?\b/gi, ' ');
  const N = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:[.,]\\d{1,2})?)', CUR = '(?:egp|l\\.?e\\.?|جنيه(?:ا|ات)?|ج\\.?م\\.?|جم)';
  const cands = []; let m; const reA = new RegExp('(?:' + CUR + '\\s*' + N + '(?![\\d])|' + N + '\\s*' + CUR + '(?![a-z\\u0621-\\u064a]))', 'gi');
  while ((m = reA.exec(body))) cands.push({ v: smsNum(m[1] || m[2]), at: m.index, txt: m[0] });
  if (!cands.length) { const reB = new RegExp('(?:بمبلغ|مبلغ|قيمه|قيمة|amount|amt|of)\\s*[:\\-]?\\s*' + N, 'gi'); while ((m = reB.exec(body))) cands.push({ v: smsNum(m[1]), at: m.index, txt: m[0] }); }
  const good = cands.filter((c) => c.v > 0 && !/(balance|bal\b|avail|رصيد|الرصيد|المتاح|متاح|limit|حد)/i.test(body.slice(Math.max(0, c.at - 28), c.at + 2)) && !/(fee|fees|commission|رسوم|عموله|مصاريف)/i.test(body.slice(Math.max(0, c.at - 16), c.at + 2)));
  const amtC = good[0]; if (!amtC) return { ok: false };
  const lc = body.toLowerCase();
  if (/(محفظتك|محافظك|حساب اخر لك|حسابك الاخر|بين حساباتك|تحويل داخلي|بين حسابينك|to your (own )?(wallet|account)|between your (own )?(accounts|wallets)|own account|internal transfer|self transfer)/i.test(lc)) return { ok: false, why: 'own' };
  const reI = /(received|credited|credit of|deposit|deposited|salary|refund|incoming|ايداع|اضافه|اضافة|استلمت|استلام|استلم|وصلك|وصلتك|تم اضافه|تحويل وارد|مرتب|استرداد|حولك|تحويل من|محول اليك|you got|has been added|added to)/i;
  const reO = /(purchase|spent|debited|debit|withdrawal|withdrawn|paid|payment|pos\b|you sent|sent|transfer to|transferred|bill|خصم|سحب|شراء|دفع|دفعت|سداد|سددت|حولت|تم تحويل|تحويل صادر|تحويل الي|تحويل الى|محول الي|فاتوره|مشتريات|عمليه)/i;
  const iI = lc.search(reI), iO = lc.search(reO); let kind = '';
  if (iI < 0 && iO < 0) return { ok: false }; else if (iO < 0) kind = 'i'; else if (iI < 0) kind = 'o'; else kind = iI < iO ? 'i' : 'o';
  if (/(تحويل من|from)/i.test(lc) && /(received|استلمت|وصلك|وارد|credited)/i.test(lc)) kind = 'i';
  const stop = '(?=\\s+(?:on|at|ref|using|via|card|bal|balance|avail|date|time|from|to|is|has|was|for|with|approved|successful|completed|successfully)\\b|\\s+(?:بتاريخ|يوم|الساعه|رصيد|الرصيد|عبر|بطاقه|كارت|برقم|رقم|عن|في|بمبلغ|بقيمه|مبلغ|تم|و)\\s|[.;,\\n،]|\\s*\\d{1,2}[\\/.-]\\d|\\s*$)';
  const preO = '(?:at|to|لدى|لدي|الى|الي|عند|المستفيد|beneficiary|merchant|payee|تاجر|لصالح)', preI = '(?:from|من|المرسل|sender|by)';
  const reM = new RegExp('(?:^|[\\s:])' + (kind === 'i' ? preI : preO) + '\\s*[:\\-]?\\s+([^.;\\n،]{2,60}?)' + stop, 'gi');
  let merch = ''; const bad = /^(card|account|acct|your|my|a\/c|حساب|بطاقه|كارت|الحساب|رصيد|egp|le|جنيه|\d{1,3}(,\d{3})*(\.\d+)?$)/i;
  while ((m = reM.exec(body))) { const c = m[1].trim().replace(/^(the|ال)\s+/i, ''); if (c && !bad.test(c) && !/^[\d*x\s-]+$/i.test(c) && !/(card|account|بطاقه|حساب)\s*(ending|no|رقم|\*|\d)/i.test(c)) { merch = c; break; } }
  let tr = /(transfer|instapay|انستا|تحويل|حولت|حولك|vodafone cash|فودافون كاش)/i.test(lc);
  merch = merch.replace(/[^\w\u0621-\u064a \-&'.]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  merch = merch.replace(/\d[\d\s*xX-]{4,}/g, ' ').replace(/\s+/g, ' ').trim();
  const bank = (lc.match(/(cib|banque misr|بنك مصر|nbe|الاهلي|الأهلي|instapay|انستاباي|vodafone cash|فودافون كاش|meeza|ميزه|qnb|hsbc|alex ?bank|aaib|fawry|فوري|orange cash|اورنج كاش|etisalat cash|اتصالات كاش)/i) || [])[1] || '';
  return { ok: true, kind, amt: amtC.v, merchant: merch, date: dt ? dt.s : '', transfer: tr, bank };
}
