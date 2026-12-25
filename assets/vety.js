/* Věty z matematické analýzy: ke každé větě jedna interaktivní animace.
   Zlatá = to, co věta zaručuje. Bílá = funkce nebo posloupnost ze zadání. Šedá = pomocné. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cz(x, d) { var s = (+x).toFixed(d === undefined ? 2 : d); if (/^-0(\.0+)?$/.test(s)) s = s.slice(1); return s.replace('-', '−').replace('.', ','); }
  function tx(x, d) { return cz(x, d).replace('−', '-').replace(',', '{,}'); }
  function lab(s) { return s.replace(/_\{?([^}\s]+)\}?/g, '<tspan class="sb" dy="4">$1</tspan><tspan dy="-4">\u200b</tspan>'); }
  /* $…$ na vzorec; interpunkce za krátkým vzorcem se od něj neodtrhne na nový řádek */
  function math(s) { return s.replace(/\$([^$]+)\$([.,;:)]*)/g, function (m, t, p) { var h = katex.renderToString(t); return p && t.length < 40 ? '<span class="nb">' + h + p + '</span>' : h + p; }); }
  function roots(f, a, b, n) {
    var r = [], N = n || 1600, i, x0 = a, y0 = f(a);
    for (i = 1; i <= N; i++) { var x1 = a + (b - a) * i / N, y1 = f(x1); if (isFinite(y0) && isFinite(y1)) { if (y0 === 0) r.push(x0); else if (y0 * y1 < 0 && Math.abs(y1 - y0) < 1) { var l = x0, h = x1; for (var k = 0; k < 50; k++) { var m = (l + h) / 2; if (f(l) * f(m) <= 0) h = m; else l = m; } r.push((l + h) / 2); } } x0 = x1; y0 = y1; }
    if (f(b) === 0) r.push(b);
    return r;
  }

  function scene(id, o) {
    var box = document.getElementById(id); if (!box) return;
    var v = {}, W = 0, H = 0, svg, say, P, out, ctl = {}, run = 0, small = false;
    box.innerHTML = '<svg role="img" aria-label="' + (o.alt || '') + '"></svg><div class="tell"></div><div class="ctl"></div>';
    svg = box.firstChild; say = box.children[1]; var row = box.children[2];
    (o.c || []).forEach(function (c) {
      v[c.k] = c.v;
      if (c.o) {
        var w = document.createElement('div'); w.className = 'pick'; w.setAttribute('role', 'group');
        c.o.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = math(q[1]); b.onclick = function () { stop(); set(c.k, q[0]); }; w.appendChild(b); q.b = b; });
        row.appendChild(w); ctl[c.k] = { c: c, up: function () { c.o.forEach(function (q) { q.b.className = q[0] === v[c.k] ? 'on' : ''; q.b.setAttribute('aria-pressed', q[0] === v[c.k]); }); } };
      } else {
        var l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input');
        i.type = 'range'; i.min = c.r[0]; i.max = c.r[1]; i.step = c.r[2]; l.appendChild(s); l.appendChild(i); row.appendChild(l);
        i.addEventListener('input', function () { stop(); set(c.k, +i.value); });
        ctl[c.k] = { c: c, l: l, up: function () { i.value = v[c.k]; i.style.setProperty('--p', (v[c.k] - c.r[0]) / (c.r[1] - c.r[0]) * 100 + '%'); katex.render(c.t + '=' + tx(v[c.k], c.d), s); if (c.when) l.style.display = c.when(v) ? '' : 'none'; } };
      }
    });
    if (o.play && !still) { var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'again'; pb.textContent = 'Přehrát'; pb.onclick = play; row.appendChild(pb); }
    function set(k, x) { v[k] = x; draw(); }
    function stop() { if (run) cancelAnimationFrame(run); run = 0; }
    function play() {
      stop(); var p = o.play, t0 = 0, st = ctl[p[0]].c.r;
      (function f(t) { if (!t0) t0 = t; var u = Math.min(1, (t - t0) / p[3]), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, x = p[1] + (p[2] - p[1]) * e; v[p[0]] = Math.round(x / st[2]) * st[2]; draw(); run = u < 1 ? requestAnimationFrame(f) : 0; })(performance.now());
    }
    var g = {
      panel: function (i) { P = panels[i || 0]; }, X: function (x) { return P.l + (x - P.x[0]) / (P.x[1] - P.x[0]) * P.w; }, Y: function (y) { return P.t + (P.y[1] - y) / (P.y[1] - P.y[0]) * P.h; },
      add: function (s) { out.push(s); },
      seg: function (a, b, c, d, k) { out.push('<line class="' + (k || 'aux') + '" x1="' + g.X(a).toFixed(1) + '" y1="' + g.Y(b).toFixed(1) + '" x2="' + g.X(c).toFixed(1) + '" y2="' + g.Y(d).toFixed(1) + '"/>'); },
      hor: function (y, k) { g.seg(P.x[0], y, P.x[1], y, k); },
      dot: function (x, y, k, r) { if (!isFinite(y) || y > P.y[1] + 1e-9 || y < P.y[0] - 1e-9 || x > P.x[1] + 1e-9 || x < P.x[0] - 1e-9) return; out.push('<circle class="' + (k || 'pt') + '" cx="' + g.X(x).toFixed(1) + '" cy="' + g.Y(y).toFixed(1) + '" r="' + (r || 3.4) + '"/>'); },
      t: function (x, y, s, k, dx, dy, an) { out.push('<text class="' + (k || '') + '" x="' + (g.X(x) + (dx || 0)).toFixed(1) + '" y="' + (g.Y(y) + (dy || 0)).toFixed(1) + '"' + (an ? ' text-anchor="' + an + '"' : '') + '>' + lab(s) + '</text>'); },
      box: function (a, b, c, d, k) { var y1 = Math.min(P.y[1], Math.max(b, d)), y0 = Math.max(P.y[0], Math.min(b, d)); if (y1 <= y0) return; out.push('<rect class="' + k + '" x="' + g.X(Math.min(a, c)).toFixed(1) + '" y="' + g.Y(y1).toFixed(1) + '" width="' + Math.abs(g.X(c) - g.X(a)).toFixed(1) + '" height="' + (g.Y(y0) - g.Y(y1)).toFixed(1) + '"/>'); },
      band: function (a, b, k) { g.box(P.x[0], a, P.x[1], b, k || 'band'); },
      fn: function (f, a, b, k, n) {
        var d = '', on = false, N = n || Math.round(P.w * 1.2), yp = 0, m = (P.y[1] - P.y[0]) * .6;
        for (var i = 0; i <= N; i++) { var x = a + (b - a) * i / N, y = f(x), ok = isFinite(y) && y < P.y[1] + m && y > P.y[0] - m; if (ok && on && Math.abs(y - yp) > (P.y[1] - P.y[0]) * .45) on = false; if (ok) { d += (on ? 'L' : 'M') + g.X(x).toFixed(1) + ' ' + g.Y(y).toFixed(1); yp = y; } on = ok; }
        out.push('<path class="' + (k || 'fn') + '" clip-path="url(#' + id + '-c' + panels.indexOf(P) + ')" d="' + d + '"/>');
      },
      axes: function (xl, yl) { var y0 = Math.max(P.y[0], Math.min(P.y[1], 0)); g.seg(P.x[0], y0, P.x[1], y0, 'ax'); if (yl !== null) { var x0 = Math.max(P.x[0], Math.min(P.x[1], P.yx || 0)); g.seg(x0, P.y[0], x0, P.y[1], 'ax'); if (yl) g.t(x0, P.y[1], yl, 'm q', 9, 10); } if (xl) g.t(P.x[1], y0, xl, 'm q', -2, -9, 'end'); },
      seq: function (a, N, k, r) { for (var n = 1; n <= N; n++) g.dot(n, a(n), typeof k === 'function' ? k(n) : k, r); },
      say: function (s) { if (s !== say._s) { say._s = s; say.innerHTML = math(s); } }, small: function () { return small; }
    };
    var panels = [];
    function layout() {
      W = box.clientWidth; small = W < 560; H = small ? (o.hs || Math.min(o.h || 380, o.p && !o.stack ? 300 : 330)) : (o.h || 380); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H);
      var ps = o.p || [o], L = small ? 12 : 26, R = small ? 12 : 26, T = 18, B = 26, gap = small ? 22 : 60, n = ps.length;
      panels = ps.map(function (p, i) { var ww = (W - L - R - (o.stack ? 0 : gap * (n - 1))) / (o.stack ? 1 : n), hh = (H - T - B - (o.stack ? 34 * (n - 1) : 0)) / (o.stack ? n : 1); return { x: p.x, y: p.y, yx: p.yx, l: L + (o.stack ? 0 : i * (ww + gap)), t: T + (o.stack ? i * (hh + 34) : 0), w: ww, h: hh }; });
    }
    function draw() {
      out = ['<defs>']; panels.forEach(function (p, i) { out.push('<clipPath id="' + id + '-c' + i + '"><rect x="' + p.l + '" y="' + (p.t - 4) + '" width="' + p.w + '" height="' + (p.h + 8) + '"/></clipPath>'); }); out.push('</defs>');
      P = panels[0]; o.d(g, v); svg.innerHTML = out.join(''); for (var k in ctl) ctl[k].up();
    }
    if (o.grab) {
      var held = false, kx = o.grab[0], ay = o.grab[1] === 'y', c = ctl[kx].c;
      svg.classList.add(ay ? 'gy' : 'gx');
      var mv = function (e) { var b = svg.getBoundingClientRect(), q = panels[o.grab[2] || 0], x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height, z = ay ? q.y[1] - (y - q.t) / q.h * (q.y[1] - q.y[0]) : q.x[0] + (x - q.l) / q.w * (q.x[1] - q.x[0]); z = Math.max(c.r[0], Math.min(c.r[1], Math.round(z / c.r[2]) * c.r[2])); set(kx, z); };
      svg.addEventListener('pointerdown', function (e) { stop(); held = true; svg.setPointerCapture(e.pointerId); mv(e); }); svg.addEventListener('pointermove', function (e) { if (held) mv(e); });
      ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { held = false; }); });
    }
    layout(); draw();
    var w0 = W; addEventListener('resize', function () { if (box.clientWidth !== w0) { w0 = box.clientWidth; layout(); draw(); } });
    if (o.play && !still) new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); if (!run) play(); } }, { threshold: .6 }).observe(svg);
    window.VETY = window.VETY || {}; VETY[id] = { set: function (q) { stop(); for (var k in q) v[k] = q[k]; draw(); }, say: say, v: v };
  }
  [].forEach.call(document.querySelectorAll('.thm p'), function (p) { p.innerHTML = math(p.innerHTML.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); });
  function S(k, t, r, v, d, when) { return { k: k, t: t, r: r, v: v, d: d, when: when }; }
  function O(k, v, o) { return { k: k, v: v, o: o }; }
  var sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;

  /* ==================== POSLOUPNOSTI ==================== */
  scene('v-jednoznacnost', { x: [0, 41], y: [-.6, 3.1], h: 360, c: [S('B', 'B', [1.2, 2.6, .05], 2, 2)], play: ['B', 2.6, 1.5, 3200], grab: ['B', 'y'],
    d: function (g, v) {
      var a = function (n) { return 1 + (n % 2 ? -1 : 1) * 1.5 / n; }, e = (v.B - 1) / 2, c = 0, last = 0; for (var n = 1; n < 400; n++) if (abs(a(n) - v.B) < e) { c++; last = n; }
      g.axes('n', null); g.band(1 - e, 1 + e, 'band gold'); g.band(v.B - e, v.B + e, 'band'); g.hor(1, 'gd'); g.hor(v.B, 'aux'); g.t(41, 1, 'A', 'm gold', -4, -8, 'end'); g.t(41, v.B, 'B', 'm', -4, -8, 'end');
      g.seq(a, 40, function (n) { return abs(a(n) - 1) < e ? 'pt gold' : 'pt'; });
      g.say('$A=1$, poloměr pásů $\\varepsilon=\\frac{B-A}{2}=' + tx(e) + '$. V pásu kolem $B$ ' + (c === 0 ? 'neleží žádný člen' : c === 1 ? 'leží jen 1 člen' : c < 5 ? 'leží jen ' + c + ' členy' : 'leží jen ' + c + ' členů') + ', $B$ proto limita není.');
    } });

  scene('v-omezenost', { x: [0, 41], y: [-3.4, 3.4], h: 360, c: [S('e', '\\varepsilon', [.15, 1.5, .05], .5, 2)], play: ['e', 1.5, .3, 3200],
    d: function (g, v) {
      var a = function (n) { return 1 + 3.6 * cos(2.1 * n) / n; }, n0 = 1, m = 0, n; for (n = 1; n < 400; n++) if (abs(a(n) - 1) >= v.e) n0 = n + 1; for (n = 1; n < n0; n++) m = Math.max(m, abs(a(n))); var K = Math.max(m, 1 + v.e);
      g.axes('n', null); g.band(1 - v.e, 1 + v.e, 'band'); g.hor(1, 'aux'); g.t(41, 1, 'A', 'm', -4, -8, 'end'); g.hor(K, 'gd'); g.hor(-K, 'gd'); g.t(41, K, 'K', 'm gold', -4, -8, 'end'); g.t(41, -K, '−K', 'm gold', -4, 20, 'end');
      if (n0 < 41) { g.seg(n0 - .5, -3.4, n0 - .5, 3.4, 'aux dash'); g.t(n0 - .5, -3.4, 'n_0', 'm', 6, -6); } g.seq(a, 40, function (n) { return n < n0 ? 'pt' : 'pt q'; });
      g.say('Od $n_0=' + n0 + '$ leží všechny členy v pásu kolem $A=1$. Před ním je jen konečně mnoho členů, stačí tedy $K=\\max\\{|a_1|,\\dots,|a_{n_0-1}|,\\,|A|+\\varepsilon\\}=' + tx(K) + '$.');
    } });

  scene('v-aritmetika', { x: [0, 41], y: [-4.2, 6.2], h: 400, c: [O('o', '+', [['+', '$a_n+b_n$'], ['*', '$a_n\\cdot b_n$'], ['/', '$a_n/b_n$']]), S('A', 'A', [-2, 2, .1], 1.5, 1), S('B', 'B', [-2, 2, .1], 2, 1)], play: ['A', -1.5, 1.5, 3000],
    d: function (g, v) {
      var a = function (n) { return v.A + 1.4 * (n % 2 ? -1 : 1) / n; }, b = function (n) { return v.B + (v.B < 0 ? -1.2 : 1.2) / n; }, f = v.o === '+' ? function (x, y) { return x + y; } : v.o === '*' ? function (x, y) { return x * y; } : function (x, y) { return x / y; }, bad = v.o === '/' && abs(v.B) < 1e-9, L = f(v.A, v.B);
      g.axes('n', null); g.hor(v.A, 'aux'); g.hor(v.B, 'aux dash'); g.seq(a, 40, 'pt'); g.seq(b, 40, 'pt ring'); if (!bad) g.hor(L, 'gd'); g.seq(function (n) { return f(a(n), b(n)); }, 40, 'pt gold', 4);
      g.t(1, 6.2, '● a_n', 'n', 0, 6); g.t(1, 6.2, '○ b_n', 'n', 58, 6); g.t(1, 6.2, '● ' + (v.o === '+' ? 'a_n + b_n' : v.o === '*' ? 'a_n · b_n' : 'a_n / b_n'), 'n gold', 116, 6);
      var s = v.o === '+' ? 'A+B' : v.o === '*' ? 'AB' : '\\frac AB'; g.say(bad ? 'Pro $B=0$ nemá výraz $\\frac AB$ smysl a věta o podílu nic neříká.' : 'Limita: $' + s + '=' + tx(L) + '$. Čtyřicátý člen: $' + tx(f(a(40), b(40))) + '$.');
    } });

  scene('v-usporadani', { x: [0, 41], y: [-2.4, 4.2], h: 380, c: [S('A', 'A', [-1, 2.5, .05], .8, 2), S('B', 'B', [-1, 2.5, .05], 1.8, 2)], play: ['B', 1, 2.2, 3000],
    d: function (g, v) {
      var a = function (n) { return v.A + 2.7 * cos(2.8 * n) / n; }, b = function (n) { return v.B - 2.7 * cos(2.8 * n) / n; }, n0 = 1, n; for (n = 1; n < 3000; n++) if (a(n) >= b(n)) n0 = n + 1;
      g.axes('n', null); if (v.A < v.B) { var m = (v.A + v.B) / 2; g.band(v.A - (v.B - v.A) / 2, m, 'band'); g.band(m, v.B + (v.B - v.A) / 2, 'band gold'); if (n0 < 41) { g.seg(n0 - .5, -2.4, n0 - .5, 4.2, 'gd dash'); g.t(n0 - .5, -2.4, 'n_0', 'm gold', 6, -6); } }
      g.hor(v.A, 'aux'); g.hor(v.B, 'gd'); g.t(41, v.A, 'A', 'm', -4, 18, 'end'); g.t(41, v.B, 'B', 'm gold', -4, -8, 'end'); g.seq(a, 40, 'pt'); g.seq(b, 40, 'pt gold');
      g.say(v.A < v.B - 1e-9 ? '$A\\lt B$, a proto $a_n\\lt b_n$ pro všechna $n\\ge n_0=' + n0 + '$.' : abs(v.A - v.B) < 1e-9 ? '$A=B$: o pořadí členů věta nic neříká.' : '$A\\gt B$: nerovnost $a_n\\le b_n$ nemůže platit pro všechna velká $n$, to je část (b).');
    } });

  scene('v-policajti', { x: [0, 41], y: [-1.6, 3.6], h: 380, c: [S('e', '\\varepsilon', [.1, 1.2, .05], .35, 2), S('g', '\\lim b_n-\\lim a_n', [0, 1.6, .1], 0, 1)], play: ['e', 1.2, .2, 3600],
    d: function (g, v) {
      var a = function (n) { return 1 - v.g / 2 - 2.4 / n; }, b = function (n) { return 1 + v.g / 2 + 2.4 / n; }, c = function (n) { return 1 + (v.g / 2 + 2.4 / n) * sin(1.37 * n + .4); }, n0 = Math.floor(2.4 / v.e + 1e-9) + 1, d = '', n;
      g.axes('n', null); if (v.g === 0) { g.band(1 - v.e, 1 + v.e, 'band gold'); g.hor(1, 'gd'); g.t(41, 1, 'A', 'm gold', -4, -8, 'end'); if (n0 < 41) { g.seg(n0 - .5, -1.6, n0 - .5, 3.6, 'aux dash'); g.t(n0 - .5, -1.6, 'n_0', 'm', 6, -6); } }
      g.seq(a, 40, 'pt q'); g.seq(b, 40, 'pt q'); g.seq(c, 40, 'pt gold', 4); g.t(3, b(3), 'b_n', 'm', 8, -8); g.t(3, a(3), 'a_n', 'm', 8, 18);
      g.say(v.g === 0 ? 'Od $n_0=' + n0 + '$ jsou $a_n$ i $b_n$ v pásu kolem $A=1$ a $c_n$ mezi nimi nemá kam uniknout.' : 'Limity $a_n$ a $b_n$ se liší. Předpoklad neplatí a $c_n$ se nemusí ustálit.');
    } });

  scene('v-monotonni', { x: [0, 41], y: [-.4, 4.4], h: 360, c: [O('t', 1, [[1, 'omezená shora'], [0, 'neomezená']]), S('e', '\\varepsilon', [.08, 1.5, .02], .3, 2, function (v) { return v.t; }), S('K', 'K', [.5, 4, .1], 2.5, 1, function (v) { return !v.t; })], play: ['e', 1.5, .12, 3600],
    d: function (g, v) {
      var a = v.t ? function (n) { return 3 - 2.6 / Math.pow(n, .8); } : function (n) { return .62 * Math.sqrt(n); }, n0, n; g.axes('n', null);
      if (v.t) { for (n0 = 1; a(n0) <= 3 - v.e; n0++); g.band(3 - v.e, 3, 'band gold'); g.hor(3, 'gd'); g.t(0, 3, 'S = sup a_n', 'm gold', 6, -9); g.seg(n0 - .5, -.4, n0 - .5, 4.4, 'aux dash'); if (n0 < 41) g.t(n0 - .5, -.4, 'n_0', 'm', 6, -6); g.seq(a, 40, function (n) { return n >= n0 ? 'pt gold' : 'pt'; }); g.say('Číslo $S-\\varepsilon$ už není horní závora, a proto ho nějaký člen překročí: $n_0=' + n0 + '$. Další členy neklesají a zůstanou v pásu, takže $\\lim a_n=S=3$.'); }
      else { for (n0 = 1; a(n0) <= v.K; n0++); g.hor(v.K, 'gd'); g.t(0, v.K, 'K', 'm gold', 6, -9); if (n0 < 41) { g.seg(n0 - .5, -.4, n0 - .5, 4.4, 'aux dash'); g.t(n0 - .5, -.4, 'n_0', 'm', 6, -6); } g.seq(a, 40, function (n) { return n >= n0 ? 'pt gold' : 'pt'; }); g.say('Každé $K$ posloupnost jednou překročí, zde od $n_0=' + n0 + '$, a zpět už neklesne: $\\lim a_n=\\sup a_n=+\\infty$.'); }
    } });

  scene('v-podposloupnost', { x: [0, 41], y: [-1.7, 3.1], h: 360, c: [O('a', 0, [[0, 'posloupnost s limitou'], [1, '$a_n=(-1)^n$']]), O('s', 0, [[0, '$n_k=2k$'], [1, '$n_k=2k-1$'], [2, '$n_k=k^2$']])],
    d: function (g, v) {
      var a = v.a ? function (n) { return n % 2 ? -1 : 1; } : function (n) { return 1 + 2.4 * cos(1.9 * n) / n; }, f = [function (k) { return 2 * k; }, function (k) { return 2 * k - 1; }, function (k) { return k * k; }][v.s], on = {}, k; for (k = 1; f(k) <= 40; k++) on[f(k)] = 1;
      g.axes('n', null); if (!v.a) g.hor(1, 'gd'); else { g.hor(1, v.s === 0 ? 'gd' : 'aux'); g.hor(-1, v.s === 1 ? 'gd' : 'aux'); }
      g.seq(a, 40, function (n) { return on[n] ? 'pt gold' : 'pt q'; }, 4);
      g.say(!v.a ? 'Vybraná podposloupnost (zlatě) má stejnou limitu $A=1$ jako celá posloupnost.' : v.s === 2 ? 'Na $n_k=k^2$ se střídají $-1$ a $1$, tato podposloupnost limitu nemá.' : 'Tato podposloupnost má limitu $' + (v.s ? -1 : 1) + '$. Sudé a liché členy dávají různé limity, a proto $\\lim(-1)^n$ neexistuje.');
    } });

  scene('v-bw', { x: [0, 121], y: [-1.25, 1.25], h: 400, c: [S('k', 'k', [0, 7, 1], 4, 0)], play: ['k', 0, 6, 6500],
    d: function (g, v) {
      var N = 120, big = 60000, A = this.A || (this.A = Float64Array.from({ length: big + 1 }, function (_, n) { return sin(n) * (.75 + .25 * cos(.37 * n)); })), a = function (n) { return A[n]; }, lo = -1, hi = 1, sel = [], last = 0, n, i; g.axes('n', null);
      for (i = 1; i <= v.k; i++) { var m = (lo + hi) / 2, cd = 0, ch = 0; for (n = 1; n <= big; n++) { var y = a(n); if (y >= lo && y <= m) cd++; if (y >= m && y <= hi) ch++; } if (cd >= ch) hi = m; else lo = m; for (n = last + 1; a(n) < lo || a(n) > hi; n++); last = n; sel.push(n); g.band(lo, hi, 'band gold'); }
      g.hor(-1, 'aux'); g.hor(1, 'aux'); g.seq(a, N, 'pt q', 2.6); sel.forEach(function (n, i) { if (n <= N) { g.dot(n, a(n), 'pt gold', 5); if (i) g.seg(sel[i - 1], a(sel[i - 1]), n, a(n), 'gd thin'); } });
      g.say(v.k ? 'Po $' + v.k + '$ půleních má interval délku $2/2^{' + v.k + '}=' + tx(2 / Math.pow(2, v.k), 3) + '$ a stále obsahuje nekonečně mnoho členů. Vybrané indexy: ' + sel.join(', ') + '.' : 'Všechny členy leží v intervalu $[-1,1]$. Rozpůlíme ho a vezmeme polovinu, ve které je nekonečně mnoho členů.');
    } });

  /* ==================== LIMITA A SPOJITOST FUNKCE ==================== */
  scene('v-heine', { x: [-.62, .62], y: [-1.45, 1.45], h: 400, c: [O('f', 1, [[0, '$f(x)=x\\sin\\dfrac1x$'], [1, '$f(x)=\\sin\\dfrac1x$']]), S('c', 'c', [0, 6.28, .02], 1.57, 2)], play: ['c', 0, 4.7, 5200],
    d: function (g, v) {
      var f = v.f ? function (x) { return sin(1 / x); } : function (x) { return x * sin(1 / x); }, L = v.f ? sin(v.c) : 0; g.axes('x', '');
      g.fn(f, .012, .62, 'fn', 5200); g.fn(f, -.62, -.012, 'fn', 5200); g.hor(L, 'gd');
      for (var n = 1; n <= 40; n++) { var x = 1 / (2 * PI * n + v.c); if (x < .62) { g.dot(x, f(x), 'pt gold', 4.2); g.dot(x, 0, 'pt q', 2.4); } }
      g.say(v.f ? 'Pro $x_n=\\frac1{2\\pi n+c}\\to0$ je $f(x_n)=\\sin c=' + tx(sin(v.c)) + '$ pro každé $n$. Různá $c$ dávají různé limity, a proto $\\lim_{x\\to0}\\sin\\frac1x$ neexistuje.' : 'Pro $x_n=\\frac1{2\\pi n+c}\\to0$ je $f(x_n)=x_n\\sin c\\to0$ při každé volbě $c$. Na obrázku je jen jedna rodina posloupností, věta mluví o všech.');
    } });

  scene('v-slozena', { p: [{ x: [-1.2, 1.2], y: [-.3, 2.6] }, { x: [-.3, 2.6], y: [-.3, 3.2] }], h: 380, c: [O('g', 0, [[0, 'platí (P)'], [1, '$g(x)=A$ všude, (P) neplatí']]), O('f', 0, [[0, '$f$ není spojitá v $A$'], [1, '$f$ je spojitá v $A$, platí (S)']]), S('x', 'x', [-1, 1, .02], .5, 2)], play: ['x', 1, .02, 4200], grab: ['x', 'x', 0],
    d: function (g, v) {
      var G = v.g ? function () { return 1.2; } : function (x) { return 1.2 + .95 * x; }, F = function (y) { return 1.4 + .55 * (y - 1.2) + .35 * (y - 1.2) * (y - 1.2); }, fA = v.f ? 1.4 : 2.7, x = v.x, y = G(x), z = abs(y - 1.2) < 1e-9 ? fA : F(y);
      g.panel(0); g.axes('x', 'g(x)'); g.seg(-1.2, 1.2, 1.2, 1.2, 'aux dash'); g.t(-1.2, 1.2, 'A', 'm', 2, -8); g.fn(G, -1.2, 1.2); if (abs(x) > .011) { g.seg(x, 0, x, y, 'aux'); g.dot(x, 0, 'pt'); g.dot(x, y, 'pt gold', 5); }
      g.panel(1); g.axes('y', 'f(y)'); g.fn(F, -.3, 1.19); g.fn(F, 1.21, 2.6); g.seg(-.3, 1.4, 2.6, 1.4, 'gd'); g.t(2.6, 1.4, 'B', 'm gold', -2, 20, 'end'); g.seg(1.2, 0, 1.2, 1.4, 'aux dash'); g.t(1.2, 0, 'A', 'm', 0, 19, 'middle'); g.dot(1.2, 1.4, v.f ? 'pt' : 'hole', 4.4); if (!v.f) { g.dot(1.2, 2.7, 'pt', 4.4); g.t(1.2, 2.7, 'f(A)', 'm', 10, 5); }
      if (abs(x) > .011) { g.seg(y, 0, y, z, 'aux'); g.dot(y, 0, 'pt'); g.dot(y, z, 'pt gold', 5.5); }
      var ok = !v.g || v.f; g.say((abs(x) > .011 ? '$g(x)=' + tx(y) + '$, $f(g(x))=' + tx(z) + '$. ' : '$x=a=0$ do limity nevstupuje. ') + (ok ? 'Pro $x\\to0$ jde $f(g(x))\\to B=1{,}40$.' : 'Neplatí (P) ani (S): $f(g(x))=f(A)=2{,}70$ pro každé $x$, limita proto není $B=1{,}40$.'));
    } });

  scene('v-mezihodnota', { x: [-.3, 5.3], y: [-.5, 4.6], h: 390, c: [O('s', 1, [[1, '$f$ spojitá'], [0, '$f$ se skokem']]), S('d', 'd', [.8, 3.5, .02], 2.2, 2)], play: ['d', .9, 3.4, 4200], grab: ['d', 'y'],
    d: function (g, v) {
      var f = v.s ? function (x) { return .7 + .56 * x + 1.05 * sin(1.9 * (x - .3)) * sin(PI * (x - .3) / 4.7) ; } : function (x) { return x < 2.5 ? .72 + .3 * (x - .3) : 2.7 + .4 * (x - 2.5); }, a = .3, b = 5, fa = f(a), fb = f(b), r = roots(function (x) { return f(x) - v.d; }, a, b);
      if (!v.s) r = r.filter(function (x) { return abs(x - 2.5) > .01; });
      g.axes('x', 'f(x)'); if (v.s) g.fn(f, a, b); else { g.fn(f, a, 2.4999); g.fn(f, 2.5, b); } g.seg(a, 0, a, fa, 'aux dash'); g.seg(b, 0, b, fb, 'aux dash'); g.t(a, 0, 'a', 'm', 0, 19, 'middle'); g.t(b, 0, 'b', 'm', 0, 19, 'middle'); if (!v.s) { g.dot(2.5, 1.38, 'hole', 4); g.dot(2.5, 2.7); } g.hor(fa, 'aux dash'); g.hor(fb, 'aux dash'); g.dot(a, fa); g.dot(b, fb); g.hor(v.d, 'gd'); g.t(5.3, v.d, 'd', 'm gold', -3, -8, 'end');
      r.forEach(function (x, i) { g.seg(x, 0, x, v.d, 'gd dash'); g.dot(x, v.d, 'pt gold', 5); g.t(x, 0, r.length > 1 ? 'c_' + (i + 1) : 'c', 'm gold', 0, 19, 'middle'); });
      var ins = v.d > Math.min(fa, fb) && v.d < Math.max(fa, fb); g.say(!ins ? '$d$ neleží mezi $f(a)$ a $f(b)$, věta nic neříká.' : r.length ? '$f(c)=d$ pro $c=' + r.map(function (x) { return tx(x); }).join(';\\ ') + '$. Bodů může být víc, věta zaručuje aspoň jeden.' : 'Hodnotu $d=' + tx(v.d) + '$ funkce přeskočila. Bez spojitosti tvrzení neplatí.');
    } });

  scene('v-weierstrass', { x: [-.3, 6.3], y: [-.6, 4.4], h: 390, c: [O('u', 1, [[1, 'uzavřený $[a,b]$'], [0, 'otevřený $(a,b)$']]), S('a', 'a', [.2, 2.6, .05], .8, 2), S('b', 'b', [3, 6, .05], 5.2, 2)], play: ['b', 3, 5.2, 4200],
    d: function (g, v) {
      var f = function (x) { return 2 + 1.25 * sin(1.55 * x) + .22 * (x - 3); }, i, N = 4000, M = -9, m = 9, xM, xm; for (i = 0; i <= N; i++) { var x = v.a + (v.b - v.a) * i / N, y = f(x); if (y > M) { M = y; xM = x; } if (y < m) { m = y; xm = x; } }
      var e = function (x) { return !v.u && (abs(x - v.a) < 1e-9 || abs(x - v.b) < 1e-9); }; g.axes('x', 'f(x)'); g.fn(f, -.3, 6.3, 'fn faint'); g.box(v.a, -.6, v.b, 4.4, 'band'); g.fn(f, v.a, v.b); g.t(v.a, 0, 'a', 'm', 0, 19, 'middle'); g.t(v.b, 0, 'b', 'm', 0, 19, 'middle');
      g.dot(v.a, f(v.a), v.u ? 'pt' : 'hole', 4); g.dot(v.b, f(v.b), v.u ? 'pt' : 'hole', 4);
      [[xM, M, 'max', -12], [xm, m, 'min', 21]].forEach(function (q) { var o = e(q[0]); g.seg(v.a, q[1], v.b, q[1], o ? 'aux dash' : 'gd'); g.dot(q[0], q[1], o ? 'hole' : 'pt gold', 5.5); if (!o) g.t(q[0], q[1], q[2], 'n gold', 0, q[3], 'middle'); });
      g.say((e(xM) ? 'Maxima funkce na $(a,b)$ nenabývá, supremum $' + tx(M) + '$ je hodnota v chybějícím krajním bodě. ' : 'Maximum $f(' + tx(xM) + ')=' + tx(M) + '$. ') + (e(xm) ? 'Minima funkce na $(a,b)$ nenabývá, infimum $' + tx(m) + '$ je hodnota v chybějícím krajním bodě.' : 'Minimum $f(' + tx(xm) + ')=' + tx(m) + '$.'));
    } });

  /* ==================== DERIVACE ==================== */
  scene('v-derspoj', { x: [-2.2, 2.2], y: [-.8, 3.4], h: 390, c: [O('f', 0, [[0, 'má derivaci'], [1, 'spojitá bez derivace'], [2, 'nespojitá']]), S('h', 'h', [-1.6, 1.6, .02], .9, 2)], play: ['h', 1.6, .06, 4000],
    d: function (g, v) {
      var f = [function (x) { return 1 + .7 * x + .35 * x * x; }, function (x) { return 1 + 1.1 * abs(x); }, function (x) { return x < 0 ? .7 + .3 * x : 1.6 + .4 * x; }][v.f], f0 = f(0), h = v.h, z = abs(h) < .011; g.axes('x', '');
      g.fn(f, -2.2, -.0001); g.fn(f, 0, 2.2); if (v.f === 2) g.dot(0, .7, 'hole', 4); if (v.f === 0) g.fn(function (x) { return 1 + .7 * x; }, -2.2, 2.2, 'gd dash');
      if (!z) { var k = (f(h) - f0) / h; g.fn(function (x) { return f0 + k * x; }, -2.2, 2.2, 'gd'); g.seg(0, f0, h, f0, 'aux dash'); g.seg(h, f0, h, f(h), 'aux'); g.dot(h, f(h), 'pt gold', 5); g.t(h, f(h), 'f(a+h)', 'm gold', h > 0 ? 12 : -12, h > 0 ? 34 : -16, h > 0 ? 'start' : 'end'); }
      g.dot(0, f0, 'pt', 5); g.t(0, 0, 'a', 'm', -10, 19, 'middle');
      g.say((z ? 'Pro $h=0$ podíl není definovaný. ' : '$\\frac{f(a+h)-f(a)}h=' + tx((f(h) - f0) / h) + '$, $f(a+h)-f(a)=' + tx(f(h) - f0) + '$. ') + ['Podíl jde k $f\'(a)=0{,}70$, a proto rozdíl $f(a+h)-f(a)$ jde k nule: $f$ je spojitá v $a$.', 'Zprava jde podíl k $1{,}10$, zleva k $-1{,}10$. Funkce je v $a$ spojitá, derivaci tam ale nemá: obrácená věta neplatí.', 'Zleva zůstává rozdíl u čísla $-0{,}90$, podíl proto roste nade všechny meze a vlastní derivace neexistuje.'][v.f]);
    } });

  scene('v-fermat', { x: [-2.4, 2.4], y: [-2.3, 2.7], h: 390, c: [O('f', 0, [[0, 'extrémy s derivací'], [1, '$x^3$'], [2, '$|x|$']]), S('x', 'x', [-2, 2, .02], .6, 2)], play: ['x', -2, 1, 5000], grab: ['x', 'x'],
    d: function (g, v) {
      var f = [function (x) { return x * x * x / 1.5 - 2 * x; }, function (x) { return .45 * x * x * x; }, function (x) { return abs(x); }][v.f], d = [function (x) { return 2 * x * x - 2; }, function (x) { return 1.35 * x * x; }, function (x) { return abs(x) < .011 ? NaN : x > 0 ? 1 : -1; }][v.f], x = v.x, k = d(x), z = abs(k) < .045;
      g.axes('x', ''); g.fn(f, -2.4, 2.4); if (isFinite(k)) g.fn(function (t) { return f(x) + k * (t - x); }, x - 1.1, x + 1.1, z ? 'gd' : 'aux'); g.dot(x, f(x), z || !isFinite(k) ? 'pt gold' : 'pt', 5.5);
      g.say((isFinite(k) ? '$f\'(x)=' + tx(k) + '$. ' : '') + ['V bodech lokálních extrémů $x=\\pm1$ je tečna vodorovná.', '$f\'(0)=0$, ale extrém v nule není: podmínka je nutná, ne postačující.', 'V nule je lokální minimum a $f\'(0)$ neexistuje. I to věta připouští.'][v.f]);
    } });

  scene('v-rolle', { x: [-.4, 5.4], y: [-.5, 4], h: 390, c: [O('f', 0, [[0, 'předpoklady platí'], [1, 'v jednom bodě chybí derivace']]), S('s', 's', [-1.5, 1.5, .05], .8, 2, function (v) { return !v.f; })], play: ['s', -1.5, 1.2, 5000],
    d: function (g, v) {
      var a = .6, b = 4.8, u = function (x) { return (x - a) / (b - a); }, f = v.f ? function (x) { return 1.2 + 2 * (1 - abs(2 * u(x) - 1)); } : function (x) { return 1.4 + .95 * sin(PI * u(x)) + v.s * .8 * sin(2 * PI * u(x)); }, c = PI / (b - a), d = function (x) { return .95 * c * cos(PI * u(x)) + 2 * v.s * .8 * c * cos(2 * PI * u(x)); }, r = v.f ? [] : roots(d, a, b);
      g.axes('x', 'f(x)'); g.seg(a, f(a), b, f(b), 'aux dash'); g.fn(f, a, b); g.seg(a, 0, a, f(a), 'aux dash'); g.seg(b, 0, b, f(b), 'aux dash'); g.dot(a, f(a)); g.dot(b, f(b)); g.t(a, 0, 'a', 'm', 0, 19, 'middle'); g.t(b, 0, 'b', 'm', 0, 19, 'middle');
      r.forEach(function (x, i) { g.seg(x - .7, f(x), x + .7, f(x), 'gd'); g.seg(x, 0, x, f(x), 'gd dash'); g.dot(x, f(x), 'pt gold', 5.5); g.t(x, 0, r.length > 1 ? 'ξ_' + (i + 1) : 'ξ', 'm gold', 0, 19, 'middle'); });
      g.say(v.f ? 'V hrotu derivace neexistuje a jinde je $f\'(x)\\neq0$. Bod $\\xi$ s nulovou derivací tu není.' : '$f(a)=f(b)=1{,}40$, $f\'(\\xi)=0$ pro $\\xi=' + r.map(function (x) { return tx(x); }).join(';\\ ') + '$.');
    } });

  scene('v-lagrange', { x: [-.4, 6.2], y: [-.5, 4.4], h: 400, c: [S('a', 'a', [.1, 2.4, .05], .6, 2), S('b', 'b', [3, 6, .05], 5.2, 2)], play: ['b', 3, 5.6, 5000],
    d: function (g, v) {
      var f = function (x) { return 1.1 + .42 * x + .8 * sin(1.35 * x); }, d = function (x) { return .42 + 1.08 * cos(1.35 * x); }, a = v.a, b = v.b, k = (f(b) - f(a)) / (b - a), r = roots(function (x) { return d(x) - k; }, a + 1e-6, b - 1e-6);
      g.axes('x', 'f(x)'); g.fn(f, -.4, 6.2, 'fn faint'); g.fn(f, a, b); g.fn(function (x) { return f(a) + k * (x - a); }, a, b, 'aux'); g.seg(a, 0, a, f(a), 'aux dash'); g.seg(b, 0, b, f(b), 'aux dash'); g.dot(a, f(a)); g.dot(b, f(b)); g.t(a, 0, 'a', 'm', 0, 19, 'middle'); g.t(b, 0, 'b', 'm', 0, 19, 'middle');
      r.forEach(function (x, i) { g.fn(function (t) { return f(x) + k * (t - x); }, x - .95, x + .95, 'gd'); g.seg(x, 0, x, f(x), 'gd dash'); g.dot(x, f(x), 'pt gold', 5.5); g.t(x, 0, r.length > 1 ? 'ξ_' + (i + 1) : 'ξ', 'm gold', 0, 19, 'middle'); });
      g.say('Směrnice sečny $\\frac{f(b)-f(a)}{b-a}=' + tx(k) + '$. Rovnoběžná tečna je v $\\xi=' + r.map(function (x) { return tx(x); }).join(';\\ ') + '$.');
    } });

  scene('v-cauchy', { x: [-.4, 5.2], y: [-.5, 3.9], h: 400, c: [S('b', 'b', [.8, 3, .02], 2.6, 2)], play: ['b', .8, 2.8, 5000],
    d: function (g, v) {
      var G = function (t) { return .3 + 1.1 * t + .14 * t * t; }, F = function (t) { return .5 + 1.35 * t - .35 * t * t + .55 * sin(2.4 * t); }, dG = function (t) { return 1.1 + .28 * t; }, dF = function (t) { return 1.35 - .7 * t + 1.32 * cos(2.4 * t); }, a = 0, b = v.b, k = (F(b) - F(a)) / (G(b) - G(a)), r = roots(function (t) { return dF(t) - k * dG(t); }, a + 1e-6, b - 1e-6), d = '', i, D = '';
      for (i = 0; i <= 300; i++) { var t = 3 * i / 300; D += (i ? 'L' : 'M') + g.X(G(t)).toFixed(1) + ' ' + g.Y(F(t)).toFixed(1); t = b * i / 300; d += (i ? 'L' : 'M') + g.X(G(t)).toFixed(1) + ' ' + g.Y(F(t)).toFixed(1); }
      g.axes('g(t)', 'f(t)'); g.add('<path class="fn faint" d="' + D + '"/><path class="fn" d="' + d + '"/>'); g.seg(G(a), F(a), G(b), F(b), 'aux'); g.dot(G(a), F(a)); g.dot(G(b), F(b)); g.t(G(a), F(a), 't = a', 'm', -4, 22); g.t(G(b), F(b), 't = b', 'm', 10, 4);
      r.forEach(function (t, i) { var x = G(t); g.fn(function (s) { return F(t) + k * (s - x); }, x - .8, x + .8, 'gd'); g.dot(x, F(t), 'pt gold', 5.5); g.t(x, F(t), r.length > 1 ? 't = ξ_' + (i + 1) : 't = ξ', 'm gold', -8, -14, 'middle'); });
      g.say('Křivka $(g(t),f(t))$ pro $t\\in[a,b]$, $a=0$. $\\frac{f(b)-f(a)}{g(b)-g(a)}=' + tx(k) + '=\\frac{f\'(\\xi)}{g\'(\\xi)}$ pro $\\xi=' + r.map(function (x) { return tx(x); }).join(';\\ ') + '$.');
    } });

  scene('v-lhospital', { x: [-2, 2], y: [-.6, 1.9], h: 390, c: [O('f', 0, [[0, '$\\dfrac{\\ln(1+x)}{e^x-1}$'], [1, '$\\dfrac{x^2\\sin\\frac1x}{x}$'], [2, '$\\dfrac{x+1}{x+2}$']]), S('x', 'x', [-1.8, 1.8, .02], .9, 2)], play: ['x', 1.8, .04, 5000], grab: ['x', 'x'],
    d: function (g, v) {
      var q = [function (x) { return x > -1 ? Math.log(1 + x) / (Math.exp(x) - 1) : NaN; }, function (x) { return x * sin(1 / x); }, function (x) { return (x + 1) / (x + 2); }][v.f], p = [function (x) { return x > -1 ? 1 / ((1 + x) * Math.exp(x)) : NaN; }, function (x) { return 2 * x * sin(1 / x) - cos(1 / x); }, function () { return 1; }][v.f], L = [1, 0, .5][v.f], x = v.x, z = abs(x) < .011;
      g.axes('x', ''); if (v.f === 1) { g.fn(p, .012, 2, 'fn faint', 5200); g.fn(p, -2, -.012, 'fn faint', 5200); g.fn(q, .012, 2, 'fn', 3000); g.fn(q, -2, -.012, 'fn', 3000); } else { [[.004, 2], [v.f ? -1.97 : -.99, -.004]].forEach(function (i) { g.fn(p, i[0], i[1], 'fn faint'); g.fn(q, i[0], i[1]); }); }
      g.dot(0, L, 'pt gold', 5.5); if (!z) { g.seg(x, -.6, x, 1.9, 'aux dash'); g.dot(x, q(x), 'pt', 5); g.dot(x, p(x), 'pt ring', 5); }
      g.t(-2, 1.9, '● f / g', 'n', 4, 6); g.t(-2, 1.9, '○ f′ / g′', 'n', 78, 6);
      g.say(!v.f && x <= -1 ? '$\\ln(1+x)$ je definovaný jen pro $x\\gt-1$.' : (z ? '' : '$\\frac{f(x)}{g(x)}=' + tx(q(x), 3) + '$, $\\frac{f\'(x)}{g\'(x)}=' + tx(p(x), 3) + '$. ') + ['Typ $\\frac00$, oba podíly mají v nule stejnou limitu $1$.', '$\\lim\\frac{f\'}{g\'}$ neexistuje a věta nic neříká. Limita $\\lim\\frac fg=0$ přesto existuje.', 'V nule je $f(0)=1$, $g(0)=2$, není to typ $\\frac00$ ani $\\frac{\\cdot}{\\infty}$: $\\lim\\frac fg=\\frac12$, ale $\\lim\\frac{f\'}{g\'}=1$.'][v.f]);
    } });

  scene('v-monotonie', { stack: true, p: [{ x: [-2.5, 2.5], y: [-1.9, 1.9] }, { x: [-2.5, 2.5], y: [-1.6, 3.4] }], h: 520, hs: 440, c: [S('x', 'x', [-2.3, 2.3, .02], .4, 2)], play: ['x', -2.3, 2.3, 7000], grab: ['x', 'x'],
    d: function (g, v) {
      var f = function (x) { return x * x * x / 3 - x; }, d = function (x) { return x * x - 1; }, x = v.x, k = d(x), up = k > 0, z = abs(k) < .03;
      [0, 1].forEach(function (i) { g.panel(i); var P = i ? [-1.6, 3.4] : [-1.9, 1.9]; g.box(-2.5, P[0], -1, P[1], 'band gold'); g.box(1, P[0], 2.5, P[1], 'band gold'); });
      g.panel(0); g.axes('x', 'f(x)'); g.fn(f, -2.5, 2.5); g.fn(function (t) { return f(x) + k * (t - x); }, x - .55, x + .55, up ? 'gd' : 'aux'); g.dot(x, f(x), up ? 'pt gold' : 'pt', 5.5);
      g.panel(1); g.axes('x', 'f′(x)'); g.fn(d, -2.5, 2.5); g.seg(x, 0, x, k, up ? 'gd' : 'aux'); g.dot(x, k, up ? 'pt gold' : 'pt', 5.5);
      g.say('$f(x)=\\frac{x^3}3-x$, $f\'(x)=' + tx(k) + '$. ' + (z ? 'Zde se znaménko derivace mění.' : up ? 'Na zlatém intervalu je $f\'\\gt0$ a $f$ roste.' : 'Mezi $-1$ a $1$ je $f\'\\lt0$ a $f$ klesá.'));
    } });

  scene('v-konvexita', { x: [-2.6, 2.6], y: [-1.6, 3.3], h: 400, c: [S('p', 'x_1', [-2.4, 2.4, .05], .2, 2), S('q', 'x_2', [-2.4, 2.4, .05], 2.2, 2)], play: ['p', -2.2, .2, 5000],
    d: function (g, v) {
      var f = function (x) { return .8 + .22 * x * x * x - .3 * x; }, a = Math.min(v.p, v.q), b = Math.max(v.p, v.q), k = b > a ? (f(b) - f(a)) / (b - a) : 0, l = function (x) { return f(a) + k * (x - a); }, up = true, dn = true, i;
      for (i = 1; i < 200; i++) { var x = a + (b - a) * i / 200, e = l(x) - f(x); if (e <= 1e-12) up = false; if (e >= -1e-12) dn = false; }
      g.box(0, -1.6, 2.6, 3.3, 'band gold'); g.axes('x', 'f(x)'); g.fn(f, -2.6, 2.6);
      if (b > a) { g.fn(l, a, b, up ? 'gd' : 'aux'); g.dot(a, f(a)); g.dot(b, f(b)); g.seg(a, 0, a, f(a), 'aux dash'); g.seg(b, 0, b, f(b), 'aux dash'); g.t(a, 0, v.p < v.q ? 'x_1' : 'x_2', 'm', 0, 19, 'middle'); g.t(b, 0, v.p < v.q ? 'x_2' : 'x_1', 'm', 0, 19, 'middle'); }
      g.say(b - a < 1e-9 ? 'Zvol dva různé body.' : a >= 0 ? 'Pro $x\\gt0$ je $f\'\'(x)=1{,}32\\,x\\gt0$ a úsečka mezi body grafu leží nad grafem.' : b <= 0 ? 'Pro $x\\lt0$ je $f\'\'(x)\\lt0$ a úsečka leží pod grafem, $f$ je tam ryze konkávní.' : 'Interval obsahuje inflexní bod $0$, kde $f\'\'$ mění znaménko. Věta se použije na každé části zvlášť.');
    } });

  scene('v-taylor', { x: [-3.4, 3.4], y: [-3.2, 4.4], h: 420, c: [O('f', 0, [[0, '$e^x$'], [1, '$\\sin x$'], [2, '$\\ln(1+x)$']]), S('n', 'n', [1, 9, 1], 3, 0), S('x', 'x', [-3, 3, .05], 1.2, 2)], play: ['n', 1, 7, 6000], grab: ['x', 'x'],
    d: function (g, v) {
      var f = [Math.exp, sin, function (x) { return x > -1 ? Math.log(1 + x) : NaN; }][v.f], co = function (k) { if (v.f === 0) { for (var r = 1, i = 2; i <= k; i++) r /= i; return r; } if (v.f === 1) { if (k % 2 === 0) return 0; for (var r1 = 1, j = 2; j <= k; j++) r1 /= j; return k % 4 === 1 ? r1 : -r1; } return k ? (k % 2 ? 1 : -1) / k : 0; }, T = function (x) { var s = 0; for (var k = v.n; k >= 0; k--) s = s * x + co(k); return s; }, x = v.x, z = abs(x) < .02;
      g.axes('x', ''); g.fn(f, v.f === 2 ? -.985 : -3.4, 3.4); g.fn(T, -3.4, 3.4, 'gd'); if (isFinite(f(x))) { g.seg(x, f(x), x, Math.max(-3.2, Math.min(4.4, T(x))), 'aux'); g.dot(x, f(x), 'pt', 5); } g.dot(x, T(x), 'pt gold', 5); g.dot(0, f(0), 'pt', 4);
      var e = f(x) - T(x); g.say(!isFinite(f(x)) ? '$\\ln(1+x)$ je definovaný jen pro $x\\gt-1$.' : z ? 'V bodě $a=0$ se $f$ a $T_n$ shodují.' : '$f(x)-T_{' + v.n + '}(x)=' + tx(e, 4) + '$, $\\ \\frac{f(x)-T_{' + v.n + '}(x)}{x^{' + v.n + '}}=' + tx(e / Math.pow(x, v.n), 4) + '$. Pro $x\\to0$ jde podíl k nule.');
    } });
})();
