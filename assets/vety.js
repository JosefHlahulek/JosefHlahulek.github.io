/* Věty z přednášky Matematika I: ke každé větě jedna interaktivní animace.
   Zlatá = to, co věta zaručuje. Bílá = funkce nebo posloupnost ze zadání. Šedá = pomocné. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cz(x, d) { var s = (+x).toFixed(d === undefined ? 2 : d); if (/^-0(\.0+)?$/.test(s)) s = s.slice(1); return s.replace('-', '−').replace('.', ','); }
  function tx(x, d) { return cz(x, d).replace('−', '-').replace(',', '{,}'); }
/* popisky: v matematických jsou písmena kurzívou, číslice, závorky a názvy funkcí stojatě */
  var ST = /(arccotg|arcsin|arccos|arctg|cotg|tg|sin|cos|log|exp|inf|sup|min|max|lim|[^A-Za-zα-ω′\s\u200b]+)/g;
  function up(s, m) { return m ? s.replace(ST, function (q) { return '<tspan class="u">' + q.replace('&', '&amp;') + '</tspan>'; }) : s; }
  function lab(s, m) { var o = '', r = /([_^])(?:\{([^}]+)\}|([A-Za-z0-9]))/g, i = 0, q; s = String(s); while ((q = r.exec(s))) { var d = q[1] === '_' ? 4 : -7; o += up(s.slice(i, q.index), m) + '<tspan class="sb" dy="' + d + '">' + up(q[2] || q[3], m) + '</tspan><tspan dy="' + -d + '">\u200b</tspan>'; i = q.index + q[0].length; } return o + up(s.slice(i), m); }
  /* $…$ na vzorec; interpunkce za krátkým vzorcem se od něj neodtrhne na nový řádek */
  function math(s) { return s.replace(/\$([^$]+)\$([.,;:)]*)/g, function (m, t, p) { if (t.length > 39 && /^[.,;]$/.test(p)) return katex.renderToString(t + p); var h = katex.renderToString(t); return t.length < (p ? 40 : 30) ? '<span class="nb">' + h + p + '</span>' : h + p; }); }
  function roots(f, a, b, n) {
    var r = [], N = n || 1600, i, x0 = a, y0 = f(a);
    for (i = 1; i <= N; i++) { var x1 = a + (b - a) * i / N, y1 = f(x1); if (isFinite(y0) && isFinite(y1)) { if (y0 === 0) r.push(x0); else if (y0 * y1 < 0 && Math.abs(y1 - y0) < 1) { var l = x0, h = x1; for (var k = 0; k < 50; k++) { var m = (l + h) / 2; if (f(l) * f(m) <= 0) h = m; else l = m; } r.push((l + h) / 2); } } x0 = x1; y0 = y1; }
    if (f(b) === 0) r.push(b);
    return r;
  }

  /* vzorce a obrázky se kreslí postupně: nejdřív to, co je blízko obrazovky, zbytek ve volných chvílích */
  var fronta = [], sirka = 0, pri = [];
  function odloz(el, f) { fronta.push({ el: el, f: f }); }
  function hotovo(q) { if (q.f) { var f = q.f; q.f = null; f(); } }
  function vse() { fronta.forEach(hotovo); }
  function mer(box) { return sirka || (sirka = box.clientWidth); }
  addEventListener('resize', function () { var b = document.querySelector('.sc'); if (!b || b.clientWidth === sirka) return; sirka = b.clientWidth; pri.forEach(function (f) { f(); }); });
  document.addEventListener('DOMContentLoaded', function () {
    fronta.sort(function (a, b) { return a.el.compareDocumentPosition(b.el) & 2 ? 1 : -1; });
    if (location.hash.length > 1 || !window.IntersectionObserver) { vse(); return; }
    fronta.slice(0, 2).forEach(hotovo);
    var io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); fronta.forEach(function (q) { if (q.el === x.target) hotovo(q); }); } }); }, { rootMargin: '900px 0px' });
    fronta.forEach(function (q) { if (q.f) io.observe(q.el); });
    var i = 0, volno = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 300 }); } : function (f) { setTimeout(f, 20); };
    (function dal() { var t = performance.now(); while (i < fronta.length && performance.now() - t < 14) hotovo(fronta[i++]); if (i < fronta.length) volno(dal); else io.disconnect(); })();
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) vse(); }, true);
    addEventListener('beforeprint', vse); addEventListener('hashchange', vse);
  });

  function scene(id, o) {
    var box = document.getElementById(id); if (!box) return;
    var v = {}, q0; for (q0 in o.v0) v[q0] = o.v0[q0]; var W = 0, H = 0, svg, say, P, out, ctl = {}, run = 0, small = false;
    box.innerHTML = '<svg role="img" aria-label="' + (o.alt || '') + '"></svg><div class="tell"></div><div class="ctl"></div>';
    svg = box.firstChild; say = box.children[1]; var row = box.children[2];
    (o.c || []).forEach(function (c) {
      v[c.k] = c.v;
      if (c.b) { var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'dalsi'; nb.textContent = c.b; nb.onclick = function () { stop(); set(c.k, v[c.k] + 1); }; row.appendChild(nb); ctl[c.k] = { c: c, up: function () {} }; return; }
      if (c.o) {
        var w = document.createElement('div'); w.className = 'pick'; w.setAttribute('role', 'group');
        c.o.forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.onclick = function () { stop(); set(c.k, q[0]); }; w.appendChild(b); q.b = b; });
        row.appendChild(w); ctl[c.k] = { c: c, up: function () { c.o.forEach(function (q) { q.b.className = q[0] === v[c.k] ? 'on' : ''; q.b.setAttribute('aria-pressed', q[0] === v[c.k]); }); if (c.when) w.style.display = c.when(v) ? '' : 'none'; } };
      } else {
        var l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input');
        i.type = 'range'; i.min = c.r[0]; i.max = c.r[1]; i.step = c.r[2]; l.appendChild(s); l.appendChild(i); row.appendChild(l);
        i.addEventListener('input', function () { stop(); set(c.k, +i.value); });
        ctl[c.k] = { c: c, l: l, up: function () { i.value = v[c.k]; i.style.setProperty('--p', (v[c.k] - c.r[0]) / (c.r[1] - c.r[0]) * 100 + '%'); katex.render(typeof c.t === 'function' ? c.t(v) : c.t + '=' + tx(v[c.k], c.d), s); if (c.when) l.style.display = c.when(v) ? '' : 'none'; } };
      }
    });
    if (o.play && !still) { var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'again'; pb.textContent = 'Přehrát'; pb.onclick = play; row.appendChild(pb); }
    function set(k, x) { v[k] = x; draw(); }
    function stop() { if (run) cancelAnimationFrame(run); run = 0; }
    function play() {
      stop(); var p = o.play, t0 = 0, st = p[4] || ctl[p[0]].c.r[2];
      (function f(t) { if (!t0) t0 = t; var u = Math.min(1, (t - t0) / p[3]), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, x = p[1] + (p[2] - p[1]) * e; v[p[0]] = Math.round(x / st) * st; draw(); run = u < 1 ? requestAnimationFrame(f) : 0; })(performance.now());
    }
    var g = {
      panel: function (i) { P = panels[i || 0]; }, X: function (x) { return P.l + (x - P.x[0]) / (P.x[1] - P.x[0]) * P.w; }, Y: function (y) { return P.t + (P.y[1] - y) / (P.y[1] - P.y[0]) * P.h; },
      add: function (s) { out.push(s); }, range: function (x, y) { P.x = x; P.y = y; }, lim: function () { return P; },
      circ: function (x, y, r, k) { out.push('<circle class="' + k + '" cx="' + g.X(x).toFixed(1) + '" cy="' + g.Y(y).toFixed(1) + '" r="' + (r * P.w / (P.x[1] - P.x[0])).toFixed(1) + '"/>'); },
      poly: function (q, k) { out.push('<path class="' + k + '" clip-path="url(#' + id + '-c' + panels.indexOf(P) + ')" d="' + q.map(function (p, i) { return (i ? 'L' : 'M') + g.X(p[0]).toFixed(1) + ' ' + g.Y(p[1]).toFixed(1); }).join('') + '"/>'); },
      line: function (y, from, to) { g.seg(P.x[0], y, P.x[1], y, 'ax'); for (var i = Math.ceil(from); i <= to; i++) { g.seg(i, y, i, y - 6 / P.h * (P.y[1] - P.y[0]), 'ax'); g.t(i, y, String(i).replace('-', '−'), 'n q', 0, 22, 'middle'); } },
      seg: function (a, b, c, d, k) { out.push('<line class="' + (k || 'aux') + '" x1="' + g.X(a).toFixed(1) + '" y1="' + g.Y(b).toFixed(1) + '" x2="' + g.X(c).toFixed(1) + '" y2="' + g.Y(d).toFixed(1) + '"/>'); },
      hor: function (y, k) { g.seg(P.x[0], y, P.x[1], y, k); },
      dot: function (x, y, k, r) { if (!isFinite(y) || y > P.y[1] + 1e-9 || y < P.y[0] - 1e-9 || x > P.x[1] + 1e-9 || x < P.x[0] - 1e-9) return; out.push('<circle class="' + (k || 'pt') + '" cx="' + g.X(x).toFixed(1) + '" cy="' + g.Y(y).toFixed(1) + '" r="' + (r || 3.4) + '"/>'); },
      t: function (x, y, s, k, dx, dy, an) { out.push('<text class="' + (k || '') + '" x="' + (g.X(x) + (dx || 0)).toFixed(1) + '" y="' + (g.Y(y) + (dy || 0)).toFixed(1) + '"' + (an ? ' text-anchor="' + an + '"' : '') + '>' + lab(s, /^m\b/.test(k || '')) + '</text>'); },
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
      W = mer(box); small = W < 560; H = small ? (o.hs || Math.min(o.h || 380, o.p && !o.stack ? 300 : 330)) : (o.h || 380); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H);
      var ps = o.p || [o], L = small ? 12 : 26, R = small ? 12 : 26, T = 18, B = 26, gap = small ? 22 : 60, n = ps.length;
      panels = ps.map(function (p, i) { var ww = (W - L - R - (o.stack ? 0 : gap * (n - 1))) / (o.stack ? 1 : n), hh = (H - T - B - (o.stack ? 34 * (n - 1) : 0)) / (o.stack ? n : 1); var u = hh / (p.y[1] - p.y[0]); if (p.eq && p.min) u = Math.min(u, ww / p.min); var my = (p.y[0] + p.y[1]) / 2; return { x: p.eq ? [p.cx - ww / u / 2, p.cx + ww / u / 2] : p.x, y: p.eq ? [my - hh / u / 2, my + hh / u / 2] : p.y, yx: p.yx, l: L + (o.stack ? 0 : i * (ww + gap)), t: T + (o.stack ? i * (hh + 34) : 0), w: ww, h: hh }; });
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
    if (o.drag) {
      var hold = false, mv2 = function (e, first) { var b = svg.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height, i = 0; panels.forEach(function (q, k) { if (x > q.l - 10) i = k; }); var q = panels[i]; o.drag(q.x[0] + (x - q.l) / q.w * (q.x[1] - q.x[0]), q.y[1] - (y - q.t) / q.h * (q.y[1] - q.y[0]), v, i, first); draw(); };
      svg.classList.add('gxy'); svg.addEventListener('pointerdown', function (e) { stop(); hold = true; svg.setPointerCapture(e.pointerId); mv2(e, true); }); svg.addEventListener('pointermove', function (e) { if (hold) mv2(e); });
      ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { hold = false; }); });
    }
    layout(); var kresleno = false;
    odloz(box, function () { kresleno = true; (o.c || []).forEach(function (c) { if (c.o) c.o.forEach(function (q) { q.b.innerHTML = math(q[1]); }); }); draw(); });
    pri.push(function () { layout(); if (kresleno) draw(); });
    if (o.play && !still) new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); if (!run) play(); } }, { threshold: .6 }).observe(svg);
    window.VETY = window.VETY || {}; VETY[id] = { set: function (q) { stop(); for (var k in q) v[k] = q[k]; draw(); }, say: say, v: v };
  }
  function sazba(k) { [].forEach.call(k, function (p) { p.innerHTML = math(p.innerHTML.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); }); }
  sazba(document.querySelectorAll('.toc span'));
  [].forEach.call(document.querySelectorAll('.thm'), function (t) { odloz(t.querySelector('h3') || t, function () { sazba(t.querySelectorAll('p, h3')); }); });
  function S(k, t, r, v, d, when) { return { k: k, t: t, r: r, v: v, d: d, when: when }; }
  function O(k, v, o, when) { return { k: k, v: v, o: o, when: when }; }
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
      g.hor(v.A, 'aux'); g.hor(v.B, 'gd'); g.t(41, v.A, 'A', 'm', -4, -8, 'end'); g.t(41, v.B, 'B', 'm gold', -4, -8, 'end'); g.seq(a, 40, 'pt'); g.seq(b, 40, 'pt gold');
      g.say(v.A < v.B - 1e-9 ? '$A\\lt B$, a proto $a_n\\lt b_n$ pro všechna $n\\ge n_0=' + n0 + '$.' : abs(v.A - v.B) < 1e-9 ? '$A=B$: o pořadí členů část (ii) nic neříká.' : '$A\\gt B$: od jistého členu je naopak $a_n\\gt b_n$. V části (i) je to případ $a_n\\ge b_n$, a tedy $A\\ge B$.');
    } });

  scene('v-policajti', { x: [0, 41], y: [-1.6, 3.6], h: 380, c: [S('e', '\\varepsilon', [.1, 1.2, .05], .35, 2), S('g', '\\lim b_n-\\lim a_n', [0, 1.6, .1], 0, 1)], play: ['e', 1.2, .2, 3600],
    d: function (g, v) {
      var a = function (n) { return 1 - v.g / 2 - 2.4 / n; }, b = function (n) { return 1 + v.g / 2 + 2.4 / n; }, c = function (n) { return 1 + (v.g / 2 + 2.4 / n) * sin(1.37 * n + .4); }, n0 = Math.floor(2.4 / v.e + 1e-9) + 1, d = '', n;
      g.axes('n', null); if (v.g === 0) { g.band(1 - v.e, 1 + v.e, 'band gold'); g.hor(1, 'gd'); g.t(41, 1, 'A', 'm gold', -4, -8, 'end'); if (n0 < 41) { g.seg(n0 - .5, -1.6, n0 - .5, 3.6, 'aux dash'); g.t(n0 - .5, -1.6, 'n_0', 'm', 6, -6); } }
      g.seq(a, 40, 'pt q'); g.seq(b, 40, 'pt q'); g.seq(c, 40, 'pt gold', 4); g.t(3, b(3), 'b_n', 'm', 8, -8); g.t(3, a(3), 'a_n', 'm', 8, 18);
      g.say(v.g === 0 ? 'Od $n_0=' + n0 + '$ jsou $a_n$ i $b_n$ v pásu kolem $A=1$ a $c_n$ mezi nimi nemá kam uniknout.' : 'Limity $a_n$ a $b_n$ se liší. Předpoklad neplatí a $c_n$ se nemusí ustálit.');
    } });

  scene('v-monotonni', { x: [0, 41], y: [-.4, 4.4], h: 360, c: [O('t', 1, [[1, 'neklesající'], [2, 'nerostoucí'], [0, 'neklesající, shora neomezená']]), S('e', '\\varepsilon', [.08, 1.5, .02], .3, 2, function (v) { return v.t; }), S('K', 'K', [.5, 3.6, .1], 2.5, 1, function (v) { return !v.t; })], play: ['e', 1.5, .12, 3600],
    d: function (g, v) {
      var u = function (n) { return 3 - 2.6 / Math.pow(n, .8); }, a = [function (n) { return .62 * Math.sqrt(n); }, u, function (n) { return 3.8 - u(n); }][v.t], L = v.t === 1 ? 3 : .8, n0; g.axes('n', null);
      if (v.t) { for (n0 = 1; abs(a(n0) - L) >= v.e; n0++); if (v.t === 1) g.band(L - v.e, L, 'band gold'); else g.band(L, L + v.e, 'band gold'); g.hor(L, 'gd'); g.t(0, L, v.t === 1 ? 'sup {a_n; n∈ℕ}' : 'inf {a_n; n∈ℕ}', 'm gold', 6, v.t === 1 ? -9 : 21); if (n0 < 41) { g.seg(n0 - .5, -.4, n0 - .5, 4.4, 'aux dash'); g.t(n0 - .5, -.4, 'n_0', 'm', 6, -6); } g.seq(a, 40, function (n) { return n >= n0 ? 'pt gold' : 'pt'; }); g.say(v.t === 1 ? 'Číslo $\\sup\\{a_n\\}-\\varepsilon$ už není horní závora, a proto ho nějaký člen překročí: $n_0=' + n0 + '$. Další členy neklesají a v pásu zůstanou.' : 'Číslo $\\inf\\{a_n\\}+\\varepsilon$ už není dolní závora, a proto pod něj nějaký člen klesne: $n_0=' + n0 + '$. Další členy nerostou a v pásu zůstanou.'); }
      else { for (n0 = 1; a(n0) <= v.K; n0++); g.hor(v.K, 'gd'); g.t(0, v.K, 'K', 'm gold', 6, -9); if (n0 < 41) { g.seg(n0 - .5, -.4, n0 - .5, 4.4, 'aux dash'); g.t(n0 - .5, -.4, 'n_0', 'm', 6, -6); } g.seq(a, 40, function (n) { return n >= n0 ? 'pt gold' : 'pt'; }); g.say('Každé $K$ posloupnost jednou překročí, zde od $n_0=' + n0 + '$, a zpět už neklesne: $\\lim a_n=\\sup\\{a_n;\\ n\\in\\mathbb N\\}=+\\infty$.'); }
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
      g.say(v.k ? 'Po $' + v.k + '$ půleních má interval délku $2/2^{' + v.k + '}=' + tx(2 / Math.pow(2, v.k), 3) + '$ a stále obsahuje nekonečně mnoho členů. Vybrané indexy: ' + sel.join(', ') + '.' : 'Všechny členy leží v intervalu $\\langle-1,1\\rangle$. Rozpůlíme ho a vezmeme polovinu, ve které je nekonečně mnoho členů.');
    } });

  /* ==================== LIMITA A SPOJITOST FUNKCE ==================== */
  scene('v-heine', { x: [-.62, .62], y: [-1.45, 1.45], h: 400, c: [O('f', 1, [[0, '$f(x)=x\\sin\\dfrac1x$'], [1, '$f(x)=\\sin\\dfrac1x$']]), S('c', '\\alpha', [0, 6.28, .02], 1.57, 2)], play: ['c', 0, 4.7, 5200],
    d: function (g, v) {
      var f = v.f ? function (x) { return sin(1 / x); } : function (x) { return x * sin(1 / x); }, L = v.f ? sin(v.c) : 0; g.axes('x', '');
      g.fn(f, .012, .62, 'fn', 5200); g.fn(f, -.62, -.012, 'fn', 5200); g.hor(L, 'gd');
      for (var n = 1; n <= 40; n++) { var x = 1 / (2 * PI * n + v.c); if (x < .62) { g.dot(x, f(x), 'pt gold', 4.2); g.dot(x, 0, 'pt q', 2.4); } }
      g.say(v.f ? 'Pro $x_n=\\frac1{2\\pi n+\\alpha}\\to0$ je $f(x_n)=\\sin\\alpha=' + tx(sin(v.c)) + '$ pro každé $n$. Různá $\\alpha$ dávají různé limity. Kdyby $\\lim_{x\\to0}\\sin\\frac1x$ existovala, podle věty by musely být stejné.' : 'Pro $x_n=\\frac1{2\\pi n+\\alpha}\\to0$ je $f(x_n)=x_n\\sin\\alpha\\to0$ při každé volbě $\\alpha$. Tady je $\\lim_{x\\to0}f(x)=0$ a posloupnost funkčních hodnot jde vždy k nule.');
    } });

  scene('v-slozena', { p: [{ x: [-1.2, 1.2], y: [-.3, 2.6] }, { x: [-.3, 2.6], y: [-.3, 3.2] }], h: 380, c: [O('g', 0, [[0, 'platí (P)'], [1, '$g(x)=A$ všude, (P) neplatí']]), O('f', 0, [[0, '$f$ není spojitá v $A$'], [1, '$f$ je spojitá v $A$, platí (S)']]), S('x', 'x', [-1, 1, .02], .5, 2)], play: ['x', 1, .02, 4200], grab: ['x', 'x', 0],
    d: function (g, v) {
      var G = v.g ? function () { return 1.2; } : function (x) { return 1.2 + .95 * x; }, F = function (y) { return 1.4 + .55 * (y - 1.2) + .35 * (y - 1.2) * (y - 1.2); }, fA = v.f ? 1.4 : 2.7, x = v.x, y = G(x), z = abs(y - 1.2) < 1e-9 ? fA : F(y);
      g.panel(0); g.axes('x', 'g(x)'); g.seg(-1.2, 1.2, 1.2, 1.2, 'aux dash'); g.t(-1.2, 1.2, 'A', 'm', 2, -8); g.t(0, 0, 'c', 'm', 9, 19); g.fn(G, -1.2, 1.2); if (abs(x) > .011) { g.seg(x, 0, x, y, 'aux'); g.dot(x, 0, 'pt'); g.dot(x, y, 'pt gold', 5); }
      g.panel(1); g.axes('y', 'f(y)'); g.fn(F, -.3, 1.19); g.fn(F, 1.21, 2.6); g.seg(-.3, 1.4, 2.6, 1.4, 'gd'); g.t(2.6, 1.4, 'B', 'm gold', -2, 20, 'end'); g.seg(1.2, 0, 1.2, 1.4, 'aux dash'); g.t(1.2, 0, 'A', 'm', 0, 19, 'middle'); g.dot(1.2, 1.4, v.f ? 'pt' : 'hole', 4.4); if (!v.f) { g.dot(1.2, 2.7, 'pt', 4.4); g.t(1.2, 2.7, 'f(A)', 'm', 10, 5); }
      if (abs(x) > .011) { g.seg(y, 0, y, z, 'aux'); g.dot(y, 0, 'pt'); g.dot(y, z, 'pt gold', 5.5); }
      var ok = !v.g || v.f; g.say((abs(x) > .011 ? '$g(x)=' + tx(y) + '$, $f(g(x))=' + tx(z) + '$. ' : '$x=c=0$ do limity nevstupuje. ') + (ok ? 'Pro $x\\to c$ jde $f(g(x))\\to B=1{,}40$.' + (v.f ? ' A protože $f(g(c))=B$, je složená funkce v $c$ i spojitá.' : '') : 'Neplatí (P) ani (S): $f(g(x))=f(A)=2{,}70$ pro každé $x$, limita proto není $B=1{,}40$.'));
    } });

  scene('v-mezihodnota', { x: [-.3, 5.3], y: [-.5, 4.6], h: 390, c: [O('s', 1, [[1, '$f$ spojitá'], [0, '$f$ se skokem']]), S('d', 'C', [.8, 3.5, .02], 2.2, 2)], play: ['d', .9, 3.4, 4200], grab: ['d', 'y'],
    d: function (g, v) {
      var f = v.s ? function (x) { return .7 + .56 * x + 1.05 * sin(1.9 * (x - .3)) * sin(PI * (x - .3) / 4.7) ; } : function (x) { return x < 2.5 ? .72 + .3 * (x - .3) : 2.7 + .4 * (x - 2.5); }, a = .3, b = 5, fa = f(a), fb = f(b), r = roots(function (x) { return f(x) - v.d; }, a, b);
      if (!v.s) r = r.filter(function (x) { return abs(x - 2.5) > .01; });
      g.axes('x', 'f(x)'); if (v.s) g.fn(f, a, b); else { g.fn(f, a, 2.4999); g.fn(f, 2.5, b); } g.seg(a, 0, a, fa, 'aux dash'); g.seg(b, 0, b, fb, 'aux dash'); g.t(a, 0, 'a', 'm', 0, 19, 'middle'); g.t(b, 0, 'b', 'm', 0, 19, 'middle'); if (!v.s) { g.dot(2.5, 1.38, 'hole', 4); g.dot(2.5, 2.7); } g.hor(fa, 'aux dash'); g.hor(fb, 'aux dash'); g.dot(a, fa); g.dot(b, fb); g.hor(v.d, 'gd'); g.t(5.3, v.d, 'C', 'm gold', -3, -8, 'end');
      r.forEach(function (x, i) { g.seg(x, 0, x, v.d, 'gd dash'); g.dot(x, v.d, 'pt gold', 5); g.t(x, 0, r.length > 1 ? 'ξ_' + (i + 1) : 'ξ', 'm gold', 0, 19, 'middle'); });
      var ins = v.d > Math.min(fa, fb) && v.d < Math.max(fa, fb); g.say(!ins ? '$C$ neleží mezi $f(a)$ a $f(b)$, věta nic neříká.' : r.length ? '$f(\\xi)=C$ pro $\\xi=' + r.map(function (x) { return tx(x); }).join(';\\ ') + '$. Bodů může být víc, věta zaručuje aspoň jeden.' : 'Hodnotu $C=' + tx(v.d) + '$ funkce přeskočila. Bez spojitosti tvrzení neplatí.');
    } });

  scene('v-weierstrass', { x: [-.3, 6.3], y: [-.6, 4.4], h: 390, c: [O('u', 1, [[1, 'uzavřený $\\langle a,b\\rangle$'], [0, 'otevřený $(a,b)$']]), S('a', 'a', [.2, 2.6, .05], .8, 2), S('b', 'b', [3, 6, .05], 5.2, 2)], play: ['b', 3, 5.2, 4200],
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

  scene('v-fermat', { x: [-2.4, 2.4], y: [-2.3, 2.7], h: 390, c: [O('f', 0, [[0, 'extrémy s derivací'], [1, '$x^3$'], [2, '$|x|$']]), S('x', 'x_0', [-2, 2, .02], .6, 2)], play: ['x', -2, 1, 5000], grab: ['x', 'x'],
    d: function (g, v) {
      var f = [function (x) { return x * x * x / 1.5 - 2 * x; }, function (x) { return .45 * x * x * x; }, function (x) { return abs(x); }][v.f], d = [function (x) { return 2 * x * x - 2; }, function (x) { return 1.35 * x * x; }, function (x) { return abs(x) < .011 ? NaN : x > 0 ? 1 : -1; }][v.f], x = v.x, k = d(x), z = abs(k) < .045;
      g.axes('x', ''); g.fn(f, -2.4, 2.4); if (isFinite(k)) g.fn(function (t) { return f(x) + k * (t - x); }, x - 1.1, x + 1.1, z ? 'gd' : 'aux'); g.dot(x, f(x), z || !isFinite(k) ? 'pt gold' : 'pt', 5.5);
      g.say((isFinite(k) ? '$f\'(x_0)=' + tx(k) + '$. ' : '') + ['V bodech lokálních extrémů $x_0=\\pm1$ je tečna vodorovná.', '$f\'(0)=0$, ale extrém v nule není: podmínka je nutná, ne postačující.', 'V nule je lokální minimum a $f\'(0)$ neexistuje. Věta mluví jen o bodech, kde derivace existuje.'][v.f]);
    } });

  scene('v-rolle', { x: [-.4, 5.4], y: [-.5, 4], h: 390, c: [O('f', 0, [[0, 'předpoklady platí'], [1, 'v jednom bodě chybí derivace']]), S('s', '\\text{tvar grafu }s', [-1.5, 1.5, .05], .8, 2, function (v) { return !v.f; })], play: ['s', -1.5, 1.2, 5000],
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

  scene('v-lhospital', { x: [-2, 2], y: [-.6, 1.9], h: 390, c: [O('f', 0, [[0, '$\\dfrac{\\log(1+x)}{e^x-1}$'], [1, '$\\dfrac{x^2\\sin\\frac1x}{x}$'], [2, '$\\dfrac{x+1}{x+2}$']]), S('x', 'x', [-1.8, 1.8, .02], .9, 2)], play: ['x', 1.8, .04, 5000], grab: ['x', 'x'],
    d: function (g, v) {
      var q = [function (x) { return x > -1 ? Math.log(1 + x) / (Math.exp(x) - 1) : NaN; }, function (x) { return x * sin(1 / x); }, function (x) { return (x + 1) / (x + 2); }][v.f], p = [function (x) { return x > -1 ? 1 / ((1 + x) * Math.exp(x)) : NaN; }, function (x) { return 2 * x * sin(1 / x) - cos(1 / x); }, function () { return 1; }][v.f], L = [1, 0, .5][v.f], x = v.x, z = abs(x) < .011;
      g.axes('x', ''); if (v.f === 1) { g.fn(p, .012, 2, 'fn faint', 5200); g.fn(p, -2, -.012, 'fn faint', 5200); g.fn(q, .012, 2, 'fn', 3000); g.fn(q, -2, -.012, 'fn', 3000); } else { [[.004, 2], [v.f ? -1.97 : -.99, -.004]].forEach(function (i) { g.fn(p, i[0], i[1], 'fn faint'); g.fn(q, i[0], i[1]); }); }
      g.dot(0, L, 'pt gold', 5.5); if (!z) { g.seg(x, -.6, x, 1.9, 'aux dash'); g.dot(x, q(x), 'pt', 5); g.dot(x, p(x), 'pt ring', 5); }
      g.t(2, 1.9, '● f / g', 'n', -82, 6, 'end'); g.t(2, 1.9, '○ f′ / g′', 'n', -4, 6, 'end');
      g.say(!v.f && x <= -1 ? '$\\log(1+x)$ je definovaný jen pro $x\\gt-1$.' : (z ? '' : '$\\frac{f(x)}{g(x)}=' + tx(q(x), 3) + '$, $\\frac{f\'(x)}{g\'(x)}=' + tx(p(x), 3) + '$. ') + ['Typ $\\frac00$, oba podíly mají v nule stejnou limitu $1$.', '$\\lim\\frac{f\'}{g\'}$ neexistuje a věta nic neříká. Limita $\\lim\\frac fg=0$ přesto existuje.', 'V nule je $f(0)=1$, $g(0)=2$, není to typ $\\frac00$ ani $\\frac{\\cdot}{\\infty}$: $\\lim\\frac fg=\\frac12$, ale $\\lim\\frac{f\'}{g\'}=1$.'][v.f]);
    } });

  scene('v-monotonie', { stack: true, p: [{ x: [-2.5, 2.5], y: [-1.9, 1.9] }, { x: [-2.5, 2.5], y: [-1.6, 3.4] }], h: 520, hs: 440, c: [O('f', 0, [[0, '(i), (ii)'], [1, '(iii)'], [2, '(iv)']]), S('x', 'x', [-2.3, 2.3, .02], .4, 2)], play: ['x', -2.3, 2.3, 7000], grab: ['x', 'x'],
    d: function (g, v) {
      var u = function (x) { return abs(x) <= .8 ? 0 : (x > 0 ? 1 : -1) * .6 * Math.pow(abs(x) - .8, 2); }, du = function (x) { return abs(x) <= .8 ? 0 : 1.2 * (abs(x) - .8); }, s = v.f === 2 ? -1 : 1, f = v.f ? function (x) { return s * u(x); } : function (x) { return x * x * x / 3 - x; }, d = v.f ? function (x) { return s * du(x); } : function (x) { return x * x - 1; }, x = v.x, k = d(x), up = k > 0, z = abs(k) < .03, R = [[-1.9, 1.9], v.f === 2 ? [-3.4, 1.6] : [-1.6, 3.4]];
      g.panel(1); g.range([-2.5, 2.5], R[1]); [0, 1].forEach(function (i) { g.panel(i); if (v.f) g.box(-2.5, R[i][0], 2.5, R[i][1], v.f === 1 ? 'band gold' : 'band'); else { g.box(-2.5, R[i][0], -1, R[i][1], 'band gold'); g.box(1, R[i][0], 2.5, R[i][1], 'band gold'); } });
      g.panel(0); g.axes('x', 'f(x)'); g.fn(f, -2.5, 2.5); g.fn(function (t) { return f(x) + k * (t - x); }, x - .55, x + .55, up ? 'gd' : 'aux'); g.dot(x, f(x), up ? 'pt gold' : 'pt', 5.5);
      g.panel(1); g.axes('x', 'f′(x)'); g.fn(d, -2.5, 2.5); g.seg(x, 0, x, k, up ? 'gd' : 'aux'); g.dot(x, k, up ? 'pt gold' : 'pt', 5.5);
      g.say((v.f ? '' : '$f(x)=\\frac{x^3}3-x$, ') + '$f\'(x)=' + tx(k) + '$. ' + (v.f ? 'Všude je $f\'(x)' + (v.f === 1 ? '\\ge0' : '\\le0') + '$ a $f$ je ' + (v.f === 1 ? 'neklesající' : 'nerostoucí') + '. ' + (z ? 'Na úseku, kde je $f\'(x)=0$, je $f$ konstantní, a proto není ' + (v.f === 1 ? 'rostoucí.' : 'klesající.') : '') : z ? 'Zde se znaménko derivace mění.' : up ? 'Na zlatém intervalu je $f\'(x)\\gt0$ a $f$ roste.' : 'Mezi $-1$ a $1$ je $f\'(x)\\lt0$ a $f$ klesá.'));
    } });

  scene('v-konvexita', { x: [-2.6, 2.6], y: [-1.6, 3.3], h: 400, c: [O('f', 0, [[0, '(i), (ii)'], [1, '(iii)'], [2, '(iv)']]), S('p', 'x_1', [-2.4, 2.4, .05], .2, 2), S('q', 'x_2', [-2.4, 2.4, .05], 2.2, 2)], play: ['p', -2.2, .2, 5000],
    d: function (g, v) {
      var c = function (x) { return x <= 0 ? .1 - .15 * x : .1 - .15 * x + .24 * x * x * x; }, f = [function (x) { return .8 + .22 * x * x * x - .3 * x; }, c, function (x) { return 2 - c(x); }][v.f], a = Math.min(v.p, v.q), b = Math.max(v.p, v.q), k = b > a ? (f(b) - f(a)) / (b - a) : 0, l = function (x) { return f(a) + k * (x - a); }, up = true, dn = true, i;
      for (i = 1; i < 200; i++) { var x = a + (b - a) * i / 200, e = l(x) - f(x); if (e < -1e-9 || (!v.f && e <= 1e-12)) up = false; if (e > 1e-9 || (!v.f && e >= -1e-12)) dn = false; }
      g.box(0, -1.6, 2.6, 3.3, v.f === 2 ? 'band' : 'band gold'); g.axes('x', 'f(x)'); g.fn(f, -2.6, 2.6);
      if (b > a) { g.fn(l, a, b, (v.f === 2 ? dn : up) ? 'gd' : 'aux'); g.dot(a, f(a)); g.dot(b, f(b)); g.seg(a, 0, a, f(a), 'aux dash'); g.seg(b, 0, b, f(b), 'aux dash'); g.t(a, 0, v.p < v.q ? 'x_1' : 'x_2', 'm', 0, 19, 'middle'); g.t(b, 0, v.p < v.q ? 'x_2' : 'x_1', 'm', 0, 19, 'middle'); }
      if (b - a < 1e-9) { g.say('Zvol dva různé body.'); return; }
      if (v.f) { g.say('Pro $x\\le0$ je $f\'\'(x)=0$, pro $x\\gt0$ je $f\'\'(x)' + (v.f === 1 ? '\\gt0' : '\\lt0') + '$. ' + (b <= 1e-9 ? 'Úsečka zde splývá s grafem, funkce je ' + (v.f === 1 ? 'konvexní' : 'konkávní') + ', ale ne ryze.' : 'Úsečka leží ' + (v.f === 1 ? 'nad' : 'pod') + ' grafem.')); return; }
      g.say(a >= -1e-9 ? 'Pro $x\\gt0$ je $f\'\'(x)=1{,}32\\,x\\gt0$ a úsečka mezi body grafu leží nad grafem: $f$ je tam ryze konvexní.' : b <= 1e-9 ? 'Pro $x\\lt0$ je $f\'\'(x)\\lt0$ a úsečka leží pod grafem: $f$ je tam ryze konkávní.' : 'Mezi $x_1$ a $x_2$ leží bod $0$, kde $f\'\'$ mění znaménko. Věta se použije na každé části zvlášť.');
    } });

  /* ==================== POMOCNÉ ==================== */
  function plur(n, a, b, c) { return n === 1 ? a : n > 1 && n < 5 ? b : c; }
  function iv(a, b, l, r) { return (l ? '\\langle' : '(') + tx(a) + ';\\,' + tx(b) + (r ? '\\rangle' : ')'); }
  function okoli(g, D, y) { g.t(-D, y, 'c−δ', 'm q', -6, 20, 'end'); g.t(D, y, 'c+δ', 'm q', 6, 20); }
  function near(ok, max) { var N = 3000, i; for (i = 1; i <= N; i++) { var t = max * i / N; if (!ok(t) || !ok(-t)) return max * (i - 1) / N; } return max; }   // největší δ, pro které podmínka platí na P(0,δ)
  function ext(f, a, b) { var N = 3000, i, r = { m: 1e9, M: -1e9 }; for (i = 0; i <= N; i++) { var x = a + (b - a) * i / N, y = f(x); if (!isFinite(y)) continue; if (y < r.m) { r.m = y; r.xm = i / N; } if (y > r.M) { r.M = y; r.xM = i / N; } } return r; }

  /* ==================== I. ÚVOD, II. REÁLNÁ ČÍSLA ==================== */
  scene('v-morgan', { p: [{ eq: 1, cx: 0, min: 5, y: [-2.05, 2.05] }, { eq: 1, cx: 0, min: 5, y: [-2.05, 2.05] }], h: 360, hs: 230, v0: { x: 1.55, y: -.75, t: null }, c: [O('r', 0, [[0, '$B\\setminus\\bigcup A_\\alpha=\\bigcap(B\\setminus A_\\alpha)$'], [1, '$B\\setminus\\bigcap A_\\alpha=\\bigcup(B\\setminus A_\\alpha)$']])], play: ['t', 0, 1, 7000, .004], drag: function (x, y, v) { v.t = null; v.x = Math.max(-2.3, Math.min(2.3, x)); v.y = Math.max(-1.85, Math.min(1.85, y)); },
    d: function (g, v) {
      if (v.t !== null) { v.x = .35 + 1.25 * cos(2 * PI * v.t - .6); v.y = -.05 + 1.05 * sin(2 * PI * v.t - .6); }
      var A = [[-.6, .45, 1], [.6, .45, 1], [0, -.55, 1]], B = [.5, -.12, 1.5], k, inn = function (c) { return Math.pow(v.x - c[0], 2) + Math.pow(v.y - c[1], 2) < c[2] * c[2]; }, a = A.map(inn), b = inn(B), any = a[0] || a[1] || a[2], all = a[0] && a[1] && a[2], res = b && !(v.r ? all : any);
      for (k = 0; k < 2; k++) {
        g.panel(k); var C = function (c, f) { var P = g.lim(); return '<circle cx="' + g.X(c[0]).toFixed(1) + '" cy="' + g.Y(c[1]).toFixed(1) + '" r="' + (c[2] * P.w / (P.x[1] - P.x[0])).toFixed(1) + '"' + f + '/>'; };
        g.add('<defs>' + A.map(function (c, i) { return '<clipPath id="mk' + k + i + '">' + C(c, '') + '</clipPath><mask id="ml' + k + i + '">' + C(B, ' fill="#fff"') + C(c, ' fill="#000"') + '</mask>'; }).join('') + '<mask id="mu' + k + '">' + C(B, ' fill="#fff"') + (v.r ? '<g clip-path="url(#mk' + k + '0)"><g clip-path="url(#mk' + k + '1)">' + C(A[2], ' fill="#000"') + '</g></g>' : A.map(function (c) { return C(c, ' fill="#000"'); }).join('')) + '</mask></defs>');
        if (!k) g.add('<g mask="url(#mu0)">' + C(B, ' class="wash"') + '</g>'); else A.forEach(function (c, i) { g.add('<g mask="url(#ml1' + i + ')">' + C(B, ' class="wash layer"') + '</g>'); });
        g.box(-2.4, -1.95, 2.4, 1.95, 'frame'); A.forEach(function (c) { g.circ(c[0], c[1], c[2], 'aux'); }); g.circ(B[0], B[1], B[2], 'fn');
        g.t(-2.4, 1.95, 'S', 'm q', 8, 20); g.t(1.75, .95, 'B', 'm', 6, -2); if (!g.small()) { g.t(-1.45, .95, 'A_1', 'm q', -8, -4, 'end'); g.t(.62, 1.46, 'A_2', 'm q', 0, -6); g.t(-.72, -1.32, 'A_3', 'm q', -8, 8, 'end'); }
        g.dot(v.x, v.y, res ? 'pt gold' : 'pt', 5); g.t(v.x, v.y, 'x', res ? 'm gold' : 'm', 9, -7);
      }
      var L = a.map(function (q, i) { return q ? 0 : i + 1; }).filter(Boolean), n = L.length;
      g.say(!b ? '$x\\notin B$, a proto $x$ neleží v žádné z množin $B\\setminus A_\\alpha$ ani v množině vlevo.' : '$x\\in B$ a leží ' + (n === 3 ? 've všech množinách $B\\setminus A_\\alpha$' : n ? 'v $' + L.map(function (i) { return 'B\\setminus A_' + i; }).join('$ a $') + '$' : 'v každé $A_\\alpha$') + '. ' + (v.r ? (res ? 'Stačí jedna z nich, $x$ je ve sjednocení vpravo i v množině vlevo.' : 'Není tedy ve sjednocení vpravo ani v množině vlevo.') : (res ? 'Je tedy v jejich průniku vpravo i v množině vlevo.' : 'V průniku všech tří vpravo tedy není a není ani v množině vlevo.')));
    } });

  scene('v-algebra', { p: [{ eq: 1, cx: 0, min: 4.6, y: [-2.3, 2.3] }, { eq: 1, cx: 0, min: 4.6, y: [-2.3, 2.3] }], h: 390, hs: 240, v0: { t: 1.1 }, c: [O('p', 1, [[0, '$z^2+1$'], [1, '$z^3-2z+2$'], [2, '$z^4+z+1$']]), S('r', 'r', [.1, 2.2, .01], 1.3, 2)], play: ['r', .1, 2.1, 8000], drag: function (x, y, v, i) { if (i) return; v.r = Math.max(.1, Math.min(2.2, Math.round(Math.sqrt(x * x + y * y) * 100) / 100)); v.t = Math.atan2(y, x); },
    d: function (g, v) {
      var c = [[1, 0, 1], [2, -2, 0, 1], [1, 1, 0, 0, 1]][v.p], n = c.length - 1, p = function (x, y) { var a = 0, b = 0, i; for (i = n; i >= 0; i--) { var u = a * x - b * y + c[i]; b = a * y + b * x; a = u; } return [a, b]; };
      if (!this.R) this.R = {}; if (!this.R[v.p]) { var z = []; for (var i = 0; i < n; i++) z.push([Math.pow(.9, i) * cos(.4 + 2.1 * i), Math.pow(.9, i) * sin(.4 + 2.1 * i)]); for (var s = 0; s < 300; s++) z.forEach(function (q, i) { var w = p(q[0], q[1]), d = [1, 0]; z.forEach(function (o, j) { if (j !== i) { var a = q[0] - o[0], b = q[1] - o[1]; d = [d[0] * a - d[1] * b, d[0] * b + d[1] * a]; } }); var m = d[0] * d[0] + d[1] * d[1]; q[0] -= (w[0] * d[0] + w[1] * d[1]) / m; q[1] -= (w[1] * d[0] - w[0] * d[1]) / m; }); this.R[v.p] = z; }
      var R = this.R[v.p], ins = R.filter(function (q) { return Math.sqrt(q[0] * q[0] + q[1] * q[1]) < v.r; }).length, K = [], m = 0, j; for (j = 0; j <= 480; j++) { var t = 2 * PI * j / 480, w = p(v.r * cos(t), v.r * sin(t)); K.push(w); m = Math.max(m, abs(w[0]), abs(w[1])); }
      var zx = v.r * cos(v.t), zy = v.r * sin(v.t), w = p(zx, zy), hit = w[0] * w[0] + w[1] * w[1] < .004, P;
      g.panel(0); P = g.lim(); g.seg(P.x[0], 0, P.x[1], 0, 'ax'); g.seg(0, -2.3, 0, 2.3, 'ax'); g.circ(0, 0, v.r, 'fn'); R.forEach(function (q) { g.dot(q[0], q[1], 'pt gold', 5); }); g.dot(zx, zy, hit ? 'pt gold' : 'pt', 5); g.t(zx, zy, 'z', 'm', 9, -8);
      g.panel(1); P = g.lim(); var u = Math.max(1.2, m * 1.12) / 2.3, Q = [P.x, P.y]; if (!P.o) P.o = [P.x[1], P.y[1]]; g.range([-P.o[0] * u, P.o[0] * u], [-P.o[1] * u, P.o[1] * u]); g.seg(P.x[0], 0, P.x[1], 0, 'ax'); g.seg(0, P.y[0], 0, P.y[1], 'ax'); g.poly(K, 'fn'); g.dot(0, 0, 'pt gold', 5); g.t(0, 0, '0', 'm gold', 8, 20); g.dot(w[0], w[1], hit ? 'pt gold' : 'pt', 5); g.t(w[0], w[1], 'p(z)', 'm', 9, -8);
      g.say('Vlevo kružnice $|z|=r$ a kořeny (zlatě), vpravo její obraz $p(z)$. ' + (ins === 0 ? 'Obraz nulu neobíhá, uvnitř kružnice žádný kořen není.' : 'Obraz obíhá nulu ' + ['', 'jednou', 'dvakrát', 'třikrát', 'čtyřikrát'][ins] + ', uvnitř kružnice ' + plur(ins, 'leží 1 kořen', 'leží ' + ins + ' kořeny', 'leží ' + ins + ' kořenů') + '.') + ' Při změně počtu oběhů musí křivka projít nulou.');
    } });

  scene('v-operace', { x: [-3, 3], y: [-2.3, 2.3], h: 360, c: [O('p', 'xy', [['xy', '(i), (iii), (v)'], ['neg', '(ii)'], ['inv', '(iv)'], ['pow', '(vi)']]), S('x', 'x', [-2, 2, .1], 1.6, 1, function (v) { return v.p === 'xy' || v.p === 'neg'; }), S('y', 'y', [-2, 2, .1], 1.2, 1, function (v) { return v.p === 'xy'; }), S('q', 'x', [.6, 1.8, .05], 1.5, 2, function (v) { return v.p === 'inv'; }), S('u', 'x', [0, 1.6, .05], .8, 2, function (v) { return v.p === 'pow'; }), S('w', 'y', [0, 1.6, .05], 1.35, 2, function (v) { return v.p === 'pow'; }), S('n', 'n', [1, 4, 1], 3, 0, function (v) { return v.p === 'inv' || v.p === 'pow'; })],
    d: function (g, v) {
      var x = v.x, y = v.y, s;
      if (v.p === 'xy') { s = x * y; g.range([-3, 3], [-2.3, 2.3]); g.axes('', ''); if (s) g.box(0, 0, x, y, s > 0 ? 'wash' : 'band'); g.seg(0, 0, x, 0, 'fn'); g.seg(0, 0, 0, y, 'fn'); g.seg(x, 0, x, y, 'aux dash'); g.seg(0, y, x, y, 'aux dash'); g.t(x / 2, 0, 'x', 'm', 0, y >= 0 ? 20 : -9, 'middle'); g.t(0, y / 2, 'y', 'm', x >= 0 ? -10 : 10, 5, x >= 0 ? 'end' : 'start'); if (s) g.t(x / 2, y / 2, 'xy', s > 0 ? 'm gold' : 'm q', 0, 6, 'middle');
        g.say('$xy=' + tx(s) + '$. ' + (!s ? 'Součin je nula, právě když je nulový aspoň jeden z činitelů: (i) a (iii).' : x > 0 && y > 0 ? 'Oba činitelé jsou kladní, součin je kladný: (v).' : s > 0 ? 'Oba činitelé jsou záporní a součin je kladný. Implikaci v (v) tedy nelze obrátit.' : 'Činitelé mají opačná znaménka a součin je záporný.')); }
      if (v.p === 'neg') { g.range([-3, 3], [-2.3, 2.3]); g.line(0, -2, 2); if (x) g.add('<path class="gd dash" d="M' + g.X(x) + ' ' + g.Y(0) + 'Q' + g.X(0) + ' ' + g.Y(abs(x) * 1.7) + ' ' + g.X(-x) + ' ' + g.Y(0) + '"/>'); g.dot(x, 0, 'pt', 5); g.dot(-x, 0, 'pt gold', 5); g.t(x, 0, 'x', 'm', 0, -14, 'middle'); if (x) g.t(-x, 0, '−x', 'm gold', 0, -14, 'middle');
        g.say('Násobení číslem $-1$ překlopí bod přes nulu: $(-1)\\cdot(' + tx(x, 1) + ')=' + tx(-x, 1) + '$.'); }
      if (v.p === 'inv') { var a = Math.log(v.q) / Math.LN2, n = v.n, i, L = ['1/16', '1/8', '1/4', '1/2', '1', '2', '4', '8', '16'], h = function (p, q, up, k) { g.add('<path class="' + k + '" d="M' + g.X(p) + ' ' + g.Y(0) + 'Q' + g.X((p + q) / 2) + ' ' + g.Y(up * (.7 + abs(p - q) * .42)) + ' ' + g.X(q) + ' ' + g.Y(0) + '"/>'); }; g.range([-4.4, 4.4], [-2.6, 2.6]); g.seg(-4.4, 0, 4.4, 0, 'ax'); for (i = -4; i <= 4; i++) { g.seg(i, -.07, i, .07, 'ax'); if (!g.small() || i % 2 === 0) g.t(i, 0, L[i + 4], 'n q', 0, 24, 'middle'); }
        h(a, n * a, 1, 'fn'); h(n * a, -n * a, 1, 'fn'); h(a, -a, -1, 'aux'); h(-a, -n * a, -1, 'aux'); g.dot(a, 0, 'pt', 5); g.dot(n * a, 0, 'pt', 4); g.dot(-a, 0, 'pt q', 4); g.dot(-n * a, 0, 'pt gold', 6); g.t(a, 0, 'x', 'm', 0, -12, 'middle');
        g.say('Horní cesta: $x\\to x^n\\to(x^n)^{-1}$. Dolní cesta: $x\\to x^{-1}\\to(x^{-1})^n$. Obě končí v čísle $x^{-n}=' + tx(Math.pow(v.q, -n), 3) + '$. Měřítko osy je logaritmické.'); }
      if (v.p === 'pow') { var n = v.n, f = function (t) { return Math.pow(t, n); }, m = Math.pow(1.7, n), A = v.u, B = v.w; g.range([-.06, 1.75], [-.09 * m, m]); g.axes('t', 't^{n}'); g.fn(f, 0, 1.75); [[A, 'x', 'pt', 'aux', 'm'], [B, 'y', 'pt gold', 'gd', 'm gold']].forEach(function (q) { g.seg(q[0], 0, q[0], f(q[0]), q[3] + ' dash'); g.seg(0, f(q[0]), q[0], f(q[0]), q[3] + ' dash'); g.dot(q[0], f(q[0]), q[2], 5); g.t(q[0], 0, q[1], q[4], 0, 20, 'middle'); });
        g.say('$x^n=' + tx(f(A)) + '$, $y^n=' + tx(f(B)) + '$. ' + (abs(A - B) < 1e-9 ? 'Pro $x=y$ jsou i mocniny stejné.' : 'Nerovnost mezi $x$ a $y$ je stejná jako nerovnost mezi $x^n$ a $y^n$: ' + (A < B ? '$x\\lt y$ a $x^n\\lt y^n$.' : '$x\\gt y$ a $x^n\\gt y^n$.'))); }
    } });

  scene('v-supremum', { x: [-.15, 4.2], y: [-1, 1], h: 210, hs: 190, c: [O('m', 0, [[0, '$M=\\langle1,3)$'], [1, '$M=\\{3-\\frac2n;\\ n\\in\\mathbb N\\}$'], [2, '$M=\\{x\\in\\mathbb Q;\\ x\\ge0,\\ x^2\\lt2\\}$']]), S('g', 'G\'', [0, 4, .01], 2.4, 2)], play: ['g', 0, 2.95, 5000], grab: ['g', 'x'],
    d: function (g, v) {
      var G = v.m === 2 ? Math.SQRT2 : 3, q = v.g, e, nm, k, up = q >= G - 1e-9; g.line(0, 0, 4); g.box(G, -.55, 4.2, .55, 'band gold'); g.t(4.2, .55, 'horní závory', 'n gold', -4, -8, 'end');
      if (v.m === 1) for (k = 60; k; k--) g.dot(3 - 2 / k, 0, 'pt', 3.2); else { g.seg(v.m ? 0 : 1, 0, G, 0, 'thick'); g.dot(v.m ? 0 : 1, 0, 'pt', 4.5); }
      g.seg(G, 0, G, .55, 'gd'); g.dot(G, 0, 'hole gold', 4.5); g.t(G, -.55, 'sup M', 'm gold', 0, 20, 'middle');
      if (!up) { if (v.m === 0) e = (Math.max(1, q) + 3) / 2; else if (v.m === 1) { for (k = 1; 3 - 2 / k <= q + 1e-9; k++); e = 3 - 2 / k; } else for (k = 1; ; k++) { e = (Math.floor(q * Math.pow(10, k) + 1e-6) + 1) / Math.pow(10, k); if (e * e < 2) break; } g.dot(e, 0, 'pt gold', 5.5); g.t(e, 0, 'x', 'm gold', 0, -13, 'middle'); }
      g.seg(q, -.4, q, .4, 'aux'); g.t(q, .4, 'G′', 'm', 0, -7, 'middle');
      g.say(up ? '$G\'=' + tx(q) + '$ je horní závora množiny $M$. Nejmenší horní závora je $\\sup M=' + (v.m === 2 ? '\\sqrt2' : '3') + '$, a ta je jen jedna.' : '$G\'\\lt\\sup M=' + (v.m === 2 ? '\\sqrt2' : '3') + '$ horní závora není: v $M$ leží větší prvek $x=' + (v.m === 1 ? '3-\\frac2{' + k + '}' : tx(e, v.m === 2 ? Math.max(2, k) : 2)) + '$.');
    } });

  scene('v-interval', { x: [0, 4.6], y: [-1, 1], h: 200, hs: 180, c: [O('m', 0, [[0, '$M=\\langle\\frac12,4)$'], [1, '$M=\\langle\\frac12,\\frac32\\rangle\\cup\\langle\\frac52,4)$']]), S('x', 'x', [.5, 3.9, .05], .9, 2), S('y', 'y', [.5, 3.9, .05], 3.4, 2)], play: ['y', .9, 3.7, 4000],
    d: function (g, v) {
      var U = v.m ? [[.5, 1.5], [2.5, 4]] : [[.5, 4]], sn = function (t) { return v.m && t > 1.5 && t < 2.5 ? (t < 2 ? 1.5 : 2.5) : t; }, x = v.x = sn(v.x), y = v.y = sn(v.y), a = Math.min(x, y), b = Math.max(x, y), bad = v.m && a <= 1.5 && b >= 2.5; g.line(0, 0, 4);
      U.forEach(function (q) { g.seg(q[0], 0, q[1], 0, 'thick'); g.dot(q[0], 0, 'pt', 4.5); if (q[1] < 4) g.dot(q[1], 0, 'pt', 4.5); }); g.dot(4, 0, 'hole', 4.5); g.t(4, 0, 'M', 'm', 12, -10);
      U.forEach(function (q) { var l = Math.max(a, q[0]), r = Math.min(b, q[1]); if (r > l) g.seg(l, 0, r, 0, 'thick gold'); }); if (bad) { g.seg(2, -.35, 2, .35, 'aux'); g.t(2, .35, 'z', 'm', 0, -7, 'middle'); }
      [[a, x <= y ? 'x' : 'y'], [b, x <= y ? 'y' : 'x']].forEach(function (q) { g.dot(q[0], 0, 'pt gold', 5.5); g.t(q[0], 0, q[1], 'm gold', 0, -13, 'middle'); });
      g.say(bad ? 'Body $x,y$ leží v $M$, ale například $z=2$ mezi nimi v $M$ neleží. Podmínka neplatí a $M$ není interval.' : v.m ? 'Pro tuto dvojici podmínka platí, musí ale platit pro všechny dvojice bodů z $M$. Zkus $x$ a $y$ z různých částí.' : 'S body $x$ a $y$ leží v $M$ i každé $z$ mezi nimi (zlatě), ať zvolíme $x,y\\in M$ jakkoli. $M$ je interval.');
    } });

  scene('v-celacast', { x: [-3.4, 4.4], y: [-4.3, 4.3], h: 380, c: [S('r', 'r', [-3.2, 4.2, .05], 2.6, 2)], play: ['r', -3.2, 3.7, 7000], grab: ['r', 'x'],
    d: function (g, v) {
      var k = Math.floor(v.r + 1e-9), i; g.box(k, -4.3, k + 1, 4.3, 'band gold'); g.axes('r', '[r]'); for (i = -4; i <= 4; i++) { if (i) g.t(i, 0, String(i).replace('-', '−'), 'n q', 0, 21, 'middle'); var on = i === k; g.seg(Math.max(i, -3.4), i, Math.min(i + 1, 4.4), i, on ? 'gd' : 'fn'); if (i >= -3) g.dot(i, i, on ? 'pt gold' : 'pt', 4); if (i < 4) g.dot(i + 1, i, on ? 'hole gold' : 'hole', 4); }
      g.seg(v.r, 0, v.r, k, 'gd dash'); g.dot(v.r, 0, 'pt', 4.5); g.dot(v.r, k, 'pt gold', 5.5);
      g.say('$' + tx(k, 0) + '\\le ' + tx(v.r) + '\\lt ' + tx(k + 1, 0) + '$, a proto $[' + tx(v.r) + ']=' + tx(k, 0) + '$.' + (v.r < 0 && abs(v.r - k) > 1e-6 ? ' U záporných čísel leží celá část vlevo od $r$, není to tedy odříznutí desetinných míst.' : ' Do intervalu $\\langle k,k+1)$ patří $r$ pro jediné $k\\in\\mathbb Z$.'));
    } });

  scene('v-archimedes', { x: [-3, 8], y: [-1, 1], h: 200, hs: 180, c: [S('x', 'x', [-3, 60, .1], 5.3, 1)], play: ['x', -2, 48, 7000],
    d: function (g, v) {
      var b = Math.max(8, v.x * 1.22), n = Math.max(1, Math.floor(v.x + 1e-9) + 1), i, st = b > 40 ? 10 : b > 16 ? 5 : 1; g.range([-3, b], [-1, 1]); g.seg(-3, 0, b, 0, 'ax');
      for (i = 1; i <= b; i++) { g.dot(i, 0, i >= n ? 'pt gold' : 'pt q', b > 40 ? 2.4 : 3.2); if (i % st === 0) g.t(i, 0, i, 'n q', 0, 24, 'middle'); } g.t(0, 0, '0', 'n q', 0, 24, 'middle'); g.seg(0, -.06, 0, .06, 'ax');
      g.seg(v.x, -.4, v.x, .4, 'fn'); g.t(v.x, .4, 'x', 'm', 0, -8, 'middle'); g.dot(n, 0, 'pt gold', 6); g.t(n, 0, 'n', 'm gold', 6, -14, 'middle');
      g.say('Stačí například $n=' + n + '\\gt ' + tx(v.x, 1) + '$. Ať je $x$ jakkoli velké, nějaké přirozené číslo je větší: množina $\\mathbb N$ není shora omezená.');
    } });

  scene('v-odmocnina', { x: [-.12, 3.2], y: [-.7, 8.4], h: 390, c: [S('x', 'x', [0, 8, .1], 5, 1), S('n', 'n', [1, 7, 1], 2, 0)], play: ['x', .2, 7, 5000], grab: ['x', 'y'],
    d: function (g, v) {
      var X = v.x, y = Math.pow(X, 1 / v.n), f = function (t) { return Math.pow(t, v.n); }, w = v.n === 1 ? 8.6 : 3.2; g.range([-.036 * w, w], [-.7, 8.4]); g.axes('t', 't^{n}'); g.fn(f, 0, w); g.seg(0, X, y, X, 'aux'); g.t(0, X, 'x', 'm', 10, -8); g.dot(0, X, 'pt', 4.5); g.seg(y, X, y, 0, 'gd'); g.dot(y, X, 'pt gold', 5.5); g.dot(y, 0, 'pt gold', 4.5); g.t(y, 0, 'y', 'm gold', 0, 21, 'middle');
      g.say('$y=\\sqrt[' + v.n + ']{' + tx(X, 1) + '}=' + tx(y, 3) + '$. Funkce $t^n$ je na $\\langle0,+\\infty)$ rostoucí, hodnoty $x$ proto nabývá v jediném bodě.');
    } });

  scene('v-hustota', { x: [0, 1], y: [-1, 1], h: 220, hs: 190, c: [O('m', 0, [[0, '$r\\in\\mathbb Q$'], [1, '$s\\in\\mathbb R\\setminus\\mathbb Q$']]), S('a', 'a', [.1, 3, .01], 1.37, 2), S('l', 'b-a', [.005, 1, .005], .3, 3)], play: ['l', 1, .02, 6000],
    d: function (g, v) {
      var a = v.a, b = a + v.l, u = v.m ? Math.SQRT2 : 1, q = Math.floor(u / v.l + 1e-9) + 1, p = Math.floor(a * q / u + 1e-9) + 1, r = p * u / q, lo = a - .62 * v.l, hi = b + .62 * v.l, i, nm = function (i) { return v.m ? i + '√2/' + q : i + '/' + q; }; g.range([lo, hi], [-1, 1]); g.seg(lo, 0, hi, 0, 'ax'); g.box(a, -.5, b, .5, 'band gold');
      for (i = Math.ceil(lo * q / u); i * u / q <= hi; i++) { var z = i * u / q; g.seg(z, -.1, z, .1, 'aux'); if (i !== p) { g.dot(z, 0, 'pt q', 3.4); g.t(z, 0, nm(i), 'n q', 0, 30, 'middle'); } } g.dot(a, 0, 'hole', 4.5); g.dot(b, 0, 'hole', 4.5); g.t(a, .5, 'a', 'm', 0, -7, 'middle'); g.t(b, .5, 'b', 'm', 0, -7, 'middle');
      g.dot(r, 0, 'pt gold', 6); g.t(r, 0, nm(p), 'n gold', 0, 30, 'middle'); g.t(r, 0, v.m ? 's' : 'r', 'm gold', 0, -13, 'middle');
      g.say((v.m ? 'Násobky čísla $\\frac{\\sqrt2}{' + q + '}$' : 'Násobky čísla $\\frac1{' + q + '}$') + ' mají mezi sebou mezery menší než $b-a=' + tx(v.l, 3) + '$, interval $(a,b)$ proto žádná mezera nepřeskočí: ' + (v.m ? '$s=\\frac{' + p + '\\sqrt2}{' + q + '}\\doteq' + tx(r, 3) + '$.' : '$r=\\frac{' + p + '}{' + q + '}\\doteq' + tx(r, 3) + '$.'));
    } });

  /* ==================== III. LIMITA POSLOUPNOSTI ==================== */
  scene('v-omeznul', { x: [0, 41], y: [-3.4, 3.4], h: 370, c: [O('b', 0, [[0, '$b_n=K\\sin n$'], [1, '$b_n=(-1)^nK$'], [2, '$b_n=\\frac n4$, neomezená']]), S('K', 'K', [.5, 2.5, .1], 2, 1, function (v) { return v.b < 2; })], play: ['K', .5, 2.4, 3600],
    d: function (g, v) {
      var a = function (n) { return 1.2 / n; }, b = [function (n) { return v.K * sin(n); }, function (n) { return n % 2 ? -v.K : v.K; }, function (n) { return n / 4; }][v.b], c = function (n) { return a(n) * b(n); }; g.axes('n', null);
      if (v.b < 2) { g.hor(v.K, 'aux dash'); g.hor(-v.K, 'aux dash'); g.t(41, v.K, 'K', 'm q', -2, -7, 'end'); g.t(41, -v.K, '−K', 'm q', -2, 20, 'end'); g.fn(function (x) { return v.K * 1.2 / x; }, .4, 41, 'gd thin'); g.fn(function (x) { return -v.K * 1.2 / x; }, .4, 41, 'gd thin'); }
      g.seq(b, 40, 'pt ring'); g.seq(c, 40, 'pt gold', 4); g.t(41, 3.4, '○ b_n', 'n', -92, 6, 'end'); g.t(41, 3.4, '● a_n b_n', 'n gold', -8, 6, 'end');
      g.say(v.b < 2 ? '$a_n=\\frac{1{,}2}n\\to0$ a $|b_n|\\le K$, proto $|a_nb_n|\\le K|a_n|$. Součin je sevřený mezi zlatými křivkami a jde k nule, i když $\\{b_n\\}$ limitu nemá.' : '$a_n=\\frac{1{,}2}n\\to0$, ale $\\{b_n\\}$ omezená není: $a_nb_n=0{,}3$ pro každé $n$ a limita součinu nula není.');
    } });

  scene('v-neomezenost', { x: [0, 41], y: [-3.6, 9.2], h: 380, c: [O('s', 1, [[1, '$\\lim a_n=+\\infty$'], [-1, '$\\lim a_n=-\\infty$']]), S('K', 'K', [0, 7, .1], 3, 1)], play: ['K', 0, 6.5, 5000],
    d: function (g, v) {
      var h = function (n) { return .23 * n + 2.4 * cos(2.1 * n) - 1; }, s = v.s, a = function (n) { return s * h(n); }, m = 9, n, n1; for (n = 1; n < 60; n++) m = Math.min(m, h(n)); for (n1 = 1; h(n1) <= v.K; n1++); g.range([0, 41], s > 0 ? [-3.6, 9.2] : [-9.2, 3.6]); g.axes('n', null);
      g.hor(s * v.K, 'aux'); g.t(0, s * v.K, s > 0 ? 'K' : '−K', 'm', 6, s > 0 ? -8 : 20); g.hor(s * m, 'gd'); g.t(41, s * m, s > 0 ? 'dolní závora' : 'horní závora', 'n gold', -4, s > 0 ? 20 : -10, 'end'); g.seq(a, 40, function (n) { return h(n) > v.K ? 'pt gold' : 'pt'; }); if (n1 < 41) g.dot(n1, a(n1), 'pt gold', 6);
      g.say(s > 0 ? 'Žádné $K$ není horní závora: $a_{' + n1 + '}=' + tx(a(n1)) + '\\gt ' + tx(v.K, 1) + '$. Zdola posloupnost omezená je, všechny členy jsou aspoň $' + tx(m) + '$.' : 'Žádné $-K$ není dolní závora: $a_{' + n1 + '}=' + tx(a(n1)) + '\\lt ' + tx(-v.K, 1) + '$. Shora posloupnost omezená je, všechny členy jsou nejvýše $' + tx(-m) + '$.');
    } });

  scene('v-aritmetika2', { x: [0, 41], y: [-9, 9], h: 400, c: [O('o', 0, [[0, '$(+\\infty)+B$'], [1, '$(+\\infty)\\cdot B$'], [2, '$\\dfrac{A}{+\\infty}$'], [3, '$(+\\infty)-(+\\infty)$'], [4, '$0\\cdot(+\\infty)$']]), S('B', 'B', [-3, 3, .1], -1.5, 1, function (v) { return v.o < 2; }), S('A', 'A', [-3, 3, .1], 2.5, 1, function (v) { return v.o === 2; }), S('c', 'c', [-6, 6, .1], 2, 1, function (v) { return v.o > 2; })],
    d: function (g, v) {
      var o = v.o, a = [function (n) { return n / 4; }, function (n) { return n / 4; }, function (n) { return v.A + 1.5 / n; }, function (n) { return n / 4 + v.c; }, function (n) { return v.c * 4 / n; }][o], b = [function (n) { return v.B + 1.5 / n; }, function (n) { return v.B + (v.B < 0 ? -1 : v.B > 0 ? 1 : (n % 2 ? 1 : -1)) * 1.5 / n; }, function (n) { return n / 4; }, function (n) { return n / 4; }, function (n) { return n / 4; }][o], f = [function (x, y) { return x + y; }, function (x, y) { return x * y; }, function (x, y) { return x / y; }, function (x, y) { return x - y; }, function (x, y) { return x * y; }][o], z = o === 1 && abs(v.B) < 1e-9, L = o === 2 ? 0 : o > 2 ? v.c : null;
      g.axes('n', null); if (L !== null) g.hor(L, 'gd'); g.seq(a, 40, 'pt'); g.seq(b, 40, 'pt ring'); g.seq(function (n) { return f(a(n), b(n)); }, 40, 'pt gold', 4); g.t(1, 9, '● a_n', 'n', 0, 6); g.t(1, 9, '○ b_n', 'n', 58, 6); g.t(1, 9, '● ' + ['a_n + b_n', 'a_n · b_n', 'a_n / b_n', 'a_n − b_n', 'a_n · b_n'][o], 'n gold', 116, 6);
      g.say(['$(+\\infty)+B=+\\infty$ pro každé $B\\in\\mathbb R$: konečný posun $b_n$ růst nezastaví.', z ? '$(+\\infty)\\cdot0$ není definováno a věta nic neříká. Zde součin osciluje, limitu nemá.' : '$(+\\infty)\\cdot B=' + (v.B > 0 ? '+' : '-') + '\\infty$, rozhoduje znaménko $B$.', '$\\frac A{+\\infty}=0$ pro každé $A\\in\\mathbb R$.', 'Není definováno: $a_n=\\frac n4+c$ a $b_n=\\frac n4$ jdou k $+\\infty$, ale $a_n-b_n=c$. Výsledkem může být jakékoli číslo.', 'Není definováno: $a_n=\\frac{4c}n\\to0$, $b_n=\\frac n4\\to+\\infty$ a $a_nb_n=c$. Výsledkem může být jakékoli číslo.'][o]);
    } });

  scene('v-ksnule', { x: [0, 41], y: [-9, 11], h: 390, c: [O('b', 0, [[0, '$b_n=\\dfrac3n$'], [1, '$b_n=\\dfrac{3(-1)^n}n$, mění znaménko']]), S('A', 'A', [.3, 2.5, .1], 1.2, 1), S('K', 'K', [1, 9, .1], 4, 1)], play: ['K', 1, 8.5, 5000],
    d: function (g, v) {
      var a = function (n) { return v.A + .5 / n; }, b = function (n) { return 3 / n * (v.b && n % 2 ? -1 : 1); }, q = function (n) { return a(n) / b(n); }, n0 = 1; while (abs(q(n0)) <= v.K) n0++;
      g.axes('n', null); if (!v.b) { g.box(0, v.K, 41, 11, 'band gold'); if (n0 < 41) { g.seg(n0 - .5, -9, n0 - .5, v.K, 'aux dash'); g.t(n0 - .5, -9, 'n_0', 'm', 6, -6); } } g.hor(v.K, 'aux'); g.t(0, v.K, 'K', 'm', 6, -8); g.seq(a, 40, 'pt', 2.8); g.seq(b, 40, 'pt ring', 2.8); g.seq(q, 40, 'pt gold', 4);
      g.t(1, 11, '● a_n', 'n', 0, 6); g.t(1, 11, '○ b_n', 'n', 58, 6); g.t(1, 11, '● a_n / b_n', 'n gold', 116, 6);
      g.say(v.b ? 'Předpoklad $b_n\\gt0$ neplatí. Sudé členy podílu jdou k $+\\infty$, liché k $-\\infty$ a limita neexistuje.' : 'Kladné číslo blízké $A$ dělíme čím dál menším kladným číslem. Od $n_0=' + n0 + '$ je $\\frac{a_n}{b_n}\\gt K=' + tx(v.K, 1) + '$, a tak je to pro každé $K$.');
    } });

  scene('v-policajt', { x: [0, 41], y: [-3, 11], h: 380, c: [O('s', 1, [[1, '$\\lim a_n=+\\infty$'], [-1, '$\\lim a_n=-\\infty$']]), S('K', 'K', [0, 5.5, .1], 3, 1)], play: ['K', 0, 5, 4600],
    d: function (g, v) {
      var s = v.s, h = function (n) { return .16 * n - 1; }, w = function (n) { return h(n) + 1.5 + 1.45 * sin(1.7 * n) + .03 * n; }, n0 = Math.floor((v.K + 1) / .16 + 1e-9) + 1; g.range([0, 41], s > 0 ? [-3, 11] : [-11, 3]); g.axes('n', null);
      g.box(0, s * v.K, 41, s * 11, 'band gold'); g.hor(s * v.K, 'aux'); g.t(0, s * v.K, s > 0 ? 'K' : '−K', 'm', 6, s > 0 ? -8 : 20); if (n0 < 41) { g.seg(n0 - .5, s > 0 ? -3 : -11, n0 - .5, s > 0 ? 11 : 3, 'aux dash'); g.t(n0 - .5, s > 0 ? -3 : -11, 'n_0', 'm', 6, -6); }
      g.seq(function (n) { return s * h(n); }, 40, 'pt q'); g.seq(function (n) { return s * w(n); }, 40, 'pt gold', 4); g.t(38, s * h(38), 'a_n', 'm', 0, s > 0 ? 26 : -16, 'middle'); g.t(34, s * w(34), 'b_n', 'm gold', 0, s > 0 ? -14 : 24, 'middle');
      g.say(s > 0 ? 'Od $n_0=' + n0 + '$ je $a_n\\gt K$, a protože $b_n\\ge a_n$, je tam i $b_n\\gt K$. Stačí jeden policajt, který $b_n$ tlačí nahoru.' : 'Od $n_0=' + n0 + '$ je $a_n\\lt-K$, a protože $b_n\\le a_n$, je tam i $b_n\\lt-K$. Stačí jeden policajt, který $b_n$ tlačí dolů.');
    } });

  scene('v-supposl', { x: [-1.5, 41], y: [-.2, 5], h: 370, c: [O('m', 0, [[0, '$M=\\langle\\frac12,3)$'], [1, '$M=\\langle\\frac12,+\\infty)$, $G=+\\infty$']]), S('G', 'G', [1.5, 4.5, .1], 3, 1, function (v) { return !v.m; })], play: ['G', 4.5, 3, 3600], grab: ['G', 'y'],
    d: function (g, v) {
      var G = v.m ? 9 : Math.round(v.G * 10) / 10; g.axes('n', null); g.seg(0, .5, 0, v.m ? 5 : 3, 'thick'); g.dot(0, .5, 'pt', 4.5); if (!v.m) g.dot(0, 3, 'hole', 4.5); g.t(0, .5, 'M', 'm', -9, 6, 'end');
      if (v.m) { g.seq(function (n) { return .5 + n / 9; }, 40, 'pt gold', 4); g.say('$M$ není shora omezená, $\\sup M=+\\infty$. Posloupnost $x_n=\\frac12+\\frac n9$ bodů z $M$ má limitu $G=+\\infty$. Platí (i) i (ii).'); return; }
      if (G > 3) g.box(-1.5, 3, 41, G, 'band'); g.hor(G, G === 3 ? 'gd' : 'aux'); g.t(41, G, 'G', G === 3 ? 'm gold' : 'm', -4, -8, 'end'); if (G === 3) g.seq(function (n) { return 3 - 2 / n; }, 40, 'pt gold', 4);
      g.say(G === 3 ? '$G=\\sup M$ a současně $G$ je horní závora, ke které jde posloupnost $x_n=3-\\frac2n$ bodů z $M$. Platí (i) i (ii).' : G > 3 ? '$G$ je horní závora, ale mezi $3$ a $G$ žádný bod $M$ není. Posloupnost bodů z $M$ k $G$ jít nemůže: neplatí (i) ani (ii).' : '$G$ není horní závora $M$, neplatí tedy (i) ani (ii).');
    } });

  /* ==================== IV.2 LIMITA FUNKCE ==================== */
  scene('v-fjednoznacnost', { x: [-2, 2], y: [-.5, 3.7], h: 380, c: [S('B', 'B', [1.2, 2.8, .05], 2, 2)], play: ['B', 2.8, 1.5, 3600], grab: ['B', 'y'],
    d: function (g, v) {
      var f = function (x) { return 1 + .6 * x + .55 * x * x - .1 * x * x * x; }, e = (v.B - 1) / 2, D = near(function (x) { return abs(f(x) - 1) < e; }, 2);
      g.axes('x', ''); g.band(v.B - e, v.B + e, 'band'); g.band(1 - e, 1 + e, 'band gold'); g.box(-D, 1 - e, D, 1 + e, 'wash'); g.seg(-D, -.5, -D, 3.7, 'aux dash'); g.seg(D, -.5, D, 3.7, 'aux dash'); okoli(g, D, 0);
      g.hor(1, 'gd'); g.hor(v.B, 'aux'); g.t(-2, 1, 'A', 'm gold', 4, -7); g.t(-2, v.B, 'B', 'm', 4, -7); g.fn(f, -2, 2); g.dot(0, 1, 'hole', 4.5); g.dot(0, 3.2, 'pt', 4.5); g.t(0, 3.2, 'f(c)', 'm', 10, 5); g.t(0, 0, 'c', 'm', 8, 20);
      g.say('$\\varepsilon=\\frac{B-A}2=' + tx(e) + '$, $\\delta=' + tx(D) + '$: na $P(c,\\delta)$ leží hodnoty $f$ v pásu kolem $A=1$, a tedy žádná v pásu kolem $B$. Číslo $B$ limitou není.');
    } });

  scene('v-fomezenost', { x: [-2, 2], y: [-1.2, 6], h: 380, c: [O('f', 0, [[0, 'vlastní limita v $c$'], [1, 'nevlastní limita v $c$']]), S('d', '\\delta', [.1, 1.8, .02], .8, 2)], play: ['d', 1.7, .3, 4600],
    d: function (g, v) {
      var f = v.f ? function (x) { return .3 / (x * x); } : function (x) { return x > -1.5 ? 1.2 + .8 * sin(2.6 * x) + .28 / (x + 1.5) : 1.2 + .8 * sin(2.6 * x); }, d = v.d, bad = v.f || d > 1.5 - 1e-9, r;
      g.axes('x', ''); g.box(-d, -1.2, d, 6, 'band'); g.fn(f, v.f ? -2 : -1.498, v.f ? -.001 : 2); if (v.f) g.fn(f, .001, 2); else { g.fn(f, -2, -1.502); g.seg(-1.5, -1.2, -1.5, 6, 'aux dash'); }
      if (!bad) { r = ext(f, -d, d); g.seg(-d, r.M, d, r.M, 'gd'); g.seg(-d, r.m, d, r.m, 'gd'); g.box(-d, r.m, d, r.M, 'band gold'); } if (!v.f) { g.dot(0, f(0), 'hole', 4.5); g.t(0, f(0), 'A', 'm', 10, 20); }
      g.t(0, 0, 'c', 'm', 8, 20); g.t(-d, -1.2, 'c−δ', 'm q', 0, 16, 'middle'); g.t(d, -1.2, 'c+δ', 'm q', 0, 16, 'middle');
      g.say(v.f ? '$\\lim_{x\\to c}f(x)=+\\infty$ není vlastní. Na $P(c,\\delta)$ je $f$ neomezená pro každé $\\delta\\gt0$.' : bad ? 'Pro takto velké $\\delta$ zasahuje $P(c,\\delta)$ až k bodu, u kterého $f$ roste nade všechny meze. Věta zaručuje jen nějaké $\\delta$, ne každé.' : 'Na $P(c,\\delta)$ leží hodnoty mezi $' + tx(r.m) + '$ a $' + tx(r.M) + '$, funkce je tam omezená, i když na celém definičním oboru omezená není.');
    } });

  scene('v-faritmetika', { x: [-2, 2], y: [-4.2, 6.2], h: 400, c: [O('o', '+', [['+', '$f+g$'], ['*', '$f\\cdot g$'], ['/', '$f/g$']]), O('s', 0, [[0, 'limita v bodě $c$'], [1, 'důsledek: $f,g$ spojité v $c$']]), S('A', 'A', [-2, 2, .1], 1.5, 1), S('B', 'B', [-2, 2, .1], 1.2, 1)], play: ['A', -1.5, 1.5, 3600],
    d: function (g, v) {
      var f = function (x) { return v.A + .5 * x + .3 * sin(3 * x); }, h = function (x) { return v.B - .35 * x + .22 * x * x; }, q = v.o === '+' ? function (a, b) { return a + b; } : v.o === '*' ? function (a, b) { return a * b; } : function (a, b) { return a / b; }, k = function (x) { return q(f(x), h(x)); }, bad = v.o === '/' && abs(v.B) < 1e-9, L = q(v.A, v.B), D = v.s ? 'pt' : 'hole';
      g.axes('x', ''); g.fn(f, -2, 2); g.fn(h, -2, 2, 'aux'); g.fn(k, -2, -.001, 'gd'); g.fn(k, .001, 2, 'gd'); g.seg(0, -4.2, 0, 6.2, 'aux dash'); g.t(0, -4.2, 'c', 'm', 8, 0); g.dot(0, v.A, D, 4.5); g.dot(0, v.B, D, 4.5); if (!bad) g.dot(0, L, v.s ? 'pt gold' : 'hole gold', 5.5);
      g.t(2, f(2), 'f', 'm', -4, -9, 'end'); g.t(2, h(2), 'g', 'm q', -4, 20, 'end');
      var s = v.o === '+' ? 'A+B' : v.o === '*' ? 'AB' : '\\frac AB'; g.say(bad ? (v.s ? '$g(c)=0$, podíl v bodě $c$ není definovaný.' : 'Pro $B=0$ není výraz $\\frac AB$ definován a věta nic neříká.') : v.s ? 'Hodnota v bodě $c$ je $' + (v.o === '+' ? 'f(c)+g(c)' : v.o === '*' ? 'f(c)g(c)' : '\\frac{f(c)}{g(c)}') + '=' + tx(L) + '$ a rovná se limitě. Zlatá funkce je v $c$ spojitá.' : 'Limita zlaté funkce v bodě $c$ je $' + s + '=' + tx(L) + '$. Hodnoty $f(c)$ a $g(c)$ na ni nemají vliv.');
    } });

  scene('v-fksnule', { x: [-2, 2], y: [-9, 13], h: 400, c: [O('g', 0, [[0, '$g(x)=x^2$'], [1, '$g(x)=x$, mění znaménko']]), S('K', 'K', [1.5, 11, .1], 4, 1)], play: ['K', 1.5, 10.5, 5000], grab: ['K', 'y'],
    d: function (g, v) {
      var f = function (x) { return 1.5 + .4 * sin(2 * x); }, h = v.g ? function (x) { return x; } : function (x) { return x * x; }, q = function (x) { return f(x) / h(x); }, D = v.g ? 0 : near(function (x) { return q(x) > v.K; }, 2);
      g.axes('x', ''); if (!v.g) { g.box(-D, v.K, D, 13, 'wash'); g.seg(-D, 0, -D, v.K, 'aux dash'); g.seg(D, 0, D, v.K, 'aux dash'); okoli(g, D, 0); } g.hor(v.K, 'aux'); g.t(-2, v.K, 'K', 'm', 4, -7);
      g.fn(f, -2, 2); g.fn(h, -2, 2, 'aux'); g.fn(q, -2, -.02, 'gd'); g.fn(q, .02, 2, 'gd'); g.t(1.9, f(1.9), 'f', 'm', 0, -8, 'middle'); g.t(2, h(2), 'g', 'm q', -4, -9, 'end'); g.t(0, 0, 'c', 'm', 8, 20);
      g.say(v.g ? 'Funkce $g$ není kladná na žádném $P(c,\\eta)$. Zprava jde podíl k $+\\infty$, zleva k $-\\infty$ a limita v bodě $c$ neexistuje.' : 'Pro $K=' + tx(v.K, 1) + '$ stačí $\\delta=' + tx(D) + '$: na $P(c,\\delta)$ je $\\frac{f(x)}{g(x)}\\gt K$. Najdeme ho pro každé $K$.');
    } });

  scene('v-fusporadani', { x: [-2, 2], y: [-2.2, 3.8], h: 390, c: [O('p', 1, [[1, '(i)'], [2, '(ii)'], [3, '(iii) o dvou policajtech']]), S('A', '\\lim f', [-.5, 2.5, .05], 1.8, 2, function (v) { return v.p === 1; }), S('B', '\\lim g', [-.5, 2.5, .05], 1, 2, function (v) { return v.p === 1; }), S('l', '\\lim g-\\lim f', [0, 1.5, .05], .8, 2, function (v) { return v.p === 2; }), S('e', '\\varepsilon', [.1, 1.2, .05], .4, 2, function (v) { return v.p === 3; })], play: ['B', .2, 1.3, 3600],
    d: function (g, v) {
      var f, h, D; g.axes('x', ''); g.t(0, 0, 'c', 'm', 8, 20);
      if (v.p === 1) { f = function (x) { return v.A - .9 * x * x + .4 * sin(4 * x); }; h = function (x) { return v.B + .8 * x * x + .3 * x; }; D = near(function (x) { return f(x) > h(x); }, 2); if (v.A > v.B + 1e-9) { g.box(-D, -2.2, D, 3.8, 'band gold'); okoli(g, D, 0); }
        g.fn(f, -2, 2, 'gd'); g.fn(h, -2, 2); g.dot(0, v.A, 'hole gold', 4.5); g.dot(0, v.B, 'hole', 4.5); g.t(1, f(1), 'f', 'm gold', 10, 0); g.t(1, h(1), 'g', 'm', -14, -4, 'end');
        g.say(v.A > v.B + 1e-9 ? '$\\lim f\\gt\\lim g$, a proto je $f(x)\\gt g(x)$ na $P(c,\\delta)$ s $\\delta=' + tx(D) + '$. Dál od $c$ už to platit nemusí.' : '$\\lim f\\gt\\lim g$ neplatí, část (i) nic neříká.'); }
      if (v.p === 2) { f = function (x) { return 1.2 - v.l / 2 - .5 * x * x; }; h = function (x) { return 1.2 + v.l / 2 + .5 * x * x; }; g.fn(f, -2, 2); g.fn(h, -2, 2, 'gd'); g.dot(0, 1.2 - v.l / 2, 'hole', 4.5); g.dot(0, 1.2 + v.l / 2, 'hole gold', v.l ? 4.5 : 5.5); g.t(1.2, f(1.2), 'f', 'm', 12, -4); g.t(1.2, h(1.2), 'g', 'm gold', -14, -4, 'end');
        g.say(v.l ? '$f(x)\\le g(x)$ na $P(c,\\delta)$, a proto $\\lim f=' + tx(1.2 - v.l / 2) + '\\le\\lim g=' + tx(1.2 + v.l / 2) + '$.' : 'Mimo bod $c$ je dokonce $f(x)\\lt g(x)$, a přesto se limity rovnají. Ostrá nerovnost se do limity nepřenáší.'); }
      if (v.p === 3) { f = function (x) { return 1.2 - .75 * x * x; }; h = function (x) { return 1.2 + .75 * x * x; }; var k = function (x) { return 1.2 + .75 * x * x * sin(4 / x); }; D = Math.min(2, Math.sqrt(v.e / .75)); g.band(1.2 - v.e, 1.2 + v.e, 'band gold'); g.box(-D, 1.2 - v.e, D, 1.2 + v.e, 'wash'); g.fn(f, -2, 2, 'aux'); g.fn(h, -2, 2, 'aux'); g.fn(k, -2, -.03, 'gd', 3000); g.fn(k, .03, 2, 'gd', 3000); g.dot(0, 1.2, 'hole gold', 4.5); g.t(-1.55, f(1.55), 'f', 'm', 12, 4); g.t(-1.55, h(1.55), 'g', 'm', 12, 4); g.t(-1.5, k(-1.5), 'h', 'm gold', 12, 14); g.t(-2, 1.2 + v.e, 'A+ε', 'm q', 4, -5); g.t(-2, 1.2 - v.e, 'A−ε', 'm q', 4, 18);
        g.say('Na $P(c,\\delta)$, $\\delta=' + tx(D) + '$, jsou $f$ i $g$ v pásu kolem $A$ a $h$ je mezi nimi. Proto i $\\lim_{x\\to c}h(x)=A$.'); }
    } });

  scene('v-fomeznul', { x: [-1.6, 1.6], y: [-2.6, 2.6], h: 380, c: [O('g', 0, [[0, '$g(x)=K\\sin\\dfrac1x$'], [1, '$g(x)=\\dfrac1x$, neomezená']]), S('K', 'K', [.3, 2.4, .1], 1.4, 1, function (v) { return !v.g; })], play: ['K', .3, 2.2, 4000],
    d: function (g, v) {
      var f = function (x) { return x; }, h = v.g ? function (x) { return 1 / x; } : function (x) { return v.K * sin(1 / x); }, q = function (x) { return f(x) * h(x); }; g.axes('x', ''); g.t(0, 0, 'c', 'm', 8, 22);
      if (!v.g) { g.hor(v.K, 'aux dash'); g.hor(-v.K, 'aux dash'); g.t(-1.6, v.K, 'K', 'm q', 2, -7); g.t(-1.6, -v.K, '−K', 'm q', 2, 20); g.fn(function (x) { return v.K * abs(x); }, -1.6, 1.6, 'gd thin'); g.fn(function (x) { return -v.K * abs(x); }, -1.6, 1.6, 'gd thin'); g.fn(h, -1.6, -.02, 'fn faint', 4200); g.fn(h, .02, 1.6, 'fn faint', 4200); g.fn(q, -1.6, -.008, 'gd', 5200); g.fn(q, .008, 1.6, 'gd', 5200); g.dot(0, 0, 'hole gold', 4.5); }
      else { g.fn(h, -1.6, -.02, 'fn faint'); g.fn(h, .02, 1.6, 'fn faint'); g.seg(-1.6, 1, 1.6, 1, 'gd'); g.dot(0, 1, 'hole gold', 4.5); }
      g.say(v.g ? '$f(x)=x\\to0$, ale $g$ není omezená na žádném $P(c,\\eta)$: $f(x)g(x)=1$ pro každé $x\\neq0$ a limita je $1$.' : '$f(x)=x\\to0$ a $|g(x)|\\le K$, proto $|f(x)g(x)|\\le K|x|$. Součin je sevřený mezi zlatými přímkami, i když $\\lim_{x\\to0}g(x)$ neexistuje.');
    } });

  scene('v-slozjedn', { p: [{ x: [-1.2, .25], y: [-.3, 2.6], yx: 0 }, { x: [-.3, 2.6], y: [-.3, 3.2] }], h: 380, c: [O('g', 0, [[0, '$g(x)\\gt A$, platí (P)'], [1, '$g(x)=A$ na $P^-(c,\\eta)$'], [2, '$g(x)\\lt A$']]), O('f', 0, [[0, '$f$ není v $A$ spojitá zprava'], [1, '$f$ je v $A$ spojitá zprava']]), S('x', 'x', [-1.1, 0, .02], -.6, 2)], play: ['x', -1.1, -.02, 4600], grab: ['x', 'x', 0],
    d: function (g, v) {
      var G = [function (x) { return 1.2 - .95 * x; }, function () { return 1.2; }, function (x) { return 1.2 + .8 * x; }][v.g], F = function (y) { return y > 1.2 ? 1.3 + .5 * (y - 1.2) + .4 * (y - 1.2) * (y - 1.2) : 2.5 + .45 * (y - 1.2); }, fA = v.f ? 1.3 : 2.95, x = v.x, z0 = x > -.011, y = G(x), z = abs(y - 1.2) < 1e-9 ? fA : F(y);
      g.panel(0); g.axes('', 'g(x)'); g.seg(-1.2, 1.2, .25, 1.2, 'aux dash'); g.t(-1.2, 1.2, 'A', 'm', 2, v.g === 2 ? -8 : 20); g.fn(G, -1.2, -.001); g.dot(0, 1.2, 'hole', 4.4); g.t(0, 0, 'c', 'm', 0, 19, 'middle'); if (!z0) { g.seg(x, 0, x, y, 'aux'); g.dot(x, 0, 'pt'); g.t(x, 0, 'x', 'm', 0, 19, 'middle'); g.dot(x, y, 'pt gold', 5); }
      g.panel(1); g.axes('y', 'f(y)'); g.fn(F, -.3, 1.199); g.fn(F, 1.2001, 2.6); g.seg(1.2, 1.3, 2.6, 1.3, 'gd'); g.t(2.6, 1.3, 'B', 'm gold', -2, 20, 'end'); g.t(1.2, 0, 'A', 'm', 0, 19, 'middle'); g.dot(1.2, 2.5, 'hole', 4.4); g.dot(1.2, 1.3, v.f ? 'pt' : 'hole', 4.4); if (!v.f) g.dot(1.2, 2.95, 'pt', 4.4);
      if (!z0) { g.seg(y, 0, y, z, 'aux'); g.dot(y, 0, 'pt'); g.dot(y, z, 'pt gold', 5.5); }
      g.say((z0 ? '' : '$g(x)=' + tx(y) + '$, $f(g(x))=' + tx(z) + '$. ') + (v.g === 0 ? 'Hodnoty $g(x)$ jdou k $A$ shora, rozhoduje proto limita $f$ v $A$ zprava a $f(g(x))\\to B=1{,}30$.' : v.g === 1 ? (v.f ? '$g(x)\\ge A$ a $f$ je v $A$ spojitá zprava, platí (S): $f(g(x))=f(A)=B$.' : 'Neplatí (P) ani (S): $f(g(x))=f(A)=2{,}95$ pro každé $x$, limita není $B=1{,}30$.') : 'Neplatí (P) ani (S). Hodnoty $g(x)$ jdou k $A$ zdola a $f(g(x))\\to2{,}50$, což je limita $f$ v $A$ zleva, ne $B$.'));
    } });

  scene('v-fmonotonni', { x: [-.3, 6], y: [-.4, 4.8], h: 390, c: [O('t', 0, [[0, 'neklesající'], [1, 'nerostoucí'], [2, 'neklesající, shora neomezená']]), S('e', '\\varepsilon', [.1, 1.2, .02], .5, 2)], play: ['e', 1.2, .15, 4200],
    d: function (g, v) {
      var u = function (x) { return x < 2.2 ? .8 + .5 * Math.sqrt(x - .5) : x < 3.2 ? 2.2 : 2.2 + .55 * Math.pow(x - 3.2, 1.3); }, a = .5, b = 5.2, s1 = u(b), f = [u, function (x) { return 4.6 - u(x); }, function (x) { return .8 + .25 * (x - .5) + .3 * (1 / (5.2 - x) - 1 / 4.7); }][v.t], La = v.t === 1 ? 3.8 : .8, Lb = v.t === 0 ? s1 : v.t === 1 ? 4.6 - s1 : Infinity, e = v.e, ca = a, cb = b, i;
      for (i = 0; i < 4000; i++) { var x = a + (b - a) * (i + .5) / 4000; if (abs(f(x) - La) < e) ca = x; else break; } for (i = 0; i < 4000; i++) { x = b - (b - a) * (i + .5) / 4000; if (v.t === 2 ? f(x) > 1 / e : abs(f(x) - Lb) < e) cb = x; else break; }
      g.axes('x', 'f(x)'); g.seg(a, -.4, a, 4.8, 'aux dash'); g.seg(b, -.4, b, 4.8, 'aux dash'); g.box(a, La - (v.t === 1 ? e : 0), ca, La + (v.t === 1 ? 0 : e), 'wash'); if (v.t === 2) g.box(cb, 1 / e, b, 4.8, 'wash'); else g.box(cb, Lb - (v.t ? 0 : e), b, Lb + (v.t ? e : 0), 'wash');
      g.seg(-.3, La, 6, La, 'gd'); if (v.t < 2) g.seg(-.3, Lb, 6, Lb, 'gd'); else { g.seg(-.3, 1 / e, 6, 1 / e, 'aux dash'); g.t(6, 1 / e, '1/ε', 'm q', -2, -7, 'end'); } g.t(6, La, v.t === 1 ? 'sup f((a,b))' : 'inf f((a,b))', 'm gold', -2, v.t === 1 ? -8 : 20, 'end'); if (v.t < 2) g.t(6, Lb, v.t ? 'inf f((a,b))' : 'sup f((a,b))', 'm gold', -2, v.t ? 20 : -8, 'end');
      if (v.t < 2) { g.fn(f, a, 2.1999); g.fn(f, 2.2, b); g.dot(2.2, v.t ? 4.6 - 1.452 : 1.452, 'hole', 4); g.dot(2.2, f(2.2), 'pt', 4); g.dot(b, Lb, 'hole gold', 5); } else g.fn(f, a, 5.13); g.dot(a, La, 'hole gold', 5); g.t(a, 0, 'a', 'm', 9, 20); g.t(b, 0, 'b', 'm', 9, 20);
      g.say(v.t === 2 ? '$\\sup f((a,b))=+\\infty$: blízko bodu $b$ je $f(x)\\gt\\frac1\\varepsilon=' + tx(1 / e) + '$, a proto $\\lim_{x\\to b-}f(x)=+\\infty$.' : 'U bodu $a$ se hodnoty liší od ' + (v.t ? 'suprema' : 'infima') + ' o méně než $\\varepsilon=' + tx(e) + '$, u bodu $b$ od ' + (v.t ? 'infima' : 'suprema') + ' také (zlaté obdélníky). Skoky uvnitř intervalu nevadí.');
    } });

  /* ==================== IV.3 FUNKCE SPOJITÉ NA INTERVALU ==================== */
  scene('v-finterval', { x: [-.5, 5.6], y: [-.5, 4.4], h: 390, c: [O('s', 1, [[1, '$f$ spojitá'], [0, '$f$ se skokem']]), O('u', 1, [[1, '$J$ uzavřený'], [0, '$J$ otevřený']]), S('p', 'p', [.4, 2.5, .05], 1.2, 2), S('q', 'q', [2.8, 5.4, .05], 4.4, 2)], play: ['q', 2.8, 5, 4600],
    d: function (g, v) {
      var f = v.s ? function (x) { return 2 + 1.15 * sin(1.5 * x) + .1 * x; } : function (x) { return x < 2.6 ? .9 + .22 * x : 2.5 + .35 * (x - 2.6); }, J = v.s ? [[v.p, v.q]] : [[v.p, 2.6 - 1e-7], [2.6, v.q]], I = [];
      J.forEach(function (k, i) { if (k[1] <= k[0] + 1e-9) return; var r = ext(f, k[0], k[1]), op = function (t) { return (t === 0 && i === 0 && !v.u) || (t === 1 && (i === J.length - 1 ? !v.u : true)); }; I.push([r.m, r.M, !op(r.xm), !op(r.xM)]); });
      g.axes('x', 'f(x)'); g.fn(f, -.5, v.s ? 5.6 : 2.5999, 'fn faint'); if (!v.s) g.fn(f, 2.6, 5.6, 'fn faint'); if (v.s) g.fn(f, v.p, v.q); else { g.fn(f, v.p, 2.5999); g.fn(f, 2.6, v.q); if (v.p < 2.59) g.dot(2.6, f(2.5999), 'hole', 4); g.dot(2.6, 2.5, 'pt', 4); }
      I.forEach(function (k) { g.box(0, k[0], v.q, k[1], 'band gold'); g.seg(0, k[0], 0, k[1], 'thick gold'); g.dot(0, k[0], k[2] ? 'pt gold' : 'hole gold', 4.5); g.dot(0, k[1], k[3] ? 'pt gold' : 'hole gold', 4.5); });
      g.seg(v.p, 0, v.q, 0, 'thick'); [v.p, v.q].forEach(function (x) { g.seg(x, 0, x, f(x), 'aux dash'); g.dot(x, 0, v.u ? 'pt' : 'hole', 4.5); g.dot(x, f(x), v.u ? 'pt' : 'hole', 4); }); g.t((v.p + v.q) / 2, 0, 'J', 'm', 0, 22, 'middle'); g.t(0, I[I.length - 1][1], 'f(J)', 'm gold', 12, -8);
      var T = I.map(function (k) { return iv(k[0], k[1], k[2], k[3]); }).join('\\cup'); g.say('$J=' + iv(v.p, v.q, v.u, v.u) + '$, $f(J)=' + T + '$. ' + (I.length > 1 ? 'Funkce není spojitá a obraz se rozpadl na dvě části, interval to není.' : !v.s ? 'Na této části intervalu je $f$ spojitá.' : 'Obrazem je zase interval. Jeho typ se přitom může lišit od typu $J$.'));
    } });

  scene('v-fomezena', { x: [-.25, 4.4], y: [-.8, 11], h: 380, c: [O('u', 1, [[1, '$\\langle a,b\\rangle$'], [0, '$(0,b\\rangle$']]), S('a', 'a', [.1, 2, .01], .6, 2, function (v) { return v.u; }), S('K', 'K', [1, 10, .1], 4, 1, function (v) { return !v.u; })], play: ['a', 2, .12, 5200],
    d: function (g, v) {
      var f = function (x) { return 1 / x; }, b = 3.8, K = v.u ? 1 / v.a : v.K; g.axes('x', ''); g.fn(f, .02, 4.4, 'fn faint'); g.t(b, 0, 'b', 'm', 0, 20, 'middle');
      if (v.u) { g.box(v.a, 0, b, K, 'band gold'); g.fn(f, v.a, b); g.hor(K, 'gd'); g.t(4.4, K, 'K', 'm gold', -3, -8, 'end'); g.dot(v.a, f(v.a), 'pt gold', 5); g.dot(b, f(b)); g.t(v.a, 0, 'a', 'm', 0, 20, 'middle'); g.say('$f(x)=\\frac1x$ je na $\\langle a,b\\rangle$ spojitá a platí $|f(x)|\\le K=\\frac1a=' + tx(K) + '$. Pro menší $a$ je $K$ větší, ale vždy konečné.'); }
      else { g.fn(f, .02, b); g.hor(K, 'aux'); g.t(4.4, K, 'K', 'm', -3, -8, 'end'); g.dot(b, f(b)); g.box(0, K, 1 / K, 11, 'band'); g.seg(1 / K, 0, 1 / K, K, 'aux dash'); g.say('$(0,b\\rangle$ není uzavřený interval. Pro $x\\lt\\frac1K=' + tx(1 / K) + '$ je $f(x)\\gt K$, ať zvolíme $K$ jakkoli: funkce je spojitá, a přesto neomezená.'); }
    } });

  scene('v-finverzni', { eq: 1, cx: 2.05, min: 4.3, y: [-.35, 4.35], h: 420, hs: 350, c: [O('f', 0, [[0, 'rostoucí'], [1, 'klesající'], [2, 'rostoucí se skokem']]), S('x', 'x', [.3, 3.7, .02], 2.4, 2)], play: ['x', .3, 3.4, 5200], grab: ['x', 'x'],
    d: function (g, v) {
      var f = [function (x) { return .4 + .235 * x * x; }, function (x) { return 2.2 - .11 * x * x; }, function (x) { return x < 2 ? .4 + .5 * x : 2.3 + .4 * (x - 2); }][v.f], x = v.x, y = f(x), i, q = [], q2 = [], N = 200; g.axes('', ''); g.fn(function (t) { return t; }, -.35, 4.35, 'aux dash');
      for (i = 0; i <= N; i++) { var t = .3 + 3.4 * i / N; if (v.f === 2 && t >= 2) q2.push([t, f(t)]); else q.push([t, f(t)]); } if (v.f === 2) q.push([2, 1.4]); [q, q2].forEach(function (r) { if (r.length) { g.poly(r, 'fn'); g.poly(r.map(function (p) { return [p[1], p[0]]; }), 'gd'); } }); if (v.f === 2) { g.dot(2, 1.4, 'hole', 4); g.dot(1.4, 2, 'hole gold', 4); g.dot(2, 2.3, 'pt', 4); g.dot(2.3, 2, 'pt gold', 4); }
      g.seg(x, y, y, x, 'aux dash'); g.dot(x, y, 'pt', 5.5); g.dot(y, x, 'pt gold', 5.5); g.t(3.7, f(3.7), 'f', 'm', 10, 4); g.t(f(3.7), 3.7, 'f^{−1}', 'm gold', v.f === 1 ? 12 : -8, v.f === 1 ? 0 : -8, v.f === 1 ? 'start' : 'end');
      g.say('$f(' + tx(x) + ')=' + tx(y) + '$, $f^{-1}(' + tx(y) + ')=' + tx(x) + '$. ' + ['Graf $f^{-1}$ je zrcadlový obraz podle přímky $y=x$. Roste stejně jako $f$ a nikde není přerušený.', 'Graf $f^{-1}$ je zrcadlový obraz podle přímky $y=x$. Klesá stejně jako $f$ a nikde není přerušený.', '$f$ není spojitá. $f(J)$ není interval a definiční obor $f^{-1}$ má mezeru mezi $1{,}40$ a $2{,}30$.'][v.f]);
    } });

  /* ==================== IV.4 ELEMENTÁRNÍ FUNKCE ==================== */
  scene('v-logaritmus', { x: [-.25, 6.6], y: [-2.3, 2.6], h: 390, c: [O('p', 3, [[3, '(L3)'], [4, '(L4)']]), S('x', 'x', [.3, 2.5, .05], 2.2, 2, function (v) { return v.p === 3; }), S('y', 'y', [.3, 2.5, .05], 1.7, 2, function (v) { return v.p === 3; }), S('c', 'c', [.4, 2, .05], 1.6, 2, function (v) { return v.p === 4; }), S('t', 'x', [.2, 3, .02], 2.2, 2, function (v) { return v.p === 4; })], play: ['y', .4, 2.4, 4600],
    d: function (g, v) {
      var L = Math.log; if (v.p === 3) { g.range([-.25, 6.6], [-2.3, 2.6]); g.axes('', 'log'); g.fn(L, .05, 6.6); var x = v.x, y = v.y, a = L(x), b = L(y); [[x, 'x'], [y, 'y']].forEach(function (q, i) { g.seg(q[0], 0, q[0], L(q[0]), i ? 'gd' : 'fn'); g.dot(q[0], L(q[0]), i ? 'pt gold' : 'pt', 4.5); g.t(q[0], 0, q[1], i ? 'm gold' : 'm', 0, L(q[0]) >= 0 ? 20 : -9, 'middle'); });
        g.seg(x * y, 0, x * y, a, 'thick'); var o = a * b < 0 ? .05 : 0; g.seg(x * y + o, a, x * y + o, a + b, 'thick gold'); g.dot(x * y, a + b, 'pt', 5.5); g.t(x * y, 0, 'xy', 'm', a * b < 0 ? 11 : 0, a + b >= 0 ? 20 : -9, a * b < 0 ? 'start' : 'middle'); g.say('$\\log x=' + tx(a) + '$, $\\log y=' + tx(b) + '$ a $\\log xy=' + tx(a + b) + '$. V bodě $xy$ navážeme obě výšky na sebe (zápornou směrem dolů) a skončíme právě na grafu.'); return; }
      var c = v.c, f = function (t) { return c * L(t); }, t = v.t, one = abs(t - 1) < 1e-9, ok = abs(c - 1) < 1e-9; g.range([-.15, 3.4], [-2.3, 2.6]); g.axes('x', ''); g.fn(L, .05, 3.4, 'fn faint'); g.fn(f, .05, 3.4, ok ? 'gd' : 'fn'); g.fn(function (x) { return x - 1; }, -.15, 3.4, 'aux dash'); g.dot(1, 0, 'pt', 5); g.t(1, 0, '1', 'n q', 6, 20); if (!one) { var k = f(t) / (t - 1); g.fn(function (x) { return k * (x - 1); }, -.15, 3.4, 'aux'); g.dot(t, f(t), ok ? 'pt gold' : 'pt', 5.5); }
      g.say((one ? '' : '$\\frac{c\\log x}{x-1}=' + tx(f(t) / (t - 1)) + '$. ') + 'Funkce $c\\log x$ splňuje pro každé $c\\gt0$ vlastnosti (L1) až (L3). Podíl jde pro $x\\to1$ k číslu $c$, takže (L4) vybere ' + (ok ? 'právě tuto jednu funkci, $c=1$.' : 'jen $c=1$. Zde je $c=' + tx(c) + '$.'));
    } });

  scene('v-sinus', { p: [{ eq: 1, cx: 0, min: 2.7, y: [-1.35, 1.35] }, { x: [-3.3, 3.3], y: [-1.35, 1.35] }], h: 360, hs: 220, c: [O('p', 4, [[2, '(S2)'], [4, '(S4)'], [5, '(S5)']]), S('s', 'x', [-3.1, 3.1, .02], .9, 2, function (v) { return v.p === 2; }), S('x', 'x', [.1, 1.5, .02], .66, 2, function (v) { return v.p === 4; }), S('y', 'y', [.1, 1.5, .02], .42, 2, function (v) { return v.p === 4; }), S('h', 'x', [.02, 2.8, .02], 1.2, 2, function (v) { return v.p === 5; })], play: ['y', .1, .42, 3000],
    d: function (g, v) {
      var P, H = PI / 2; g.panel(0); P = g.lim(); g.seg(P.x[0], 0, P.x[1], 0, 'ax'); g.seg(0, -1.3, 0, 1.3, 'ax'); g.circ(0, 0, 1, 'aux'); var arc = function (a, b, r, k) { var q = [], i; for (i = 0; i <= 80; i++) q.push([r * cos(a + (b - a) * i / 80), r * sin(a + (b - a) * i / 80)]); g.poly(q, k); };
      if (v.p === 2) { var s = v.s, inn = abs(s) <= H; arc(-H, H, 1, 'gd'); g.seg(0, 0, cos(s), sin(s), 'fn'); g.seg(cos(s), 0, cos(s), sin(s), inn ? 'gd' : 'aux'); g.dot(cos(s), sin(s), inn ? 'pt gold' : 'pt', 5.5); g.panel(1); g.range([-3.3, 3.3], [-1.35, 1.35]); g.box(-H, -1.35, H, 1.35, 'band gold'); g.axes('x', ''); g.fn(sin, -3.3, 3.3); g.fn(sin, -H, H, 'gd'); g.t(-H, 0, '−π/2', 'm q', -5, -8, 'end'); g.t(H, 0, 'π/2', 'm q', 5, 20); g.seg(s, 0, s, sin(s), inn ? 'gd' : 'aux'); g.dot(s, sin(s), inn ? 'pt gold' : 'pt', 5.5);
        g.say('$\\sin x=' + tx(sin(s)) + '$. ' + (inn ? 'Na $\\langle-\\frac\\pi2,\\frac\\pi2\\rangle$ sinus roste od $-1$ do $1$.' : 'Mimo $\\langle-\\frac\\pi2,\\frac\\pi2\\rangle$ výška bodu zase klesá.')); }
      if (v.p === 4) { var x = v.x, y = v.y, Q = [cos(y) * cos(x), cos(y) * sin(x)], R = [cos(x + y), sin(x + y)]; g.seg(0, 0, Q[0], Q[1], 'fn'); g.seg(Q[0], Q[1], R[0], R[1], 'fn'); g.seg(0, 0, R[0], R[1], 'aux'); arc(0, x, .26, 'aux'); arc(x, x + y, .36, 'aux'); g.t(.36 * cos(x / 2), .36 * sin(x / 2), 'x', 'm', 0, 5); g.t(.47 * cos(x + y / 2), .47 * sin(x + y / 2), 'y', 'm', 0, 5, 'middle'); g.seg(R[0], Q[1], Q[0], Q[1], 'aux dash'); g.seg(R[0], 0, R[0], Q[1], 'thick'); g.seg(R[0], Q[1], R[0], R[1], 'thick gold'); g.dot(R[0], R[1], 'pt gold', 5.5);
        g.panel(1); g.range([-.25, 3.4], [-.35, 1.3]); g.axes('', ''); g.fn(sin, -.25, 3.4); [[x, 'x'], [y, 'y']].forEach(function (q) { g.seg(q[0], 0, q[0], sin(q[0]), 'aux dash'); g.dot(q[0], sin(q[0]), 'pt', 4.5); if (abs(x - y) > .16 || q[1] === 'x') g.t(q[0], 0, q[1], 'm', 0, 20, 'middle'); }); var a = sin(x) * cos(y); g.seg(x + y, 0, x + y, a, 'thick'); g.seg(x + y, a, x + y, sin(x + y), 'thick gold'); g.dot(x + y, sin(x + y), 'pt gold', 5.5); g.t(x + y, 0, 'x+y', 'm gold', 0, 20, 'middle');
        g.say('$\\sin(x+y)=\\sin x\\sin(\\frac\\pi2-y)+\\sin(\\frac\\pi2-x)\\sin y=' + tx(a) + '+' + tx(cos(x) * sin(y)) + '=' + tx(sin(x + y)) + '$. Bílá a zlatá výška dávají dohromady výšku bodu.'); }
      if (v.p === 5) { var h = v.h; arc(0, h, 1, 'gd'); g.seg(0, 0, cos(h), sin(h), 'aux'); g.seg(cos(h), 0, cos(h), sin(h), 'fn'); g.dot(cos(h), sin(h), 'pt gold', 5); g.panel(1); g.range([-3.3, 3.3], [-.35, 1.3]); g.axes('x', ''); var q = function (x) { return sin(x) / x; }; g.fn(q, -3.3, -.001); g.fn(q, .001, 3.3); g.seg(-3.3, 1, 3.3, 1, 'gd dash'); g.dot(0, 1, 'hole gold', 5); g.dot(h, q(h), 'pt', 5.5);
        g.say('Délka oblouku (zlatě) je $x=' + tx(h) + '$, výška (bíle) $\\sin x=' + tx(sin(h), 3) + '$ a podíl $\\frac{\\sin x}x=' + tx(q(h), 3) + '$. Pro $x\\to0$ jde k $1$.'); }
    } });

  /* ==================== IV.5 DERIVACE ==================== */
  scene('v-ardiv', { x: [-2.4, 2.4], y: [-1.2, 6.2], h: 400, c: [O('o', 3, [[1, '(i) $f+g$'], [2, '(ii) $\\alpha f$'], [3, '(iii) $fg$'], [4, '(iv) $f/g$']]), S('a', 'a', [-2, 2, .02], .7, 2), S('k', '\\alpha', [-1.5, 2, .1], 1.5, 1, function (v) { return v.o === 2; })], play: ['a', -1.8, 1.2, 5200], grab: ['a', 'x'],
    d: function (g, v) {
      var f = function (x) { return 1.3 + .8 * sin(1.1 * x); }, df = function (x) { return .88 * cos(1.1 * x); }, h = function (x) { return 1.5 + .25 * x + .12 * x * x; }, dh = function (x) { return .25 + .24 * x; }, a = v.a, F = f(a), G = h(a), p = df(a), q = dh(a), o = v.o,
        r = [0, function (x) { return f(x) + h(x); }, function (x) { return v.k * f(x); }, function (x) { return f(x) * h(x); }, function (x) { return f(x) / h(x); }][o], k = [0, p + q, v.k * p, p * G + F * q, (p * G - F * q) / (G * G)][o]; g.range([-2.4, 2.4], [[0, 0], [-1.2, 5.6], [-3.4, 4.6], [-1.2, 6.2], [-.7, 3]][o]);
      var T = function (y, k, c) { g.fn(function (x) { return y + k * (x - a); }, a - .75, a + .75, c); }; g.axes('x', ''); g.seg(a, g.lim().y[0], a, Math.max(r(a), F, G, 0), 'aux dash'); g.t(a, 0, 'a', 'm', 8, 20); g.fn(f, -2.4, 2.4, 'fn faint'); T(F, p, 'fn'); g.dot(a, F, 'pt', 4.5); g.t(-2.4, f(-2.4), 'f', 'm', 4, -8); if (o !== 2) { g.fn(h, -2.4, 2.4, 'fn faint'); T(G, q, 'fn'); g.dot(a, G, 'pt', 4.5); g.t(-2.4, h(-2.4), 'g', 'm', 4, -8); }
      g.fn(r, -2.4, 2.4, 'gd thin'); T(r(a), k, 'gd'); g.dot(a, r(a), 'pt gold', 5.5); g.t(2.4, r(2.4), ['', 'f+g', 'αf', 'fg', 'f/g'][o], 'm gold', -4, o === 4 ? 22 : -10, 'end');
      var n = function (x) { return x < 0 ? '(' + tx(x) + ')' : tx(x); }; g.say((o === 2 ? '' : '$f\'(a)=' + tx(p) + '$, $g\'(a)=' + tx(q) + '$. ') + [0, '$(f+g)\'(a)=' + tx(p) + '+' + n(q) + '=' + tx(k) + '$.', '$(\\alpha f)\'(a)=' + tx(v.k, 1) + '\\cdot' + n(p) + '=' + tx(k) + '$.', '$(fg)\'(a)=' + tx(p) + '\\cdot' + n(G) + '+' + tx(F) + '\\cdot' + n(q) + '=' + tx(k) + '$. Není to součin derivací, ten je $' + tx(p * q) + '$.', '$\\left(\\frac fg\\right)\'(a)=\\frac{' + tx(p) + '\\cdot' + n(G) + '-' + tx(F) + '\\cdot' + n(q) + '}{' + tx(G) + '^2}=' + tx(k) + '$.'][o]);
    } });

  scene('v-dersloz', { x: [-.1, 4.3], y: [0, 3], h: 340, hs: 300, c: [S('x', 'x_0', [.4, 2.8, .02], 1.6, 2), S('h', 'h', [.04, .7, .02], .5, 2)], play: ['h', .7, .06, 5000],
    d: function (g, v) {
      var G = function (x) { return .4 + .3 * x * x; }, F = function (y) { return 2.1 + 1.85 * sin(1.1 * y - 1.4); }, x = v.x, h = v.h, y = G(x), Y = [2.6, 1.5, .4], i, j, dg = (G(x + h) - y) / h, df = (F(G(x + h)) - F(y)) / (G(x + h) - y), k = .6 * x, m = 1.85 * 1.1 * cos(1.1 * y - 1.4);
      Y.forEach(function (t, i) { g.seg(-.1, t, 4.3, t, 'ax'); g.t(4.3, t, ['x', 'y=g(x)', 'z=f(y)'][i], 'm q', -2, -9, 'end'); }); for (j = 0; j <= 6; j++) { var a = x + h * j / 6, b = G(a), c = F(b), e = j % 6 ? 'aux thin' : 'aux'; g.seg(a, Y[0], b, Y[1], e); g.seg(b, Y[1], c, Y[2], e); }
      g.seg(x, Y[0], x + h, Y[0], 'thick'); g.seg(y, Y[1], G(x + h), Y[1], 'thick'); g.seg(F(y), Y[2], F(G(x + h)), Y[2], 'thick gold'); g.dot(x, Y[0], 'pt', 5); g.dot(y, Y[1], 'pt', 5); g.dot(F(y), Y[2], 'pt gold', 5.5); g.t(x, Y[0], 'x_0', 'm', 0, -12, 'middle'); g.t(y, Y[1], 'y_0', 'm', y < x ? -12 : 12, -9, y < x ? 'end' : 'start'); g.t(F(y), Y[2], 'f(y_0)', 'm gold', 0, 25, 'middle');
      g.say('Funkce $g$ změní délku úsečky $h$ na ' + cz(dg, 3) + 'násobek a $f$ potom na ' + cz(df, 3) + 'násobek, dohromady na ' + cz(dg * df, 3) + 'násobek. Pro $h\\to0$: $g\'(x_0)=' + tx(k) + '$, $f\'(y_0)=' + tx(m) + '$ a součin je $' + tx(k * m) + '$.');
    } });

  scene('v-derinv', { eq: 1, cx: 2, min: 4.3, y: [-.3, 4.3], h: 420, hs: 350, c: [S('x', 'x_0', [.5, 3.5, .02], 3.2, 2)], play: ['x', .5, 3.2, 6000], grab: ['x', 'x'],
    d: function (g, v) {
      var f = function (x) { return 2 + .2 * (x - 2) + .33 * Math.pow(x - 2, 3); }, d = function (x) { return .2 + .99 * (x - 2) * (x - 2); }, x = v.x, y = f(x), k = d(x), q = [], i, w = .8 / Math.sqrt(1 + k * k); for (i = 0; i <= 200; i++) { var t = .3 + 3.4 * i / 200; q.push([t, f(t)]); }
      g.axes('', ''); g.fn(function (t) { return t; }, -.3, 4.3, 'aux dash'); g.poly(q, 'fn faint'); g.poly(q.map(function (p) { return [p[1], p[0]]; }), 'gd thin'); g.seg(x, y, y, x, 'aux dash'); g.poly([[x - w, y - k * w], [x + w, y + k * w]], 'fn'); g.poly([[y - k * w, x - w], [y + k * w, x + w]], 'gd'); g.dot(x, y, 'pt', 5.5); g.dot(y, x, 'pt gold', 5.5); g.t(3.7, f(3.7), 'f', 'm', 10, 4); g.t(f(3.7), 3.7, 'f^{−1}', 'm gold', 10, 18);
      g.say('$f\'(x_0)=' + tx(k) + '$ a $(f^{-1})\'(y_0)=\\frac1{' + tx(k) + '}=' + tx(1 / k) + '$. Překlopením podle přímky $y=x$ se směrnice tečny změní na převrácenou hodnotu.');
    } });

  /* ==================== IV.6 HLUBŠÍ VĚTY O DERIVACI ==================== */
  scene('v-jednostr', { x: [-.7, 2.4], y: [-1.1, 3], h: 390, c: [O('f', 0, [[0, 'vlastní limita $f\'$'], [1, 'limita $f\'$ je $+\\infty$'], [2, 'limita $f\'$ neexistuje'], [3, '$f$ není v $a$ spojitá zprava']]), S('x', 'x', [.02, 2.2, .02], 1.6, 2)], play: ['x', 2.1, .04, 5600], grab: ['x', 'x'],
    d: function (g, v) {
      var f = [function (x) { return .6 + .8 * x + .35 * sin(2 * x) - .1 * x * x; }, function (x) { return .3 + 1.3 * Math.sqrt(x); }, function (x) { return .6 + (x ? x * x * sin(1 / x) : 0); }, function (x) { return 1.1 + .7 * x - .12 * x * x; }][v.f], d = [function (x) { return .8 + .7 * cos(2 * x) - .2 * x; }, function (x) { return .65 / Math.sqrt(x); }, function (x) { return 2 * x * sin(1 / x) - cos(1 / x); }, function (x) { return .7 - .24 * x; }][v.f], f0 = v.f === 3 ? .1 : f(0), x = v.x, y = f(x), k = d(x), s = (y - f0) / x, w = .75 / Math.sqrt(1 + k * k);
      g.axes('x', ''); g.fn(f, .00001, 2.4, 'fn', v.f === 2 ? 4000 : 1200); g.fn(function (t) { return f0 + s * t; }, 0, 2.4, 'aux'); g.poly([[x - w, y - k * w], [x + w, y + k * w]], 'gd'); if (v.f === 3) g.dot(0, 1.1, 'hole', 4.5); g.dot(0, f0, 'pt', 5); g.dot(x, y, 'pt gold', 5.5); g.t(0, 0, 'a', 'm', -9, 20, 'end');
      g.say('Směrnice tečny (zlatě) $f\'(x)=' + tx(k) + '$, směrnice sečny z bodu $a$ (šedě) $' + tx(s) + '$. ' + ['Pro $x\\to a+$ jdou obě k číslu $1{,}50=f\'_+(a)$.', 'Pro $x\\to a+$ jdou obě k $+\\infty$, a proto $f\'_+(a)=+\\infty$.', 'Směrnice tečny osciluje mezi $-1$ a $1$ a limitu nemá, věta nic neříká. Sečny jdou k nule, takže $f\'_+(a)=0$ přesto existuje.', 'Tečny jdou k $0{,}70$, ale sečny k $+\\infty$. Bez spojitosti zprava rovnost neplatí.'][v.f]);
    } });

  /* ==================== IV.7 KONVEXNÍ A KONKÁVNÍ FUNKCE ==================== */
  scene('v-lemma', { x: [-2.6, 2.6], y: [-1, 4], h: 390, c: [O('f', 0, [[0, 'konvexní $f$'], [1, '$f$, která konvexní není']]), S('a', 'x_1', [-2.4, -.6, .05], -1.9, 2), S('b', 'x_2', [-.5, .9, .05], .1, 2), S('c', 'x_3', [1, 2.4, .05], 1.9, 2)], play: ['b', -.5, .9, 4600],
    d: function (g, v) {
      var f = v.f ? function (x) { return 1.6 + .9 * sin(1.8 * x) + .1 * x; } : function (x) { return .1 + .42 * x * x + .14 * Math.exp(x) - .1 * x; }, x = [v.a, v.b, v.c], y = x.map(f), k = (y[1] - y[0]) / (x[1] - x[0]), m = (y[2] - y[1]) / (x[2] - x[1]), ok = k <= m + 1e-12; g.axes('x', 'f(x)'); g.fn(f, -2.6, 2.6);
      g.fn(function (t) { return y[0] + k * (t - x[0]); }, x[0] - .5, x[1] + .7, ok ? 'gd thin' : 'aux thin'); g.fn(function (t) { return y[1] + m * (t - x[1]); }, x[1] - .7, x[2] + .5, ok ? 'gd thin' : 'aux thin'); g.seg(x[0], y[0], x[1], y[1], ok ? 'gd' : 'aux'); g.seg(x[1], y[1], x[2], y[2], ok ? 'gd' : 'aux'); x.forEach(function (t, i) { g.seg(t, 0, t, y[i], 'aux dash'); g.dot(t, y[i], ok ? 'pt gold' : 'pt', 5); g.t(t, 0, 'x_' + (i + 1), 'm', 0, 20, 'middle'); });
      g.say('$' + tx(k) + (ok ? '\\le ' : '\\gt ') + tx(m) + '$. ' + (v.f ? (ok ? 'Pro tuto trojici nerovnost platí, existuje ale trojice, pro kterou neplatí, a $f$ tedy konvexní není.' : 'Pro tuto trojici nerovnost neplatí, a proto $f$ konvexní není.') : 'Směrnice sečen zleva doprava neklesají, ať zvolíme trojici bodů jakkoli.'));
    } });

  scene('v-inflexe', { x: [-2.2, 2.2], y: [-2.6, 2.8], h: 390, c: [O('f', 0, [[0, '$f(x)=\\frac{x^3}2-\\frac x2$'], [1, '$f(x)=\\frac{x^4}4$'], [2, '$f(x)=\\frac{x|x|}2$']]), S('a', 'a', [-1.5, 1.5, .05], .8, 2)], play: ['a', -1.4, 0, 5200], grab: ['a', 'x'],
    d: function (g, v) {
      var i = v.f, f = [function (x) { return x * x * x / 2 - x / 2; }, function (x) { return x * x * x * x / 4; }, function (x) { return x * abs(x) / 2; }][i], d = [function (x) { return 1.5 * x * x - .5; }, function (x) { return x * x * x; }, function (x) { return abs(x); }][i], a = abs(v.a) < 1e-9 ? 0 : v.a, k = d(a), T = function (x) { return f(a) + k * (x - a); }, s = [3 * a, 3 * a * a, a ? (a > 0 ? 1 : -1) : NaN][i], inf = a === 0 && i !== 1;
      g.axes('x', ''); var E = 1e-9, seg = [], cur = null, j, N = 1600; for (j = 0; j <= N; j++) { var x = -2.2 + 4.4 * j / N, e = f(x) - T(x), z = e > E ? 1 : e < -E ? -1 : cur ? cur.z : 0; if (!cur || cur.z !== z) { if (cur) cur.q.push([x, f(x)]); cur = { z: z, q: [] }; seg.push(cur); } cur.q.push([x, f(x)]); } seg.forEach(function (q) { g.poly(q.q, q.z > 0 ? 'gd' : 'fn'); });
      g.fn(T, a - 1.5, a + 1.5, 'aux'); g.dot(a, f(a), inf ? 'pt gold' : 'pt', 6); g.t(a, f(a), 'T_a', 'm q', 26, k > .6 ? 30 : 24);
      g.say('Zlatě je část grafu nad tečnou $T_a$, bíle pod ní. ' + (isNaN(s) ? '$f\'\'(0)$ neexistuje' : '$f\'\'(a)=' + tx(s) + '$') + '. ' + (inf ? 'Graf přechází z jedné strany tečny na druhou, $a=0$ je inflexní bod.' : a === 0 ? 'Graf zůstává nad tečnou, inflexní bod v nule není. Podmínka je nutná, ne postačující.' : '$f\'\'(a)\\neq0$, a proto $a$ inflexním bodem není: v okolí $a$ leží graf po jedné straně tečny.'));
    } });

  scene('v-inflexe2', { stack: true, p: [{ x: [-2.6, 2.6], y: [-2.4, 2.4] }, { x: [-2.6, 2.6], y: [-3, 3] }], h: 520, hs: 440, c: [S('z', 'z', [-1.2, 1.2, .05], .3, 2), S('x', 'x', [-2.5, 2.5, .05], -1.4, 2)], play: ['x', -2.4, 2.3, 6000], grab: ['x', 'x'],
    d: function (g, v) {
      var z = v.z, x = v.x, f = function (t) { return .75 * (t - z) - .16 * Math.pow(t - z, 3); }, T = function (t) { return .75 * (t - z); }, d = function (t) { return -.96 * (t - z); }, e = f(x) - T(x), eq = abs(x - z) < 1e-9, up = e > 0, c = up ? 'gd' : 'fn';
      g.panel(0); g.box(-2.6, -2.4, z, 2.4, 'band gold'); g.axes('x', 'f(x)'); g.fn(T, -2.6, 2.6, 'aux dash'); g.fn(f, -2.6, z, 'gd'); g.fn(f, z, 2.6); g.seg(x, T(x), x, f(x), c); g.dot(z, 0, 'pt gold', 6); g.t(z, 0, 'z', 'm gold', 8, 20); if (!eq) g.dot(x, f(x), up ? 'pt gold' : 'pt', 5); g.t(2.6, T(2.6), 'T_z', 'm q', -4, 26, 'end');
      g.panel(1); g.box(-2.6, -3, z, 3, 'band gold'); g.axes('x', 'f″(x)'); g.fn(d, -2.6, z, 'gd'); g.fn(d, z, 2.6); g.dot(z, 0, 'pt gold', 5); if (!eq) { g.seg(x, 0, x, d(x), c); g.dot(x, d(x), up ? 'pt gold' : 'pt', 5); }
      g.say(eq ? 'V bodě $z$ přechází graf z jedné strany tečny $T_z$ na druhou: $z$ je inflexní bod.' : '$f\'\'(x)=' + tx(d(x)) + (up ? '\\gt0$, bod $[x,f(x)]$ leží nad tečnou $T_z$.' : '\\lt0$, bod $[x,f(x)]$ leží pod tečnou $T_z$.') + ' V $z$ se strana mění, $z$ je inflexní bod.');
    } });

  /* ==================== IV.8 PRŮBĚH FUNKCE ==================== */
  scene('v-asymptota', { x: [0, 10], y: [0, 10], h: 400, c: [O('f', 0, [[0, '$\\frac x2+2+\\frac{3\\sin x}{x}$'], [1, '$\\sqrt{x^2+4x}$'], [2, '$\\frac x2+\\log x$'], [3, '$\\frac{4x}{x+2}$']]), S('x', 'x', [1, 60, .5], 8, 1)], play: ['x', 2, 55, 7000],
    d: function (g, v) {
      var i = v.f, f = [function (x) { return x / 2 + 2 + 3 * sin(x) / x; }, function (x) { return Math.sqrt(x * x + 4 * x); }, function (x) { return x / 2 + Math.log(x); }, function (x) { return 4 * x / (x + 2); }][i], k = [.5, 1, .5, 0][i], q = [2, 2, NaN, 4][i], x = v.x, X = Math.max(10, x * 1.15), Y = Math.max(i === 3 ? 6 : 7, f(X) * 1.12), y = f(x);
      g.range([-.03 * X, X], [-.09 * Y, Y]); g.axes('x', 'f(x)'); g.fn(f, i === 2 ? .3 : .02, X); if (!isNaN(q)) { g.fn(function (t) { return k * t + q; }, -.03 * X, X, 'gd'); g.seg(x, y, x, k * x + q, 'gd dash'); g.t(X * .62, k * X * .62 + q, 'y = kx + q', 'm gold', -10, -12, 'end'); } else { g.fn(function (t) { return k * t; }, 0, X, 'aux dash'); g.seg(x, k * x, x, y, 'aux'); g.t(X * .8, k * X * .8, 'y = kx', 'm q', 8, 22); } g.dot(x, y, 'pt', 5.5); g.t(x, 0, 'x', 'm', 0, 20, 'middle');
      g.say('$\\frac{f(x)}x=' + tx(y / x, 3) + '\\to k=' + tx(k, 1) + '$, $f(x)-kx=' + tx(y - k * x, 3) + (isNaN(q) ? '\\to+\\infty$. Číslo $k$ existuje, ale $q$ ne: asymptotu v $+\\infty$ funkce nemá.' : '\\to q=' + tx(q, 0) + '$. Vzdálenost grafu od přímky jde k nule.'));
    } });

  /* ==================== NEČÍSLOVANÉ VĚTY Z POZNÁMEK ==================== */
  scene('v-cauchyner', { p: [{ eq: 1, cx: 0, min: 4.6, y: [-2.3, 2.3] }, { x: [0, 3], y: [0, 16.6] }], h: 360, hs: 250, v0: { ax: 1.7, ay: .6, bx: .5, by: 1.5, t: null, w: 'b' }, play: ['t', 0, 1, 7000, .004],
    drag: function (x, y, v, i, first) { if (i) return; v.t = null; x = Math.max(-1.9, Math.min(1.9, Math.round(x * 20) / 20)); y = Math.max(-1.9, Math.min(1.9, Math.round(y * 20) / 20)); if (first) v.w = Math.pow(x - v.ax, 2) + Math.pow(y - v.ay, 2) < Math.pow(x - v.bx, 2) + Math.pow(y - v.by, 2) ? 'a' : 'b'; v[v.w + 'x'] = x; v[v.w + 'y'] = y; },
    d: function (g, v) {
      if (v.t !== null) { v.bx = 1.6 * cos(2 * PI * v.t + 1.25); v.by = 1.6 * sin(2 * PI * v.t + 1.25); }
      var s = v.ax * v.bx + v.ay * v.by, A = v.ax * v.ax + v.ay * v.ay, B = v.bx * v.bx + v.by * v.by, L = s * s, R = A * B, eq = R - L < 5e-3, P, m = Math.max(1, R) * 1.18;
      g.panel(0); P = g.lim(); g.seg(P.x[0], 0, P.x[1], 0, 'ax'); g.seg(0, -2.3, 0, 2.3, 'ax'); if (eq && A) { var k = 3 / Math.sqrt(A); g.poly([[-k * v.ax, -k * v.ay], [k * v.ax, k * v.ay]], 'gd dash'); }
      g.seg(0, 0, v.ax, v.ay, 'fn'); g.seg(0, 0, v.bx, v.by, 'fn'); g.dot(v.ax, v.ay, 'pt', 5.5); g.dot(v.bx, v.by, 'pt', 5.5); g.t(v.ax, v.ay, '[a_1, a_2]', 'm', g.small() ? 0 : v.ax < 0 ? -9 : 9, v.ay < 0 ? 24 : -12, g.small() ? 'middle' : v.ax < 0 ? 'end' : 'start'); g.t(v.bx, v.by, '[b_1, b_2]', 'm', g.small() ? 0 : v.bx < 0 ? -9 : 9, v.by < 0 ? 24 : -12, g.small() ? 'middle' : v.bx < 0 ? 'end' : 'start');
      g.panel(1); g.range([0, 3], [0, m]); g.seg(0, 0, 3, 0, 'ax'); g.box(.55, 0, 1.15, L, 'bar'); g.box(1.85, 0, 2.45, R, 'bar gold'); g.t(.85, L, cz(L), 'n', 0, -8, 'middle'); g.t(2.15, R, cz(R), 'n gold', 0, -8, 'middle'); g.t(.85, 0, g.small() ? 'levá' : 'levá strana', 'n', 0, 20, 'middle'); g.t(2.15, 0, g.small() ? 'pravá' : 'pravá strana', 'n gold', 0, 20, 'middle');
      g.say('Pro $n=2$: $(a_1b_1+a_2b_2)^2=' + tx(L) + '$, $(a_1^2+a_2^2)(b_1^2+b_2^2)=' + tx(R) + '$. ' + (eq ? 'Oba body leží na jedné přímce s počátkem a nastala rovnost.' : 'Rovnost nastane, když oba body leží na jedné přímce s počátkem. Body lze táhnout.'));
    } });

  scene('v-slozint', { p: [{ x: [-.35, 4.4], y: [-.35, 3.6] }, { x: [-.35, 3.4], y: [-.35, 3.6] }], h: 380, c: [O('f', 1, [[1, '$f$ spojitá na $J$'], [0, '$f$ se skokem']]), S('x', 'x', [.3, 4, .02], 1.2, 2)], play: ['x', .3, 3.9, 6500], grab: ['x', 'x', 0],
    d: function (g, v) {
      var G = function (x) { return 1.6 + 1.1 * sin(1.35 * x - .5); }, F = v.f ? function (y) { return .7 + .75 * Math.pow(y - 1.2, 2) + .25 * y; } : function (y) { return y < 2 ? .5 + .45 * y : 2.2 + .5 * (y - 2); }, H = function (x) { return F(G(x)); }, a = .3, b = 4, r = ext(G, a, b), x = v.x, y = G(x), z = F(y), J = roots(function (t) { return G(t) - 2; }, a, b), q = [a].concat(v.f ? [] : J, [b]), i;
      g.panel(0); g.axes('x', ''); g.fn(G, a, b); for (i = 0; i + 1 < q.length; i++) g.fn(H, q[i] + (i ? 1e-6 : 0), q[i + 1] - (i + 2 < q.length ? 1e-6 : 0), 'gd'); if (!v.f) J.forEach(function (t) { g.dot(t, .5 + .9, 'hole gold', 4); g.dot(t, 2.2, 'pt gold', 4); g.seg(t, 0, t, 2.2, 'aux dash'); });
      g.seg(a, 0, b, 0, 'thick'); g.dot(a, 0, 'pt', 4); g.dot(b, 0, 'pt', 4); g.t(b, 0, 'I', 'm', 0, 21, 'middle'); g.t(b, G(b), 'g', 'm', 9, 4); g.t(b, H(b), 'f∘g', 'm gold', 6, abs(H(b) - G(b)) < .4 ? -14 : 4); g.seg(x, 0, x, Math.max(y, z), 'aux'); g.dot(x, y, 'pt', 5); g.dot(x, z, 'pt gold', 5.5);
      g.panel(1); g.axes('y', 'f(y)'); if (v.f) g.fn(F, r.m, r.M); else { g.fn(F, r.m, 1.99999); g.fn(F, 2, r.M); g.dot(2, 1.4, 'hole', 4); g.dot(2, 2.2, 'pt', 4); } g.seg(r.m, 0, r.M, 0, 'thick'); g.dot(r.m, 0, 'pt', 4); g.dot(r.M, 0, 'pt', 4); g.t(r.M, 0, 'J', 'm', 0, 21, 'middle'); g.seg(y, 0, y, z, 'aux'); g.dot(y, 0, 'pt', 5); g.dot(y, z, 'pt gold', 5.5);
      g.say('$g(x)=' + tx(y) + '$, $f(g(x))=' + tx(z) + '$. ' + (v.f ? 'Malá změna $x$ změní málo $g(x)$, a proto i $f(g(x))$. Zlatý graf nemá na $I$ žádný skok.' : '$f$ má skok v bodě $y=2$. Složená funkce proto skočí všude, kde $g$ projde hodnotou $2$.'));
    } });

  scene('v-lemmaokoli', { x: [-.4, 5.4], y: [-.5, 4.4], h: 380, c: [O('s', 1, [[1, '$f$ spojitá v $a$'], [0, '$f$ není spojitá v $a$']]), S('a', 'a', [.8, 4.4, .05], 3.4, 2, function (v) { return v.s; }), S('C', 'C', [.8, 4, .05], 2.4, 2)], play: ['C', 4, 2.1, 4200], grab: ['C', 'y'],
    d: function (g, v) {
      var h = function (x) { return 1.9 + 1.1 * sin(1.3 * x - .6) + .12 * x; }, a = v.s ? v.a : 2.6, f = v.s ? h : function (x) { return abs(x - a) < 1e-9 ? 1.1 : h(x); }, ok = f(a) < v.C - 1e-9, D = 0, i, lo = 0, hi = 5; if (ok) for (i = 1; i <= 4000; i++) { var t = 5 * i / 4000, L = a - t >= lo ? f(a - t) : -9, R = a + t <= hi ? f(a + t) : -9; if (L >= v.C || R >= v.C) break; D = t; }
      var l = Math.max(lo, a - D), r = Math.min(hi, a + D); g.axes('x', 'f(x)'); if (D > .003) g.box(l, -.5, r, v.C, 'band gold'); g.hor(v.C, 'aux'); g.t(5.4, v.C, 'C', 'm', -3, -8, 'end'); g.fn(h, lo, hi); if (D > .003) { g.fn(h, l, r, 'gd'); if (a - D > lo) g.t(a - D, 0, 'a−δ', 'm q', -5, 20, 'end'); if (a + D < hi) g.t(a + D, 0, 'a+δ', 'm q', 5, 20); }
      if (!v.s) g.dot(a, h(a), 'hole', 4.5); g.seg(a, 0, a, f(a), 'aux dash'); g.dot(a, f(a), ok ? 'pt gold' : 'pt', 5.5); g.t(a, 0, 'a', 'm', 0, 20, 'middle');
      g.say(!ok ? '$f(a)=' + tx(f(a)) + '$ není menší než $C$, lemma nic neříká.' : D > .003 ? '$f(a)=' + tx(f(a)) + '\\lt C$ a nerovnost $f(x)\\lt C$ platí i na celém okolí bodu $a$, ' + (D > 4.99 ? 'zde dokonce na celém definičním oboru.' : 'zde s $\\delta=' + tx(D) + '$.') + (v.s ? '' : ' Bez spojitosti to ale zaručeno není, zkus menší $C$.') : '$f(a)=' + tx(f(a)) + '\\lt C$, ale v bodech blízkých $a$ je $f(x)\\ge C$. Bez spojitosti takové $\\delta$ existovat nemusí.');
    } });

  scene('v-heinespoj', { x: [-.4, 5.4], y: [-.5, 4.2], h: 390, c: [O('s', 1, [[1, '$f$ spojitá v $c$'], [0, '$f$ není spojitá v $c$']]), O('q', 1, [[0, '$x_n\\to c$ zleva'], [1, '$x_n\\to c$ zprava'], [2, 'střídavě z obou stran']]), S('n', 'n', [1, 40, 1], 40, 0)], play: ['n', 1, 40, 6000],
    d: function (g, v) {
      var c = 2.5, f = v.s ? function (x) { return 1.2 + .3 * x + .7 * sin(1.2 * x); } : function (x) { return x <= c ? .9 + .3 * x : 2.6 + .28 * (x - c); }, X = function (n) { return c + 2.1 / n * (v.q === 0 ? -1 : v.q === 1 ? 1 : n % 2 ? 1 : -1); }, fc = f(c), n;
      g.axes('x', 'f(x)'); g.hor(fc, v.s || v.q === 0 ? 'gd' : 'aux'); g.t(5.4, fc, 'f(c)', v.s || v.q === 0 ? 'm gold' : 'm', -3, 20, 'end'); if (v.s) g.fn(f, 0, 5); else { g.fn(f, 0, c); g.fn(f, c + 1e-6, 5); g.dot(c, 2.6, 'hole', 4.5); }
      for (n = 1; n <= v.n; n++) { g.dot(X(n), 0, 'pt q', 3); g.dot(X(n), f(X(n)), 'pt gold', 4); } g.seg(X(v.n), 0, X(v.n), f(X(v.n)), 'aux'); g.seg(c, 0, c, fc, 'aux dash'); g.dot(c, fc, 'pt', 5.5); g.t(c, 0, 'c', 'm', 0, 22, 'middle');
      g.say('$x_{' + v.n + '}=' + tx(X(v.n)) + '$, $f(x_{' + v.n + '})=' + tx(f(X(v.n))) + '$, $f(c)=' + tx(fc) + '$. ' + (v.s ? 'Ať jde $x_n$ k $c$ jakkoli, hodnoty $f(x_n)$ jdou k $f(c)$.' : v.q === 0 ? 'Pro tuto posloupnost $f(x_n)\\to f(c)$. Musí to ale platit pro každou posloupnost, zkus přijít zprava.' : v.q === 1 ? 'Zde $f(x_n)\\to2{,}60\\neq f(c)$. Stačí jedna taková posloupnost a $f$ v $c$ spojitá není.' : 'Hodnoty $f(x_n)$ se střídají u $2{,}60$ a u $f(c)$ a limitu nemají, $f$ v $c$ spojitá není.'));
    } });

  /* definice jsou v assets/definice.js a používají stejný kreslicí základ */
  window.VT = { scene: scene, S: S, O: O, tx: tx, cz: cz, plur: plur, iv: iv, near: near, ext: ext, roots: roots, okoli: okoli };
})();
