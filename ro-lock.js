/* ro-lock.js — נעילת ממשק למשתמש עם הרשאת "קריאה בלבד".
   שדות הזנה וכפתורי עריכה נחסמים; חיפוש, סינון, מיון, מעבר בין לשוניות וייצוא נשארים פעילים.
   (האכיפה האמיתית נעשית בשרת ב-RLS — זו שכבת ממשק בלבד.) */
(function () {
  if (window.__roLock) return; window.__roLock = true;

  var STRONG_FIELD = /search|filter|sort|query|חיפוש|חפש|סינון|סנן|מיון|מיין/i;
  var UNSAFE_FIELD = /\bnew|חדש|\badd|הוסף|rename|\bname|שם |שם$|לדוגמה|e\.g\./i;
  var SAFE_FIELD = /תצוגה|טווח|תקופה|period|range|view|zoom|company|entity|חברה|ישות|פרויקט|יחידה|mode|lang|theme|עמוד|page|limit|group|קבץ|קיבוץ|פרמטר|year|month|שנה|חודש|sel$/i;
  var UNSAFE_BTN = /הוסף|הוספ|מחק|מחיק|שמור|שמירה|ערוך|עריכ|עדכן|עדכון|ייבוא|יבוא|ייבא|יבא|קליט|צור |יצירה|(?<![\u0590-\u05FF])חדש(?![\u0590-\u05FF])|שכפל|העלא|העלה|צרף|הדבק|שחזר|שחזור|העתק מ|סמן כ|סיום העסקה|החזרה לפעילים|התחל מחדש|טען נתוני|טעינת|\badd\b|delete|remove|save|edit|import|upload|create|\bnew\b|duplicate|paste|restore|השבת|העבר ל|✏|🗑|➕|＋|^\s*[▲▼↑↓⬆⬇]\s*$|^\+|\+ /i;
  var SAFE_BTN = /ייצוא|יצוא|export|הדפס|print|png|pdf|excel|הורד|download|סנן|סינון|חיפוש|נקה סינון|סגור|close|ביטול|בטל|חזרה|הבא|הקודם|next|prev|פתח|הצג|הסתר|הרחב|כווץ|מסך מלא/i;

  function textOf(el) {
    var cls = (el.className && typeof el.className === 'string') ? el.className : '';
    return [(el.innerText || el.textContent || '').slice(0, 60), el.title || '', el.getAttribute('aria-label') || '', el.id || '', cls, el.getAttribute('data-action') || '', el.name || ''].join(' ');
  }

  function toast(msg) {
    var t = document.getElementById('roToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'roToast'; t.setAttribute('dir', 'rtl');
      t.style.cssText = 'position:fixed;bottom:48px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#1e293b;color:#fff;padding:9px 16px;border-radius:10px;font:600 13px Arial,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.35);transition:opacity .3s;pointer-events:none';
      document.body.appendChild(t);
    }
    t.textContent = msg || '🔒 מצב קריאה בלבד — אין הרשאה לשנות נתונים';
    t.style.opacity = 1; clearTimeout(t._h); t._h = setTimeout(function () { t.style.opacity = 0; }, 2200);
  }

  function labelText(el) {
    var s = '';
    if (el.labels && el.labels.length) s += ' ' + el.labels[0].textContent;
    var p = el.parentElement; if (p && p.tagName === 'LABEL') s += ' ' + p.textContent.slice(0, 40);
    return s;
  }

  function fieldSafe(el) {
    if (el.type === 'search') return true;
    if (el.type === 'range' || el.type === 'color') return true;
    if (el.closest && el.closest('[data-ro-safe]')) return true;
    var hint = [el.id, el.name, el.className && typeof el.className === 'string' ? el.className : '', el.placeholder || '', el.getAttribute('aria-label') || '', el.title || '', labelText(el)].join(' ');
    if (STRONG_FIELD.test(hint)) return true;
    if (UNSAFE_FIELD.test(hint)) return false;
    if (SAFE_FIELD.test(hint)) return true;
    var host = el.closest && el.closest('[class*="filter" i],[id*="filter" i],[class*="search" i],[id*="search" i]');
    if (host && !(el.closest('dialog,.modal,[role=dialog],form'))) return true;
    return false;
  }

  function lockField(el) {
    if (el.__roDone) return; el.__roDone = true;
    var tag = el.tagName, type = (el.type || '').toLowerCase();
    if (tag === 'INPUT' && /^(button|submit|reset|image|hidden)$/.test(type)) return;
    if (fieldSafe(el)) return;
    el.setAttribute('data-ro', '1');
    if (tag === 'SELECT' || type === 'checkbox' || type === 'radio' || type === 'file') el.disabled = true;
    else if (el.isContentEditable && tag !== 'INPUT' && tag !== 'TEXTAREA') el.setAttribute('contenteditable', 'false');
    else el.readOnly = true;
    el.style.cursor = 'not-allowed';
  }

  var pending = false;
  function scan() {
    pending = false;
    var els = document.querySelectorAll('input,textarea,select,[contenteditable="true"],[contenteditable=""]');
    for (var i = 0; i < els.length; i++) lockField(els[i]);
  }
  function schedule() { if (!pending) { pending = true; (window.requestAnimationFrame || setTimeout)(scan); } }

  function blockedControl(el) {
    var host = el.closest ? el.closest('button,[role=button],a,[onclick],summary,label,input[type=button],input[type=submit]') : null;
    if (!host) return false;
    if (host.closest && host.closest('[data-ro-safe]')) return false;
    var plain = (host.innerText || host.textContent || '').trim();
    if (/^[✕×✖xX]$/.test(plain) && host.closest && host.closest('.modal,dialog,[role=dialog],.overlay,.popup,.drawer,[class*="modal" i]')) return false;
    var t = textOf(host);
    if (host.tagName !== 'BUTTON' && host.getAttribute('role') !== 'button' && host.tagName !== 'SUMMARY' && !(host.tagName === 'INPUT')) {
      /* קישורים/אלמנטים כלליים (כותרות משימה, שורות טבלה): חוסמים רק לפי אייקון או מאפיין מפורש, לא לפי טקסט חופשי */
      var meta = [host.title || '', host.getAttribute('aria-label') || '', host.id || '', (typeof host.className === 'string' ? host.className : ''), host.getAttribute('data-action') || ''].join(' ');
      if (/✏|🗑|➕|＋/.test(plain.slice(0, 6))) return true;
      return UNSAFE_BTN.test(meta) && !SAFE_BTN.test(meta);
    }
    if (SAFE_BTN.test(t) && !UNSAFE_BTN.test(t)) return false;
    return UNSAFE_BTN.test(t);
  }

  window.__roClassify = blockedControl;

  function stop(e, msg) { e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation(); toast(msg); }

  document.addEventListener('click', function (e) {
    var el = e.target; if (!el || !el.closest) return;
    if (el.closest('#roToast')) return;
    if (el.tagName === 'INPUT' && el.hasAttribute('data-ro') && el.type !== 'text') { stop(e); return; }
    if (blockedControl(el)) stop(e);
  }, true);
  ['dblclick', 'contextmenu'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var el = e.target; if (!el || !el.closest) return;
      if (el.closest('td,tr,[class*="cell" i],[class*="row" i]') && !el.closest('thead,[data-ro-safe]')) {
        if (ev === 'dblclick') stop(e);
      }
    }, true);
  });
  ['keydown', 'beforeinput', 'input', 'change', 'paste', 'cut'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var el = e.target; if (!el || !el.hasAttribute) return;
      if (el.hasAttribute('data-ro') || (el.closest && el.closest('[data-ro]'))) {
        if (ev === 'keydown' && (e.key === 'Tab' || e.key.indexOf('Arrow') === 0 || e.key === 'Escape' || e.ctrlKey && /^[ac]$/i.test(e.key))) return;
        stop(e);
      }
    }, true);
  });
  document.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) stop(e);
  }, true);
  document.addEventListener('dragover', function (e) {
    if (e.dataTransfer && e.dataTransfer.types && [].indexOf.call(e.dataTransfer.types, 'Files') >= 0) e.preventDefault();
  }, true);
  document.addEventListener('submit', function (e) { stop(e); }, true);

  function start() {
    scan();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    setInterval(scan, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
