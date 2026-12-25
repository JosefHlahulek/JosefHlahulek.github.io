/* Pohyb: slova nadpisů, rozluštění popisků, postup stránkou, tečka v menu, kurzor. */
(function () {
  var y = document.getElementById('y'); if (y) y.textContent = new Date().getFullYear();
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  [].forEach.call(document.querySelectorAll('[data-words]'), function (h) {
    var i = 0, out = [];                                   // slovo z vnořeného <span class> si nechá jeho třídu (barvu)
    [].forEach.call(h.childNodes, function (n) { n.textContent.split(/\s+/).forEach(function (w) { if (w) out.push('<span class="w' + (n.className ? ' ' + n.className : '') + '" style="--i:' + (i++) + '">' + w + '</span>'); }); });
    h.innerHTML = out.join(' ');
  });
  function decode(e) {
    var s = e.textContent, t0 = 0, G = '0123456789+−=<>[]{}/', n = s.length; e.setAttribute('aria-label', s);
    (function f(t) { if (!t0) t0 = t; var k = Math.floor((t - t0) / 16), o = s.slice(0, k); for (var j = k; j < Math.min(n, k + 5); j++) o += s[j] === ' ' ? ' ' : G[Math.random() * G.length | 0]; e.textContent = k >= n ? s : o; if (k < n) requestAnimationFrame(f); })(performance.now());
  }
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; seen.unobserve(e.target); e.target.classList.add('seen'); });
  }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
  [].forEach.call(document.querySelectorAll('[data-words], .ln'), function (e) { seen.observe(e); });

  if (!still) setTimeout(function () { [].forEach.call(document.querySelectorAll('[data-decode]'), decode); }, 900);

  var bar = document.getElementById('progress'), top = document.getElementById('top'), spot = document.getElementById('spot');
  var links = [].slice.call(document.querySelectorAll('.menu a')), secs = links.map(function (a) { var h = a.getAttribute('href'); return h.charAt(0) === '#' ? document.querySelector(h) : null; }), cur = -2;
  function mark() {
    var i = -1; secs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top < innerHeight * .45) i = k; });
    if (i === cur) return; cur = i; links.forEach(function (a, k) { a.classList.toggle('on', k === i); });
    if (!spot) return; spot.style.opacity = i < 0 ? 0 : 1; if (i >= 0) { var a = links[i]; spot.style.transform = 'translateX(' + (a.offsetLeft + a.offsetWidth / 2) + 'px)'; }
  }
  function tick() {
    var m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (m > 0 ? scrollY / m : 0) + ')';
    top.classList.toggle('solid', scrollY > 40); mark(); if (window.FIG && FIG.paths) FIG.paths();
  }
  var dot = document.getElementById('cur'), px = 0, py = 0, dx = 0, dy = 0, fine = matchMedia('(hover: hover) and (pointer: fine)').matches && !still;
  if (fine) {
    addEventListener('pointermove', function (e) { if (dot.style.opacity !== '1') { dx = e.clientX; dy = e.clientY; dot.style.opacity = '1'; } px = e.clientX; py = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', function (e) { dot.classList.toggle('big', !!e.target.closest('a, button, [role=button]')); });
    document.documentElement.addEventListener('pointerleave', function () { dot.style.opacity = '0'; });
  }
  if (still) { addEventListener('scroll', tick, { passive: true }); tick(); }
  else (function f() { tick(); if (fine) { dx += (px - dx) * .17; dy += (py - dy) * .17; dot.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; } requestAnimationFrame(f); })();
})();
