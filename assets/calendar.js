/* Kalendář cvičení. Nic se tu nedoplňuje ručně: názvy, data i odkazy se čtou ze seznamu cvičení na stránce (li.sess). */
(function () {
  var $ = function (id) { return document.getElementById(id); }, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function f1(x) { return x.toFixed(1); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  (function () {
    var box = $('ring'), rows = [].slice.call(document.querySelectorAll('.sess')); if (!box || !rows.length) return;
    var SES = rows.map(function (e) {
      var h = e.querySelector('h3').cloneNode(true); [].forEach.call(h.querySelectorAll('sup'), function (s) { s.textContent = '^' + s.textContent; });
      return { el: e, n: e.querySelector('.no').textContent, t: h.textContent.trim(),
        d: (e.querySelector('.date').textContent.match(/\d+\.\s*\d+\./g) || []).map(function (x) { return x.match(/\d+/g).map(Number); }).filter(function (d) { return d[1] >= 10; }),
        m: [].map.call(e.querySelectorAll('.lk a'), function (a) { return [a.textContent.replace(/\s*\(PDF\)/, ''), a.getAttribute('href')]; }) };
    }).filter(function (s) { return s.d.length; });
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
    var on = 0, geo, svg;

    function show(i) {
      on = i; var s = SES[i];
      SES.forEach(function (o) { o.el.classList.toggle('on', o === s); });
      if (svg) [].forEach.call(svg.querySelectorAll('.ses'), function (e) { e.classList.toggle('on', +e.dataset.i === i); });
    }
    function build() {
      var W = box.clientWidth, wide = W > 760, lab = W > 640;
      var R = wide ? 238 : lab ? 200 : Math.min(150, W * .4), cx = lab ? W * .575 : W / 2, up = lab ? 175 : 30, dn = lab ? 235 : 30, cy = R + 34 + up, H = cy + R + 34 + dn;
      var a0 = 60, da = 360 / DAYS, r0 = R * .47;                      // prosinec míří doprava, tam je volné místo pro vybrané cvičení
      function A(d) { return (a0 + (d + .5) * da) * Math.PI / 180; }
      function P(r, a) { return f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a)); }
      function xy(r, a) { return 'x="' + f1(cx + r * Math.cos(a)) + '" y="' + f1(cy + r * Math.sin(a)) + '"'; }
      function along(r, a, cls, txt, extra) {                             // text vedený paprskem, vlevo otočený, aby šel číst
        var dg = a * 180 / Math.PI % 360, fl = dg > 90 && dg < 270;
        return '<text class="' + cls + '" transform="translate(' + P(r, a) + ') rotate(' + f1(fl ? dg - 180 : dg) + ')" text-anchor="' + (fl ? 'end' : 'start') + '" dy=".35em"' + (extra || '') + '>' + txt + '</text>';
      }
      var g = '<svg viewBox="0 0 ' + W + ' ' + f1(H) + '" aria-hidden="true">', d, k;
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
        g += '<g class="ses" data-i="' + i + '">';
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
      });
      show(on); ballSize();
    }

    /* střed: plocha z = sin(a r)/(a r) nad kruhem. V počátku není definovaná, ale limita je pro každé a rovna 1, vrchol proto zůstává na místě. */
    var cv = $('ball'), c2 = cv.getContext('2d'), pts = [], B = 0, D = 1, RINGS = 46;
    for (var i = 0; i < RINGS; i++) { var q = (i + .55) / RINGS, n = Math.max(10, Math.round(q * 84)); for (var j = 0; j < n; j++) { var w = (j + (i % 2) / 2) / n * 6.2831853; pts.push([q, Math.cos(w), Math.sin(w)]); } }
    function ballSize() { B = geo.r * 2.5; D = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = Math.round(B * D); cv.style.width = cv.style.height = B + 'px'; cv.style.left = (geo.cx - B / 2) + 'px'; cv.style.top = (geo.cy - B / 2) + 'px'; ball(still ? 2600 : performance.now()); }
    function ball(t) {
      var a = 13 + 5 * Math.sin(t / 3400), ro = t / 9000, cr = Math.cos(ro), sr = Math.sin(ro), R = B / 2 * .80, el = .46, ce = Math.cos(el), se = Math.sin(el);
      c2.setTransform(D, 0, 0, D, 0, 0); c2.clearRect(0, 0, B, B); c2.fillStyle = '#eef2fb';
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], u = a * p[0], h = Math.sin(u) / u, x = p[0] * (p[1] * cr - p[2] * sr), z = p[0] * (p[1] * sr + p[2] * cr), X = x, Y = h * .95 * ce - z * se - .22, Z = z * ce + h * .95 * se, k = 1 / (1 - Z * .16), v = (Z + 1.3) / 2.6;
        c2.globalAlpha = Math.min(1, .16 + .5 * v + .55 * Math.max(0, h)); c2.beginPath(); c2.arc(B / 2 + X * R * k, B / 2 - Y * R * k, .6 + .75 * v, 0, 6.2832); c2.fill();
      }
      c2.globalAlpha = 1;
    }
    var vis = false, raf = 0;
    function loop(t) { raf = 0; if (!vis || document.hidden) return; ball(t); raf = requestAnimationFrame(loop); }
    rows.forEach(function (e) { var i = SES.map(function (s) { return s.el; }).indexOf(e); if (i < 0) return; e.addEventListener('pointerenter', function () { show(i); }); e.addEventListener('focusin', function () { show(i); }); });
    build();
    if (!still) {
      new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(cv);
      document.addEventListener('visibilitychange', function () { if (vis && !raf && !document.hidden) raf = requestAnimationFrame(loop); });
      box.classList.add('wait'); new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); box.classList.remove('wait'); } }, { threshold: .25 }).observe(box);
    }
    var ww = innerWidth, rt; addEventListener('resize', function () { if (innerWidth === ww) return; ww = innerWidth; clearTimeout(rt); rt = setTimeout(build, 140); });
  })();
})();
