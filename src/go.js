// /go/:name redirect + source capture. Lives in its own file so the CSP can
// run without 'unsafe-inline' for scripts (task 7).
const allowed = { fb: 1, insta: 1, tiktok: 1, whatsapp: 1, telegram: 1, direct: 1 };
const m = location.pathname.match(/^\/go\/([^\/]+)/);
const src = (m && decodeURIComponent(m[1])) || new URLSearchParams(location.search).get('src') || 'direct';
const s = allowed[src] ? src : 'direct';
try { localStorage.setItem('fulusi.src', JSON.stringify({ s, t: Date.now() })); } catch (e) {}
setTimeout(() => { location.replace('/?src=' + encodeURIComponent(s)); }, 600);
