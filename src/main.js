// Boot: redirect legacy github.io visits, randomise the boot line, load the app
// bundle, and show a retry card if it stalls. Moved out of index.html so the
// CSP can drop 'unsafe-inline' later (task 7).
const LINES = ["بنجهّز محفظتك، لحظة واحدة 💚", "كل جنيه بيتحسب.. ثواني ونبدأ", "بنجهّز محفظتك، ثواني وتبقى جاهزة", "خطوة صغيرة النهارده، راحة بالك بكرة"];
const bl = document.getElementById('bl');
if (bl) bl.textContent = LINES[Math.floor(Math.random() * LINES.length)];

function showRetry() {
  const a = document.getElementById('app');
  if (!a || !a.querySelector('.boot')) return;
  a.innerHTML = '<div style="max-width:380px;margin:0 auto;padding:80px 24px;text-align:center;font-family:Cairo,Tahoma,sans-serif;line-height:1.9"><h2 style="margin:0 0 8px">فلوسي اتأخر في الفتح</h2><p style="margin:0 0 18px;opacity:.8">غالبًا النت بطيء. بياناتك سليمة على حسابك. جرّب تاني.</p><button id="fbr" style="padding:13px 26px;border:0;border-radius:12px;background:#73a89a;color:#fff;font:inherit;font-weight:600">حاول تاني</button></div>';
  document.getElementById('fbr').onclick = () => {
    const reload = () => location.reload();
    try {
      Promise.all([
        navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then((r) => Promise.all(r.map((x) => x.unregister()))) : 0,
        window.caches ? caches.keys().then((k) => Promise.all(k.map((x) => caches.delete(x)))) : 0,
      ]).then(reload, reload);
    } catch (e) { reload(); }
  };
}

const timer = setTimeout(showRetry, 25000);
import('./app.js').then(() => clearTimeout(timer)).catch((err) => { console.error('APP_MODULE_FAILED', err); clearTimeout(timer); showRetry(); });
