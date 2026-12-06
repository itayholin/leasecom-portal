/* מחוון חיבור לענן — בדיקה אמיתית מול Supabase כל 30 שניות: ירוק = מחובר, אדום = בעיית חיבור */
(function () {
  if (window.__cloudStatus) return; window.__cloudStatus = true;
  var css = '#__cloudpill{position:fixed;top:8px;left:8px;z-index:2147482000;display:flex;align-items:center;gap:8px;font:600 12.5px/1 "Segoe UI",Arial,sans-serif;direction:rtl;color:#fff;background:#0b2545;padding:6px 12px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);opacity:.92;cursor:default}' +
    '#__cloudpill i{width:9px;height:9px;border-radius:50%;background:#e0b73a;box-shadow:0 0 0 3px rgba(224,183,58,.25)}' +
    '#__cloudpill.on i{background:#3ddc84;box-shadow:0 0 0 3px rgba(61,220,132,.25)}' +
    '#__cloudpill.off i{background:#e0554a;box-shadow:0 0 0 3px rgba(224,85,74,.25)}' +
    '@media print{#__cloudpill{display:none!important}}';
  var pill, txt;
  function build() {
    if (pill || !document.body) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    pill = document.createElement('div'); pill.id = '__cloudpill'; pill.title = 'סטטוס חיבור למאגר';
    pill.innerHTML = '<i></i><span>בודק חיבור…</span>'; txt = pill.querySelector('span');
    document.body.appendChild(pill);
  }
  function set(ok, t) { build(); if (!pill) return; pill.className = ok ? 'on' : 'off'; txt.textContent = t; }
  function timeout(ms) { return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); }); }
  async function check() {
    if (!window.sb) return;
    if (navigator.onLine === false) { set(false, 'אין חיבור לענן'); return; }
    try {
      var r = await Promise.race([window.sb.from('portal_profiles').select('user_id').limit(1), timeout(8000)]);
      if (r && r.error) set(false, 'בעיה בחיבור לענן'); else set(true, 'מחובר · ענן');
    } catch (e) { set(false, 'בעיה בחיבור לענן'); }
  }
  function start() {
    build(); check();
    setInterval(check, 30000);
    window.addEventListener('online', check); window.addEventListener('offline', check);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  }
  function boot() {
    var p = window.authReady && window.authReady.then ? window.authReady : Promise.resolve();
    p.then(function () { setTimeout(start, 300); }, function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
