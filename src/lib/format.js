// Text + number formatting shared by every view.

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const ntok = (s) => (s.charCodeAt(0) === 45 ? '\u2066' + s + '\u2069' : s);

export const fmt = (n) => ntok(Math.round(n).toLocaleString('en-US')) + ' ج';

export const digits = (s) => String(s).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٫,]/g, '.');

export const num = (s) => { const v = parseFloat(digits(s)); return Number.isFinite(v) && v > 0 ? v : 0; };

export const mkey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

export const mname = (m) => new Date(m + '-01T12:00:00').toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' });
