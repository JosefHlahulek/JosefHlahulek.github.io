/* Vyplněná část posuvníku až po tečku (CSS proměnná --p), i když hodnotu mění skript. */
(function () {
  var all = [].slice.call(document.querySelectorAll('input[type=range]'));
  function paint() { all.forEach(function (i) { var p = ((i.value - i.min) / (i.max - i.min) * 100).toFixed(1) + '%'; if (i._p !== p) { i._p = p; i.style.setProperty('--p', p); } }); }
  document.addEventListener('input', paint); document.addEventListener('click', function () { var t0 = performance.now(); (function f(t) { paint(); if (t - t0 < 2500) requestAnimationFrame(f); })(t0); });
  paint();
})();
