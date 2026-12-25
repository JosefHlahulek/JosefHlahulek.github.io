/* Grafiky na úvodní stránce: svazek cest (výzkum), oblouky (klub), kalendář cvičení (výuka). Vše je SVG počítané na míru šířce. */
(function () {
  var S = window.SIM, $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function f1(x) { return x.toFixed(1); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  window.FIG = {};

  /* ================= VÝZKUM ================= */
  (function () {
    var box = $('paths'); if (!box) return;
    var T = 120, N = 2000, HZ = [5, 15, 30, 60, 90, 120], BIN = 5;
    var om = 0.75, al = 0.10, be = 0.87, i, t;
    var at = HZ.map(function () { return new Float32Array(N); }), keep = [];
    for (i = 0; i < N; i++) {
      var v = 25, x = 0, tr = i < 260 ? new Float32Array(T + 1) : null;
      for (t = 1; t <= T; t++) { var e = Math.sqrt(v) * S.shock(); v = Math.min(400, om + al * e * e + be * v); x += e; if (tr) tr[t] = x; var k = HZ.indexOf(t); if (k >= 0) at[k][i] = x; }
      if (tr) keep.push(tr);
    }
    function entropy(a) { var c = {}, h = 0, j; for (j = 0; j < N; j++) { var b = Math.round(a[j] / BIN); c[b] = (c[b] || 0) + 1; } for (b in c) { var p = c[b] / N; h -= p * Math.log2(p); } return h; }
    var bits = at.map(entropy);
    var fin = Array.prototype.slice.call(at[5]).sort(function (a, b) { return a - b; }), lo = fin[Math.floor(N * .03)], hi = fin[Math.floor(N * .97)];
    var ok = keep.filter(function (p) { var m = Math.max.apply(null, p), n = Math.min.apply(null, p); return m < hi * 1.05 && n > lo * 1.05; });
    /* skutečná cesta: jedna ze simulovaných, která neskončí u nuly, aby byla v grafu čitelná */
    var real = ok.slice().sort(function (a, b) { return Math.abs(a[T] - hi * .62) - Math.abs(b[T] - hi * .62); })[0];
    ok = ok.filter(function (p) { return p !== real; }).slice(0, 46);

    function smooth(p, every, X, Y) {                    // uzly = průměr okolí, mezi nimi Catmullova–Romova křivka
      var P = [], j, k;
      for (j = 0; j <= T; j += every) { var s = 0, n = 0, r = Math.min(j, T - j, every / 2 | 0); for (k = j - r; k <= j + r; k++) { s += p[k]; n++; } P.push([X(j), Y(s / n)]); }
      var d = 'M' + f1(P[0][0]) + ' ' + f1(P[0][1]);
      for (j = 0; j < P.length - 1; j++) { var a = P[j - 1] || P[j], b = P[j], c = P[j + 1], e = P[j + 2] || c; d += 'C' + f1(b[0] + (c[0] - a[0]) / 6) + ' ' + f1(b[1] + (c[1] - a[1]) / 6) + ' ' + f1(c[0] - (e[0] - b[0]) / 6) + ' ' + f1(c[1] - (e[1] - b[1]) / 6) + ' ' + f1(c[0]) + ' ' + f1(c[1]); }
      return d;
    }
    var pins = [], path, len, W;
    function build() {
      W = box.clientWidth; var nar = W < 640, H = nar ? 430 : Math.round(Math.min(640, W * .5)), l = nar ? 8 : 58, r = nar ? 14 : 30, base = H - 58, top = 58;
      function X(t) { return l + (W - l - r) * t / T; }
      function Y(v) { return top + (base - 40 - top) * (hi * 1.08 - v) / ((hi - lo) * 1.08); }
      var g = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs><clipPath id="sw"><rect id="swr" x="0" y="0" width="' + W + '" height="' + H + '"/></clipPath></defs>';
      for (var q = -150; q <= 150; q += 50) if (q > lo * 1.02 && q < hi * 1.04) { g += '<line class="gr" x1="' + l + '" x2="' + (W - r) + '" y1="' + f1(Y(q)) + '" y2="' + f1(Y(q)) + '"/>'; if (!nar) g += '<text x="' + (l - 14) + '" y="' + f1(Y(q) + 4) + '" text-anchor="end">' + (q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q) + (q ? '' : ' bp') + '</text>'; }
      g += '<g clip-path="url(#sw)">'; ok.slice(0, nar ? 24 : 46).forEach(function (p) { g += '<path class="s" d="' + smooth(p, 10, X, Y) + '"/>'; }); g += '</g>';
      g += '<path class="ax" d="M' + l + ' ' + base + 'H' + (W - r) + '"/>';
      for (t = 0; t <= T; t += 10) g += '<path class="ax" d="M' + f1(X(t)) + ' ' + base + 'v' + (t % 30 ? -6 : -11) + '"/>';
      var d = smooth(real, 5, X, Y);
      g += '<g id="pins"></g><path class="real" d="' + d + '"/><circle id="tip" r="5.5" fill="#f2d544"/></svg>';
      box.innerHTML = g; path = box.querySelector('.real'); len = path.getTotalLength(); path.style.strokeDasharray = len + ' ' + len;
      function yAt(x) { var a = 0, b = len, m, p; for (var k = 0; k < 24; k++) { m = (a + b) / 2; p = path.getPointAtLength(m); if (p.x < x) a = m; else b = m; } return [path.getPointAtLength(a).y, a / len]; }
      var gp = $('pins'); pins = [];
      HZ.forEach(function (hz, k) {
        if (nar && (k === 0 || k === 1 || k === 4)) return;
        var x = X(hz), y = yAt(x), up = y[0] - 30, end = hz === T, an = end ? 'end' : 'middle', dx = end ? 8 : 0;
        gp.insertAdjacentHTML('beforeend', '<g class="pin"><line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + f1(y[0]) + '" y2="' + base + '"/><line style="stroke-dasharray:none" x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + f1(y[0]) + '" y2="' + f1(up + 7) + '"/><circle class="r" cx="' + f1(x) + '" cy="' + f1(up) + '" r="7"/><text class="v" text-anchor="' + an + '" x="' + f1(x + dx) + '" y="' + f1(up - 20) + '">' + bits[k].toFixed(1) + ' bits</text><text class="t" text-anchor="' + an + '" x="' + f1(x + dx) + '" y="' + (base + 28) + '">' + hz + ' min</text></g>');
        pins.push([y[1], gp.lastChild]);
      });
      last = -1; go();
    }
    var last = -1, shown = 0;
    function go() {
      if (!path) return;
      var r = box.getBoundingClientRect(), vh = innerHeight, p = still ? 1 : Math.max(0, Math.min(1, (vh * .74 - r.top) / (r.height * .78)));
      shown += (p - shown) * (still ? 1 : .16); if (Math.abs(p - shown) < .0006) shown = p;
      if (shown === last) return; last = shown;
      path.style.strokeDashoffset = len * (1 - shown); var pt = path.getPointAtLength(len * shown), tip = $('tip'); tip.setAttribute('cx', pt.x); tip.setAttribute('cy', pt.y);
      pins.forEach(function (n) { n[1].classList.toggle('up', shown >= n[0] - .002); });
      var sw = still ? 1 : Math.max(0, Math.min(1, (vh * .98 - r.top) / (r.height * .55))); $('swr').setAttribute('width', W * sw);
    }
    build(); FIG.paths = go; FIG.rebuildPaths = build;
  })();

  /* ================= KLUB ================= */
  (function () {
    var box = $('arcs'); if (!box) return;
    var G = [
      ['math', '#86b7ea', ['Mathematical analysis', 'Linear algebra', 'Probability theory', 'Mathematical statistics', 'Measure theory', 'Stochastic analysis', 'Differential equations', 'Numerical mathematics', 'Optimisation']],
      ['econ', '#e58fa8', ['Microeconomics', 'Macroeconomics', 'Econometrics', 'Game theory', 'Corporate finance', 'Monetary economics', 'Financial markets']],
      ['fin', '#f2d544', ['Derivatives pricing', 'Risk management', 'Portfolio construction', 'Algorithmic trading', 'Market making', 'Energy trading', 'Forecasting', 'Credit risk', 'Fixed income']]
    ];
    /* kde se který předmět používá */
    var USE = {
      'Derivatives pricing': ['Measure theory', 'Stochastic analysis', 'Differential equations', 'Probability theory', 'Numerical mathematics', 'Mathematical analysis', 'Financial markets'],
      'Risk management': ['Mathematical statistics', 'Probability theory', 'Measure theory', 'Econometrics', 'Financial markets'],
      'Portfolio construction': ['Linear algebra', 'Optimisation', 'Mathematical statistics', 'Mathematical analysis', 'Microeconomics', 'Financial markets'],
      'Algorithmic trading': ['Numerical mathematics', 'Optimisation', 'Mathematical statistics', 'Stochastic analysis', 'Econometrics', 'Financial markets'],
      'Market making': ['Game theory', 'Stochastic analysis', 'Optimisation', 'Probability theory', 'Financial markets'],
      'Energy trading': ['Microeconomics', 'Optimisation', 'Econometrics', 'Stochastic analysis', 'Game theory'],
      'Forecasting': ['Linear algebra', 'Mathematical statistics', 'Econometrics', 'Macroeconomics', 'Numerical mathematics'],
      'Credit risk': ['Corporate finance', 'Probability theory', 'Mathematical statistics', 'Econometrics', 'Macroeconomics'],
      'Fixed income': ['Macroeconomics', 'Monetary economics', 'Differential equations', 'Linear algebra', 'Financial markets']
    };
    var items = [], by = {}, links = [];
    G.forEach(function (g, gi) { g[2].forEach(function (n) { var o = { n: n, c: g[1], g: gi, l: [] }; by[n] = o; items.push(o); }); });
    Object.keys(USE).forEach(function (f) { USE[f].forEach(function (s) { var k = { a: by[s], b: by[f], i: links.length }; links.push(k); by[s].l.push(k); by[f].l.push(k); }); });
    items.forEach(function (o, i) { o.i = i; });
    links.forEach(function (k) { k.ord = k.b.i - k.a.i; });

    function build() {
      var W = box.clientWidth, nar = W < 620, H = nar ? 720 : Math.max(700, Math.min(900, innerHeight - 130)), bar = nar ? W - 186 : W - 262, bw = nar ? 8 : 12, STR = nar ? 5 : 9;
      var pad = 12, gap = 3, big = 14, tot = 0; items.forEach(function (o) { tot += o.l.length; });
      var free = H - 2 * pad - gap * (items.length - 1) - big * 2, u = free / tot, y = pad;
      items.forEach(function (o, i) {
        if (i && items[i - 1].g !== o.g) y += big; o.y = y; o.h = o.l.length * u; y += o.h + gap;
        o.l.slice().sort(function (a, b) { return (o === a.a ? b.ord - a.ord : a.ord - b.ord) * (o === a.a ? 1 : -1); }).forEach(function (k, s) { if (k.a === o) k.ya = o.y + s * u; else k.yb = o.y + s * u; });
      });
      var ly = [], lh = (H - 2 * pad - 2 * 10) / items.length; items.forEach(function (o, i) { ly.push(pad + 10 * o.g + lh * (i + .5)); });
      var maxR = (H - 2 * pad) / 2, sq = Math.min(1, (bar - 6) / maxR), g = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Subjects of the two faculties and the areas of quantitative finance that use them">';
      g += '<g>';
      links.forEach(function (k) {
        for (var s = 0; s < STR; s++) {
          var o = (s + .5) / STR * u, a = k.ya + o, b = k.yb + u - o, ry = (b - a) / 2, rx = ry * sq * (1 - .055 * Math.sin(s * 2.4 + k.i));
          g += '<path class="a" pathLength="1" data-k="' + k.i + '" d="M' + bar + ' ' + f1(a) + 'A' + f1(rx) + ' ' + f1(ry) + ' 0 0 0 ' + bar + ' ' + f1(b) + '"/>';
        }
      });
      g += '</g>';
      items.forEach(function (o, i) {
        var m = o.y + o.h / 2, x1 = bar + bw + 8, x2 = x1 + (nar ? 16 : 46), n = o.l.length;
        g += '<g class="it" tabindex="0" role="button" data-i="' + i + '" aria-label="' + esc(o.n) + '"><rect class="pad" x="' + (bar - 6) + '" y="' + f1(ly[i] - lh / 2) + '" width="' + (W - bar + 6) + '" height="' + f1(lh) + '" fill="transparent"/>';
        for (var s = 0; s < n; s++) g += '<rect x="' + bar + '" y="' + f1(o.y + s * u) + '" width="' + bw + '" height="' + f1(u - 1) + '" fill="' + o.c + '"/>';
        g += '<path class="ld" d="M' + x1 + ' ' + f1(m) + 'C' + (x1 + x2) / 2 + ' ' + f1(m) + ' ' + (x1 + x2) / 2 + ' ' + f1(ly[i]) + ' ' + x2 + ' ' + f1(ly[i]) + '"/><text x="' + (x2 + 9) + '" y="' + f1(ly[i] + 5) + '" fill="' + o.c + '"' + (nar ? ' style="font-size:12.5px"' : '') + '>' + esc(o.n) + '</text></g>';
      });
      box.innerHTML = g + '</svg>';
      var svg = box.firstChild, A = [].slice.call(svg.querySelectorAll('.a')), E = [].slice.call(svg.querySelectorAll('.it')), locked = -1;
      function pick(i) {
        box.classList.toggle('pick', i >= 0); var o = items[i], set = {};
        if (o) o.l.forEach(function (k) { set[k.i] = 1; });
        A.forEach(function (p) { var k = links[+p.dataset.k], h = !!set[k.i]; p.classList.toggle('hit', h); if (h) p.style.setProperty('--c', (k.a === o ? k.b : k.a).c); });
        E.forEach(function (e, j) { var x = items[j]; e.classList.toggle('self', x === o); e.classList.toggle('hit', x === o || (o && o.l.some(function (k) { return k.a === x || k.b === x; }))); });
      }
      E.forEach(function (e, i) {
        e.addEventListener('pointerenter', function (v) { if (v.pointerType !== 'touch') pick(i); });
        e.addEventListener('focus', function () { if (e.matches(':focus-visible')) pick(i); });
        e.addEventListener('click', function () { locked = locked === i ? -1 : i; pick(locked); });
        e.addEventListener('keydown', function (v) { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); e.dispatchEvent(new MouseEvent('click')); } });
      });
      svg.addEventListener('pointerleave', function () { pick(locked); });
      if (!still && !build.done) {
        A.forEach(function (p) { p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = 1; });
        new IntersectionObserver(function (es, io) {
          if (!es[0].isIntersecting) return; io.disconnect(); build.done = 1;
          A.forEach(function (p) { var d = (+p.dataset.k) * 16; p.style.transition = 'stroke-dashoffset 1.9s cubic-bezier(.5,.05,.2,1) ' + d + 'ms, opacity .35s, stroke .35s'; p.style.strokeDashoffset = 0; });
          setTimeout(function () { A.forEach(function (p) { p.style.strokeDasharray = ''; p.style.transition = ''; }); }, 3300);
        }, { threshold: .12 }).observe(svg);
      }
    }
    build(); FIG.rebuildArcs = build;
  })();

  /* ================= VÝUKA ================= */
  (function () {
    var box = $('ring'), card = $('card'); if (!box) return;
    /* Nové cvičení: přidej řádek. Dny jsou [den, měsíc], odkazy [popis, adresa]. */
    var SES = [
      { n: 1, d: [[2, 10]], t: 'Úvod: supremum a limita posloupnosti', m: [['Poznámky', 'materialy/uvod-supremum-limita-posloupnosti.pdf']] },
      { n: 2, d: [[9, 10]], t: 'Příklady na škálu: limity s odmocninami', m: [['Animace: příklad 26', 'animace/priklad-26.html'], ['Poznámky', 'materialy/skala-a-obecny-postup.pdf']] },
      { n: 3, d: [[14, 10], [16, 10]], t: 'Limity posloupností: příklady', m: [['Příklady', 'materialy/3-cviceni-priklady.pdf'], ['Animace: binomická věta', 'animace/binomicka-veta.html'], ['Řešení', 'materialy/3-cviceni-reseni.pdf']] },
      { n: 4, d: [[21, 10], [23, 10]], t: 'Celá část, limity funkcí se sin, cos, arcsin', m: [['Příklady', 'materialy/4-cviceni-priklady.pdf']] },
      { n: 5, d: [[30, 10]], t: 'Binomická věta, odmocniny, celá část a dva policajti', m: [['Příklady', 'materialy/5-cviceni-priklady.pdf']] },
      { n: 6, d: [[6, 11]], t: 'Limity typu 1^∞: Heineova věta a obecná mocnina', m: [['Řešené příklady', 'materialy/6-cviceni-reseni.pdf']] },
      { n: 7, d: [[14, 11], [20, 11]], t: 'Derivace funkcí, jednostranné derivace', m: [['Příklady', 'materialy/7-cviceni-priklady.pdf'], ['Řešení', 'cviceni-7-reseni.html']] },
      { n: 8, d: [[27, 11]], t: 'Opakování limit', m: [['Příklady', 'materialy/8-cviceni-priklady.pdf'], ['Řešené příklady', 'materialy/8-cviceni-reseni.pdf']] }
    ];
    var MONTHS = [['October', 31, 10], ['November', 30, 11], ['December', 31, 12]], DAYS = 92;
    function idx(d) { return d[0] - 1 + (d[1] === 11 ? 31 : d[1] === 12 ? 61 : 0); }
    function sup(t, tag) { return esc(t).replace('1^∞', tag ? '1<sup>∞</sup>' : '1<tspan dy="-5" font-size="10">∞</tspan><tspan dy="5">\u200b</tspan>'); }
    function halves(t) {                                                // dlouhý název na dva řádky, předložka nezůstane na konci
      if (t.length < 26) return [t];
      var c = t.length / 2, b = -1;
      function bad(i) { return Math.abs(i - c) - (/[,:]/.test(t[i - 1]) ? 8 : 0); }                 // raději za čárkou nebo dvojtečkou
      for (var i = 0; i < t.length; i++) if (t[i] === ' ' && !/(^|\s)\S$/.test(t.slice(0, i)) && (b < 0 || bad(i) < bad(b))) b = i;
      return [t.slice(0, b), t.slice(b + 1)];
    }
    function kind(h) { return /\.pdf$/.test(h) ? 'PDF' : 'web'; }
    var on = SES.length - 1, geo, svg;

    function show(i) {
      on = i; var s = SES[i];
      card.innerHTML = '<div class="d">' + s.n + '. cvičení, ' + s.d.map(function (d) { return d[0] + '. ' + d[1] + '.'; }).join(' a ') + '</div><h3>' + sup(s.t, 1) + '</h3><ul>' + s.m.map(function (m) { return '<li><a href="' + m[1] + '">' + esc(m[0]) + '<small>' + kind(m[1]) + '</small></a></li>'; }).join('') + '</ul>';
      if (svg) [].forEach.call(svg.querySelectorAll('.ses'), function (e) { e.classList.toggle('on', +e.dataset.i === i); });
    }
    function build() {
      var W = $('year').clientWidth, wide = W > 940, lab = W > 700;
      var R = wide ? Math.min(246, W * .195) : lab ? 200 : Math.min(150, W * .4), cx = wide ? W * .44 : W / 2, up = lab ? 175 : 30, dn = lab ? 235 : 30, cy = R + 34 + up, H = cy + R + 34 + dn;
      var a0 = 60, da = 360 / DAYS, r0 = R * .47;                      // prosinec míří doprava, tam je volné místo pro vybrané cvičení
      function A(d) { return (a0 + (d + .5) * da) * Math.PI / 180; }
      function P(r, a) { return f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a)); }
      function xy(r, a) { return 'x="' + f1(cx + r * Math.cos(a)) + '" y="' + f1(cy + r * Math.sin(a)) + '"'; }
      function along(r, a, cls, txt, extra) {                             // text vedený paprskem, vlevo otočený, aby šel číst
        var dg = a * 180 / Math.PI % 360, fl = dg > 90 && dg < 270;
        return '<text class="' + cls + '" transform="translate(' + P(r, a) + ') rotate(' + f1(fl ? dg - 180 : dg) + ')" text-anchor="' + (fl ? 'end' : 'start') + '" dy=".35em"' + (extra || '') + '>' + txt + '</text>';
      }
      var g = '<svg viewBox="0 0 ' + W + ' ' + f1(H) + '" lang="cs" role="group" aria-label="Kalendář cvičení, říjen až prosinec">', d, k;
      var busy = {}; SES.forEach(function (s) { s.d.forEach(function (x) { busy[idx(x)] = 1; }); });
      for (d = 0; d < DAYS; d++) {
        var a = A(d), m = d < 31 ? 0 : d < 61 ? 1 : 2, dn1 = d - [0, 31, 61][m] + 1, dec = m === 2;
        g += '<path class="tk" style="opacity:' + (dec ? .45 : 1) + '" d="M' + P(R + 19, a) + 'L' + P(R + (dn1 === 1 ? 34 : 25), a) + '"/>';
        if (!busy[d] && (W > 520 || (dn1 % 5 === 0 && !busy[d - 1] && !busy[d + 1]))) { var q = a * 180 / Math.PI % 360, f = q > 0 && q < 180; g += '<text transform="translate(' + P(R + 8, a) + ') rotate(' + f1(q + (f ? -90 : 90)) + ')" text-anchor="middle" dy=".35em" style="opacity:' + (dec ? .55 : 1) + ';font-size:' + (W > 520 ? 9.5 : 10) + 'px">' + dn1 + '</text>'; }
      }
      MONTHS.forEach(function (mo, i) {                                 // názvy měsíců po kružnici, uvnitř prstence
        var s = [0, 31, 61][i], mid = A(s + mo[1] / 2 - .5), deg = mid * 180 / Math.PI % 360, bot = deg > 20 && deg < 160, rr = R - (bot ? 13 : 25), a1 = mid - .9, a2 = mid + .9;
        g += '<path id="mo' + i + '" fill="none" d="M' + (bot ? P(rr, a2) + 'A' + rr + ' ' + rr + ' 0 0 0 ' + P(rr, a1) : P(rr, a1) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + P(rr, a2)) + '"/><text class="mo" text-anchor="middle"' + (i === 2 ? ' style="opacity:.45"' : '') + '><textPath href="#mo' + i + '" startOffset="50%">' + ['Říjen', 'Listopad', 'Prosinec'][i] + '</textPath></text>';
      });
      var o = 0;
      SES.forEach(function (s, i) {
        g += '<g class="ses" data-i="' + i + '" tabindex="0" role="button" aria-label="' + s.n + '. cvičení: ' + esc(s.t) + '">';
        s.d.forEach(function (x) {
          var a = A(idx(x)), q = a * 180 / Math.PI % 360, f = q > 0 && q < 180, e = R - 40;
          g += '<g class="grow" style="--o:' + (o++) + '"><path class="ray" d="M' + P(r0 + 12, a) + 'L' + P(e, a) + '"/>';
          for (k = 0; k < s.m.length; k++) g += '<circle class="bead" cx="' + f1(cx + (e - k * 13) * Math.cos(a)) + '" cy="' + f1(cy + (e - k * 13) * Math.sin(a)) + '" r="3.6"/>';
          g += '</g><path d="M' + P(r0, a) + 'L' + P(R + 30, a) + '" stroke="transparent" stroke-width="22"/><circle cx="' + f1(cx + (R + 8) * Math.cos(a)) + '" cy="' + f1(cy + (R + 8) * Math.sin(a)) + '" r="14" fill="transparent"/>';
          g += '<text class="no" transform="translate(' + P(R + 8, a) + ') rotate(' + f1(q + (f ? -90 : 90)) + ')" text-anchor="middle" dy=".35em" style="font-size:13px">' + x[0] + '</text>';
        });
        if (lab) {
          var a = A(idx(s.d[0])), st = 17 / (R + 46);
          g += '<g class="fan" style="--o:' + i + '"><path class="out" d="M' + P(R + 30, a) + 'L' + P(R + 42, a) + '"/>';
          var two = halves(s.t), left = Math.cos(a) < 0;                // vlevo jde úhel nahoru, první řádek proto patří na větší úhel
          two.forEach(function (x, j) { g += along(R + 48, a + st * (left ? two.length - 1 - j : j), 'ti', sup(x)); });
          s.m.forEach(function (m, j) { var b = a + st * (j + two.length) + st * .25; g += '<path class="out" d="M' + P(R + 30, a) + 'L' + P(R + 44, b) + '"/><a href="' + m[1] + '" tabindex="-1">' + along(R + 48, b, 'mt', esc(m[0])) + '</a>'; });
          g += '</g>';
        }
        g += '</g>';
      });
      box.innerHTML = g + '</svg>'; svg = box.firstChild; geo = { cx: cx, cy: cy, r: r0 };
      [].forEach.call(svg.querySelectorAll('.ses'), function (e) {
        var i = +e.dataset.i;
        e.addEventListener('pointerenter', function (v) { if (v.pointerType !== 'touch') show(i); });
        e.addEventListener('click', function () { show(i); });
        e.addEventListener('focus', function () { show(i); });
        e.addEventListener('keydown', function (v) { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); var l = card.querySelector('a'); if (l) l.focus(); } });
      });
      show(on); ballSize();
      if (wide) { card.style.top = f1(cy) + 'px'; card.style.width = Math.min(380, W - (cx + R + 70)) + 'px'; } else { card.style.top = card.style.width = ''; }
    }

    /* střed: jednotková koule, kterou matice natahuje na elipsoid a zpět */
    var cv = $('ball'), c2 = cv.getContext('2d'), NP = 1500, pts = [], B = 0, D = 1;
    for (var i = 0; i < NP; i++) { var z = 1 - 2 * (i + .5) / NP, r = Math.sqrt(1 - z * z), ph = i * 2.39996323; pts.push([r * Math.cos(ph), z, r * Math.sin(ph)]); }
    function ballSize() { B = geo.r * 2.5; D = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = Math.round(B * D); cv.style.width = cv.style.height = B + 'px'; cv.style.left = (geo.cx - B / 2) + 'px'; cv.style.top = (geo.cy - B / 2) + 'px'; ball(still ? 2600 : performance.now()); }
    function ball(t) {
      var s = .5 - .5 * Math.cos(t / 2600), ro = t / 5200, cr = Math.cos(ro), sr = Math.sin(ro), R = B / 2 * .74;
      var a = 1 + .30 * s, b = .34 * s, c = 1 - .42 * s, e = 1 + .06 * s;                    // A(t) = I + s (A − I)
      c2.setTransform(D, 0, 0, D, 0, 0); c2.clearRect(0, 0, B, B); c2.fillStyle = '#eef2fb';
      for (var i = 0; i < NP; i++) {
        var p = pts[i], x = a * p[0] + b * p[1], y = b * p[0] + c * p[1], z = e * p[2], X = x * cr + z * sr, Z = z * cr - x * sr, k = 1 / (1 - Z * .16), v = (Z + 1.3) / 2.6;
        c2.globalAlpha = .10 + .85 * Math.max(0, v) * v; var w = (.55 + 1.05 * v); c2.beginPath(); c2.arc(B / 2 + X * R * k, B / 2 - y * R * k, w, 0, 6.2832); c2.fill();
      }
      c2.globalAlpha = 1;
    }
    var vis = false, raf = 0;
    function loop(t) { raf = 0; if (!vis || document.hidden) return; ball(t); raf = requestAnimationFrame(loop); }
    build(); FIG.rebuildYear = build;
    if (!still) {
      new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(cv);
      document.addEventListener('visibilitychange', function () { if (vis && !raf && !document.hidden) raf = requestAnimationFrame(loop); });
      box.classList.add('wait'); new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); box.classList.remove('wait'); } }, { threshold: .25 }).observe(box);
    }
  })();

  var w = innerWidth, rt; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(function () { FIG.rebuildPaths(); FIG.rebuildArcs(); FIG.rebuildYear(); }, 140); });
})();
