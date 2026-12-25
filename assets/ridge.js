/* Úvod: tečkový povrch. Každá řada je rozdělení výnosů simulované řady GARCH(1,1) v jednom okamžiku,
   nejnovější řada je vpředu (žlutá křivka) a starší ustupují dozadu. */
(function () {
  var OMEGA = 0.125, ALPHA = 0.06, BETA = 0.935, DF = 5;     // bp^2, dlouhodobá volatilita 5 bp
  var STEPS = 20, ROW_MS = 120, HALF = 30, DECAY = 0.90;     // kroků na řadu, čas na řadu, rozsah osy v bp, zapomínání
  var q = /[?&]seed=(\d+)/.exec(location.search), seed = q ? +q[1] : (Math.random() * 1e9) | 0;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function gauss() { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185307 * rnd()); }
  function shock() { var c = 0; for (var k = 0; k < DF; k++) { var g = gauss(); c += g * g; } return gauss() / Math.sqrt(c / DF) * Math.sqrt((DF - 2) / DF); }
  window.SIM = { rnd: rnd, gauss: gauss, shock: shock };

  var cv = document.getElementById('ridge'); if (!cv) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = innerWidth < 760;
  var C = small ? 270 : 640, R = small ? 130 : 230;

  /* ---------- simulace ---------- */
  var v2 = OMEGA / (1 - ALPHA - BETA), logp = 0, last = 0, peakP = 0, dd = 0, dens = new Float32Array(C), prev = new Float32Array(C), mass = 0;
  var BW = 0.85, dx = 2 * HALF / (C - 1), reach = Math.ceil(3.2 * BW / dx);
  function row() {
    var i, k, s;
    prev.set(dens);
    for (i = 0; i < C; i++) dens[i] *= DECAY;
    mass *= DECAY;
    for (s = 0; s < STEPS; s++) {
      var e = Math.sqrt(v2) * shock();
      v2 = OMEGA + ALPHA * e * e + BETA * v2; if (v2 > 200) v2 = 200;
      logp += e / 1e4; last = e; if (logp > peakP) peakP = logp; dd = Math.exp(logp - peakP) - 1;
      mass += 1;
      var c = (e + HALF) / dx, a = Math.max(0, Math.ceil(c - reach)), b = Math.min(C - 1, Math.floor(c + reach));
      for (k = a; k <= b; k++) { var z = (k - c) * dx / BW; dens[k] += Math.exp(-z * z / 2) * 0.3989 / BW; }
    }
  }
  function h(d) { return mass ? d / mass * 9.2 : 0; }          // hustota (1/bp) na výšku ve scéně

  /* ---------- ukazatele ---------- */
  function set(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
  function tape() {
    var s = Math.sqrt(v2);
    set('i-p', (100 * Math.exp(logp)).toFixed(2));
    set('i-r', (last >= 0 ? '+' : '−') + Math.abs(last).toFixed(1) + ' bp');
    set('i-s', s.toFixed(1) + ' bp'); set('i-v', (1.645 * s).toFixed(1) + ' bp'); set('i-d', (dd * 100).toFixed(2).replace('-', '−') + '%');
  }

  /* ---------- WebGL ---------- */
  var gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  for (var w = 0; w < 60; w++) row();
  tape();
  if (!gl) { cv.style.display = 'none'; if (!still) setInterval(function () { row(); tape(); }, 400); return; }

  var VS = 'attribute vec3 g;attribute float y;uniform mat4 m;uniform float head,frac,rows,rise,px;uniform vec4 fade;varying float a;' +
    'void main(){float age=mod(head-g.y+rows,rows)+frac;float d=age/rows;' +
    'float up=smoothstep(0.,1.,clamp(rise*1.9-abs(g.x)*.7-d*.25,0.,1.));' +
    'float hh=y*up;vec4 p=m*vec4(g.x*3.3,hh,-d*3.5,1.);gl_Position=p;vec2 q=p.xy/p.w;' +
    'float far=1.-smoothstep(.72,1.,d);float near=smoothstep(0.,.035,d);' +
    'float lift=smoothstep(.0,.55,hh);' +
    'a=(.15+.60*lift+.32*g.z*g.z)*far*near*(.45+.55*rise)*(1.-.86*(1.-smoothstep(fade.x,fade.y,q.x))*smoothstep(fade.z,fade.w,q.y));' +
    'gl_PointSize=px*(.60+.62*g.z*g.z)*(2.75/p.w);}';
  var FS = 'precision mediump float;varying float a;' +
    'void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float k=a*(1.-smoothstep(.45,1.,r));' +
    'vec3 c=vec3(.93,.955,1.);gl_FragColor=vec4(c*k,k);}';
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  var U = {}; ['m', 'head', 'frac', 'rows', 'rise', 'px', 'fade'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
  var aG = gl.getAttribLocation(P, 'g'), aY = gl.getAttribLocation(P, 'y');
  gl.enableVertexAttribArray(aG); gl.enableVertexAttribArray(aY);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  var grid = new Float32Array(C * R * 3), jit = new Float32Array(C * R), i, j;
  for (j = 0; j < R; j++) for (i = 0; i < C; i++) {
    var n = j * C + i, o = (rnd() - 0.5) * 1.5; jit[n] = o;
    grid[n * 3] = (i + o) / (C - 1) * 2 - 1; grid[n * 3 + 1] = j; grid[n * 3 + 2] = rnd();
  }
  var bG = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bG); gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
  var bY = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bY); gl.bufferData(gl.ARRAY_BUFFER, C * R * 4, gl.DYNAMIC_DRAW);
  var head = 0, line = new Float32Array(C);
  function put() {
    for (var k = 0; k < C; k++) { var f = k + jit[head * C + k], a = Math.max(0, Math.min(C - 2, Math.floor(f))); line[k] = h(dens[a] + (dens[a + 1] - dens[a]) * (f - a)); }
    gl.bindBuffer(gl.ARRAY_BUFFER, bY); gl.bufferSubData(gl.ARRAY_BUFFER, head * C * 4, line);
  }
  for (j = 0; j < R; j++) { head = j; row(); put(); }
  row();

  /* ---------- kamera ---------- */
  var W = 1, H = 1, D = 1, M = new Float32Array(16), mx = 0, my = 0, cx = 0, cy = 0, tilt = 0;
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function camera() {
    var asp = W / H, wide = asp > 1.05;
    var yaw = -0.10 + cx * 0.09, el = 0.25 + cy * 0.05 + tilt * 0.75, dist = wide ? 2.8 : 3.7, tx = 0, ty = wide ? 0.42 : 0.62, tz = -0.75;
    var eye = [tx + Math.sin(yaw) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(yaw) * Math.cos(el) * dist];
    var z = norm([eye[0] - tx, eye[1] - ty, eye[2] - tz]), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
    var V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
    var f = wide ? 1.85 : 1.75, n = 0.05, fa = 20, ox = wide ? 0.32 : 0, oy = wide ? -0.21 : -0.52;     // posun kresby: vrchol vpravo od nadpisu
    var Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, -ox, -oy, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += Pm[k * 4 + r] * V[c * 4 + k]; M[c * 4 + r] = s; }
  }
  function project(x, y, z) { var w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [((M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5) * W, (1 - ((M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5 + .5)) * H]; }

  /* ---------- žlutá křivka: nejnovější rozdělení, čistý vektor ---------- */
  var ax = document.getElementById('axis');
  ax.innerHTML = '<svg><path/></svg>'; var yel = ax.querySelector('path'), YN = small ? 150 : 320;
  function now(frac, rise) {
    var d = '';
    for (var k = 0; k <= YN; k++) {
      var u = k / YN, f = u * (C - 1), a = Math.min(C - 2, f | 0), w = f - a, p0 = prev[a] + (prev[a + 1] - prev[a]) * w, p1 = dens[a] + (dens[a + 1] - dens[a]) * w;
      var up = Math.max(0, Math.min(1, rise * 1.9 - Math.abs(u * 2 - 1) * .7)); up = up * up * (3 - 2 * up);
      var p = project((u * 2 - 1) * 3.3, h(p0 + (p1 - p0) * frac) * up, 0); d += (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    }
    yel.setAttribute('d', d); yel.style.opacity = 1 - tilt * .6;
  }

  /* ---------- popisky osy ---------- */
  var marks = [], step = small ? 20 : 10;
  for (var b = -30; b <= 30; b += step) if (!small || Math.abs(b) <= 20) { var sp = document.createElement('span'); sp.textContent = (b > 0 ? '+' : b < 0 ? '−' : '') + Math.abs(b) + (b === 0 ? ' bp' : ''); ax.appendChild(sp); marks.push([b, sp]); }
  function axis() { marks.forEach(function (k) { var p = project(k[0] / HALF * 3.3, 0, 0); k[1].style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + (p[1] + 14).toFixed(1) + 'px) translateX(-50%)'; k[1].style.opacity = p[1] > H - 82 ? 0 : Math.max(0, 1 - tilt * 3); }); }

  function size() {
    var r = cv.getBoundingClientRect(); D = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height);
  }
  function draw(frac, rise) {
    camera();
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(U.m, false, M); gl.uniform1f(U.head, head); gl.uniform1f(U.frac, frac); gl.uniform1f(U.rows, R); gl.uniform1f(U.rise, rise);
    gl.uniform1f(U.px, 1.7 * D * Math.max(.8, Math.min(1.25, H / 860))); var wd = W / H > 1.05; gl.uniform4f(U.fade, wd ? -.42 : 5, wd ? .02 : 6, wd ? -.46 : -.12, wd ? -.12 : .16);
    gl.bindBuffer(gl.ARRAY_BUFFER, bG); gl.vertexAttribPointer(aG, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bY); gl.vertexAttribPointer(aY, 1, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, C * R);
    now(frac, rise);
    axis();
  }

  var acc = 0, lt = 0, t0 = 0, on = true, raf = 0;
  function frame(t) {
    raf = 0; if (!on || document.hidden) { lt = 0; return; }
    if (!t0) t0 = t; var dt = lt ? Math.min(100, t - lt) : 16; lt = t; acc += dt;
    while (acc >= ROW_MS) { acc -= ROW_MS; head = (head + 1) % R; put(); row(); tape(); }
    var k = 1 - Math.exp(-dt / 260); cx += (mx - cx) * k; cy += (my - cy) * k;
    tilt += (Math.max(0, Math.min(1, scrollY / H)) - tilt) * (1 - Math.exp(-dt / 120));
    draw(acc / ROW_MS, Math.min(1, (t - t0) / 2600)); raf = requestAnimationFrame(frame);
  }
  function wake() { if (!still && on && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
  size(); if (still) draw(1, 1); else wake();
  addEventListener('resize', function () { size(); if (still) draw(1, 1); });
  document.addEventListener('visibilitychange', wake);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; wake(); }).observe(cv);
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
    var ms = document.getElementById('mesh'); ms.style.setProperty('--mx', e.clientX + 'px'); ms.style.setProperty('--my', (e.clientY + scrollY) + 'px');
  }, { passive: true });
})();
