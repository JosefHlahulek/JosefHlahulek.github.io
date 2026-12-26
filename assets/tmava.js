/* Vyplněná část posuvníku až po tečku (CSS proměnná --p), i když hodnotu mění skript. */
(function () {
  var all = [].slice.call(document.querySelectorAll('input[type=range]')), konec = 0, bezi = false;
  function paint() { all.forEach(function (i) { var p = ((i.value - i.min) / (i.max - i.min) * 100).toFixed(1) + '%'; if (i._p !== p) { i._p = p; i.style.setProperty('--p', p); konec = Math.max(konec, performance.now() + 1000); } }); }
  function dal() { paint(); if (performance.now() < konec) requestAnimationFrame(dal); else bezi = false; }           // sleduje posuvník, dokud se hýbe
  function start() { konec = Math.max(konec, performance.now() + 2500); if (!bezi) { bezi = true; dal(); } }
  document.addEventListener('input', paint); document.addEventListener('click', start);
  start();
})();
