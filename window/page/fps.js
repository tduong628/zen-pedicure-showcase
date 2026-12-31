/* index.html?fps=1 writes the frame rate into the window title, for measuring on the salon PC.
   Draws nothing. avg = frames per second so far, low = slowest one-second window, gap = longest stall (at = when),
   stalls = frames that took over 0.2 s. */
(function () {
  'use strict';
  if (!new URLSearchParams(location.search).has('fps')) return;
  var start = null, mark = 0, last = 0, total = 0, count = 0, low = 999, gap = 0, at = 0, stalls = 0;
  requestAnimationFrame(function tick(t) {
    if (start === null) { start = mark = last = t; }
    total++; count++;
    if (t - last > 200) stalls++;
    if (t - last > gap) { gap = t - last; at = Math.round((last - start) / 1000); }
    last = t;
    if (t - mark >= 1000) {
      low = Math.min(low, count * 1000 / (t - mark));
      mark = t; count = 0;
      document.title = 'fps avg=' + (total * 1000 / (t - start)).toFixed(1) + ' low=' + low.toFixed(1) +
        ' gap=' + Math.round(gap) + 'ms at=' + at + 's stalls=' + stalls + ' secs=' + Math.round((t - start) / 1000);
    }
    requestAnimationFrame(tick);
  });
})();
