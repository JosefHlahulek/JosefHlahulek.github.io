/* Pravděpodobnostní rozdělení: grafy ke stránce rozdeleni.html.
   Zlatá = rozdělení, o kterém je řeč. Bílá = z čeho se skládá. Šedá = normální rozdělení pro srovnání. */
(function () {
  var scene = VT.scene, S = VT.S, O = VT.O, tx = VT.tx, cz = VT.cz, PI = Math.PI, exp = Math.exp, log = Math.log, sqrt = Math.sqrt, abs = Math.abs, pow = Math.pow;

  /* ---------- výpočty ---------- */
  function lg(x) { var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .1208650973866179e-2, -.5395239384953e-5], y = x, t = x + 5.5, s = 1.000000000190015, i; t -= (x + .5) * log(t); for (i = 0; i < 6; i++) s += c[i] / ++y; return -t + log(2.5066282746310005 * s / x); }   // log Γ(x)
  function GQ(a, x) {                                                          // P(X > x) pro X ~ Γ(1, a)
    var i, s, d, b, c, h, n; if (x <= 0) return 1; var k = exp(-x + a * log(x) - lg(a));
    if (x < a + 1) { for (s = d = 1 / a, n = a, i = 0; i < 500; i++) { d *= x / ++n; s += d; if (d < s * 1e-14) break; } return 1 - s * k; }
    b = x + 1 - a; c = 1e300; d = 1 / b; h = d; for (i = 1; i < 500; i++) { var an = -i * (i - a); b += 2; d = 1 / (an * d + b); c = b + an / c; s = d * c; h *= s; if (abs(s - 1) < 1e-14) break; } return k * h;
  }
  function IB(a, b, x) {                                                       // regularizovaná neúplná beta funkce
    if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - IB(b, a, 1 - x);
    var k = exp(lg(a + b) - lg(a) - lg(b) + a * log(x) + b * log(1 - x)), c = 1, d = 1 / (1 - (a + b) * x / (a + 1)), h = d, m, n, e;
    for (m = 1; m < 400; m++) { n = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + n * d); c = 1 + n / c; h *= d * c; n = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + n * d); c = 1 + n / c; e = d * c; h *= e; if (abs(e - 1) < 1e-14) break; }
    return k * h / a;
  }
  function nor(x, m, s2) { return exp(-(x - m) * (x - m) / (2 * s2)) / sqrt(2 * PI * s2); }
  function nor2(c) { return GQ(.5, c * c / 2); }                               // P(|X| > c), X ~ N(0,1)
  function stu(t, n) { return exp(lg((n + 1) / 2) - lg(n / 2) - (n + 1) / 2 * log(1 + t * t / n)) / sqrt(PI * n); }
  function stu2(c, n) { return IB(n / 2, .5, n / (n + c * c)); }               // P(|T| > c), T ~ t_n
  function gam(x, a, p) { return x < 0 ? 0 : x === 0 ? (p > 1 ? 0 : p === 1 ? a : Infinity) : exp(p * log(a) + (p - 1) * log(x) - a * x - lg(p)); }
  function chi(y, n) { return gam(y, .5, n / 2); }
  var KV = {};
  function chiQ(u, n) { var k = n + ':' + u; if (KV[k]) return KV[k]; var l = 0, h = 400, i, m; for (i = 0; i < 60; i++) { m = (l + h) / 2; if (1 - GQ(n / 2, m / 2) < u) l = m; else h = m; } return KV[k] = (l + h) / 2; }
  function cau(x, a, b) { return b / (PI * (b * b + (x - a) * (x - a))); }
  function lap(x, a, b) { return exp(-abs(x - a) / b) / (2 * b); }

  /* náhodná čísla, stejný výběr dá vždy stejná čísla */
  function rnd(s) { s = s * 7919 + 13; return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { return sqrt(-2 * log(1 - r())) * Math.cos(2 * PI * r()); }

  /* ---------- kreslení ---------- */
  function osa(g, st, d) { var P = g.lim(), a = P.x[0], b = P.x[1], y = P.y[0], i; g.seg(a, y, b, y, 'ax'); if (g.small()) st *= 2; for (i = Math.ceil(a / st - 1e-9); i * st <= b + 1e-9; i++) { g.add('<line class="ax" x1="' + g.X(i * st) + '" x2="' + g.X(i * st) + '" y1="' + g.Y(y) + '" y2="' + (g.Y(y) + 5) + '"/>'); g.t(i * st, y, cz(i * st, d || 0), 'n q', 0, 22, 'middle'); } }
  function osy(g, st, d, x0) { var P = g.lim(), i, x = x0 === undefined ? P.x[0] : x0; for (i = 1; i * st <= P.y[1] + 1e-9; i++) { g.seg(P.x[0], i * st, P.x[1], i * st, 'ax thin'); g.t(x, i * st, cz(i * st, d), 'n q', 2, -5); } }
  function plocha(g, f, a, b, k) { var P = g.lim(), q = [], N = 160, i; a = Math.max(a, P.x[0]); b = Math.min(b, P.x[1]); if (b <= a) return; q.push([a, P.y[0]]); for (i = 0; i <= N; i++) { var x = a + (b - a) * i / N; q.push([x, Math.max(P.y[0], Math.min(P.y[1] * 1.5 + 1, f(x)))]); } q.push([b, P.y[0]]); g.poly(q, k); }
  function hist(g, z, a, b, w, k) { var n = Math.round((b - a) / w), c = [], i, j, out = 0; for (i = 0; i < n; i++) c[i] = 0; z.forEach(function (x) { j = Math.floor((x - a) / w); if (j >= 0 && j < n) c[j]++; else out++; }); for (i = 0; i < n; i++) if (c[i]) g.box(a + i * w + w * .04, g.lim().y[0], a + (i + 1) * w - w * .04, c[i] / z.length / w, k || 'hist'); return out; }
  function pr(x) { if (x >= .001) return tx(x, 4); if (x < 1e-300) return '0'; var e = Math.floor(log(x) / Math.LN10 + 1e-9), m = x / pow(10, e); return tx(m, 1) + '\\cdot10^{' + e + '}'; }   // malé pravděpodobnosti
  function krat(x) { return x >= 1e6 ? 'více než milionkrát' : x >= 100 ? cz(+x.toPrecision(2), 0).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') + 'krát' : x >= 10 ? cz(x, 0) + 'krát' : cz(x, 1) + 'krát'; }
  var E = '\\mathsf E', V = '\\operatorname{var}';

  /* ==================== NORMÁLNÍ ==================== */
  scene('n-hustota', { x: [-8, 8], y: [0, .67], h: 390, c: [S('m', '\\mu', [-4, 4, .1], 1, 1), S('s', '\\sigma^2', [.4, 6, .1], 2, 1)], play: ['s', 6, .5, 4600], grab: ['m', 'x'],
    d: function (g, v) {
      var f = function (x) { return nor(x, v.m, v.s); }, s = sqrt(v.s), y = f(v.m + s); osa(g, 2); g.fn(function (x) { return nor(x, 0, 1); }, -8, 8, 'aux'); g.fn(f, -8, 8, 'gd', 1400); g.seg(v.m, 0, v.m, f(v.m), 'gd dash'); g.t(v.m, f(v.m), 'μ', 'm gold', 0, -10, 'middle'); g.seg(v.m, y, v.m + s, y, 'fn'); g.dot(v.m + s, y, 'pt', 3.6); g.t(v.m + s, y, 'σ', 'm', 9, 0);
      g.say('$' + E + 'X=\\mu=' + tx(v.m, 1) + '$, $' + V + 'X=\\sigma^2=' + tx(v.s, 1) + '$, nejvyšší hodnota hustoty je $f(\\mu)=\\frac1{\\sqrt{2\\pi\\sigma^2}}=' + tx(f(v.m), 3) + '$. Šedě je $N(0,1)$.');
    } });

  scene('n-sigma', { x: [-4.4, 4.4], y: [0, .43], h: 360, c: [S('k', 'k', [.1, 4, .05], 2, 2)], play: ['k', .1, 3, 6000], grab: ['k', 'x'],
    d: function (g, v) {
      var f = function (x) { return nor(x, 0, 1); }, i, P = 1 - nor2(v.k); g.seg(-4.4, 0, 4.4, 0, 'ax'); for (i = -4; i <= 4; i++) { g.add('<line class="ax" x1="' + g.X(i) + '" x2="' + g.X(i) + '" y1="' + g.Y(0) + '" y2="' + (g.Y(0) + 5) + '"/>'); if (!g.small() || i % 2 === 0) g.t(i, 0, i === 0 ? 'μ' : 'μ' + (i < 0 ? '−' : '+') + (abs(i) > 1 ? abs(i) : '') + 'σ', 'm q', 0, 23, 'middle'); }
      plocha(g, f, -v.k, v.k, 'wash'); g.fn(f, -4.4, 4.4, 'gd'); g.dot(-1, f(1), 'hole gold', 4.5); g.dot(1, f(1), 'hole gold', 4.5); g.seg(-v.k, 0, -v.k, f(v.k), 'gd'); g.seg(v.k, 0, v.k, f(v.k), 'gd');
      g.say('$P(|X-\\mu|\\lt k\\sigma)=2\\Phi(k)-1=' + tx(P, 4) + '$. Mimo tento interval leží $X$ s pravděpodobností $' + pr(1 - P) + '$. Kroužky jsou inflexní body.');
    } });

  /* ==================== TĚŽKÉ CHVOSTY: společný graf ==================== */
  function chvosty(id, o) {
    scene(id, { x: o.x, y: [0, 1], h: 400, c: [O('o', 0, [[0, 'hustoty'], [1, 'logaritmická svislá osa']])].concat(o.c), play: ['c', o.play[0], o.play[1], 5200],
      d: function (g, v) {
        var F = o.f(v), Q = o.q(v), c = v.c, a = o.a || 0, L = v.o, top = o.top(v), lf = function (h) { return L ? function (x) { return log(h(x)) / Math.LN10; } : h; }, i; g.range(o.x, L ? [-9, .4] : [0, top]);
        if (L) for (i = -8; i <= 0; i += 2) { g.seg(o.x[0], i, o.x[1], i, 'ax thin'); g.t(o.x[0], i, i ? '10^{−' + -i + '}' : '1', 'n q', 2, -5); }
        osa(g, o.st || 2); [[-1, o.x[0], a - c], [1, a + c, o.x[1]]].forEach(function (z) { plocha(g, lf(F), z[1], z[2], 'wash'); plocha(g, lf(Q), z[1], z[2], 'hist'); var yl = g.lim().y, yt = L ? Math.min(.2, lf(F)(a + z[0] * c) + 1.6) : Math.max(yl[1] * .2, F(a + z[0] * c) + yl[1] * .08); g.seg(a + z[0] * c, yl[0], a + z[0] * c, yt, 'gd dash'); g.t(a + z[0] * c, yt, z[0] < 0 ? '−c' : 'c', 'm gold', z[0] * 6, 4, z[0] < 0 ? 'end' : 'start'); });
        g.fn(lf(Q), o.x[0], o.x[1], 'aux'); g.fn(lf(F), o.x[0], o.x[1], 'gd', 1200); var p = o.P(v, c), q = o.Q(v, c), r = p / q;
        g.say('$P(|' + o.X + '|\\gt ' + tx(c, 1) + ')=' + pr(p) + '$, pro ' + o.sed(v) + ' (šedě) je to $' + pr(q) + '$' + (r > 1.05 ? ', tedy ' + krat(r) + ' méně.' : r < .95 ? ', tedy ' + krat(1 / r) + ' více. Zkus větší $c$.' : ', tedy skoro stejně.') + (L ? ' ' + o.log : ''));
      } });
  }

  /* ==================== STUDENTOVO ==================== */
  scene('t-hustota', { x: [-6, 6], y: [0, .43], h: 380, c: [S('n', 'n', [1, 30, 1], 3, 0)], play: ['n', 1, 30, 6500],
    d: function (g, v) { osa(g, 1); g.fn(function (x) { return nor(x, 0, 1); }, -6, 6, 'aux'); g.fn(function (x) { return stu(x, v.n); }, -6, 6, 'gd'); g.say('Zlatě $h_{' + v.n + '}(t)$, šedě hustota $N(0,1)$. V nule je $h_{' + v.n + '}(0)=' + tx(stu(0, v.n), 3) + '$, u $N(0,1)$ je to $0{,}399$. ' + (v.n < 5 ? 'Vrchol je nižší a okraje jsou vyšší.' : v.n < 15 ? 'S rostoucím $n$ se obě křivky přibližují.' : 'Pro takto velké $n$ se křivky skoro kryjí.')); } });

  scene('t-pevne', { p: [{ x: [0, 20], y: [0, .34] }, { x: [-6, 6], y: [0, .62] }], h: 370, hs: 270, c: [S('y', 'y', [.1, 20, .1], 1.2, 1), S('n', 'n', [1, 10, 1], 4, 0)], play: ['y', 14, .5, 6000], grab: ['y', 'x', 0],
    d: function (g, v) {
      var n = v.n, y = v.y, s2 = n / y; g.panel(0); osa(g, 5); g.fn(function (x) { return chi(x, n); }, .001, 20, 'fn', 1200); g.seg(y, 0, y, Math.min(.34, chi(y, n)), 'aux dash'); g.dot(y, Math.min(.34, chi(y, n)), 'pt', 5); g.t(y, 0, 'y', 'm', 9, -8); g.t(20, .34, 'g_{' + n + '}(y)', 'm', 0, 8, 'end');
      g.panel(1); osa(g, 2); g.fn(function (x) { return stu(x, n); }, -6, 6, 'gd'); g.fn(function (x) { return nor(x, 0, s2); }, -6, 6, 'fn', 900); g.t(6, .62, 'h_{' + n + '}(t)', 'm gold', 0, 8, 'end'); g.t(6, .62, 'N(0, n/y)', 'm', 0, 32, 'end');
      g.say('Pro $Y=' + tx(y, 1) + '$ má $T$ rozdělení $N(0,\\frac ny)$ s rozptylem $\\frac ny=' + tx(s2) + '$. ' + (y < n * .6 ? 'Malé $y$ dává široké rozdělení. Právě odtud pocházejí velké hodnoty $T$.' : y > n * 1.6 ? 'Velké $y$ dává úzké rozdělení kolem nuly.' : 'Pro $y$ blízko $n$ je to skoro $N(0,1)$.'));
    } });

  scene('t-prumer', { x: [-6, 6], y: [0, .55], h: 380, c: [S('m', 'm', [1, 40, 1], 5, 0), S('n', 'n', [1, 10, 1], 3, 0)], play: ['m', 1, 40, 6500],
    d: function (g, v) {
      var m = v.m, n = v.n, s = [], i; for (i = 0; i < m; i++) s.push(n / chiQ((i + .5) / m, n)); var A = function (x) { var z = 0; s.forEach(function (q) { z += nor(x, 0, q); }); return z / m; }, D = 0; for (i = 0; i <= 60; i++) D = Math.max(D, abs(A(i / 10) - stu(i / 10, n)));
      osa(g, 1); s.forEach(function (q) { g.fn(function (x) { return nor(x, 0, q); }, -6, 6, 'ray', 220); }); g.fn(function (x) { return stu(x, n); }, -6, 6, 'gd'); g.fn(A, -6, 6, 'fn', 300);
      g.say((m === 1 ? 'Jedna hustota $N(0,\\frac n{y_1})$, kde $y_1$ je medián rozdělení $\\chi^2_n$.' : 'Bíle je průměr $m=' + m + '$ hustot $N(0,\\frac n{y_i})$ (šedě), kde $y_i$ je kvantil rozdělení $\\chi^2_n$ pro pravděpodobnost $\\frac{i-1/2}m$.') + ' Od $h_n$ (zlatě) se liší nejvýše o $' + pr(D) + '$.');
    } });

  chvosty('t-chvosty', { x: [-8, 8], X: 'T', c: [S('n', 'n', [1, 30, 1], 3, 0), S('c', 'c', [.5, 7.5, .1], 4, 1)], play: [1, 5], top: function () { return .42; }, f: function (v) { return function (x) { return stu(x, v.n); }; }, q: function () { return function (x) { return nor(x, 0, 1); }; }, P: function (v, c) { return stu2(c, v.n); }, Q: function (v, c) { return nor2(c); }, sed: function () { return '$N(0,1)$'; }, log: 'Šedá parabola padá mnohem rychleji než zlatá křivka.' });

  scene('t-vyber', { stack: true, p: [{ x: [0, 301], y: [-1, 1] }, { x: [0, 301], y: [-1, 1] }], h: 440, hs: 400, c: [S('n', 'n', [1, 30, 1], 3, 0), { k: 's', b: 'Nový výběr', v: 1 }],
    d: function (g, v) {
      var r = rnd(v.s), X = [], T = [], i, j, M = 5, w = 0, u = 0, mx = 0, mt = 0; for (i = 0; i < 300; i++) { var x = gauss(r), z = [], y = 0; for (j = 0; j < 30; j++) z.push(gauss(r)); for (j = 0; j < v.n; j++) y += z[j] * z[j]; X.push(x); T.push(x / sqrt(y / v.n)); mx = Math.max(mx, abs(x)); mt = Math.max(mt, abs(T[i])); if (abs(x) > 4) w++; if (abs(T[i]) > 4) u++; } M = Math.max(5, mt * 1.05);
      [[X, 0, 'aux', 'pt q', 'N(0,1)', 'm'], [T, 1, 'gd', 'pt gold', 't_{' + v.n + '}', 'm gold']].forEach(function (q) { g.panel(q[1]); g.range([0, 301], [-M, M]); g.hor(0, 'ax'); if (M < 60) { g.hor(4, 'aux dash'); g.hor(-4, 'aux dash'); g.t(301, 4, '4', 'n q', 0, -5, 'end'); g.t(301, -4, '−4', 'n q', 0, 16, 'end'); } q[0].forEach(function (z, k) { g.seg(k + 1, 0, k + 1, z, q[2]); if (abs(z) > 4) g.dot(k + 1, z, q[3], 3.4); }); g.t(0, M, q[4], q[5], 2, 8); });
      g.say('300 nezávislých hodnot, oba grafy mají stejné měřítko. V absolutní hodnotě největší: $N(0,1)$ má $' + tx(mx, 1) + '$, $t_{' + v.n + '}$ má $' + tx(mt, 1) + '$. Mimo $\\langle-4,4\\rangle$ leží $' + w + '$ a $' + u + '$ hodnot.');
    } });

  /* ==================== CAUCHYHO ==================== */
  scene('c-hustota', { x: [-10, 10], y: [0, .57], h: 380, c: [S('a', 'a', [-5, 5, .1], 1, 1), S('b', 'b', [.6, 4, .1], 1.2, 1)], play: ['b', 4, .7, 4600], grab: ['a', 'x'],
    d: function (g, v) { var f = function (x) { return cau(x, v.a, v.b); }, h = f(v.a); osa(g, 2); plocha(g, f, v.a - v.b, v.a + v.b, 'wash'); g.fn(f, -10, 10, 'gd', 1400); g.seg(v.a, 0, v.a, h, 'gd dash'); [-1, 1].forEach(function (s) { g.seg(v.a + s * v.b, 0, v.a + s * v.b, h / 2, 'gd'); g.t(v.a + s * v.b, h / 2, s < 0 ? 'a−b' : 'a+b', 'm', s * 9, -4, s < 0 ? 'end' : 'start'); }); g.t(v.a, h, 'a', 'm gold', 0, -9, 'middle'); g.say('$P(a-b\\lt X\\lt a+b)=F(a+b)-F(a-b)=\\frac12$ pro každé $b$ (zlatá plocha). Nejvyšší hodnota hustoty je $f(a)=\\frac1{\\pi b}=' + tx(h, 3) + '$.'); } });

  scene('c-uhel', { eq: 1, cx: 0, min: 12, y: [-.25, 3.3], h: 330, hs: 230, c: [S('u', 'u', [-1.5, 1.5, .01], .9, 2), S('b', 'b', [.5, 2.8, .1], 1.6, 1)], play: ['u', -1.3, 1.4, 6500],
    d: function (g, v) {
      var P = g.lim(), b = v.b, x = b * Math.tan(v.u), i, q = [], R = .55, lo = P.x[0], hi = P.x[1]; for (i = -14; i <= 14; i++) { var u = i * PI / 30, z = b * Math.tan(u), k = abs(z) > hi ? hi / abs(z) : 1; g.seg(0, b, z * k, b - b * k, 'ray'); if (k === 1) g.dot(z, 0, 'pt q', 3); }
      g.seg(lo, 0, hi, 0, 'ax'); g.seg(0, 0, 0, b, 'aux dash'); var t = abs(x) > hi ? hi / abs(x) : 1; g.seg(0, b, x * t, b - b * t, 'gd'); if (t === 1) { g.dot(x, 0, 'pt gold', 5.5); g.t(x, 0, 'x', 'm gold', 0, 21, 'middle'); } for (i = 0; i <= 30; i++) q.push([R * Math.sin(v.u * i / 30), b - R * Math.cos(v.u * i / 30)]); g.poly(q, 'fn'); g.dot(0, b, 'pt', 5); g.t(R * 1.5 * Math.sin(v.u / 2), b - R * 1.5 * Math.cos(v.u / 2), 'u', 'm', 0, 5, 'middle'); g.t(0, b, '[0, b]', 'm', 11, -5); if (abs(x) > .4) g.t(0, 0, '0', 'n q', 0, 20, 'middle');
      g.say('Pro $a=0$ paprsek protne osu v bodě $x=b\\operatorname{tg}u=' + tx(b, 1) + '\\cdot' + (x < 0 ? '(' + tx(Math.tan(v.u)) + ')' : tx(Math.tan(v.u))) + '=' + tx(x) + '$. ' + (abs(v.u) > 1.25 ? 'Paprsek je skoro vodorovný a malá změna úhlu posune $x$ o velký kus.' : 'Šedé paprsky dělí úhel na stejné díly, jejich průsečíky s osou se od středu rozestupují.'));
    } });

  scene('c-paprsky', { stack: true, p: [{ x: [-10, 10], y: [0, 5] }, { x: [-10, 10], y: [0, .5] }], h: 470, hs: 420, c: [S('m', '\\text{počet paprsků}', [10, 2000, 10], 400, 0), S('b', 'b', [.5, 3, .1], 1.5, 1), { k: 's', b: 'Nový výběr', v: 1 }], play: ['m', 10, 1500, 6500],
    d: function (g, v) {
      var r = rnd(v.s + 40), b = v.b, z = [], i, P; for (i = 0; i < v.m; i++) z.push(b * Math.tan(PI * (r() - .5))); g.panel(0); P = g.lim(); g.range([-10, 10], [0, 20 * P.h / P.w]); g.seg(-10, 0, 10, 0, 'ax'); z.slice(0, 140).forEach(function (x) { var k = abs(x) > 10 ? 10 / abs(x) : 1; g.seg(0, b, x * k, b - b * k, 'ray'); }); g.dot(0, b, 'pt', 4.5);
      g.panel(1); g.range([-10, 10], [0, 1.5 / (PI * b)]); var o = hist(g, z, -10, 10, .5); g.fn(function (x) { return cau(x, 0, b); }, -10, 10, 'gd', 900); osa(g, 2);
      g.say('Dole je histogram bodů, kam paprsky dopadly, a hustota $C(0,b)$. Mimo obrázek dopadlo $' + tx(100 * o / v.m, 1) + '\\,\\%$ paprsků, očekáváme $P(|X|\\gt10)=' + tx(100 * (1 - 2 / PI * Math.atan(10 / b)), 1) + '\\,\\%$.');
    } });

  var K = .6744897502;
  chvosty('c-chvosty', { x: [-12, 12], X: 'X', c: [S('b', 'b', [.5, 3, .1], 1, 1), S('c', 'c', [.5, 11.5, .1], 5, 1)], play: [1, 9], top: function (v) { return 1.12 / (PI * v.b); }, f: function (v) { return function (x) { return cau(x, 0, v.b); }; }, q: function (v) { return function (x) { return nor(x, 0, v.b * v.b / K / K); }; }, P: function (v, c) { return 1 - 2 / PI * Math.atan(c / v.b); }, Q: function (v, c) { return nor2(c * K / v.b); }, sed: function () { return 'normální rozdělení se stejnými kvartily'; }, log: 'Zlatá křivka daleko od nuly skoro neklesá.' });

  var PM = {};
  function prumery(s) { if (PM[s]) return PM[s]; var r = rnd(s + 90), a = 0, b = 0, A = [], B = [], i; for (i = 1; i <= 3000; i++) { a += gauss(r); b += Math.tan(PI * (r() - .5)); A.push(a / i); B.push(b / i); } PM = {}; return PM[s] = [A, B]; }
  scene('c-prumer', { x: [0, 3160], y: [-4, 4], h: 380, c: [S('N', 'n', [20, 3000, 10], 3000, 0), { k: 's', b: 'Nový výběr', v: 22 }], play: ['N', 20, 3000, 8000],
    d: function (g, v) {
      var q = prumery(v.s), N = v.N, M = 2.4, i; for (i = 20; i < 3000; i++) M = Math.max(M, abs(q[1][i]) * 1.08); g.range([0, 3160], [-M, M]); var st = M > 40 ? 20 : M > 16 ? 10 : M > 7 ? 4 : M > 3.5 ? 2 : 1; for (i = -Math.floor(M / st); i * st <= M; i++) { g.hor(i * st, i ? 'ax thin' : 'ax'); if (i) g.t(3160, i * st, cz(i * st, 0), 'n q', 0, -5, 'end'); } osa(g, 500);
      [[q[0], 'aux'], [q[1], 'gd']].forEach(function (z) { var p = []; for (i = 1; i <= N; i += i < 300 ? 1 : 3) p.push([i, z[0][i - 1]]); p.push([N, z[0][N - 1]]); g.poly(p, z[1]); }); g.dot(N, q[1][N - 1], 'pt gold', 5); g.dot(N, q[0][N - 1], 'pt q', 4.5);
      g.say('Průměr prvních $n=' + N + '$ hodnot: u $C(0,1)$ (zlatě) je $\\bar X_n=' + tx(q[1][N - 1]) + '$, u $N(0,1)$ (šedě) $' + tx(q[0][N - 1]) + '$. Šedý průměr se ustálí u nuly, zlatý opakovaně odskočí, když přijde velmi velká hodnota.');
    } });

  /* ==================== LAPLACEOVO ==================== */
  scene('l-hustota', { x: [-8, 8], y: [0, .78], h: 380, c: [S('a', 'a', [-4, 4, .1], 1, 1), S('b', 'b', [.7, 3, .1], 1, 1)], play: ['b', 3, .8, 4600], grab: ['a', 'x'],
    d: function (g, v) { var f = function (x) { return lap(x, v.a, v.b); }, i, q = []; osa(g, 2); g.fn(function (x) { return nor(x, v.a, 2 * v.b * v.b); }, -8, 8, 'aux'); g.fn(f, -8, v.a, 'gd', 700); g.fn(f, v.a, 8, 'gd', 700); g.seg(v.a, 0, v.a, f(v.a), 'gd dash'); g.t(v.a, f(v.a), 'a', 'm gold', 0, -9, 'middle'); g.say('$' + E + 'X=a=' + tx(v.a, 1) + '$, $' + V + 'X=2b^2=' + tx(2 * v.b * v.b) + '$, vrchol má výšku $\\frac1{2b}=' + tx(1 / (2 * v.b), 3) + '$. Šedě je normální rozdělení se stejnou střední hodnotou a stejným rozptylem.'); } });

  scene('l-rozdil', { p: [{ eq: 1, cx: 3, min: 6.6, y: [-.1, 6.1] }, { x: [-5, 5], y: [0, .78] }], h: 400, hs: 260, c: [S('x', 'x', [-4, 4, .1], .8, 1), S('b', 'b', [.7, 1.5, .1], 1, 1), { k: 's', b: 'Nový výběr', v: 1 }], play: ['x', -3, 3, 6500],
    d: function (g, v) {
      var r = rnd(v.s + 7), n = 600, w = .25, x = v.x, b = v.b, i, m = 0, F = function (z) { return z < 0 ? exp(z / b) / 2 : 1 - exp(-z / b) / 2; }; g.panel(0); var P = g.lim(), t = P.y[1]; g.seg(0, 0, P.x[1], 0, 'ax'); g.seg(0, 0, 0, t, 'ax'); g.t(P.x[1], 0, 'u', 'm q', -2, -8, 'end'); g.t(0, t, 'v', 'm q', 8, 10);
      var o = function (d) { return [[Math.max(0, d), Math.max(0, -d)], [t + d, t]]; }, A = o(x - w), B = o(x + w); g.poly([A[0], A[1], B[1], B[0]].concat(x - w < 0 && x + w > 0 ? [[0, 0]] : []), 'wash layer'); for (i = 0; i < n; i++) { var u = -b * log(1 - r()), z = -b * log(1 - r()), k = abs(u - z - x) < w; if (k) m++; if (u < P.x[1]) g.dot(u, z, k ? 'pt gold' : 'pt q', k ? 2.6 : 1.7); }
      var f = function (z) { return lap(z, 0, b); }; g.panel(1); osa(g, 1); plocha(g, f, x - w, x + w, 'wash'); g.fn(f, -5, 0, 'gd', 500); g.fn(f, 0, 5, 'gd', 500); g.t(x, 0, 'x', 'm gold', 0, -9, 'middle');
      g.say('Bod $[u,v]$ je dvojice hodnot $U$ a $V$. V pásu $|u-v-x|\\lt0{,}25$ leží $' + m + '$ ze $600$ bodů, podíl je $' + tx(m / n, 3) + '$. Plocha pod hustotou $X=U-V$ vpravo je $' + tx(F(x + w) - F(x - w), 3) + '$.');
    } });

  chvosty('l-chvosty', { x: [-10, 10], X: 'X', c: [S('b', 'b', [.5, 2, .1], 1, 1), S('c', 'c', [.5, 9.5, .1], 5, 1)], play: [1, 8], top: function (v) { return 1.12 / (2 * v.b); }, f: function (v) { return function (x) { return lap(x, 0, v.b); }; }, q: function (v) { return function (x) { return nor(x, 0, 2 * v.b * v.b); }; }, P: function (v, c) { return exp(-c / v.b); }, Q: function (v, c) { return nor2(c / (v.b * Math.SQRT2)); }, sed: function (v) { return '$N(0,2b^2)$'; }, log: 'Logaritmus Laplaceovy hustoty tvoří dvě přímky, logaritmus normální hustoty parabolu.' });

  /* ==================== EXPONENCIÁLNÍ ==================== */
  scene('e-hustota', { x: [0, 8], y: [0, 1.6], h: 380, c: [S('l', '\\lambda', [.2, 1.5, .05], .8, 2), S('x', 'x', [0, 8, .1], 1.5, 1)], play: ['l', .2, 1.4, 4600], grab: ['x', 'x'],
    d: function (g, v) { var f = function (x) { return v.l * exp(-v.l * x); }; osa(g, 1); plocha(g, f, 0, v.x, 'wash'); g.seg(0, 0, 0, 1.6, 'ax'); g.fn(f, 0, 8, 'gd'); g.seg(v.x, 0, v.x, f(v.x), 'gd'); g.dot(0, v.l, 'pt gold', 4.5); g.t(0, v.l, 'λ', 'm gold', 9, -8); g.t(v.x, 0, 'x', 'm', 9, -8); if (1 / v.l <= 8) { g.seg(1 / v.l, 0, 1 / v.l, f(1 / v.l), 'aux dash'); g.t(1 / v.l, f(1 / v.l), '1/λ', 'm', 6, -8); } g.say('$P(X\\le ' + tx(v.x, 1) + ')=1-e^{-\\lambda x}=' + tx(1 - exp(-v.l * v.x), 4) + '$ (zlatá plocha). $' + E + 'X=\\frac1\\lambda=' + tx(1 / v.l) + '$, $' + V + 'X=\\frac1{\\lambda^2}=' + tx(1 / v.l / v.l) + '$.'); } });

  scene('e-dilky', { x: [0, 5.2], y: [0, 1.06], h: 380, c: [S('n', 'n', [1, 60, 1], 6, 0), S('x', 'x', [.5, 5, .1], 3, 1), S('l', '\\lambda', [.2, 1.6, .05], .7, 2)], play: ['n', 3, 60, 6500],
    d: function (g, v) {
      var n = v.n, x = v.x, q = v.l * x / n, p = [], i, L = exp(-v.l * x); osa(g, 1); g.seg(0, 0, 0, 1.06, 'ax'); g.t(0, 1, '1', 'n q', 7, -4); g.fn(function (t) { return exp(-v.l * t); }, 0, 5.2, 'gd');
      for (i = 0; i <= n; i++) g.seg(x * i / n, -.0, x * i / n, .025, 'fn'); if (q <= 1) { for (i = 0; i < n; i++) { p.push([x * i / n, pow(1 - q, i)]); p.push([x * (i + 1) / n, pow(1 - q, i)]); } p.push([x, pow(1 - q, n)]); g.poly(p, 'fn'); g.dot(x, pow(1 - q, n), 'pt', 5); } g.seg(x, 0, x, L, 'gd dash'); g.dot(x, L, 'pt gold', 5.5); g.t(x, 0, 'x', 'm', 9, -8);
      g.say(q > 1 ? 'Dílky jsou moc dlouhé: $\\frac{\\lambda x}n=' + tx(q) + '$ není pravděpodobnost. Zvětši $n$.' : 'V jednom dílku nastane událost s pravděpodobností $\\frac{\\lambda x}n=' + tx(q, 3) + '$, v žádném z $n$ dílků nenastane s pravděpodobností $(1-\\frac{\\lambda x}n)^n=' + tx(pow(1 - q, n), 4) + '$. Limita je $e^{-\\lambda x}=' + tx(L, 4) + '$.');
    } });

  scene('e-pamet', { x: [0, 9], y: [0, 1.1], h: 380, c: [S('s', 's', [0, 4, .1], 2, 1), S('t', 't', [.1, 3, .1], 1, 1), S('l', '\\lambda', [.3, 1, .05], .8, 2)], play: ['s', 0, 4, 5600],
    d: function (g, v) { var l = v.l, f = function (x) { return l * exp(-l * x); }, h = function (x) { return f(x - v.s); }; osa(g, 1); plocha(g, h, v.s + v.t, 9, 'hist'); plocha(g, f, v.t, 9, 'wash layer'); g.seg(0, 0, 0, 1.1, 'ax'); g.fn(f, 0, 9, 'gd'); g.seg(v.s, 0, v.s, l, 'aux dash'); g.fn(h, v.s, 9, 'fn'); g.dot(v.s, l, 'pt', 4.5); g.dot(0, l, 'pt gold', 4.5); g.seg(v.t, 0, v.t, f(v.t), 'gd'); g.seg(v.s + v.t, 0, v.s + v.t, f(v.t), 'fn'); g.t(v.t, 0, 't', 'm gold', -6, -8, 'end'); g.t(v.s + v.t, 0, 's+t', 'm', -6, -8, 'end'); if (v.s > .3) g.t(v.s, l, 's', 'm', 0, -10, 'middle'); g.say('Víme, že $X\\gt s=' + tx(v.s, 1) + '$. Hustota za této podmínky (bíle) je původní hustota (zlatě) posunutá o $s$. $P(X\\gt s+t\\mid X\\gt s)=P(X\\gt t)=e^{-\\lambda t}=' + tx(exp(-l * v.t), 4) + '$, na $s$ nezáleží.'); } });

  /* ==================== GAMA ==================== */
  scene('g-hustota', { x: [0, 16], y: [0, .6], h: 380, c: [S('a', 'a', [.3, 3, .1], 1, 1), S('p', 'p', [.5, 12, .1], 3, 1)], play: ['p', .6, 9, 6000],
    d: function (g, v) { var f = function (x) { return gam(x, v.a, v.p); }, m = v.p / v.a; osa(g, 2); g.seg(0, 0, 0, .6, 'ax'); g.fn(f, .0005, 16, 'gd', 2400); if (m <= 16) { g.seg(m, 0, m, Math.min(.6, f(m)), 'gd dash'); g.t(m, 0, 'p/a', 'm', 8, -8); } g.say('$' + E + 'X=\\frac pa=' + tx(m) + '$, $' + V + 'X=\\frac p{a^2}=' + tx(v.p / v.a / v.a) + '$. ' + (v.p < .999 ? 'Pro $p\\lt1$ hustota u nuly roste nade všechny meze.' : v.p < 1.001 ? 'Pro $p=1$ je to exponenciální rozdělení $\\mathrm{Exp}(a)$.' : 'Pro $p\\gt1$ má hustota maximum v bodě $\\frac{p-1}a=' + tx((v.p - 1) / v.a) + '$.')); } });

  scene('g-cekani', { stack: true, p: [{ x: [0, 16], y: [0, 12] }, { x: [0, 16], y: [0, .5] }], h: 500, hs: 440, c: [S('p', 'p', [1, 8, 1], 3, 0), S('a', 'a', [.5, 2, .1], 1, 1), { k: 's', b: 'Nový výběr', v: 1 }], play: ['p', 1, 7, 6000],
    d: function (g, v) {
      var r = rnd(v.s + 21), z = [], i, j, x, y, p = v.p, a = v.a; g.panel(0); for (i = 0; i < 1000; i++) { x = 0; y = 11.4 - i; for (j = 1; j <= 8; j++) { x += -log(1 - r()) / a; if (i < 12) { if (j < p) g.dot(x, y, 'pt', 2.8); if (j === p) { g.seg(0, y, Math.min(16, x), y, 'aux thin'); g.dot(x, y, 'pt gold', 4.4); } } if (j === p) z.push(x); } } g.seg(0, 0, 0, 12, 'ax');
      g.panel(1); var t = p > 1 ? gam((p - 1) / a, a, p) : a; g.range([0, 16], [0, t * 1.25]); hist(g, z, 0, 16, .5); osa(g, 2); g.fn(function (q) { return gam(q, a, p); }, p === 1 ? 0 : .001, 16, 'gd', 900); if (p === 1) g.dot(0, a, 'pt gold', 3.4); var s = 0; z.forEach(function (q) { s += q; });
      g.say('Nahoře je 12 řádků, v každém ' + (p === 1 ? 'doba čekání na první událost.' : 'se po sobě sčítá $p=' + p + '$ exponenciálních dob čekání, zlatý bod je jejich součet.') + ' Dole je histogram $1000$ takových součtů a hustota $\\Gamma(a,p)$. Průměr součtů je $' + tx(s / 1000) + '$, střední hodnota $\\frac pa=' + tx(p / a) + '$.');
    } });

  scene('g-normal', { x: [-4, 5], y: [0, .5], h: 370, c: [S('p', 'p', [1, 100, 1], 4, 0)], play: ['p', 1, 100, 7000],
    d: function (g, v) { var p = v.p, w = sqrt(p), f = function (z) { return w * gam(p + z * w, 1, p); }, t = p > 1 ? w * gam(p - 1, 1, p) : 1; g.range([-4, 5], [0, Math.max(.44, t * 1.08)]); osa(g, 1); g.fn(function (z) { return nor(z, 0, 1); }, -4, 5, 'aux'); g.fn(f, Math.max(-4, -w + 1e-9), 5, 'gd', 1200); if (w < 4) { g.seg(-4, 0, -w, 0, 'gd'); if (p === 1) g.seg(-1, 0, -1, 1, 'gd dash'); } g.say('Zlatě je hustota veličiny $\\frac{X-' + E + 'X}{\\sqrt{' + V + 'X}}$ pro $X\\sim\\Gamma(a,' + p + ')$, na $a$ nezáleží. Šedě je $N(0,1)$. ' + (p < 10 ? 'Pro malé $p$ je hustota nesouměrná s delším pravým chvostem.' : p < 50 ? 'S rostoucím $p$ se nesouměrnost ztrácí.' : 'Pro velké $p$ se obě hustoty skoro kryjí.')); } });

  window.ROZ = { lg: lg, GQ: GQ, IB: IB, nor2: nor2, stu: stu, stu2: stu2, gam: gam, chi: chi, chiQ: chiQ, cau: cau, lap: lap };
})();
