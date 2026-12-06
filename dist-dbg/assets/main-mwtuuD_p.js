(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const scriptRel = "modulepreload";
const assetsURL = function(dep) {
  return "/" + dep;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector(
      "meta[property=csp-nonce]"
    );
    const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
    promise = Promise.allSettled(
      deps.map((dep) => {
        dep = assetsURL(dep);
        if (dep in seen) return;
        seen[dep] = true;
        const isCss = dep.endsWith(".css");
        const cssSelector = isCss ? '[rel="stylesheet"]' : "";
        if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
          return;
        }
        const link = document.createElement("link");
        link.rel = isCss ? "stylesheet" : scriptRel;
        if (!isCss) {
          link.as = "script";
        }
        link.crossOrigin = "";
        link.href = dep;
        if (cspNonce) {
          link.setAttribute("nonce", cspNonce);
        }
        document.head.appendChild(link);
        if (isCss) {
          return new Promise((res, rej) => {
            link.addEventListener("load", res);
            link.addEventListener(
              "error",
              () => rej(new Error(`Unable to preload CSS for ${dep}`))
            );
          });
        }
      })
    );
  }
  function handlePreloadError(err) {
    const e = new Event("vite:preloadError", {
      cancelable: true
    });
    e.payload = err;
    window.dispatchEvent(e);
    if (!e.defaultPrevented) {
      throw err;
    }
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
const LINES = ["فلوسك في أمان، لحظة ونرتّبها لك 💚", "كل جنيه بيتحسب.. ثواني ونبدأ", "بنجهّز محفظتك، ثواني وتبقى جاهزة", "خطوة صغيرة النهارده، راحة بالك بكرة"];
const bl = document.getElementById("bl");
if (bl) bl.textContent = LINES[Math.floor(Math.random() * LINES.length)];
function showRetry() {
  const a = document.getElementById("app");
  if (!a || !a.querySelector(".boot")) return;
  a.innerHTML = '<div style="max-width:380px;margin:0 auto;padding:80px 24px;text-align:center;font-family:Cairo,Tahoma,sans-serif;line-height:1.9"><h2 style="margin:0 0 8px">فلوسي اتأخر في الفتح</h2><p style="margin:0 0 18px;opacity:.8">غالبًا النت بطيء. بياناتك سليمة على حسابك. جرّب تاني.</p><button id="fbr" style="padding:13px 26px;border:0;border-radius:12px;background:#73a89a;color:#fff;font:inherit;font-weight:600">حاول تاني</button></div>';
  document.getElementById("fbr").onclick = () => {
    const reload = () => location.reload();
    try {
      Promise.all([
        navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then((r) => Promise.all(r.map((x) => x.unregister()))) : 0,
        window.caches ? caches.keys().then((k) => Promise.all(k.map((x) => caches.delete(x)))) : 0
      ]).then(reload, reload);
    } catch (e) {
      reload();
    }
  };
}
if (/\.github\.io$/.test(location.hostname)) {
  const t = "https://fulusiii.vercel.app/" + location.search + location.hash;
  document.getElementById("app").innerHTML = `<style>.mv{max-width:420px;margin:0 auto;padding:70px 24px;text-align:center;font-family:Cairo,'Segoe UI',Tahoma,sans-serif}.mv h1{font-size:30px;margin:0 0 10px}.mv p{color:#585254;line-height:1.8;margin:6px 0}.mv a{display:block;margin:22px 0 8px;padding:13px 20px;border-radius:12px;background:#251f21;color:#fff;text-decoration:none;font-weight:600}.mv small{color:#8d8688}</style><div class="mv"><h1>اتنقلنا 👋</h1><p>فلوسي بقى على رابط جديد.</p><p>هتتحوّل لوحدك خلال ثواني. بياناتك محفوظة على حسابك، سجّل دخولك بنفس الإيميل أو حساب جوجل وهتلاقي كل حاجة زي ما هي.</p><a id="mvgo" href="https://fulusiii.vercel.app/">افتح فلوسي</a><small>fulusiii.vercel.app</small></div>`;
  document.getElementById("mvgo").href = t;
  setTimeout(() => location.replace(t), 3500);
} else {
  const timer = setTimeout(showRetry, 25e3);
  __vitePreload(() => import("./app-BjEa_7DN.js"), true ? [] : void 0).then(() => clearTimeout(timer)).catch((err) => {
    console.error("APP_MODULE_FAILED", err);
    clearTimeout(timer);
    showRetry();
  });
}
export {
  __vitePreload as _
};
