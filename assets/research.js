/* Bakalářská práce: tečkový povrch v rámu (vzájemná informace) a svazek možných cest (entropie). */
(function () {
  var S = window.SIM, $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function f1(x) { return x.toFixed(1); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  window.FIG = {};

  /* ================= INFORMACE: co dnešek říká o zítřku ================= */
  /* Ornsteinův–Uhlenbeckův proces v rovině: X_t = e^(-t) X_0 + sqrt(1 - e^(-2t)) Z, Z ~ N(0, I).
     Shora dolů roste horizont t. Trychtýř = nejlepší předpověď e^(-t) X_0, druhá plocha = realizace X_t.
     Jas trychtýře klesá s podílem vysvětleného rozptylu e^(-2t). Vzájemná informace: -log2(1 - e^(-2t)) bitů. */
  (function () {
    var cv = $('sheet'), ov = $('sheetlines'); if (!cv) return;
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), small = innerWidth < 760;
    var TM = 2.3, HY = 2.75, BX = 1.62, BZ = 1.25, NU = small ? 170 : 300, NV = small ? 140 : 210, DU = small ? 210 : 420, DV = small ? 170 : 330, ND = DU * DV;
    function bits(t) { return -Math.log2(1 - Math.exp(-2 * t)); }
    window.FIG.bits = bits;
    if (!gl) { cv.style.display = 'none'; return; }
    var COM = 'uniform mat4 m;uniform float t,px,rise;varying vec4 c;' +
      'vec2 x0(float u){float a=u*2.-1.;return vec2(1.62*a+.16*sin(5.2*a+t*.21),.95*sin(4.1*a+.7+t*.17)+.42*sin(8.3*a-t*.13));}' +
      'vec2 warp(float u,float v){return vec2(.16*sin(7.*v+4.*u+t*.3),.26*sin(6.*v-5.*u-t*.24))*v*(1.-v)*3.;}';
    var VM = 'attribute vec2 g;' + COM + 'void main(){float v=fract(g.y+t*.006),h=v*2.3,e=exp(-h);vec2 q=x0(g.x)*e+warp(g.x,v)*e;vec4 p=m*vec4(q.x,2.75-5.5*v,q.y,1.);gl_Position=p;' +
      'float a=mix(.20,1.,e*e)*smoothstep(0.,.012,v)*smoothstep(1.,.86,v)*smoothstep(v*.8,v*.8+.25,rise);c=vec4(vec3(.93,.955,1.)*a,a);gl_PointSize=px*(5.8/p.w);}';
    /* šum Z má v každém bodě rozdělení N(0,1): zpočátku je společný pro sousední vlákna (součet kosinů), později nezávislý */
    var VD = 'attribute vec4 g;' + COM +
      'float fld(vec2 q,float s){float z=0.;for(int i=0;i<7;i++){float k=float(i)+s;vec2 w=vec2(5.+9.*fract(k*.6180),4.+11.*fract(k*.7549))*(fract(k*.3819)>.5?vec2(1.,1.):vec2(1.,-1.));z+=cos(dot(w,q)+k*2.4+t*(.12+.16*fract(k*.271)));}return z*.5345;}' +
      'void main(){float v=fract(g.y+t*.006),h=v*2.3+.004,e=exp(-h),s=sqrt(1.-e*e),mm=smoothstep(.16,.80,v);mm*=mm;' +
      'vec2 uv=vec2(g.x,v),z=sqrt(1.-mm)*vec2(fld(uv,1.3),fld(uv,20.7))+sqrt(mm)*g.zw;' +
      'vec2 q=x0(g.x)*e+s*z;vec4 p=m*vec4(q.x,2.75-5.5*v,q.y,1.);gl_Position=p;' +
      'float rn=fract(sin(dot(g.zw,vec2(12.9,78.2)))*437.5),a=mix(.42,.14+.86*rn*rn,mm)*s*smoothstep(0.,.03,v)*smoothstep(1.,.80,v)*smoothstep(v*.8,v*.8+.25,rise)*(1.-smoothstep(.80,1.,abs(p.x/p.w)));' +
      'vec3 w=vec3(.86,.90,1.),am=vec3(.95,.74,.42),vi=vec3(.45,.38,.98);float sd=smoothstep(.0,1.3,q.x);vec3 co=mix(w,am,.75*sd*smoothstep(.36,.50,v)*(1.-smoothstep(.56,.68,v)));co=mix(co,vi,.85*sd*smoothstep(.56,.74,v));' +
      'c=vec4(co*a,a);gl_PointSize=px*mix(.80,.55+.95*rn,mm)*(5.8/p.w);}';
    var FS = 'precision mediump float;varying vec4 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=c*(1.-smoothstep(.45,1.,r));}';
    function prog(v) {
      function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
      var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, v)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
      var o = { p: P, g: gl.getAttribLocation(P, 'g') }; ['m', 't', 'px', 'rise'].forEach(function (n) { o[n] = gl.getUniformLocation(P, n); }); return o;
    }
    var A = prog(VM), B = prog(VD), i, j, n = 0, ga = new Float32Array(NU * NV * 2), gb = new Float32Array(ND * 4);
    for (j = 0; j < NV; j++) for (i = 0; i < NU; i++) { ga[n++] = i / (NU - 1); ga[n++] = j / (NV - 1); }
    for (i = 0; i < ND; i++) { gb[i * 4] = (i % DU + .5 * (S.rnd() - .5)) / (DU - 1); gb[i * 4 + 1] = ((i / DU | 0) + .5) / DV; gb[i * 4 + 2] = S.gauss(); gb[i * 4 + 3] = S.gauss(); }
    var ba = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ba); gl.bufferData(gl.ARRAY_BUFFER, ga, gl.STATIC_DRAW);
    var bb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bb); gl.bufferData(gl.ARRAY_BUFFER, gb, gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    var W = 1, H = 1, D = 1, M = new Float32Array(16), mx = 0, cx = 0;
    function cam(yaw) {
      var el = .10, dist = 6.6, eye = [Math.sin(yaw) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(yaw) * Math.cos(el) * dist], l = Math.hypot(eye[0], eye[1], eye[2]);
      var z = eye.map(function (v) { return v / l; }), x = [z[2], 0, -z[0]], q = Math.hypot(x[0], x[2]); x = [x[0] / q, 0, x[2] / q];
      var y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      var V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, -l, 1], f = Math.min(1.68, 2.62 * W / H), a = W / H, P = [f / a, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.01, -1, 0, 0, -.2, 0];
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += P[k * 4 + r] * V[c * 4 + k]; M[c * 4 + r] = s; }
    }
    function pr(x, y, z) { var w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5) * W, (.5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5) * H]; }
    function pt(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    var TK = [.1, .5, 1, 2], g = '<path class="fr"/><path class="cn"/><path class="sl"/><g class="rd"><line/><text class="b"></text><text class="u"></text></g>';
    TK.forEach(function (t) { g += '<g class="tk"><line/><text>' + t.toFixed(1) + '</text></g>'; }); g += '<text class="tl">Horizon τ</text>';
    ov.innerHTML = g; var q = function (s) { return ov.querySelector(s); }, fr = q('.fr'), cn = q('.cn'), sl = q('.sl'), rl = q('.rd line'), rb = q('.rd .b'), ru = q('.rd .u'), tk = ov.querySelectorAll('.tk');
    function lines(h) {
      var d = '', k, z, y = HY;
      for (k = 0; k < 8; k++) { z = -BZ + 2 * BZ * k / 7; d += 'M' + pt(pr(-BX, y, z)) + 'L' + pt(pr(BX, y, z)) + 'L' + pt(pr(BX, -y, z)) + 'L' + pt(pr(-BX, -y, z)) + 'Z'; } fr.setAttribute('d', d);
      d = ''; [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(function (s) { d += 'M' + pt(pr(s[0] * BX, s[1] * y, -BZ)) + 'L' + pt(pr(s[0] * BX, s[1] * y, BZ)); }); cn.setAttribute('d', d);
      function Y(t) { return HY - 2 * HY * t / TM; }
      var yy = Y(h); sl.setAttribute('d', 'M' + pt(pr(-BX, yy, -BZ)) + 'L' + pt(pr(BX, yy, -BZ)) + 'L' + pt(pr(BX, yy, BZ)) + 'L' + pt(pr(-BX, yy, BZ)) + 'Z');
      var a = pr(BX, yy, BZ), e = small ? 10 : 26, b = bits(h); rl.setAttribute('x1', a[0]); rl.setAttribute('y1', a[1]); rl.setAttribute('x2', a[0] + e); rl.setAttribute('y2', a[1]);
      rb.setAttribute('x', a[0] + e + 8); rb.setAttribute('y', a[1] + 7); rb.textContent = b.toFixed(b < .1 ? 3 : 2); ru.setAttribute('x', a[0] + e + 8); ru.setAttribute('y', a[1] + 27); ru.textContent = 'bits left';
      if (small) { rb.setAttribute('text-anchor', 'end'); ru.setAttribute('text-anchor', 'end'); rb.setAttribute('x', a[0] - 6); ru.setAttribute('x', a[0] - 6); rb.setAttribute('y', a[1] + 32); ru.setAttribute('y', a[1] + 50); rl.setAttribute('x2', a[0]); }
      TK.forEach(function (t, k) { var p = pr(-BX, Y(t), BZ), l = tk[k].firstChild, x = tk[k].lastChild; l.setAttribute('x1', p[0] - 6); l.setAttribute('x2', p[0] - 16); l.setAttribute('y1', p[1]); l.setAttribute('y2', p[1]); x.setAttribute('x', p[0] - 24); x.setAttribute('y', p[1] + 4); });
      var tt = pr(-BX, HY, BZ), tl = q('.tl'); tl.setAttribute('x', tt[0]); tl.setAttribute('y', tt[1] - 16);
    }
    function size() { var r = cv.getBoundingClientRect(); D = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height); ov.setAttribute('viewBox', '0 0 ' + W + ' ' + H); }
    function draw(t, rise, h) {
      cam(-.17 + .08 * Math.sin(t * .22) + cx * .15); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      [[B, bb, 4, ND, 1.7], [A, ba, 2, NU * NV, 1.75]].forEach(function (x) {
        var o = x[0]; gl.useProgram(o.p); gl.uniformMatrix4fv(o.m, false, M); gl.uniform1f(o.t, t); gl.uniform1f(o.px, x[4] * D * Math.max(.8, H / 860)); gl.uniform1f(o.rise, rise);
        gl.bindBuffer(gl.ARRAY_BUFFER, x[1]); gl.enableVertexAttribArray(o.g); gl.vertexAttribPointer(o.g, x[2], gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, x[3]);
      });
      lines(h);
    }
    var on = false, raf = 0, lt = 0, t = 20, rise = still ? 1.3 : 0, h = .12;
    function goal() { var r = cv.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .60 - r.top) / (r.height * .92))); return .06 + p * 2.05; }
    function frame(n) {
      raf = 0; if (!on || document.hidden) { lt = 0; return; }
      var dt = lt ? Math.min(.05, (n - lt) / 1000) : .016; lt = n; t += dt; rise = Math.min(1.3, rise + dt / 1.9); cx += (mx - cx) * (1 - Math.exp(-dt / .3)); h += (goal() - h) * (1 - Math.exp(-dt / .16));
      draw(t, rise, h); raf = requestAnimationFrame(frame);
    }
    function wake() { if (!still && on && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
    size(); draw(t, rise, still ? .5 : h);
    addEventListener('resize', function () { size(); draw(t, rise, h); });
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') mx = e.clientX / innerWidth * 2 - 1; }, { passive: true });
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; wake(); }, { threshold: .05 }).observe(cv); document.addEventListener('visibilitychange', wake);
  })();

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

  var w = innerWidth, rt; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(FIG.rebuildPaths, 140); });
})();
