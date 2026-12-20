// Shared XMB (cross media bar) engine for the portfolio style previews.
// - XMB.mount(el, opts) draws categories across + items down, positioned from CSS variables.
// - Tap/click (or any arrow key) activates it; then keyboard, mouse wheel, touch swipe,
//   gamepad (D-pad / stick / A / B) and TV-remote arrows + OK/Back all drive it.
// - XMB.initTheme() handles day/night: ?theme=day|night, saved choice, then system setting.
//   Any element with [data-theme-toggle] flips it.
(function () {
  var ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    pad: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="14" r="1"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    chip: '<path d="M4 12h4l2-6 4 12 2-6h4"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="15.5" cy="8.5" r="1.2"/><circle cx="8.5" cy="15.5" r="1.2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.star) + '</svg>';
  }

  // ---------- day / night ----------
  function initTheme() {
    var t = null;
    var m = /[?&]theme=(day|night)/.exec(location.search);
    if (m) t = m[1];
    if (!t) { try { t = localStorage.getItem('pf.theme'); } catch (e) {} }
    if (!t) t = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'night' : 'day';
    setTheme(t, false);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-theme-toggle]');
      if (b) { e.preventDefault(); toggleTheme(); }
    });
  }
  function setTheme(t, save) {
    document.documentElement.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('pf.theme', t); } catch (e) {} }
    var lbl = document.querySelectorAll('[data-theme-label]');
    for (var i = 0; i < lbl.length; i++) lbl[i].textContent = t === 'night' ? 'Night' : 'Day';
  }
  function toggleTheme() {
    setTheme(document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night', true);
  }

  // ---------- XMB ----------
  function num(cs, name, fallback) {
    var v = parseFloat(cs.getPropertyValue(name));
    return isNaN(v) ? fallback : v;
  }

  function mount(el, opts) {
    opts = opts || {};
    var data = opts.data || (window.PF && window.PF.xmb) || [];
    var st = { cat: opts.cat == null ? 1 : opts.cat, sel: data.map(function () { return 0; }), active: false };
    if (opts.item != null) st.sel[st.cat] = opts.item;
    var showIcons = opts.icons !== false;

    el.classList.add('xmb');
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'application');
    el.setAttribute('aria-label', 'Portfolio menu. Tap, then use arrow keys, a gamepad or a TV remote.');
    var cats = document.createElement('div'); cats.className = 'xmb-cats';
    var items = document.createElement('div'); items.className = 'xmb-items';
    el.appendChild(cats); el.appendChild(items);
    if (opts.hint !== false) {
      var hint = document.createElement('div'); hint.className = 'xmb-hint';
      hint.innerHTML = opts.hintHtml || '<span class="xmb-hint-idle">Tap to explore &nbsp;·&nbsp; keyboard · mouse · gamepad · TV remote</span><span class="xmb-hint-on">◀ ▶ section &nbsp; ▲ ▼ select &nbsp; ✕ / Enter open &nbsp; ◯ / Esc back</span>';
      el.appendChild(hint);
    }

    var catEls = data.map(function (c, i) {
      var d = document.createElement('div'); d.className = 'xmb-cat';
      d.innerHTML = (showIcons ? '<span class="xmb-ic">' + icon(c.icon) + '</span>' : '') + '<span class="xmb-lbl">' + c.label + '</span>';
      d.addEventListener('click', function (e) { e.stopPropagation(); activate(); go(i - st.cat, 0); });
      cats.appendChild(d); return d;
    });
    var itemEls = [];

    function buildItems() {
      items.innerHTML = '';
      itemEls = data[st.cat].items.map(function (it, i) {
        var d = document.createElement('div'); d.className = 'xmb-item';
        d.innerHTML = (showIcons ? '<span class="xmb-ic">' + icon(it.icon) + '</span>' : '') +
          '<div class="xmb-txt"><div class="xmb-t">' + it.title + '</div><div class="xmb-s">' + (it.sub || '') + '</div></div>';
        d.addEventListener('click', function (e) {
          e.stopPropagation(); activate();
          if (i === st.sel[st.cat]) open(); else go(0, i - st.sel[st.cat]);
        });
        items.appendChild(d); return d;
      });
    }

    function layout() {
      var cs = getComputedStyle(el), W = el.clientWidth, H = el.clientHeight;
      var ax = num(cs, '--xmb-anchor-x', 0.3); ax = ax <= 1 ? ax * W : ax;
      var cy = num(cs, '--xmb-cats-y', 0.3); cy = cy <= 1 ? cy * H : cy;
      var cw = num(cs, '--xmb-cat-w', 110), rh = num(cs, '--xmb-row-h', 58);
      var dy = num(cs, '--xmb-sel-dy', 100), fold = num(cs, '--xmb-fold', 120);
      var gap = num(cs, '--xmb-after-gap', 12);
      var bp = num(cs, '--xmb-bottom-pad', 0);
      catEls.forEach(function (d, i) {
        var off = i - st.cat, x = ax + off * cw - cw / 2;
        d.style.transform = 'translate(' + x + 'px,' + cy + 'px)';
        d.style.width = cw + 'px';
        d.classList.toggle('on', off === 0);
        d.classList.toggle('xmb-clip', x < 0 || x + cw > W); // half-visible categories fade out
        d.style.setProperty('--dist', Math.abs(off));
      });
      var s = st.sel[st.cat];
      itemEls.forEach(function (d, i) {
        var off = i - s, y = cy + dy + off * rh - (off < 0 ? fold : 0) + (off > 0 ? gap : 0);
        d.style.transform = 'translate(' + (ax - cw / 2) + 'px,' + y + 'px)';
        d.classList.toggle('on', off === 0);
        d.classList.toggle('above', off < 0);
        // Long lists (20+ projects): show only a few items around the selected one, so they don't pile over the section bar.
        // ... and none below --xmb-bottom-pad (TV mode keeps them clear of the Controls box).
        d.classList.toggle('xmb-far', off < -2 || off > 7 || y + rh > H - bp);
        d.style.setProperty('--dist', Math.abs(off));
      });
    }

    function go(dc, di) {
      if (dc) {
        st.cat = (st.cat + dc + data.length) % data.length;
        buildItems();
        items.classList.remove('xmb-pop'); void items.offsetWidth; items.classList.add('xmb-pop');
      }
      if (di) {
        var n = data[st.cat].items.length;
        st.sel[st.cat] = Math.max(0, Math.min(n - 1, st.sel[st.cat] + di));
      }
      layout();
      el.dispatchEvent(new CustomEvent('xmb:move', { detail: { cat: st.cat, item: st.sel[st.cat] } }));
    }
    function open() {
      var c = data[st.cat], it = c.items[st.sel[st.cat]];
      if (it.icon === 'moon') { toggleTheme(); return; }
      var ev = new CustomEvent('xmb:open', { detail: { cat: c, item: it }, cancelable: true });
      if (el.dispatchEvent(ev)) {
        var t = document.getElementById('sec-' + c.label.toLowerCase());
        if (t) t.scrollIntoView({ behavior: 'smooth' });
      }
    }
    function activate() { el.classList.add('is-live'); if (!st.active) { st.active = true; el.classList.add('is-active'); el.focus({ preventScroll: true }); } }
    function deactivate() { st.active = false; el.classList.remove('is-active'); }

    el.addEventListener('click', activate);
    el.addEventListener('keydown', function (e) {
      var k = e.key;
      if (!st.active && /Arrow|Enter/.test(k)) activate();
      if (k === 'ArrowRight') go(1, 0);
      else if (k === 'ArrowLeft') go(-1, 0);
      else if (k === 'ArrowDown') go(0, 1);
      else if (k === 'ArrowUp') go(0, -1);
      else if (k === 'Enter' || k === ' ') open();
      else if (k === 'Escape' || k === 'Backspace' || k === 'BrowserBack') deactivate();
      else return;
      e.preventDefault();
    });
    el.addEventListener('wheel', function (e) {
      if (!st.active) return;
      e.preventDefault(); go(0, e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    var tx = 0, ty = 0;
    el.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
      activate();
      if (Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1, 0); else go(0, dy < 0 ? 1 : -1);
    });

    // Gamepad: D-pad / left stick move, A opens, B backs out. Polled only while a pad is connected.
    var held = {}, padOn = false;
    function poll() {
      var pads = navigator.getGamepads ? navigator.getGamepads() : [];
      var p = null; for (var i = 0; i < pads.length; i++) if (pads[i]) { p = pads[i]; break; }
      if (!p) { padOn = false; return; }
      var ax0 = p.axes[0] || 0, ax1 = p.axes[1] || 0, b = p.buttons, now = performance.now();
      var dirs = { r: (b[15] && b[15].pressed) || ax0 > .5, l: (b[14] && b[14].pressed) || ax0 < -.5,
                   d: (b[13] && b[13].pressed) || ax1 > .5, u: (b[12] && b[12].pressed) || ax1 < -.5,
                   a: b[0] && b[0].pressed, b: b[1] && b[1].pressed };
      Object.keys(dirs).forEach(function (k) {
        if (!dirs[k]) { delete held[k]; return; }
        var h = held[k];
        if (!h || now >= h) {
          held[k] = now + (h ? 130 : 300);
          // A detail dialog is open over the menu: up/down scroll it, B closes it, the menu stays put.
          var dlg = document.querySelector('dialog[open]');
          if (dlg) {
            var body = dlg.querySelector('#dlb') || dlg;
            if (k === 'd') body.scrollBy({ top: 240, behavior: 'smooth' }); else if (k === 'u') body.scrollBy({ top: -240, behavior: 'smooth' });
            else if (k === 'b' && !h) dlg.close();
            return;
          }
          activate();
          if (k === 'r') go(1, 0); else if (k === 'l') go(-1, 0);
          else if (k === 'd') go(0, 1); else if (k === 'u') go(0, -1);
          else if (k === 'a' && !h) open(); else if (k === 'b' && !h) deactivate();
        }
      });
      requestAnimationFrame(poll);
    }
    window.addEventListener('gamepadconnected', function () { if (!padOn) { padOn = true; requestAnimationFrame(poll); } });

    buildItems(); layout();
    window.addEventListener('resize', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    setTimeout(layout, 60);
    return { go: go, layout: layout, activate: activate };
  }

  window.XMB = { mount: mount, icon: icon, initTheme: initTheme, toggleTheme: toggleTheme, setTheme: setTheme };
})();
