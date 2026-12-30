// TV mode: a full-screen XMB layer over the normal (web) portfolio. TV, tablet and PC only.
// Any [data-tv-toggle], or L3 + R3 on a gamepad, switches web <-> TV; [data-tv-label] shows the destination ("TV" in web, "Web" in TV).
// On a phone the XMB is never shown: the same button reads "Play" and opens the phone game view
// (window.PhoneView.open), once one is chosen.
// First view comes from the device, on every visit (owner, 2026-12-30): a PC opens in web, a tablet gets the phone page (index.html), a TV or a console opens in TV.
// Switching lasts for the current visit only; it is not saved. ?mode=tv|web overrides, for testing.
(function () {
  var overlay = null, xmb = null;
  var phoneMq = window.matchMedia('(max-width: 600px)');
  // Device kinds: a smart TV and a game console open in TV mode; a PC opens in web. A smart TV
  // always stays in TV mode (owner, 2026-12-30); a console may switch to web.
  var TV_RE = /SmartTV|SMART-TV|Tizen|Web0S|webOS|NetCast|BRAVIA|HbbTV|Android TV|GoogleTV|AFT[A-Z]|CrKey|Roku|VIDAA|Viera|AQUOS/i;
  var CONSOLE_RE = /PlayStation|Xbox|Nintendo/i;
  function isTVDevice() { return TV_RE.test(navigator.userAgent) && !CONSOLE_RE.test(navigator.userAgent); }
  function isConsole() { return CONSOLE_RE.test(navigator.userAgent); }
  function isPhone() {
    if (isTVDevice()) return false; // many Android TVs report a 960x540 screen
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    return phoneMq.matches || (coarse && Math.min(screen.width, screen.height) < 600);
  }

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'tv-layer';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="tv-xmb"></div>' +
      // PS3-style boot screen (owner, 2026-12-20): the name and "Portfolio" where the console shows "PlayStation 3".
      '<div class="tv-splash" aria-hidden="true"><div class="n">' + ((window.PF && (PF.fullName || PF.name)) || '') + '</div><div class="p">Portfolio</div></div>' +
      // Under the name, a PS3-style boot block (owner, round 12): the kernel, the boot chain ticked off, the firmware.
      '<div class="tv-top"><div class="tv-who"><b>' + ((window.PF && (PF.fullName || PF.name)) || '') + '</b>' +
      '<div class="tv-boot"><div class="k"><i>✓</i>lv2_kernel.self</div>' +
      '<div class="fw">Firmware 12.2</div></div></div>' +
      // Read-only status (owner, round 11): the theme and the view you are in. Switching lives in Profile.
      // Mouse only (owner, 2026-12-20): a click switches the theme / asks to switch to the web view. They are not
      // in the gamepad or remote path (tabindex -1); those use the Profile items.
      '<button type="button" tabindex="-1" class="tv-stat" data-stat="theme" aria-label="Theme">◐ <span data-theme-label>Day</span></button>' +
      '<button type="button" tabindex="-1" class="tv-stat" data-stat="view" aria-label="View">▭ TV view</button></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('.tv-top').addEventListener('click', function (e) {
      var b = e.target.closest('[data-stat]'); if (!b) return;
      e.stopPropagation(); b.blur();
      if (overlay.classList.contains('boot')) return;
      if (b.getAttribute('data-stat') === 'theme') XMB.toggleTheme(); else xmb.askWeb();
    });
    XMB.setTheme(document.documentElement.getAttribute('data-theme') || 'day', false); // refresh labels
    // PS3-style XMB (shared/tvx.js). Everything opens inside TV mode; only the Web/TV toggle leaves it (owner, 2026-12-19).
    // Profile (the first category) is selected when TV mode opens.
    var tvOnly = isTVDevice(), menu = PF.tvx || [];
    if (tvOnly) { // no way out to the web view on a TV
      menu.forEach(function (c) { if (c.items) c.items = c.items.filter(function (it) { return it.action !== 'web'; }); });
      overlay.querySelector('[data-stat="view"]').remove();
    }
    xmb = TVX.mount(overlay.querySelector('.tv-xmb'), menu, {
      noWeb: tvOnly,
      detail: window.tvDetail,
      theme: function () { XMB.toggleTheme(); },
      web: function () { setMode('web'); },
      // Secret message: TV mode on every device but a TV (no sticks there).
      noSecret: isTVDevice(),
      secretItem: { title: 'Read secret message', sub: 'Unlocked with L3 + R3', icon: 'key', action: 'secret' },
      secretText: ['Something nice for this world is coming.', 'Check my walls now and then.'],
      secretLinks: (function () { var c = (window.PF && PF.contact) || {}, I = window.TV_LINK_ICONS || {}, o = [];
        if (c.linkedin) o.push({ label: 'LinkedIn', href: 'https://' + c.linkedin, svg: I.linkedin });
        if (c.twitter) o.push({ label: 'X', href: 'https://' + c.twitter, svg: I.x });
        if (c.github) o.push({ label: 'GitHub', href: 'https://' + c.github, svg: I.github });
        return o; })()
    });

  }

  function labels(m) {
    var l = document.querySelectorAll('[data-tv-label]');
    var phone = isPhone();
    for (var i = 0; i < l.length; i++) l[i].textContent = phone ? 'Play' : (m === 'tv' ? 'Web' : 'TV');
    document.documentElement.toggleAttribute('data-phone', phone);
  }

  // ---------- PS3-style boot (owner, 2026-12-20) ----------
  // Each time TV mode starts: the wave alone, then the name with "Portfolio" fades in and out, then the XMB fades in.
  // Any key, pad button or click skips it. A mail draft that is still open skips it too.
  var bootT = [], bootDone = false;
  function bootEnd() {
    bootT.forEach(clearTimeout); bootT = [];
    if (!overlay) return;
    xmb.bootGate(null);
    overlay.classList.remove('boot', 'boot-name', 'boot-out');
    overlay.removeEventListener('pointerdown', bootSkip, true);
  }
  function bootSkip(e) { if (e) { e.preventDefault(); e.stopPropagation(); } bootEnd(); }
  function bootPlay() {
    bootEnd();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    overlay.classList.add('boot');
    xmb.bootGate(bootEnd);
    overlay.addEventListener('pointerdown', bootSkip, true);
    bootT.push(setTimeout(function () { overlay.classList.add('boot-name'); }, 600));   // name fades in
    bootT.push(setTimeout(function () { overlay.classList.add('boot-out'); }, 3000));   // name fades out
    bootT.push(setTimeout(bootEnd, 3900));                                              // XMB fades in
  }

  function setMode(m) {
    if (m === 'tv' && isPhone()) m = 'web'; // no XMB on phones
    if (m === 'tv' && !overlay) build();
    document.documentElement.setAttribute('data-mode', m);
    if (overlay) {
      overlay.setAttribute('aria-hidden', m === 'tv' ? 'false' : 'true');
      if (m === 'tv') {
        // Every switch starts fresh (owner, 2026-12-20): TV opens on Profile, and an open web window is closed.
        var dl = document.querySelector('dialog#dlg[open]'); if (dl) { try { dl.close(); } catch (e) {} document.documentElement.classList.remove('lock'); }
        var mail = xmb.mailOpen();
        if (!mail && xmb.home) xmb.home();
        xmb.focus(); xmb.resume();
        if (!mail && !bootDone) bootPlay();
      } else {
        bootEnd();
        xmb.pause();
        // Writing an email in TV mode and switching to web lands on the web Contact section; back in TV the draft is still open.
        if (xmb.mailOpen()) setTimeout(function () { var c = document.getElementById('sec-contact'); if (c) c.scrollIntoView({ block: 'start' }); }, 30);
        else setTimeout(function () { window.scrollTo(0, 0); }, 0); // the web view opens at the top
      }
    }
    // The web page stays in the DOM under the TV view. Make it inert in TV mode so its links can't be
    // hovered or clicked through the TV screens (owner, 2026-12-20: hidden LinkedIn / GitHub links).
    [].forEach.call(document.body.children, function (el) {
      if (el === overlay || el.tagName === 'SCRIPT' || (el.classList && el.classList.contains('tv-ask'))) return;
      if (m === 'tv') el.setAttribute('inert', ''); else el.removeAttribute('inert');
    });
    labels(m);
    document.documentElement.style.overflow = m === 'tv' ? 'hidden' : '';
  }

  function initTV() {
    var m = null, q = /[?&]mode=(tv|web)/.exec(location.search);
    if (q) m = q[1];
    try { localStorage.removeItem('pf.mode'); } catch (e) {} // choice saved by older versions
    if (!m && isConsole()) m = 'tv';      // a game console opens in TV mode
    if (!m && isTVDevice()) m = 'tv';     // a smart TV opens in TV mode
    setMode(m === 'tv' ? 'tv' : 'web');
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-tv-toggle]');
      if (!b) return;
      e.preventDefault();
      if (isPhone()) { if (window.PhoneView && PhoneView.open) PhoneView.open(); return; }
      setMode(document.documentElement.getAttribute('data-mode') === 'tv' ? 'web' : 'tv');
    });
    // A phone-sized window (or a tablet turned into one) always falls back to the web view.
    window.addEventListener('resize', function () {
      var cur = document.documentElement.getAttribute('data-mode');
      if (cur === 'tv' && isPhone()) setMode('web'); else labels(cur);
    });
    // Gamepad: pressing both sticks in (L3 + R3) switches web <-> TV, on PlayStation and Xbox pads alike
    // (standard mapping: buttons 10 and 11). Polled every frame while a pad is connected.
    var chord = false, polling = false;
    function pollPad() {
      var pads = navigator.getGamepads ? navigator.getGamepads() : [], p = null;
      for (var i = 0; i < pads.length; i++) if (pads[i]) { p = pads[i]; break; }
      if (!p) { polling = false; return; }
      var both = p.buttons[10] && p.buttons[10].pressed && p.buttons[11] && p.buttons[11].pressed;
      if (both && !chord && !isPhone()) setMode(document.documentElement.getAttribute('data-mode') === 'tv' ? 'web' : 'tv');
      chord = both;
      requestAnimationFrame(pollPad);
    }
    // L3 + R3 switching was dropped (owner, round 10): TV mode switches from Profile, with a confirm box.
    void pollPad;
    // In the web view, L2 + R2 (LT + RT) on a controller asks to switch to TV mode (owner, round 14), in a TV-style box.
    // Counts only while this tab is visible. Browsers reveal a pad after its first button press.
    var ask = null, askAt = 1, wHeld = {}, webPoll = false;
    function padNow() { var g = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < g.length; i++) if (g[i]) return g[i]; return null; }
    function askTV() {
      if (ask || isPhone()) return;
      var p = padNow(), xb = p && !/054c|playstation|dualsense|dualshock|wireless controller/i.test(p.id);
      // A modal <dialog>, so it sits above an open project window instead of behind it (owner's screenshot, 2026-12-20).
      ask = document.createElement('dialog'); ask.className = 'tv-ask'; askAt = 0;
      ask.innerHTML = '<div class="band"><h3>Switch to the TV view?</h3><p>The console-style menu of this portfolio. Come back to the web view with ' +
        (xb ? 'LT + RT' : 'L2 + R2') + ', or from Profile.</p><div class="bt"><button type="button" data-v="0">Yes</button><button type="button" data-v="1">No</button></div>' +
        '<div class="hint"><i>' + (xb ? 'A' : '✕') + '</i> select <i>' + (xb ? 'B' : '◯') + '</i> cancel</div></div>';
      document.body.appendChild(ask); try { ask.showModal(); } catch (e) { ask.setAttribute('open', ''); } askSel(0);
      ask.addEventListener('cancel', function (e) { e.preventDefault(); askDone(false); });
      ask.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) askDone(b.getAttribute('data-v') === '0'); else if (e.target === ask) askDone(false); });
    }
    function askSel(i) { askAt = i; [].forEach.call(ask.querySelectorAll('button'), function (b, j) { b.classList.toggle('on', j === i); }); }
    function askDone(yes) {
      if (!ask) return; try { ask.close(); } catch (e) {} ask.remove(); ask = null;
      if (yes) { var d = document.querySelector('dialog[open]'); if (d) { try { d.close(); } catch (e) {} document.documentElement.classList.remove('lock'); } setMode('tv'); }
    }
    document.addEventListener('keydown', function (e) {
      if (!ask) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { askSel(askAt ? 0 : 1); e.preventDefault(); }
      else if (e.key === 'Enter') { askDone(askAt === 0); e.preventDefault(); }
      else if (e.key === 'Escape' || e.key === 'Backspace') { askDone(false); e.preventDefault(); }
    }, true);
    function webPad() {
      var p = padNow();
      if (!p) { webPoll = false; return; }
      if (document.documentElement.getAttribute('data-mode') === 'web' && document.visibilityState === 'visible') {
        var b = p.buttons, on = function (n) { return b[n] && (b[n].pressed || b[n].value > .5); };
        var keys = { w: on(6) && on(7), a: on(0), x: on(1), l: on(14) || p.axes[0] < -.5, r: on(15) || p.axes[0] > .5 };
        Object.keys(keys).forEach(function (k) {
          if (!keys[k]) { wHeld[k] = false; return; }
          if (wHeld[k]) return; wHeld[k] = true;
          if (k === 'w') askTV();
          else if (ask && k === 'a') askDone(askAt === 0);
          else if (ask && k === 'x') askDone(false);
          else if (ask && (k === 'l' || k === 'r')) askSel(askAt ? 0 : 1);
        });
      }
      requestAnimationFrame(webPad);
    }
    function startWebPad() { if (!webPoll) { webPoll = true; requestAnimationFrame(webPad); } }
    window.addEventListener('gamepadconnected', startWebPad);
    if (padNow()) startWebPad();
  }

  window.TV = { init: initTV, setMode: setMode, isPhone: isPhone };
})();
