/* Quant Club: dva kruhy, které se spojí v jeden.
   Křivka v polárních souřadnicích: rho(theta) = 2 sqrt(cos^2 theta + L sin^2 theta), tj. (x^2+y^2)^2 = 4(x^2 + L y^2).
   L = 0: dvě jednotkové kružnice s dotykem v počátku. L = 1: jedna kružnice o poloměru 2. Plocha 2 pi (1 + L).
   Každá částice řeší soustavu  theta' = OM,  r' = OM rho'(theta) + K (rho(theta) - r),  takže rho je invariantní a odchylka klesá jako e^(-K t). */
(function () {
  var cv = document.getElementById('circles'); if (!cv) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth < 760;
  var N = small ? 22000 : 60000, OM = 0.42, K = 0.95, TAIL = 0.5, SPIN = 0.26;
  var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) { cv.style.display = 'none'; return; }
  var seed = 11; function rnd() { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  var ext = gl.getExtension('ANGLE_instanced_arrays'); if (!ext) { cv.style.display = 'none'; return; }

  /* stav: úhel theta a odchylka e = r - rho(theta); vlákno za částicí je přesné řešení téže soustavy o chvíli dřív */
  var age = new Float32Array(N), life = new Float32Array(N), st = new Float32Array(N * 4), look = new Float32Array(N * 2), lam = 0, T = 0, C2 = new Float32Array(N);
  function rho(c2, l) { return 2 * Math.sqrt(c2 + l * (1 - c2)); }
  function born(i) {                                            // náhodný začátek uvnitř křivky, hustší ve dvou protilehlých pásech
    var a, u, k = 0;
    if (i < N * .17) {                                          // šestina částic začíná rovnou u křivky, aby byla vidět celá
      st[i * 4] = rnd() * 6.2831853; st[i * 4 + 1] = .03 * (rnd() - .5); age[i] = 0; life[i] = 5 + 7 * rnd(); return;
    }
    do { a = rnd() * 6.2831853; u = Math.sqrt(rnd()); k++; } while (k < 7 && rnd() > 1.25 * Math.pow(.5 + .5 * Math.cos(2 * (a - T * SPIN) + 2.4 * (1 - u)), 1.7));
    var c = Math.cos(a), R = rho(c * c, lam), e = rnd() < .07 ? .22 * rnd() * rnd() + .02 : R * (u - 1);
    st[i * 4] = a; st[i * 4 + 1] = e; age[i] = 0; life[i] = 1.3 + 3.4 * rnd();
  }
  function move(dt, l2) {
    var E = Math.exp(-K * dt), ch = l2 !== lam, l1 = lam; lam = l2;
    for (var i = 0, j = 0; i < N; i++, j += 4) {
      age[i] += dt; if (age[i] > life[i]) born(i);
      if (ch) { var c = Math.cos(st[j]), q = c * c; st[j + 1] -= rho(q, l2) - rho(q, l1); }                   // křivka se pohnula, částice zatím ne
      st[j] += OM * dt; if (st[j] > 6.2831853) st[j] -= 6.2831853; st[j + 1] *= E;                            // přesný krok soustavy
      st[j + 2] = Math.min(TAIL, age[i]); st[j + 3] = Math.min(1, age[i] / .3) * Math.min(1, (life[i] - age[i]) / .7);
    }
  }
  for (var i = 0; i < N; i++) { look[i * 2] = .0085 * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2831853 * rnd()); look[i * 2 + 1] = .35 + 1.5 * Math.pow(rnd(), 3); born(i); age[i] = rnd() * life[i]; }

  var VS = 'attribute float s;attribute vec4 p;attribute vec2 q;uniform vec2 k;uniform float l,om,kk;varying float n;varying float a;varying float f;' +
    'void main(){float b=s*p.z,th=p.x-om*b,e=p.y*exp(kk*b),c=cos(th),si=sin(th);float R=2.*sqrt(c*c+l*si*si);float r=max(0.,R+e)+q.x;' +
    'n=exp(-e*e/.016);f=exp(-e*e/.42);a=p.w*q.y*(1.-.82*s)*mix(.30+.70*f,.30,n);gl_Position=vec4(vec2(c,si)*r*k,0.,1.);}';
  var FS = 'precision mediump float;varying float n;varying float a;varying float f;uniform float g;void main(){vec3 b=vec3(.19,.27,.66),w=vec3(.76,.72,.66),h=vec3(1.);' +
    'vec3 c=mix(b,w,smoothstep(.10,.66,f));c=mix(c,h,smoothstep(.10,.90,n));float k=a*g;gl_FragColor=vec4(c*k,k);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  var U = {}; ['k', 'l', 'om', 'kk', 'g'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
  function attr(n, data, size, div, dyn) { var b = gl.createBuffer(), l = gl.getAttribLocation(P, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); ext.vertexAttribDivisorANGLE(l, div); return b; }
  attr('s', new Float32Array([0, .33, .66, 1]), 1, 0); attr('q', look, 2, 1); attr('p', st, 4, 1, true);            // poslední navázaný buffer je stav
  gl.uniform1f(U.om, OM); gl.uniform1f(U.kk, K); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  var W = 1, H = 1, D = 1;
  function size() { var b = cv.getBoundingClientRect(); D = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height); }
  function draw() {
    var s = Math.min(W, H) / 2 / 2.2; gl.uniform2f(U.k, s / (W / 2), s / (H / 2)); gl.uniform1f(U.l, lam); gl.uniform1f(U.g, Math.min(.6, .17 * (s * D / 300) * 60000 / N));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, st); ext.drawArraysInstancedANGLE(gl.LINE_STRIP, 0, 4, N);
  }

  /* ---------- živé hodnoty v soustavě ---------- */
  var nodes = { l: [], s: [] };
  [].forEach.call(document.querySelectorAll('[data-live]'), function (e) {
    var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (n.nodeValue === '7.77') nodes.l.push(n); if (n.nodeValue === '8.88') nodes.s.push(n); }
  });
  var range = document.getElementById('lam'), last = '';
  function write() {
    var t = lam.toFixed(2); if (t === last) return; last = t;
    nodes.l.forEach(function (n) { n.nodeValue = t; }); nodes.s.forEach(function (n) { n.nodeValue = (6.283185307 * (1 + +t)).toFixed(2); });
    if (range && document.activeElement !== range) range.value = lam; if (range) range.style.setProperty('--p', lam * 100 + '%');
  }

  /* ---------- rozvrh: 4 s dva kruhy, přechod, 4 s jeden kruh, přechod ---------- */
  function plan(t) { var p = t % 15; function s(x) { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); } return s((p - 4) / 3.2) * (1 - s((p - 11.4) / 2.6)); }
  var clock = 2.5, held = -1e9, want = 0;
  if (range) range.addEventListener('input', function () { held = performance.now(); want = +range.value; if (still) { for (var i = 0; i < 60; i++) move(.05, want); draw(); write(); } });
  var on = false, raf = 0, lt = 0;
  function frame(t) {
    raf = 0; if (!on || document.hidden) { lt = 0; return; }
    var dt = lt ? Math.min(.05, (t - lt) / 1000) : .016; lt = t; T += dt;
    var L = lam;
    if (t - held < 7000) L += (want - L) * (1 - Math.exp(-dt / .12));
    else { if (held > 0) { held = -1e9; clock = want > .5 ? 7.2 : 0; if (range) range.blur(); } clock += dt; var g = plan(clock); L += (g - L) * (1 - Math.exp(-dt / .25)); }
    if (L < .002) L = 0; if (L > .998) L = 1;
    move(dt, L); draw(); write(); raf = requestAnimationFrame(frame);
  }
  size(); for (i = 0; i < 90; i++) { T += .05; move(.05, still ? .45 : 0); } draw(); write();
  addEventListener('resize', function () { size(); draw(); });
  function wake() { if (!still && on && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(function (e) { on = e[0].isIntersecting; wake(); }).observe(cv); document.addEventListener('visibilitychange', wake);
  window.CIRCLES = { lam: function () { return lam; }, set: function (l, sec) { for (var t = 0; t < sec; t += .016) { T += .016; move(.016, l); } draw(); write(); }, stop: function () { still = true; on = false; }, st: st, rho: rho };
})();
