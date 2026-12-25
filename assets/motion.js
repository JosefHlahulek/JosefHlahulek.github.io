/* Pohyb: slova nadpisů, odstavce při posunu a tečka v menu pod aktuální sekcí. */
(function () {
  var y = document.getElementById('y'); if (y) y.textContent = new Date().getFullYear();

  [].forEach.call(document.querySelectorAll('[data-words]'), function (h) {
    var i = 0, out = [];                                   // slovo z vnořeného <span class> si nechá jeho třídu (barvu)
    [].forEach.call(h.childNodes, function (n) { n.textContent.split(/\s+/).forEach(function (w) { if (w) out.push('<span class="w' + (n.className ? ' ' + n.className : '') + '" style="--i:' + (i++) + '">' + w + '</span>'); }); });
    h.innerHTML = out.join(' ');
  });
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { seen.unobserve(e.target); e.target.classList.add('seen'); } }); }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
  [].forEach.call(document.querySelectorAll('[data-words], .ln'), function (e) { seen.observe(e); });

  var top = document.getElementById('top'), spot = document.getElementById('spot'), cur = -2;
  var links = [].slice.call(document.querySelectorAll('.menu a')), secs = links.map(function (a) { var h = a.getAttribute('href'); return h.charAt(0) === '#' ? document.querySelector(h) : null; });
  function tick() {
    top.classList.toggle('solid', scrollY > 40); if (!spot) return;
    var i = -1; secs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top < innerHeight * .45) i = k; });
    if (i === cur) return; cur = i; spot.style.opacity = i < 0 ? 0 : 1;
    if (i >= 0) { var a = links[i]; spot.style.transform = 'translateX(' + (a.offsetLeft + a.offsetWidth / 2) + 'px)'; }
  }
  var toc = [].slice.call(document.querySelectorAll('.toc ul a'));                 // obsah stránky s větami
  if (toc.length) {
    var box = document.querySelector('.toc'), bar = document.querySelector('.where'), uzke = matchMedia('(max-width: 900px)'), ted = null;
    var open = function (li) { [].forEach.call(li.parentNode.children, function (l) { l.classList.toggle('open', l === li); }); ted = li; if (bar) bar.firstElementChild.textContent = li.firstElementChild.textContent; };
    var show = function (v) { box.classList.toggle('show', v); bar.setAttribute('aria-expanded', v); bar.lastElementChild.textContent = v ? 'Zavřít' : 'Obsah'; if (v) { open(ted); box.scrollTop += ted.getBoundingClientRect().top - box.getBoundingClientRect().top - 10; } };
    if (bar) {
      bar.addEventListener('click', function () { show(!box.classList.contains('show')); });
      box.addEventListener('click', function (e) {
        var a = e.target.closest('a'); if (!a || !uzke.matches) return;
        if (a.parentNode.parentNode.parentNode !== box) { show(false); return; }          // věta nebo definice: skočí na ni
        e.preventDefault(); e.stopPropagation(); var li = a.parentNode, was = li.classList.contains('open'), y = a.getBoundingClientRect().top; [].forEach.call(li.parentNode.children, function (l) { l.classList.toggle('open', l === li && !was); }); box.scrollTop += a.getBoundingClientRect().top - y;   // kapitola: rozbalí se
      });
      document.addEventListener('pointerdown', function (e) { if (box.classList.contains('show') && !box.contains(e.target) && !bar.contains(e.target)) show(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('show')) { show(false); bar.focus(); } });
    }
    open(toc[0].parentNode.parentNode.parentNode);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) toc.forEach(function (a) { var on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on); if (on) { open(a.parentNode.parentNode.parentNode); var t = box, r = a.getBoundingClientRect(), q = t.getBoundingClientRect(); if (t.scrollHeight > t.clientHeight && (r.top < q.top || r.bottom > q.bottom)) t.scrollTop += r.top - q.top - t.clientHeight / 2; } }); }); }, { rootMargin: '-30% 0px -60% 0px' });
    toc.forEach(function (a) { io.observe(document.querySelector(a.getAttribute('href'))); });
  }
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', function () { cur = -2; tick(); }); tick();
})();
