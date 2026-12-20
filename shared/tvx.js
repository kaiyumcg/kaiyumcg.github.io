// TVX: the portfolio's TV mode, a PS3-style XMB (cross media bar).
// Layout and motion follow the owner's ZincOS XMB policy (Downloads\znc\ZincOS.zip, XMB_NAVIGATION_POLICY.md):
// a fixed 1280x800 stage scaled to fit; categories on a row at y=236, the selected one at x=300, the others
// 108px apart; the selected item row fixed at y=330, rows 58px apart, rows above it pushed up by a 150px split;
// drilling in moves the list right to x=350 with the parent icon and a back arrow; a new level pops in,
// a parent level drops in from below. Everything opens inside TV mode: only the Web/TV toggle leaves it.
//
// TVX.mount(host, data, hooks)
//   data  = [{ label, icon, items: [item] }]
//   item  = { title, sub, icon, thumb, bg (still image), clip (loop for the thumbnail), clipTall, children: [item], detail: any, href }
//   hooks = { detail(item) -> { thumb: html, body: html }, theme(), leave() }
(function () {
  var ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 13l2 2-2 2M13 17h3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 3.9 5.6 3.9 9s-1.2 6.4-3.9 9M12 3c-2.7 2.6-3.9 5.6-3.9 9s1.2 6.4 3.9 9"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    pad: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="14" r="1"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    chip: '<path d="M4 12h4l2-6 4 12 2-6h4"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="15.5" cy="8.5" r="1.2"/><circle cx="8.5" cy="15.5" r="1.2"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    // Section icons, round 7: one clear picture per kind of work.
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/><path d="M12 7v3l1.6 1.6"/>',
    megaphone: '<path d="M3.5 10.2v3.6l2.2.4L16 18.5V5.5L5.7 9.8z"/><path d="M7.2 14.5l1.3 4.6h2.6l-1.2-4.1"/><path d="M18.5 9.3l2.3-1.3M19 12h2.7M18.5 14.7l2.3 1.3"/>',
    pcconsole: '<rect x="1.5" y="3.5" width="12" height="8.6" rx="1.2"/><path d="M5.5 15h4M7.5 12.1V15"/><path d="M17.6 2.8c1.9.5 3 1.6 3 3.2v10.4c0 .7-.5 1.1-1.1 1.1h-3.2c-.6 0-1-.4-1-1V4.1c0-.9.9-1.6 2.3-1.3z"/><path d="M18.4 5.2v9.6"/><path d="M3.6 17.4h5.2a2.2 2.2 0 0 1 2.1 2.7l-.3 1.2a1.1 1.1 0 0 1-1.9.5l-.8-.9H5.5l-.8.9a1.1 1.1 0 0 1-1.9-.5l-.3-1.2a2.2 2.2 0 0 1 2.1-2.7z"/><path d="M4.6 19.3h1.4M5.3 18.6V20"/>',
    puzzle: '<path d="M4 8h3.2a2 2 0 1 1 3.6 0H14v3.2a2 2 0 1 1 0 3.6V18h-3.2a2 2 0 1 0-3.6 0H4v-3.2a2 2 0 1 0 0-3.6z"/><path d="M14 8h3a1 1 0 0 1 1 1v2.4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12.2L19.5 3.7M16.2 7l2.4 2.4M14 9.2l1.8 1.8"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx=".6"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/><path d="M10 9.5l4 2.5-4 2.5z"/>',
    monitor: '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/><path d="M8.5 10.2h3M10 8.7v3"/><circle cx="14.8" cy="9.5" r=".7"/><circle cx="16.2" cy="11" r=".7"/>',
    vr: '<path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h13A2.5 2.5 0 0 1 21 9.5v4a2.5 2.5 0 0 1-2.5 2.5h-3.2l-2-2.2a1.7 1.7 0 0 0-2.6 0l-2 2.2H5.5A2.5 2.5 0 0 1 3 13.5z"/><circle cx="7.8" cy="11.5" r="1.5"/><circle cx="16.2" cy="11.5" r="1.5"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.2 15h9.6"/><circle cx="11" cy="18" r=".6"/><circle cx="13.6" cy="17.2" r=".6"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
    office: '<path d="M4 21V6l8-3v18M12 21V9l8 3v9M2.5 21h19"/><path d="M7 8h2M7 11.5h2M7 15h2M15 13.5h2M15 17h2"/>',
    pen: '<path d="M12 3l6.5 6.5-7.5 11L3.5 13 12 3z"/><path d="M12 3v8.5"/><circle cx="12" cy="12.6" r="1.4"/><path d="M14.8 21H21"/>',
    swap: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/><path d="M8 8.5h7l-2-2M16 11.5H9l2 2"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.star) + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- PS3-style wave: one silky ribbon, thin at the left and wider to the right, made of sheer sheets ----------
  // with brighter edges, and sparkles along it. Drawn on a canvas at reduced resolution; runs only while TV mode is shown.
  function rnd(i, n) { return ((Math.sin((i + 1) * n) * 43758.5453) % 1 + 1) % 1; }
  function startWave(cv) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, last = 0, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SH = [], SP = [], ST = [], i;
    for (i = 0; i < 9; i++) {
      var top = -1.05 + (i / 8) * 1.4 + (rnd(i, 3.1) - 0.5) * 0.25;
      SH.push({ t: top, h: 0.35 + rnd(i, 7.7) * 0.75, k1: 0.55 + rnd(i, 1.9) * 0.9, k2: 0.45 + rnd(i, 5.3) * 0.8,
        s1: 0.10 + rnd(i, 2.2) * 0.16, s2: 0.08 + rnd(i, 8.4) * 0.14, p1: rnd(i, 4.4) * 6.28, p2: rnd(i, 9.9) * 6.28,
        a: 0.12 + rnd(i, 6.6) * 0.22, fa: 0.05 + rnd(i, 2.8) * 0.05 });
    }
    for (i = 0; i < 150; i++) SP.push({ u: Math.pow(rnd(i, 12.9), 1.7) * 1.05 - 0.02, v: (rnd(i, 78.2) - 0.5) * 2.6, r: 0.5 + rnd(i, 3.3) * 1.3,
      tw: rnd(i, 5.1) * 6.28, ts: 1.2 + rnd(i, 7.3) * 2.4, dr: 0.004 + rnd(i, 4.9) * 0.01 });
    for (i = 0; i < 45; i++) ST.push({ x: rnd(i, 21.7), y: 0.2 + rnd(i, 33.1) * 0.75, r: 0.4 + rnd(i, 9.2) * 0.7, tw: rnd(i, 1.3) * 6.28 });
    function centre(u, t) { return H * (0.55 + 0.2 * u - 0.08 * u * u + 0.028 * Math.sin(6.28 * 0.75 * u + t * 0.16) + 0.014 * Math.sin(6.28 * 1.5 * u - t * 0.12 + 1)); }
    function half(u) { return H * (0.028 + 0.072 * Math.pow(u, 1.15)); }
    function edge(sh, u, t, bottom) {
      var f = bottom ? sh.t + sh.h + 0.28 * Math.sin(6.28 * sh.k2 * u - t * sh.s2 + sh.p2) : sh.t + 0.3 * Math.sin(6.28 * sh.k1 * u + t * sh.s1 + sh.p1);
      return centre(u, t) + half(u) * f;
    }
    function size() {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
      var k = Math.min(1, 1280 / w); // draw at no more than 1280 wide; the soft look suits the scaling
      if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
      W = cv.width; H = cv.height; return true;
    }
    // Wave colour: a soft champagne gold (owner, round 10: the white wave and the white Journey arrows clashed).
    var WF = '255,222,150', WE = '255,238,200';
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      var N = 48, j, u;
      ST.forEach(function (s) { ctx.fillStyle = 'rgba(255,255,255,' + (0.1 + 0.12 * (1 + Math.sin(t * 1.3 + s.tw))).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.28); ctx.fill(); });
      SH.forEach(function (sh) {
        var tp = [], bt = [];
        for (j = 0; j <= N; j++) { u = j / N; tp.push([u * W, edge(sh, u, t, false)]); bt.push([u * W, edge(sh, u, t, true)]); }
        var g = ctx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, 'rgba(' + WF + ',0)'); g.addColorStop(0.06, 'rgba(' + WF + ',' + sh.fa + ')'); g.addColorStop(1, 'rgba(' + WF + ',' + (sh.fa * 1.25).toFixed(3) + ')');
        ctx.beginPath(); ctx.moveTo(tp[0][0], tp[0][1]);
        for (j = 1; j <= N; j++) ctx.lineTo(tp[j][0], tp[j][1]);
        for (j = N; j >= 0; j--) ctx.lineTo(bt[j][0], bt[j][1]);
        ctx.closePath(); ctx.fillStyle = g; ctx.fill();
        // Brighter edges give the folded-silk look.
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(' + WE + ',' + (sh.a * 0.6).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(tp[0][0], tp[0][1]); for (j = 1; j <= N; j++) ctx.lineTo(tp[j][0], tp[j][1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(' + WE + ',' + (sh.a * 0.2).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(bt[0][0], bt[0][1]); for (j = 1; j <= N; j++) ctx.lineTo(bt[j][0], bt[j][1]); ctx.stroke();
      });
      SP.forEach(function (p) {
        var uu = ((p.u - t * p.dr) % 1.05 + 1.05) % 1.05 - 0.02, y = centre(uu, t) + half(uu) * p.v, a = 0.25 + 0.6 * Math.max(0, Math.sin(t * p.ts + p.tw));
        ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(uu * W, y, p.r, 0, 6.28); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    function frame(now) {
      var shown = document.documentElement.getAttribute('data-mode') === 'tv' && !document.hidden;
      if (!shown) { setTimeout(function () { requestAnimationFrame(frame); }, 400); return; }
      if (now - last >= 33 && size()) { last = now; draw(now / 1000); } // about 30 fps
      if (still) { setTimeout(function () { requestAnimationFrame(frame); }, 1000); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // PS3 proportions: categories at 30% of the height, the selected item at 47%, a wider gap under it, earlier items above the categories.
  // Measured from the PS3 recordings: categories at 30% of the height, selected item at 48.5%, the next item at 64.5%,
  // then 7% steps; the item just above sits at 15.5%. Icons are centred under the category icon, so the text lines up.
  var BIG_TALL = [161, 287], BIG_WIDE = [322, 181], BIG_TOP = 300;
  var CAT_Y = 242, CAT_X = 346, CAT_DX = 108, SEL_Y = 388, ROW_H = 56, BELOW = 72, ABOVE = 124, SLOT = 96, ITEM_X = 346 - 48, DRILL_X = 380, FOLD_X = 326;

  function mount(host, data, hooks) {
    hooks = hooks || {};
    host.classList.add('tvx');
    host.setAttribute('tabindex', '0');
    host.setAttribute('role', 'application');
    host.setAttribute('aria-label', 'Portfolio, console view. Arrow keys, a gamepad or a TV remote move; Enter opens; Esc goes back.');
    host.innerHTML =
      '<div class="tvx-bg"><img class="tvx-bgi" alt=""><div class="tvx-bgshade"></div></div>' +
      '<div class="tvx-amb"><canvas class="tvx-wavec"></canvas></div>' +
      '<div class="tvx-clock" aria-hidden="true"><span></span><i>◷</i></div>' +
      '<div class="tvx-stage"><div class="tvx-cats"></div><div class="tvx-lineage"></div><div class="tvx-list"></div>' +
      // Information screen, laid out like a PS3 prompt: two full-width rules, thumbnail left, text right, button hints under the lower rule.
      '<div class="tvx-detail" aria-live="polite"><div class="tvx-rule t"></div><div class="tvx-rule b"></div><div class="tvx-dthumb"></div><div class="tvx-dbody"></div><div class="tvx-dtags"></div>' +
      '<div class="tvx-dfoot"><span class="tvx-fb tvx-fud"><i data-k="ud">▲ ▼</i> Move</span><button class="tvx-fb tvx-fopt" type="button"><i class="tri" data-k="opt">△</i> Options</button><button class="tvx-fb tvx-fback" type="button"><i data-k="back">◯</i> Back</button></div></div>' +
      // Email, written inside TV mode as a PS3-style full-screen prompt.
      '<div class="tvx-mail" role="dialog" aria-label="New message"><div class="tvx-rule t"></div><div class="tvx-rule b"></div>' +
      '<div class="tvx-mhead">New message</div>' +
      '<label class="tvx-mf"><span>To</span><input class="tvx-mto" readonly tabindex="-1"></label>' +
      '<label class="tvx-mf"><span>Subject</span><input class="tvx-msub" maxlength="140" autocomplete="off"></label>' +
      '<label class="tvx-mf tvx-mfb"><span>Message</span><textarea class="tvx-mbody"></textarea></label>' +
      '<div class="tvx-mbtns"><button class="tvx-mbtn tvx-msend" type="button">Send</button><button class="tvx-mbtn tvx-mcancel" type="button">Cancel</button><span class="tvx-mnote" aria-live="polite"></span></div>' +
      '<div class="tvx-dfoot"><span class="tvx-fb"><i data-k="ok">✕</i> Enter</span><button class="tvx-fb tvx-mback" type="button"><i data-k="back">◯</i> Back</button></div></div></div>' +
      '<div class="tvx-view" aria-live="polite"><div class="tvx-vbox"></div><div class="tvx-vfoot"><span><i>◀ ▶</i> previous / next</span><span><i data-k="back">◯</i> Back</span></div></div>' +
      // The mouse / keyboard "Web view" button sits beside the Options chip (owner, 2026-12-20).
      '<div class="tvx-cbar"><button class="tvx-ochip" type="button"><i class="tri" data-k="opt">△</i> Options</button><button type="button" class="tvx-webb">▭ Web view</button></div>' +
      '<div class="tvx-opts" role="menu"><div class="tvx-olist"></div></div>' +
      '<div class="tvx-hint"><span><i>◀ ▶</i> section</span><span><i>▲ ▼</i> item</span><span><i data-k="ok">✕</i> open</span><span><i data-k="back">◯</i> back</span><span class="tvx-webk"><i data-k="web">L2 + R2</i> web view</span></div>';
    var stage = host.querySelector('.tvx-stage'), catsEl = host.querySelector('.tvx-cats'), listEl = host.querySelector('.tvx-list'),
      linEl = host.querySelector('.tvx-lineage'), det = host.querySelector('.tvx-detail'), dthumb = host.querySelector('.tvx-dthumb'),
      dbody = host.querySelector('.tvx-dbody'), bgi = host.querySelector('.tvx-bgi'), bg = host.querySelector('.tvx-bg'),
      optsEl = host.querySelector('.tvx-opts'), olist = host.querySelector('.tvx-olist'), chipEl = host.querySelector('.tvx-ochip'),
      fopt = host.querySelector('.tvx-fopt'), clk = host.querySelector('.tvx-clock span'),
      dtags = host.querySelector('.tvx-dtags'), view = host.querySelector('.tvx-view'), vbox = host.querySelector('.tvx-vbox');
    startWave(host.querySelector('.tvx-wavec'));

    // PS3-style date and time box, top right.
    // Seconds follow the minutes and change with a soft fade (owner, round 8).
    clk.innerHTML = '<span class="tvx-cmain"></span><span class="tvx-csec"></span>';
    var cMain = clk.firstChild, cSec = clk.lastChild;
    function tick() {
      var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
      cMain.textContent = p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
      cSec.textContent = ':' + p(d.getSeconds()); cSec.classList.remove('t'); void cSec.offsetWidth; cSec.classList.add('t');
    }
    tick(); setTimeout(function () { tick(); setInterval(tick, 1000); }, 1000 - Date.now() % 1000);

    // State: the category, a drill path of {items, sel, parent}, remembered selection per category, and the open detail.
    var st = { cat: 0, sel: data.map(function () { return 0; }), path: [], detail: null };
    function cur() { return st.path.length ? st.path[st.path.length - 1] : null; }
    function items() { var c = cur(); return c ? c.items : data[st.cat].items; }
    function selIdx() { var c = cur(); return c ? c.sel : st.sel[st.cat]; }
    function setSel(i) { var c = cur(); if (c) c.sel = i; else st.sel[st.cat] = i; }

    // ---------- stage scale (1280x800, fit and centred) ----------
    function fit() {
      var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      var k = Math.min(w / 1280, h / 800);
      stage.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
      // Spare width each side of the 1280 stage, in stage pixels: the information screen spreads into it.
      stage.style.setProperty('--mx', Math.max(0, (w / k - 1280) / 2) + 'px');
    }

    // ---------- categories ----------
    var catEls = data.map(function (c, i) {
      var d = document.createElement('div'); d.className = 'tvx-cat';
      d.innerHTML = '<div class="tvx-cbox">' + svg(c.icon) + '</div><span>' + esc(c.label) + '</span>';
      d.addEventListener('click', function (e) { e.stopPropagation(); if (st.detail) return; if (st.path.length) { st.path = []; } moveCat(i - st.cat, true); });
      catsEl.appendChild(d); return d;
    });
    // A section can carry a short note, shown at the side while it is open (e.g. Prototypes: "a hand-picked selection").
    var catNote = document.createElement('div'); catNote.className = 'tvx-cnote';
    function layoutCats() {
      var drilled = st.path.length > 0;
      if (!catNote.parentNode) catEls[0] && catEls[0].parentNode.appendChild(catNote);
      var nt = data[st.cat] && data[st.cat].note;
      if (nt) catNote.innerHTML = '<b>' + TVX_esc(nt.split('. ')[0]) + '</b>' + TVX_esc(nt.split('. ').slice(1).join('. '));
      catNote.classList.toggle('on', !!nt && !drilled);
      catEls.forEach(function (d, i) {
        var off = i - st.cat, on = off === 0;
        d.style.left = (drilled && on ? FOLD_X : CAT_X + off * CAT_DX) + 'px';
        d.classList.toggle('on', on);
        d.style.opacity = drilled ? (on ? 0.4 : 0) : (on ? 1 : Math.max(0, 0.62 - Math.abs(off) * 0.06));
        d.style.top = (drilled && on ? SEL_Y - 60 : CAT_Y) + 'px';
        d.classList.toggle('mini', drilled && on);
      });
    }

    function TVX_esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    // ---------- item list ----------
    var rowEls = [];
    function thumbOf(it) {
      return it.thumb ? '<img src="' + it.thumb + '" alt="" loading="lazy">' : it.svg ? it.svg : svg(it.icon || (it.children ? 'folder' : 'star'));
    }
    // Section change (owner, round 14, from his PS3 video): the old column fades out where it is while the new one
    // fades in, overlapping, ~250 ms; no slide. A copy of the old column is left behind to fade.
    var ghostEl = null;
    function ghostOut() {
      if (ghostEl) { ghostEl.remove(); ghostEl = null; }
      if (host.classList.contains('rapid') || !listEl.children.length) return;
      var g = listEl.cloneNode(true); g.classList.add('tvx-ghost'); g.removeAttribute('id');
      g.querySelectorAll('video').forEach(function (v) { v.remove(); });
      listEl.parentNode.insertBefore(g, listEl); ghostEl = g; void g.offsetWidth; g.classList.add('go');
      setTimeout(function () { if (ghostEl === g) { g.remove(); ghostEl = null; } }, 320);
    }
    function buildList(anim) {
      clearTimeout(vidTimer); vidRow = null;
      if (anim === 'fade') ghostOut();
      listEl.innerHTML = '';
      listEl.className = 'tvx-list' + (st.path.length ? ' drilled' : '');
      rowEls = items().map(function (it, i) {
        var d = document.createElement('div'); d.className = 'tvx-row' + (it.thumb ? ' has-thumb' : '') + (it.logo ? ' is-logo logo-' + it.logo : '');
        d.innerHTML = '<div class="tvx-slot"><div class="tvx-ibox">' + thumbOf(it) + '</div></div><div class="tvx-txt"><div class="tvx-t">' + esc(it.title) +
          (it.children ? '<b class="tvx-chev">▸</b>' : '') + '</div><div class="tvx-s">' + esc(it.sub || '') + '</div></div>';
        d.addEventListener('click', function (e) { e.stopPropagation(); if (st.detail) return; if (i === selIdx()) open(); else moveItem(i - selIdx()); });
        listEl.appendChild(d); return d;
      });
      // No sideways fly-in: rows are placed before transitions are switched back on, then the list fades/pops in.
      listEl.classList.add('still'); layoutList(); void listEl.offsetWidth; listEl.classList.remove('still');
      if (anim) {
        listEl.classList.remove('t-fade', 't-pop', 't-drop'); listEl.classList.add('a-' + anim);
        void listEl.offsetWidth;
        setTimeout(function () { listEl.classList.remove('a-' + anim); listEl.classList.add('t-' + anim); }, 24);
        setTimeout(function () { listEl.classList.remove('t-' + anim); }, 500);
      }
    }
    function layoutList() {
      var s = selIdx(), x = st.path.length ? DRILL_X : ITEM_X, all = items(), si = all[s];
      // A selected game with a loop gets a big thumbnail (owner: 1.5-2x). Its top stays clear of the category label,
      // and the items below move down to make room.
      var big = !!(si && si.clip && si.thumb && growIt === si), tall = big && !!si.clipTall, BH = tall ? BIG_TALL[1] : BIG_WIDE[1];
      var ySel = big ? Math.max(SEL_Y, BIG_TOP + BH / 2) : SEL_Y, below = big ? Math.max(SEL_Y + BELOW, ySel + BH / 2 + 46) - SEL_Y : BELOW;
      var ys = [], RH = !st.path.length && data[st.cat].chain ? 84 : ROW_H; // Journey rows leave room for the joining line
      // Drilled, the back arrow sits just left of the list; a big thumbnail moves right so it never covers it (owner, round 8).
      var bigX = st.path.length && big ? Math.max(x, 400 - SLOT / 2 + (tall ? BIG_TALL[0] : BIG_WIDE[0]) / 2) : x;
      rowEls.forEach(function (d, i) {
        var off = i - s, y = off === 0 ? ySel : off > 0 ? SEL_Y + below + off * RH : ABOVE + (off + 1) * RH;
        ys.push(y);
        d.style.top = y + 'px'; d.style.left = (off === 0 ? bigX : x) + 'px';
        d.classList.toggle('on', off === 0);
        d.classList.toggle('big', off === 0 && big); d.classList.toggle('btall', off === 0 && tall);
        d.style.opacity = off === 0 ? 1 : Math.max(0, (off < 0 ? 0.7 : 0.8) - Math.abs(off) * 0.06);
      });
      chainLinks(ys, x, s, big, BH);
      // Drilled: the current folder's icon at (282,330), its parent faded above, a connector and a static back arrow.
      var c = cur();
      if (c) {
        linEl.innerHTML = '<div class="tvx-conn"></div><div class="tvx-fold' + (c.parent.logo ? ' logo-' + c.parent.logo : '') + '">' + thumbOf(c.parent) + '</div><div class="tvx-arrow">◀</div>';
        linEl.classList.add('on');
      } else { linEl.classList.remove('on'); linEl.innerHTML = ''; }
      layoutCats();
      preview();
    }

    // ---------- Journey: workplaces joined by an animated dotted line, arrows pointing to the next job up the list ----------
    var links = [];
    function chainLinks(ys, x, s, big, BH) {
      var on = !st.path.length && data[st.cat].chain;
      links.forEach(function (l) { l.remove(); }); links = [];
      if (!on) return;
      for (var i = 0; i < ys.length - 1; i++) {
        var hA = i === s ? (big ? BH : 60) / 2 : 22, hB = i + 1 === s ? (big ? BH : 60) / 2 : 22;
        var top = ys[i] + hA + 8, h = ys[i + 1] - hB - 8 - top; if (h < 10) continue;
        if (top < CAT_Y + 46 && top + h > CAT_Y - 34) continue; // never run through the section icons
        var l = document.createElement('div'); l.className = 'tvx-link';
        l.style.left = (x + SLOT / 2) + 'px'; l.style.top = top + 'px'; l.style.height = h + 'px';
        l.style.opacity = rowEls[i + 1].style.opacity;
        listEl.appendChild(l); links.push(l);
      }
    }

    // ---------- a game's cover fills the screen behind the menu; its loop plays inside the selected thumbnail ----------
    var bgTimer = null, bgSrc = '', heldAt = 0, rapidT = null;
    // A game lands as its small icon; after a short pause it grows into the big thumbnail, then its loop plays (owner, 2026-12-19).
    var growIt = null, growTimer = null;
    function preview() {
      clearTimeout(bgTimer);
      var it = items()[selIdx()], src = it && it.bg || '';
      if (it !== growIt) {
        growIt = null; clearTimeout(growTimer);
        if (it && it.clip && it.thumb && !st.detail) growTimer = setTimeout(function () {
          if (items()[selIdx()] !== it || st.detail) return; growIt = it; layoutList();
        }, 560);
      }
      bgTimer = setTimeout(function () {
        if (src === bgSrc) return; bgSrc = src;
        var wasOn = bg.classList.contains('on'); bg.classList.remove('on');
        if (!src) return;
        var im = new Image();
        im.onload = function () { setTimeout(function () { if (bgSrc !== src) return; bgi.src = src; bg.classList.add('on'); }, wasOn ? 520 : 380); };
        im.src = src;
      }, 220);
      thumbPlay(); chip();
    }
    var vidRow = null, vidTimer = null;
    function stopThumb() {
      clearTimeout(vidTimer);
      if (!vidRow) return;
      var v = vidRow.querySelector('video'); if (v) { try { v.pause(); } catch (e) {} v.remove(); }
      vidRow.classList.remove('vid'); vidRow = null;
    }
    function thumbPlay() {
      stopThumb();
      var s = selIdx(), it = items()[s], el = rowEls[s];
      if (!it || !it.clip || !el || st.detail || growIt !== it) return;
      vidTimer = setTimeout(function () {
        if (rowEls[selIdx()] !== el || st.detail) return;
        var v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = it.clip;
        v.oncanplay = function () { if (vidRow === el) el.classList.add('vid'); };
        el.querySelector('.tvx-ibox').appendChild(v); vidRow = el;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }, 420);
    }

    // ---------- button signs follow the input in use: PlayStation pad, Xbox / other pad, TV remote, or keyboard ----------
    var SIGNS = {
      ps:     { ok: '✕', back: '◯', opt: '△', ud: '▲ ▼', mode: 'L3 + R3', web: 'L2 + R2' },
      xbox:   { ok: 'A', back: 'B', opt: 'Y', ud: '▲ ▼', mode: 'LS + RS', web: 'LT + RT' },
      remote: { ok: 'OK', back: 'Back', opt: 'Menu', ud: '▲ ▼', mode: 'L3 + R3', web: '' },
      kbd:    { ok: 'Enter', back: 'Esc', opt: 'T', ud: '▲ ▼', mode: 'L3 + R3', web: '' }
    };
    var TV_UA = /SmartTV|SMART-TV|Tizen|Web0S|webOS|NetCast|BRAVIA|HbbTV|Android TV|GoogleTV|AFT[A-Z]|CrKey|Roku|VIDAA|Viera|AQUOS/i.test(navigator.userAgent);
    var inputKind = '';
    function padKind(p) { return /054c|playstation|dualsense|dualshock|wireless controller/i.test(p.id) ? 'ps' : 'xbox'; }
    function setInput(k) {
      if (k === inputKind) return; inputKind = k;
      var S = SIGNS[k];
      host.querySelectorAll('[data-k]').forEach(function (el) { el.textContent = S[el.getAttribute('data-k')]; });
      host.setAttribute('data-input', k);
    }
    (function () { var gp = navigator.getGamepads ? navigator.getGamepads() : [], p = null;
      for (var i = 0; i < gp.length; i++) if (gp[i]) { p = gp[i]; break; }
      setInput(p ? padKind(p) : TV_UA ? 'remote' : 'kbd'); })();

    // ---------- secret message (owner, round 11): L3 + R3 on a pad unlocks it; Profile then has a reader ----------
    var SECRET_K = 'pf.secret', secretOn = false;
    try { secretOn = localStorage.getItem(SECRET_K) === '1'; } catch (e) {}
    var secHint = document.createElement('div'); secHint.className = 'tvx-sechint';
    secHint.innerHTML = 'Press <i data-k="mode">L3 + R3</i> to unlock a secret message';
    host.appendChild(secHint);
    function secretItemSync() {
      var P = data[0] && data[0].items; if (!P || !hooks.secretItem) return;
      var has = P.some(function (x) { return x.action === 'secret'; });
      if (secretOn && !has) { var at = P.findIndex(function (x) { return x.action === 'theme'; }); P.splice(at < 0 ? P.length : at, 0, hooks.secretItem); if (st.cat === 0 && !st.path.length) buildList(); }
      host.classList.toggle('secret-open', secretOn || !!hooks.noSecret);
    }
    // Switch to the web view from anywhere: L2 + R2 on a pad, the legend button with a mouse / keyboard (owner, round 13).
    // How to come back to TV mode, for the input in use (owner, round 14).
    function backHint() {
      var k = inputKind, w = 'The same portfolio as a regular web page. ';
      if (k === 'ps') return w + 'Come back any time with L2 + R2, or the TV button in its top bar.';
      if (k === 'xbox') return w + 'Come back any time with LT + RT, or the TV button in its top bar.';
      if (k === 'remote') return w + 'Come back any time: select the TV button in its top bar and press OK.';
      return w + 'Come back any time with the TV button in its top bar.';
    }
    function askWeb() {
      if (hooks.noWeb || !hooks.web || cfm.on || st.secret) return;
      askConfirm('Switch to the web view?', backHint(), function () { hooks.web(); });
    }
    function unlockSecret() {
      if (secretOn || hooks.noSecret) return;
      secretOn = true; try { localStorage.setItem(SECRET_K, '1'); } catch (e) {}
      secretItemSync();
      askConfirm('Congratulations! You unlocked a secret message.', 'Find it in the Profile section.', null, true);
    }
    var GLY = '𓀀𓀁𓁐𓂀𓃒𓃠𓄿𓅓𓆣𓆛𓇳𓉐𓊖𓋹𓌳𓍯𓎛𓏏ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ⟁⌬⏃⏚⍜⍀⌇⟟⏁⊑⋔⟒⍙☍⌖⏣⟊⧖';
    GLY = Array.from ? Array.from(GLY) : GLY.split('');
    var secView = document.createElement('div'); secView.className = 'tvx-secv';
    // Reader (owner, round 14): opens at once, letters never move up or down, "metldr" caption, and links to his handles when done.
    var secLinks = hooks.secretLinks || [], secSel = 0, secDone = false, secFast = false, secLock = false;
    // Hold ✕ / A, Enter or Space, or hold the mouse down, to speed the decryption up (owner, round 15).
    function secPadHeld() { var g = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < g.length; i++) if (g[i] && g[i].buttons[0] && g[i].buttons[0].pressed) return true; return false; }
    secView.innerHTML = '<div class="tvx-secin"><div class="tvx-seccap">metldr · decrypting</div><div class="tvx-secmsg" data-no-i18n></div><div class="tvx-secsub" data-no-i18n></div>' +
      '<div class="tvx-seclinks">' + secLinks.map(function (l, i) { return '<a href="' + l.href + '" target="_blank" rel="noopener" data-i="' + i + '">' + (l.svg || '') + '<span>' + esc(l.label) + '</span></a>'; }).join('') + '</div>' +
      '<div class="tvx-secfast">Hold <i data-k="ok">Enter</i> to speed up</div>' +
      '<div class="tvx-secfoot"><span><i data-k="back">Esc</i> Back</span>' + (secLinks.length ? '<span><i data-k="ok">Enter</i> Open</span><span><i>◀ ▶</i> Choose</span>' : '') + '</div></div>';
    host.appendChild(secView);
    (function () { var k0 = inputKind; inputKind = ''; setInput(k0); })(); // fill the reader's button signs too
    var secAnim = null;
    function glyphLine(el, text, delay) {
      el.innerHTML = ''; var spans = [];
      // Each slot is sized to its real letter first, so glyphs swap in and out without moving anything.
      Array.from(text).forEach(function (c) { var sp = document.createElement('span'); sp.className = c === ' ' ? 'sp' : 'g ok'; sp.textContent = c === ' ' ? ' ' : c; sp._c = c; el.appendChild(sp); spans.push(sp); });
      spans.forEach(function (sp) { if (sp.className !== 'sp') sp._w = sp.getBoundingClientRect().width; });
      spans.forEach(function (sp) { if (sp.className !== 'sp') { sp.style.width = sp._w + 'px'; sp.className = 'g'; sp.textContent = GLY[(Math.random() * GLY.length) | 0]; } });
      return { spans: spans, delay: delay };
    }
    function openSecret() {
      var T = window.I18N ? I18N.t : function (x) { return x; };
      var msg = T((hooks.secretText && hooks.secretText[0]) || 'Something nice for this world is coming.');
      var sub = T((hooks.secretText && hooks.secretText[1]) || 'Check my walls now and then.');
      var STEP = 32, L = [glyphLine(secView.querySelector('.tvx-secmsg'), msg, 120), glyphLine(secView.querySelector('.tvx-secsub'), sub, 120 + msg.length * STEP)];
      var endAt = 120 + (msg.length + sub.length) * STEP, cap = secView.querySelector('.tvx-seccap');
      secDone = false; secSel = 0; cap.textContent = 'metldr · decrypting'; secView.classList.remove('done'); secMark();
      host.classList.add('sec-on'); st.secret = true; var last = performance.now(), el = 0;
      cancelAnimationFrame(secAnim);
      (function tick(now) {
        var fast = secFast || secPadHeld(); el += Math.max(0, now - last) * (fast && !secDone ? 7 : 1); last = now;
        if (!fast) secLock = false;
        L.forEach(function (l) {
          l.spans.forEach(function (sp, i) {
            if (sp.className === 'sp') return;
            var at = l.delay + i * STEP;
            if (el < at) { if (Math.random() < 0.18) sp.textContent = GLY[(Math.random() * GLY.length) | 0]; }
            else if (!sp._done) { sp._done = true; sp.textContent = sp._c; sp.className = 'g ok'; }
            else if (Math.random() < 0.0015) { sp.textContent = GLY[(Math.random() * GLY.length) | 0]; sp.className = 'g'; setTimeout(function () { sp.textContent = sp._c; sp.className = 'g ok'; }, 140); }
          });
        });
        if (!secDone && el > endAt) { secDone = true; if (fast) secLock = true; cap.textContent = 'metldr · decryption done'; secView.classList.add('done'); }
        if (st.secret) secAnim = requestAnimationFrame(tick);
      })(last);
    }
    function closeSecret() { st.secret = false; cancelAnimationFrame(secAnim); host.classList.remove('sec-on'); }
    function secMark() { [].forEach.call(secView.querySelectorAll('.tvx-seclinks a'), function (a, i) { a.classList.toggle('on', i === secSel); }); }
    function secMove(d) { if (!secDone || !secLinks.length) return; secSel = (secSel + d + secLinks.length) % secLinks.length; secMark(); }
    function secOpen() { if (!secDone || secLock || !secLinks[secSel]) return; window.open(secLinks[secSel].href, '_blank', 'noopener'); }
    // A mouse click never closes the reader (owner, 2026-12-20): only Esc or the pad's back button does.
    secView.addEventListener('click', function (e) { e.stopPropagation(); });
    secView.addEventListener('pointerdown', function (e) { if (!e.target.closest('.tvx-seclinks a')) secFast = true; });
    window.addEventListener('pointerup', function () { secFast = false; });
    window.addEventListener('keydown', function (e) { if (st.secret && (e.key === 'Enter' || e.key === ' ')) { secFast = true; if (e.repeat || !secDone) e.stopImmediatePropagation(); } }, true);
    window.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') secFast = false; }, true);

    // ---------- a PS3-style confirm box: ◀ ▶ choose Yes / No, OK confirms, Back cancels ----------
    var cfm = { on: false, at: 1, yes: null }, cfmEl = document.createElement('div');
    cfmEl.className = 'tvx-cfm';
    cfmEl.innerHTML = '<div class="tvx-cbox2"><div class="tvx-cq"></div><div class="tvx-csub"></div><div class="tvx-cbtns"><button type="button" data-v="1">Yes</button><button type="button" data-v="0">No</button></div></div>';
    host.appendChild(cfmEl);
    cfmEl.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('button'); if (b) { cfm.at = b.getAttribute('data-v') === '1' ? 0 : 1; cfmGo(); } else if (e.target === cfmEl) cfmClose(); });
    function cfmMark() { [].forEach.call(cfmEl.querySelectorAll('button'), function (b, i) { b.classList.toggle('on', i === cfm.at); }); }
    function askConfirm(q, sub, yes, okOnly) { cfm.on = true; cfm.at = okOnly ? 0 : 1; cfm.yes = yes; cfm.one = !!okOnly; cfmEl.classList.toggle('one', !!okOnly); cfmEl.querySelector('[data-v="1"]').textContent = okOnly ? 'OK' : 'Yes'; cfmEl.querySelector('.tvx-cq').textContent = q; cfmEl.querySelector('.tvx-csub').textContent = sub; cfmMark(); host.classList.add('cfm-on'); }
    function cfmClose() { cfm.on = false; host.classList.remove('cfm-on'); }
    function cfmGo() { var y = cfm.at === 0, f = cfm.yes; cfmClose(); if (y && f) f(); }

    // ---------- △ Options: a side panel on the right, like the PS3 ----------
    var opt = { on: false, list: [], sel: 0 };
    function linksOf(it) {
      if (!it || !it.detail || !hooks.detail) return [];
      var d = hooks.detail(it); if (!d) return [];
      var doc = new DOMParser().parseFromString('<div>' + (d.thumb || '') + (d.body || '') + '</div>', 'text/html'), out = [];
      doc.querySelectorAll('.lk a').forEach(function (a) { out.push({ label: a.textContent.trim(), href: a.getAttribute('href') }); });
      return out;
    }
    function optionsFor(it) {
      if (!it) return [];
      if (st.detail) return linksOf(it).concat([{ label: 'Close information', run: closeDetail }]);
      var L = [];
      if (it.children && it.children.length) L.push({ label: 'Open', run: open });
      else if (it.detail) L.push({ label: 'Information', run: open });
      else if (it.href) L.push({ label: 'Open link', href: it.href });
      return L.concat(linksOf(it));
    }
    function chip() { var it = items()[selIdx()]; chipEl.classList.toggle('on', !!(it && !it.action && optionsFor(it).length) && !st.detail && !st.mail); }
    function openOpts() {
      if (st.mail) return;
      var it = st.detail || items()[selIdx()], L = optionsFor(it);
      if (!L.length) return;
      opt.list = L; opt.sel = 0; opt.on = true; renderOpts(); host.classList.add('opts-on');
    }
    function renderOpts() {
      olist.innerHTML = '';
      opt.list.forEach(function (o, i) {
        var d = document.createElement('div'); d.textContent = o.label; d.setAttribute('role', 'menuitem');
        if (i === opt.sel) d.className = 'on';
        d.addEventListener('click', function (e) { e.stopPropagation(); opt.sel = i; runOpt(); });
        olist.appendChild(d);
      });
    }
    function closeOpts() { opt.on = false; host.classList.remove('opts-on'); }
    function runOpt() {
      var o = opt.list[opt.sel]; closeOpts(); if (!o) return;
      if (o.href) window.open(o.href, '_blank', 'noopener'); else if (o.run) o.run();
    }
    chipEl.addEventListener('click', function (e) { e.stopPropagation(); openOpts(); });
    fopt.addEventListener('click', function (e) { e.stopPropagation(); openOpts(); });
    host.addEventListener('contextmenu', function (e) { e.preventDefault(); if (st.secret) return; if (opt.on) closeOpts(); else openOpts(); });

    // ---------- Email prompt: To, Subject, Message, Send / Cancel. The draft is kept while it is closed. ----------
    var mailEl = host.querySelector('.tvx-mail'), mTo = host.querySelector('.tvx-mto'), mSub = host.querySelector('.tvx-msub'),
      mBody = host.querySelector('.tvx-mbody'), mSend = host.querySelector('.tvx-msend'), mCancel = host.querySelector('.tvx-mcancel'),
      mNote = host.querySelector('.tvx-mnote'), mStops = [mSub, mBody, mSend, mCancel], mAt = 0;
    st.mail = null;
    function openMail(it) {
      st.mail = it; mTo.value = it.compose.to; mNote.textContent = '';
      host.classList.add('mail-on'); stopThumb(); chip();
      setTimeout(function () { mailFocus(mAt); }, 60);
    }
    function closeMail() {
      if (!st.mail) return;
      st.mail = null; host.classList.remove('mail-on'); host.focus({ preventScroll: true }); thumbPlay(); chip();
    }
    function mailFocus(i) { mAt = Math.max(0, Math.min(mStops.length - 1, i)); mStops[mAt].focus({ preventScroll: true }); }
    function mailMove(d) { mailFocus(mStops.indexOf(document.activeElement) < 0 ? mAt : mStops.indexOf(document.activeElement) + d); }
    function mailSend() {
      if (!mBody.value.trim()) { mNote.textContent = 'Write a message first.'; mailFocus(1); return; }
      // A static site cannot send mail itself: the visitor's mail app opens with the message ready to send.
      location.href = 'mailto:' + mTo.value + '?subject=' + encodeURIComponent(mSub.value || 'Hello') + '&body=' + encodeURIComponent(mBody.value);
      mNote.textContent = 'Your mail app is opening with this message, ready to send.';
    }
    mSend.addEventListener('click', function (e) { e.stopPropagation(); mailSend(); });
    mCancel.addEventListener('click', function (e) { e.stopPropagation(); closeMail(); });
    host.querySelector('.tvx-mback').addEventListener('click', function (e) { e.stopPropagation(); closeMail(); });
    mStops.forEach(function (el, i) { el.addEventListener('focus', function () { mAt = i; }); });
    function mailKey(e) {
      var k = e.key, t = e.target, ta = t === mBody, inp = t === mSub, btn = t === mSend || t === mCancel;
      if (k === 'Escape' || k === 'BrowserBack' || k === 'GoBack') { closeMail(); e.preventDefault(); return; }
      if (k === 'ArrowDown' && !(ta && t.selectionStart < t.value.length)) { mailMove(1); e.preventDefault(); return; }
      if (k === 'ArrowUp' && !(ta && t.selectionStart > 0)) { mailMove(btn ? (t === mCancel ? -2 : -1) : -1); e.preventDefault(); return; }
      if (btn && (k === 'ArrowRight' || k === 'ArrowLeft')) { mailFocus(t === mSend ? 3 : 2); e.preventDefault(); return; }
      if (inp && k === 'Enter') { mailFocus(1); e.preventDefault(); return; }
      if (!ta && !inp && !btn) { if (k.indexOf('Arrow') === 0 || k === 'Enter') { mailFocus(mAt); e.preventDefault(); } }
      // Everything else (typing, Backspace, caret keys inside the text) stays native.
    }

    // ---------- information screen: the D-pad / sticks move a highlight through screenshots, videos and links ----------
    // Down reads on through the text first, then highlights the next item once it is in view. ✕ / Enter opens the
    // highlighted item: a screenshot or video fills the screen, a link opens. Only ◯ (Esc) leaves the screen.
    var stops = [], sAt = -1, vAt = -1;
    function buildStops() {
      stops = [].slice.call(dbody.querySelectorAll('.sh3 img, .sh3 video, .vids video, .vids iframe, a.vid'))
        .concat([].slice.call(dthumb.querySelectorAll('.lk a')));
      sAt = -1; markStop();
    }
    function markStop() {
      stops.forEach(function (el, i) { el.classList.toggle('tvx-sel', i === sAt); });
      var el = stops[sAt]; if (el && dbody.contains(el)) el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
    function below(el) { return dbody.contains(el) && el.getBoundingClientRect().top > dbody.getBoundingClientRect().bottom - 30; }
    function nearRow(d) {
      var c = stops[sAt].getBoundingClientRect(), best = -1, bd = 1e9;
      stops.forEach(function (el, i) {
        if (i === sAt) return; var r = el.getBoundingClientRect();
        if (d > 0 ? r.top < c.bottom - 6 : r.bottom > c.top + 6) return;
        var dy = d > 0 ? r.top - c.bottom : c.top - r.bottom, dx = Math.abs((r.left + r.right) / 2 - (c.left + c.right) / 2);
        var score = dy * 3 + dx; if (score < bd) { bd = score; best = i; }
      });
      return best;
    }
    function detMove(d) {
      var step = dbody.clientHeight * 0.55;
      if (sAt >= 0) {
        var n = nearRow(d);
        if (n >= 0) { sAt = n; markStop(); return; }
        if (d > 0) { dbody.scrollBy({ top: step, behavior: 'smooth' }); return; }
        sAt = -1; markStop(); dbody.scrollBy({ top: -step, behavior: 'smooth' }); return;
      }
      if (d > 0) {
        var nx = stops[sAt + 1];
        if (!nx) { dbody.scrollBy({ top: step, behavior: 'smooth' }); return; }
        if (sAt < 0 && below(nx)) { dbody.scrollBy({ top: step, behavior: 'smooth' }); return; }
        sAt++; markStop();
      } else {
        if (sAt < 0) { dbody.scrollBy({ top: -step, behavior: 'smooth' }); return; }
        sAt--; markStop();
        if (sAt < 0) dbody.scrollBy({ top: -step, behavior: 'smooth' });
      }
    }
    function detSide(d) { if (sAt < 0) { if (d > 0) detMove(1); return; } var n = sAt + d; if (n < 0 || n >= stops.length) return; sAt = n; markStop(); }
    function media() { return stops.filter(function (el) { return el.tagName !== 'A' || el.classList.contains('vid'); }); }
    function detActivate() {
      // Nothing highlighted on a screen without pictures (a library, a stack): ✕ opens its first link, e.g. GitHub.
      if (sAt < 0 && !media().length) { var ln = stops.filter(function (x) { return x.tagName === 'A'; })[0]; if (ln) window.open(ln.href, '_blank', 'noopener'); return; }
      var el = stops[sAt]; if (!el) return;
      if (el.tagName === 'A' && !el.classList.contains('vid')) { window.open(el.href, '_blank', 'noopener'); return; }
      openView(media().indexOf(el));
    }
    function openView(i) {
      var list = media(), el = list[i]; if (!el) return; vAt = i;
      if (el.tagName === 'IMG') vbox.innerHTML = '<img src="' + el.getAttribute('src') + '" alt="">';
      else if (el.tagName === 'VIDEO') vbox.innerHTML = '<video src="' + el.getAttribute('src') + '" controls autoplay playsinline></video>';
      else if (el.tagName === 'IFRAME') vbox.innerHTML = '<iframe src="' + el.getAttribute('src') + '&autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>';
      else { window.open(el.href, '_blank', 'noopener'); return; }
      host.classList.add('view-on');
    }
    function closeView() { if (vAt < 0) return; vAt = -1; host.classList.remove('view-on'); vbox.innerHTML = ''; }
    function viewStep(d) { var n = vAt + d, L = media(); if (n < 0 || n >= L.length) return; sAt = stops.indexOf(L[n]); markStop(); openView(n); }
    stopsClick();
    // A click on a YouTube player moves focus into its iframe, where ◯ / Esc and the arrows would no longer reach us.
    // Take focus straight back while an information screen is open; the click itself still reaches the player.
    window.addEventListener('blur', function () {
      if (!st.detail) return;
      setTimeout(function () { var a = document.activeElement; if (a && a.tagName === 'IFRAME' && host.contains(a)) host.focus({ preventScroll: true }); }, 0);
    });
    function stopsClick() {
      dbody.addEventListener('click', function (e) { var i = stops.indexOf(e.target); if (i >= 0 && e.target.tagName !== 'VIDEO') { e.preventDefault(); sAt = i; markStop(); detActivate(); } });
      view.addEventListener('click', function (e) { if (e.target === view) closeView(); });
    }

    // ---------- moves ----------
    // ---------- the top bar (Day / Night, Web): ▲ from the first item, ◀ ▶ to choose, OK to press, ▼ or Back to return ----------
    var topOn = false, topAt = 0;
    function topBtns() { var l = host.closest('.tv-layer'); return l ? [].slice.call(l.querySelectorAll('.tv-top button')) : []; }
    function topMark() { topBtns().forEach(function (b, i) { b.classList.toggle('tvx-topsel', topOn && i === topAt); }); host.classList.toggle('top-on', topOn); }
    function topEnter() { if (!topBtns().length) return; topOn = true; topAt = 0; topMark(); }
    function topExit() { topOn = false; topMark(); }
    // Navigation tick (owner, 2026-12-20, from his PS3 recording): one very short, bright click on every sideways or
    // up / down step. Measured: sharp attack, gone in ~25 ms, energy around 7 kHz. Made with Web Audio, no file to load.
    var actx = null, noiseBuf = null, tickAt = 0;
    function navTick() {
      try {
        var now = performance.now(); if (now - tickAt < 35) return; tickAt = now;
        if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; actx = new AC(); }
        if (actx.state === 'suspended') actx.resume();
        if (!noiseBuf) { noiseBuf = actx.createBuffer(1, Math.round(actx.sampleRate * 0.04), actx.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
        var t = actx.currentTime + 0.002, out = actx.createGain(); out.gain.value = 0.22; out.connect(actx.destination);
        var n = actx.createBufferSource(); n.buffer = noiseBuf;
        var bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 6850; bp.Q.value = 1.4;
        var ng = actx.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.9, t + 0.0008); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
        n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.04);
        var o = actx.createOscillator(); o.type = 'sine'; o.frequency.value = 6843;
        var og = actx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.35, t + 0.0008); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
        o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.03);
      } catch (e) {}
    }
    function moveCat(dc, fromClick) {
      if (st.secret) { secMove(dc > 0 ? 1 : -1); return; }
      if (cfm.on) { if (!cfm.one) { cfm.at = dc > 0 ? 1 : 0; cfmMark(); } return; }
      if (topOn && !fromClick) { var B = topBtns(); topAt = Math.max(0, Math.min(B.length - 1, topAt + (dc > 0 ? 1 : -1))); topMark(); return; }
      if (topOn) topExit();
      if (vAt >= 0) { viewStep(dc > 0 ? 1 : -1); return; }
      if (st.detail && !opt.on) { detSide(dc > 0 ? 1 : -1); return; }
      if (st.mail) { if (document.activeElement === mSend || document.activeElement === mCancel) mailFocus(document.activeElement === mSend ? 3 : 2); return; }
      if (opt.on || st.detail) return;
      if (st.path.length) { if (dc < 0 && !fromClick) back(); return; } // drilled: ◄ goes back up, ► does nothing
      st.cat = (st.cat + dc + data.length) % data.length;
      navTick(); buildList('fade');
      emit('move');
    }
    function moveItem(di) {
      if (st.mail) { mailMove(di > 0 ? 1 : -1); return; }
      if (opt.on) { opt.sel = Math.max(0, Math.min(opt.list.length - 1, opt.sel + (di > 0 ? 1 : -1))); renderOpts(); return; }
      if (vAt >= 0) return;
      if (st.detail) { if (Math.abs(di) > 1) dbody.scrollBy({ top: di * 60, behavior: 'smooth' }); else detMove(di); return; }
      if (cfm.on) return;
      if (topOn) { if (di > 0) topExit(); return; }
      var n = items().length; var s = Math.max(0, Math.min(n - 1, selIdx() + di));
      if (s === selIdx()) return;
      setSel(s); navTick(); layoutList(); emit('move');
    }
    function open() {
      if (st.secret) { secOpen(); return; }
      if (st.mail) { var a = document.activeElement; if (a === mSend) mailSend(); else if (a === mCancel) closeMail(); else mailFocus(mAt); return; }
      if (cfm.on) { cfmGo(); return; }
      if (opt.on) { runOpt(); return; }
      if (topOn) { var tb = topBtns()[topAt]; if (tb) tb.click(); topMark(); return; }
      if (vAt >= 0) return;
      if (st.detail) { detActivate(); return; }
      var it = items()[selIdx()]; if (!it) return;
      if (it.action === 'theme') { if (hooks.theme) hooks.theme(); return; }
      if (it.action === 'lang' && window.I18N) { // a PS3-style list of the six languages (owner, 2026-12-20)
        opt.list = I18N.langs.map(function (l) { return { label: l[1] + (l[0] === I18N.lang ? '  ✓' : ''), run: function () { I18N.set(l[0], true); } }; });
        opt.sel = Math.max(0, I18N.langs.findIndex(function (l) { return l[0] === I18N.lang; })); opt.on = true; renderOpts(); host.classList.add('opts-on'); return;
      }
      if (it.action === 'secret') { openSecret(); return; }
      if (it.action === 'web') { askWeb(); return; }
      if (it.children && it.children.length) { st.path.push({ items: it.children, sel: 0, parent: it }); buildList('pop'); emit('move'); return; }
      if (it.compose) { openMail(it); return; }
      if (it.href && !it.detail) { window.open(it.href, '_blank', 'noopener'); return; }
      if (hooks.detail) {
        var d = hooks.detail(it); if (!d) return;
        st.detail = it; stopThumb(); dthumb.innerHTML = d.thumb || ''; dbody.innerHTML = d.body || ''; dbody.scrollTop = 0;
        host.setAttribute('data-dk', d.kind || '');
        // Tags sit in their own column at the side, not inside the text (owner, 2026-12-19).
        dtags.innerHTML = ''; var tg = dbody.querySelector('.tg'); if (tg) dtags.appendChild(tg); host.classList.toggle('has-tags', !!tg);
        buildStops();
        fopt.style.display = dthumb.querySelector('.lk a') ? '' : 'none';
        host.classList.add('detail-on'); chip(); emit('detail');
      }
    }
    function closeDetail() {
      if (!st.detail) return;
      closeView(); st.detail = null; host.classList.remove('detail-on', 'has-tags'); stops = []; sAt = -1; preview();
      // Remove the content so videos and embeds stop.
      setTimeout(function () { if (!st.detail) { dthumb.innerHTML = ''; dbody.innerHTML = ''; dtags.innerHTML = ''; } }, 320);
    }
    function back() {
      if (st.secret) { closeSecret(); return; }
      if (st.mail) { closeMail(); return; }
      if (cfm.on) { cfmClose(); return; }
      if (opt.on) { closeOpts(); return; }
      if (topOn) { topExit(); return; }
      if (vAt >= 0) { closeView(); return; }
      if (st.detail) { closeDetail(); return; }
      if (st.path.length) { st.path.pop(); buildList('drop'); emit('move'); }
    }
    det.querySelector('.tvx-fback').addEventListener('click', function (e) { e.stopPropagation(); back(); });
    function emit(n) { host.dispatchEvent(new CustomEvent('tvx:' + n, { detail: { cat: st.cat, item: items()[selIdx()] } })); }

    // ---------- input: keyboard, wheel, touch, gamepad ----------
    var NAVK = /^(Arrow(Up|Down|Left|Right)|Enter| |Escape|Backspace|PageUp|PageDown|BrowserBack|GoBack|ContextMenu|t|T|o|O)$/;
    window.addEventListener('keyup', function () { keyQuiet = false; }, true);
    host.addEventListener('keydown', function (e) {
      var k = e.key;
      if (bootGate) { e.preventDefault(); if (!e.repeat && NAVK.test(k)) bootGate(); return; }
      if (keyQuiet) { if (e.repeat) { e.preventDefault(); return; } keyQuiet = false; }
      if (st.mail) {
        // While writing, only drop the copies of pad presses (Steam key mapping); typing stays native.
        if (performance.now() - padAt < 250 && /^(Arrow(Up|Down|Left|Right)|Enter|Escape)$/.test(k)) { e.preventDefault(); return; }
        mailKey(e); return;
      }
      // TV remotes: webOS Back = 461, Tizen Back = 10009, some send XF86Back / GoBack.
      var remoteBack = e.keyCode === 461 || e.keyCode === 10009 || k === 'XF86Back' || k === 'GoBack' || k === 'BrowserBack';
      if (remoteBack) k = 'GoBack';
      if (padUsed && padOn && NAVK.test(k)) { e.preventDefault(); return; }
      if ((NAVK.test(k) || remoteBack) && !padOn) setInput(remoteBack || TV_UA ? 'remote' : 'kbd');
      if ((k === 'ArrowRight' || k === 'ArrowLeft') && e.repeat) {
        var nowT = Date.now(); if (nowT - heldAt < 170) { e.preventDefault(); return; } heldAt = nowT;
        host.classList.add('rapid'); clearTimeout(rapidT); rapidT = setTimeout(function () { host.classList.remove('rapid'); }, 260);
      }
      if (k === 'ArrowRight') { if (!opt.on) moveCat(1); } else if (k === 'ArrowLeft') { if (opt.on) back(); else moveCat(-1); }
      else if (k === 'ArrowDown') moveItem(1); else if (k === 'ArrowUp') moveItem(-1);
      else if (k === 'PageDown') moveItem(5); else if (k === 'PageUp') moveItem(-5);
      else if (k === 'Enter' || k === ' ') open();
      else if (k === 't' || k === 'T' || k === 'o' || k === 'O' || k === 'ContextMenu') { if (opt.on) closeOpts(); else openOpts(); }
      else if (k === 'Escape' || k === 'Backspace' || k === 'BrowserBack' || k === 'GoBack') back();
      else return;
      e.preventDefault();
    });
    host.addEventListener('wheel', function (e) {
      if (st.mail) return;
      if (st.detail && dbody.contains(e.target)) return; // the detail text scrolls natively
      e.preventDefault();
      var now = Date.now(); if (now - (host._wt || 0) < 90) return; host._wt = now;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) moveCat(e.deltaX > 0 ? 1 : -1); else moveItem(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    var tx = 0, ty = 0;
    host.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    host.addEventListener('touchend', function (e) {
      if (st.detail) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
      if (Math.abs(dx) > Math.abs(dy)) moveCat(dx < 0 ? 1 : -1); else moveItem(dy < 0 ? 1 : -1);
    });
    // Gamepad (PlayStation and Xbox layouts share the standard mapping): D-pad / left stick move,
    // A / ✕ open, B / ◯ back, right stick scrolls an open detail. Polled every frame while a pad is connected.
    var keyQuiet = false, held = {}, padOn = false, padUsed = false, padAt = -1e9;
    var bootGate = null; // while the boot intro plays, any key or pad press skips it and does nothing else
    // Gamepad first (owner): once a pad has been used, TV mode ignores keyboard navigation keys while that pad stays
    // connected, so a pad that Steam also maps to keys does not act twice. Keyboard works when no pad is in use.
    // Pad input counts while this tab is visible, focused or not (owner, round 14); not in a background tab or a minimized window.
    // Only the standard buttons (0-15) and the two sticks count, so touchpad, motion or the PS / Home button never mark a pad as in use.
    function active(p) { if (!p) return false; for (var n = 0; n < 16 && n < p.buttons.length; n++) if (p.buttons[n] && p.buttons[n].pressed) return true;
      for (n = 0; n < 4 && n < p.axes.length; n++) if (Math.abs(p.axes[n]) > .6) return true; return false; }
    function poll() {
      var pads = navigator.getGamepads ? navigator.getGamepads() : [], p = null;
      for (var i = 0; i < pads.length; i++) if (pads[i] && (!p || active(pads[i]))) p = pads[i];
      if (!p) { padOn = false; padUsed = false; return; }
      if (document.documentElement.getAttribute('data-mode') === 'tv' && document.visibilityState === 'visible') {
        if (active(p)) { padUsed = true; padAt = performance.now(); setInput(padKind(p)); } // pad use in another tab or window does not count
        var ax = p.axes, b = p.buttons, now = performance.now();
        var on = function (n) { return b[n] && b[n].pressed; };
        var trig = function (n) { return b[n] && (b[n].pressed || b[n].value > .5); };
        var dirs = { r: on(15) || ax[0] > .5, l: on(14) || ax[0] < -.5, d: on(13) || ax[1] > .5, u: on(12) || ax[1] < -.5, a: on(0), b: on(1) || on(9), y: on(3), s: on(10) && on(11), w: trig(6) && trig(7) };
        if (st.detail && Math.abs(ax[3] || 0) > .25) dbody.scrollBy(0, (ax[3] || 0) * 18);
        Object.keys(dirs).forEach(function (k) {
          if (!dirs[k]) { delete held[k]; return; }
          var h = held[k];
          if (bootGate) { if (!h) { held[k] = Infinity; bootGate(); } return; }
          if (!h || now >= h) {
            held[k] = now + (h ? 130 : 320);
            if (k === 'r') moveCat(1); else if (k === 'l') { if (opt.on) back(); else moveCat(-1); }
            else if (k === 'd') moveItem(1); else if (k === 'u') moveItem(-1);
            else if (k === 's' && !h) unlockSecret();
            else if (k === 'w' && !h) askWeb();
            else if (k === 'a' && !h) open(); else if (k === 'b' && !h) back(); else if (k === 'y' && !h) { if (opt.on) closeOpts(); else openOpts(); }
          }
        });
      }
      requestAnimationFrame(poll);
    }
    var webBtn = host.querySelector('.tvx-webb');
    if (webBtn) webBtn.addEventListener('click', function (e) { e.stopPropagation(); askWeb(); });
    if (hooks.noWeb) host.classList.add('no-web');
    function startPad() { if (!padOn) { padOn = true; requestAnimationFrame(poll); } }
    window.addEventListener('gamepadconnected', function (e) { setInput(padKind(e.gamepad)); startPad(); });
    window.addEventListener('gamepaddisconnected', function () { setTimeout(function () { var g = navigator.getGamepads ? [].slice.call(navigator.getGamepads()).filter(Boolean) : []; if (!g.length) setInput(TV_UA ? 'remote' : 'kbd'); }, 50); });
    if (navigator.getGamepads) { var gp = navigator.getGamepads(); for (var g = 0; g < gp.length; g++) if (gp[g]) startPad(); }

    window.addEventListener('resize', fit);
    secretItemSync(); buildList(); fit(); setTimeout(fit, 60);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    return {
      fit: fit, back: back,
      focus: function () { fit(); if (!st.mail) { host.focus({ preventScroll: true }); preview(); } },
      pause: function () { closeOpts(); closeDetail(); stopThumb(); },
      resume: function () { if (st.mail) setTimeout(function () { mailFocus(mAt); }, 80); else thumbPlay(); },
      mailOpen: function () { return !!st.mail; },
      askWeb: function () { askWeb(); },
      bootGate: function (fn) { bootGate = fn || null; },
      // Fresh start each time TV mode opens (owner, 2026-12-20): Profile, first item, nothing open. Each section keeps
      // the item it was on, and saved things (secret unlock, language, theme) stay.
      home: function () {
        if (st.secret) closeSecret(); if (cfm.on) cfmClose(); if (opt.on) closeOpts(); if (st.detail) closeDetail();
        topExit(); st.path = []; st.cat = 0; st.sel[0] = 0;
        // The press that confirmed the switch must not also open kaiyum.self (owner, 2026-12-20): every pad button
        // still down counts as held until it is let go, and keys are ignored until they are released.
        ['r','l','d','u','a','b','y','s','w'].forEach(function (k) { held[k] = Infinity; }); keyQuiet = true;
        buildList(); layoutCats(); preview();
      }
    };
  }

  window.TVX = { mount: mount, icon: svg };
})();
