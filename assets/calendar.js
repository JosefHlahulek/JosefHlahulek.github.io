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
    var on = 0, geo, svg, rays = [];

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
        var s = [0, 31, 61][i], cutp = [s - 1], best = 0, at = 0;            // jméno měsíce patří do nejširší mezery mezi cvičeními
        for (d = s; d < s + mo[1]; d++) if (busy[d]) cutp.push(d); cutp.push(s + mo[1]);
        for (k = 1; k < cutp.length; k++) if (cutp[k] - cutp[k - 1] > best) { best = cutp[k] - cutp[k - 1]; at = (cutp[k] + cutp[k - 1]) / 2; }
        var mid = A(at), deg = mid * 180 / Math.PI % 360, bot = deg > 20 && deg < 160, rr = R - (bot ? 13 : 25), a1 = mid - .9, a2 = mid + .9;
        g += '<path id="mo' + i + '" fill="none" d="M' + (bot ? P(rr, a2) + 'A' + rr + ' ' + rr + ' 0 0 0 ' + P(rr, a1) : P(rr, a1) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + P(rr, a2)) + '"/><text class="mo" text-anchor="middle"' + (i === 2 ? ' style="opacity:.45"' : '') + '><textPath href="#mo' + i + '" startOffset="50%">' + ['Říjen', 'Listopad', 'Prosinec'][i] + '</textPath></text>';
      });
      var o = 0; rays = [];
      SES.forEach(function (s, i) {
        g += '<g class="ses" data-i="' + i + '">';
        s.d.forEach(function (x) {
          var a = A(idx(x)), q = a * 180 / Math.PI % 360, f = q > 0 && q < 180, e = R - 40;
          rays.push({ a: a, n: s.m.length, i: i, k: o++ });
          g += '<path d="M' + P(r0, a) + 'L' + P(R + 30, a) + '" stroke="transparent" stroke-width="22"/><circle cx="' + f1(cx + (R + 8) * Math.cos(a)) + '" cy="' + f1(cy + (R + 8) * Math.sin(a)) + '" r="14" fill="transparent"/>';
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
      box.innerHTML = g + '</svg>'; svg = box.firstChild; geo = { cx: cx, cy: cy, r: r0, R: R };
      [].forEach.call(svg.querySelectorAll('.ses'), function (e) {
        var i = +e.dataset.i;
        e.addEventListener('pointerenter', function (v) { if (v.pointerType !== 'touch') show(i); });
        e.addEventListener('click', function () { show(i); });
      });
      show(on); ballSize();
    }

    /* střed: jednotková koule, kterou matice A(t) = I + s (A - I) natahuje na elipsoid. Z jeho povrchu vylétají tečky,
       za každý materiál jedna, a letí po paprsku k datu cvičení na obvodu. */
    var cv = $('ball'), c2 = cv.getContext('2d'), NP = 1700, pts = [], B = 0, D = 1, FLY = 5600;
    for (var i = 0; i < NP; i++) { var z = 1 - 2 * (i + .5) / NP, r = Math.sqrt(1 - z * z), ph = i * 2.39996323; pts.push([r * Math.cos(ph), z, r * Math.sin(ph)]); }
    function ballSize() { B = 2 * (geo.R + 34); D = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = Math.round(B * D); cv.style.width = cv.style.height = B + 'px'; cv.style.left = (geo.cx - B / 2) + 'px'; cv.style.top = (geo.cy - B / 2) + 'px'; ball(still ? 3400 : performance.now()); }
    function ball(t) {
      var s = .5 - .5 * Math.cos(t / 2600), ro = t / 5200, cr = Math.cos(ro), sr = Math.sin(ro), S = geo.r * .92, O = B / 2;
      var a = 1 + .30 * s, b = .34 * s, c = 1 - .42 * s, e = 1 + .06 * s, i;
      c2.setTransform(D, 0, 0, D, 0, 0); c2.clearRect(0, 0, B, B);
      /* obrys elipsoidu ve směru d: 1 / sqrt(d' (P P')^-1 d), P je průmět matice do roviny obrazu */
      var xx = (a * a + b * b) * cr * cr + e * e * sr * sr, xy = (a * b + b * c) * cr, yy = b * b + c * c, det = xx * yy - xy * xy;
      rays.forEach(function (q) {
        var dx = Math.cos(q.a), dy = Math.sin(q.a), r0 = S * 1.05 / Math.sqrt((yy * dx * dx + 2 * xy * dx * dy + xx * dy * dy) / det) + 5, r1 = geo.R - 7, sel = q.i === on, col = sel ? '216,160,46' : '236,240,250';
        c2.strokeStyle = 'rgba(' + col + ',' + (sel ? .42 : .15) + ')'; c2.lineWidth = 1; c2.beginPath(); c2.moveTo(O + dx * r0, O + dy * r0); c2.lineTo(O + dx * r1, O + dy * r1); c2.stroke();
        for (var j = 0; j < q.n; j++) {
          var p = ((t / FLY + q.k * .381966 - j * .075) % 1 + 1) % 1, f = p / .58;
          if (f < 1) {
            var u = 1 - Math.pow(1 - f, 1.7), rr = r0 + (r1 - r0) * u, tail = Math.max(r0, rr - 34 * (1 - f) - 8), al = Math.min(1, f * 7);
            var g = c2.createLinearGradient(O + dx * tail, O + dy * tail, O + dx * rr, O + dy * rr); g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(1, 'rgba(' + col + ',' + .85 * al + ')');
            c2.strokeStyle = g; c2.lineWidth = 1.6; c2.beginPath(); c2.moveTo(O + dx * tail, O + dy * tail); c2.lineTo(O + dx * rr, O + dy * rr); c2.stroke();
            c2.fillStyle = 'rgba(' + col + ',' + al + ')'; c2.beginPath(); c2.arc(O + dx * rr, O + dy * rr, 3.3, 0, 6.2832); c2.fill();
          } else if (f < 1.45) {                                     // dopad: kroužek kolem data
            var w = (f - 1) / .45; c2.strokeStyle = 'rgba(' + col + ',' + .75 * (1 - w) * (1 - w) + ')'; c2.lineWidth = 1.2; c2.beginPath(); c2.arc(O + dx * (geo.R + 8), O + dy * (geo.R + 8), 11 + 8 * w, 0, 6.2832); c2.stroke();
          }
        }
      });
      c2.fillStyle = '#eef2fb';
      for (i = 0; i < NP; i++) {
        var p = pts[i], x = a * p[0] + b * p[1], y = b * p[0] + c * p[1], z = e * p[2], X = x * cr + z * sr, Z = z * cr - x * sr, k = 1 / (1 - Z * .10), v = (Z + 1.3) / 2.6;
        c2.globalAlpha = .10 + .85 * Math.max(0, v) * v; c2.beginPath(); c2.arc(O + X * S * k, O - y * S * k, .55 + 1.0 * v, 0, 6.2832); c2.fill();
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
