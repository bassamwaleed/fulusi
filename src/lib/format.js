// Text + number formatting shared by every view.

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const ntok = (s) => (s.charCodeAt(0) === 45 ? '\u2066' + s + '\u2069' : s);

export const fmt = (n) => ntok(Math.round(n).toLocaleString('en-US')) + ' ج';

export const digits = (s) => String(s).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٫,]/g, '.');

// Money is stored in whole pounds. Every typed amount passes through here, so what reaches the
// store is what the screen shows. "1,500" is fifteen hundred; "12,34" is twelve point three four.
export const AMT_MAX = 10000000;
export const BIG_MSG = 'المبلغ كبير أوي';
export function parseAmt(s) {
  let t = String(s == null ? '' : s).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.');
  t = t.replace(/[\s\u00a0\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '');
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  else t = t.replace(/,/g, '.');
  const v = parseFloat(t);
  return Number.isFinite(v) ? v : 0;
}
export const num = (s) => { const v = parseAmt(s); return v > 0 ? Math.round(v) : 0; };
// Above the cap the form refuses the amount instead of saving it.
export const bigAmt = (s) => parseAmt(s) > AMT_MAX;
// Says out loud that a typed number with piasters was saved as whole pounds.
export const roundNote = (s) => { const v = parseAmt(s); return v > 0 && Math.round(v) !== v ? ' · اتقرب لـ ' + fmt(Math.round(v)) : ''; };

export const mkey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

export const mname = (m) => new Date(m + '-01T12:00:00').toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' });
