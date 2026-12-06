/* חלונות הודעה/אישור/קלט פנימיים — במקום alert/confirm/prompt של הדפדפן (שמציגים את כתובת האתר).
   uiConfirm(msg, okText) -> Promise<boolean> ; uiPrompt(msg, value) -> Promise<string|null> ; window.alert מוחלף בחלון הודעה לא חוסם. */
(function () {
  if (window.__uiDialogLoaded) return; window.__uiDialogLoaded = true;
  var css = '.__uid-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;direction:rtl;font-family:inherit}' +
    '.__uid-box{background:#fff;color:#0f172a;border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,.35);width:min(420px,92vw);padding:20px 22px;font-size:15px;line-height:1.6}' +
    '.__uid-msg{white-space:pre-wrap;margin-bottom:16px;word-break:break-word}' +
    '.__uid-in{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:8px;border:1px solid #cbd5e1;margin-bottom:16px;font:inherit;direction:ltr}' +
    '.__uid-row{display:flex;gap:8px;justify-content:flex-start}' +
    '.__uid-row button{font:inherit;font-size:14px;padding:8px 18px;border-radius:8px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a;cursor:pointer}' +
    '.__uid-row button.p{background:#2563eb;border-color:#2563eb;color:#fff;font-weight:600}';
  function ensureCss() {
    if (document.getElementById('__uid-css')) return;
    var st = document.createElement('style'); st.id = '__uid-css'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }
  function dlg(msg, o) {
    o = o || {};
    return new Promise(function (res) {
      ensureCss();
      var ov = document.createElement('div'); ov.className = '__uid-ov'; ov.dir = 'rtl';
      var box = document.createElement('div'); box.className = '__uid-box';
      var m = document.createElement('div'); m.className = '__uid-msg'; m.textContent = String(msg == null ? '' : msg); box.appendChild(m);
      var inp = null;
      if (o.input) { inp = document.createElement('input'); inp.type = 'text'; inp.className = '__uid-in'; inp.value = o.value || ''; box.appendChild(inp); }
      var row = document.createElement('div'); row.className = '__uid-row';
      var ok = document.createElement('button'); ok.className = 'p'; ok.textContent = o.okText || 'אישור'; row.appendChild(ok);
      var no = null;
      if (!o.alert) { no = document.createElement('button'); no.textContent = 'ביטול'; row.appendChild(no); }
      box.appendChild(row); ov.appendChild(box); (document.body || document.documentElement).appendChild(ov);
      var cancelVal = o.input ? null : false;
      function done(v) { document.removeEventListener('keydown', key, true); ov.remove(); res(v); }
      function key(e) {
        if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); done(o.alert ? true : cancelVal); }
        else if (e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); done(o.input ? inp.value : true); }
      }
      document.addEventListener('keydown', key, true);
      ok.addEventListener('click', function () { done(o.input ? inp.value : true); });
      if (no) no.addEventListener('click', function () { done(cancelVal); });
      ov.addEventListener('mousedown', function (e) { if (e.target === ov) done(o.alert ? true : cancelVal); });
      setTimeout(function () { (inp || ok).focus(); if (inp) inp.select(); }, 20);
    });
  }
  window.uiConfirm = function (msg, okText) { return dlg(msg, { okText: okText }); };
  window.uiPrompt = function (msg, value) { return dlg(msg, { input: true, value: value }); };
  window.uiAlert = function (msg) { return dlg(msg, { alert: true }); };
  window.alert = function (msg) { dlg(msg, { alert: true }); };
})();
