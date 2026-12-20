/* Site languages (owner, 2026-12-20): English, Spanish, French, German, Italian, Portuguese.
   English by default for everyone; nothing is picked automatically. The visitor's choice is saved on the device.
   How it works: every piece of English text on the page (text and the title / aria-label / alt / placeholder
   attributes) is looked up in the chosen language's table and swapped in place. A watcher does the same for text
   added later (dialogs, TV mode screens). Only the chosen language's table is downloaded, when it is needed. */
(function () {
  var LANGS = [['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['pt', 'Português']];
  var KEY = 'pf.lang', V = '2';
  // Tables sit in i18n/ beside this file, so pages in sub-folders (phone/) find them too
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*(\?.*)?$/, '') || 'shared/';
  var cur = 'en', dict = null, used = false, subs = [];
  var ATTRS = ['title', 'aria-label', 'alt', 'placeholder'];
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|CODE)$/;

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function look(en) {
    if (cur === 'en' || !dict) return null;
    var k = norm(en); if (!k) return null;
    var t = dict[k]; return typeof t === 'string' && t ? t : null;
  }
  function skipEl(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentNode) {
      if (SKIP.test(e.tagName) || e.hasAttribute('data-no-i18n') || e.isContentEditable) return true;
    }
    return false;
  }
  function doText(n) {
    var v = n.nodeValue;
    if (n._set === undefined || v !== n._set) n._en = v;   // first sight, or the page changed it since
    var en = n._en, t = look(en), out = en;
    if (t) { var m = en.match(/^(\s*)[\s\S]*?(\s*)$/); out = m[1] + t + m[2]; }
    n._set = out; if (v !== out) n.nodeValue = out;
  }
  function doAttrs(el) {
    var st = el._i18n || (el._i18n = {});
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var v = el.getAttribute(a), s = st[a];
      if (!s || v !== s.set) s = st[a] = { en: v };
      var t = look(s.en), out = t || s.en;
      s.set = out; if (v !== out) el.setAttribute(a, out);
    });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (root.parentNode && !skipEl(root.parentNode)) doText(root); return; }
    if (root.nodeType !== 1 || skipEl(root)) return;
    doAttrs(root);
    var tw = document.createTreeWalker(root, 5, { acceptNode: function (n) {
      if (n.nodeType === 1) return SKIP.test(n.tagName) || n.hasAttribute('data-no-i18n') ? 2 : 1;
      return /\S/.test(n.nodeValue) ? 1 : 3;
    } }), n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function all() {
    walk(document.body);
    var tt = document.querySelector('title');
    if (tt) { if (tt._en === undefined || tt.textContent !== tt._set) tt._en = tt.textContent; var t = look(tt._en) || tt._en; tt._set = t; if (tt.textContent !== t) tt.textContent = t; }
  }
  var mo = new MutationObserver(function (list) {
    if (cur === 'en' && !used) return;
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]); }
      else if (m.type === 'characterData') { var n = m.target; if (n.nodeValue !== n._set && n.parentNode && !skipEl(n.parentNode)) doText(n); }
      else if (m.type === 'attributes') { var el = m.target, s = el._i18n && el._i18n[m.attributeName]; if (!s || el.getAttribute(m.attributeName) !== s.set) { if (!skipEl(el)) doAttrs(el); } }
    }
  });

  function load(l, done) {
    if (l === 'en') { done(); return; }
    var T = window.PF_I18N || (window.PF_I18N = {});
    if (T[l]) { done(); return; }
    var s = document.createElement('script'); s.src = BASE + 'i18n/' + l + '.js?v=' + V;
    s.onload = done; s.onerror = function () { done(); };
    document.head.appendChild(s);
  }
  function set(l, save) {
    if (!LANGS.some(function (x) { return x[0] === l; })) l = 'en';
    if (save) { try { localStorage.setItem(KEY, l); } catch (e) {} }
    load(l, function () {
      cur = l; dict = l === 'en' ? null : (window.PF_I18N || {})[l] || null;
      if (l !== 'en') used = true;
      document.documentElement.setAttribute('lang', l);
      if (used) all();
      subs.forEach(function (f) { try { f(l); } catch (e) {} });
    });
  }
  function t(en) { return look(en) || en; }
  function name(l) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === l) return LANGS[i][1]; return l; }

  window.I18N = { langs: LANGS, get lang() { return cur; }, set: set, t: t, name: name, onChange: function (f) { subs.push(f); } };

  function start() {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    var l = 'en'; try { l = localStorage.getItem(KEY) || 'en'; } catch (e) {}
    if (l !== 'en') set(l, false);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
