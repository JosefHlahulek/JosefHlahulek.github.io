/* Bakalářská práce: tečkový povrch v rámu, vzájemná informace mezi dneškem a pozdější hodnotou. */
(function () {
  var S = window.SIM, $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= INFORMACE: co dnešek říká o zítřku ================= */
  /* Ornsteinův–Uhlenbeckův proces v rovině: X_t = e^(-t) X_0 + sqrt(1 - e^(-2t)) Z, Z ~ N(0, I).
     Shora dolů roste horizont t. Trychtýř = nejlepší předpověď e^(-t) X_0, druhá plocha = realizace X_t.
     Jas trychtýře klesá s podílem vysvětleného rozptylu e^(-2t). Vzájemná informace: -log2(1 - e^(-2t)) bitů. */
  (function () {
    var cv = $('sheet'), ov = $('sheetlines'); if (!cv) return;
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), small = innerWidth < 760;
    var TM = 2.3, HY = 2.75, BX = 1.62, BZ = 1.25, NU = small ? 170 : 300, NV = small ? 140 : 210, DU = small ? 210 : 420, DV = small ? 170 : 330, ND = DU * DV;
    function bits(t) { return -Math.log2(1 - Math.exp(-2 * t)); }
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
    ov.innerHTML = '<path class="fr"/><path class="cn"/><path class="sl"/><g class="rd"><line/><text class="b"></text><text class="u"></text></g>'; var q = function (s) { return ov.querySelector(s); }, fr = q('.fr'), cn = q('.cn'), sl = q('.sl'), rl = q('.rd line'), rb = q('.rd .b'), ru = q('.rd .u');
    function lines(h) {
      var d = '', k, z, y = HY;
      for (k = 0; k < 8; k++) { z = -BZ + 2 * BZ * k / 7; d += 'M' + pt(pr(-BX, y, z)) + 'L' + pt(pr(BX, y, z)) + 'L' + pt(pr(BX, -y, z)) + 'L' + pt(pr(-BX, -y, z)) + 'Z'; } fr.setAttribute('d', d);
      d = ''; [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(function (s) { d += 'M' + pt(pr(s[0] * BX, s[1] * y, -BZ)) + 'L' + pt(pr(s[0] * BX, s[1] * y, BZ)); }); cn.setAttribute('d', d);
      function Y(t) { return HY - 2 * HY * t / TM; }
      var yy = Y(h); sl.setAttribute('d', 'M' + pt(pr(-BX, yy, -BZ)) + 'L' + pt(pr(BX, yy, -BZ)) + 'L' + pt(pr(BX, yy, BZ)) + 'L' + pt(pr(-BX, yy, BZ)) + 'Z');
      var a = pr(BX, yy, BZ), e = small ? 10 : 26, b = bits(h); rl.setAttribute('x1', a[0]); rl.setAttribute('y1', a[1]); rl.setAttribute('x2', a[0] + e); rl.setAttribute('y2', a[1]);
      rb.setAttribute('x', a[0] + e + 8); rb.setAttribute('y', a[1] + 7); rb.textContent = b.toFixed(b < .1 ? 3 : 2); ru.setAttribute('x', a[0] + e + 8); ru.setAttribute('y', a[1] + 27); ru.textContent = 'bits left';
      if (small) { rb.setAttribute('text-anchor', 'end'); ru.setAttribute('text-anchor', 'end'); rb.setAttribute('x', a[0] - 6); ru.setAttribute('x', a[0] - 6); rb.setAttribute('y', a[1] + 32); ru.setAttribute('y', a[1] + 50); rl.setAttribute('x2', a[0]); }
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
})();
