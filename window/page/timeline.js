/* Order of the animated window show: promo slide, nail moment, promo slide, ... No DOM. */
(function (root) {
  'use strict';

  var SLIDE_SECONDS = 8;   // one more than the still loop: room for the entrance
  var NAIL_SECONDS = 7;

  function shuffle(list, rand) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Returns next(day). `photos` is a list, or a function giving today's list (it can change while the
     show runs). `saved` is the not-yet-shown list from last time; save next.bag() to resume. */
  function sequence(photos, saved, rand) {
    var bag = (saved || []).slice();
    var slideIndex = 0, turn = 0, last = null;
    var byFile = {}, source = null;

    /* Reread the list; photos that appeared since last time join the current round at a random place. */
    function refresh() {
      var list = typeof photos === 'function' ? photos() : photos;
      if (list === source) return;
      var known = byFile;
      byFile = {};
      list.forEach(function (p) {
        byFile[p.file] = p;
        if (source && !known[p.file]) bag.splice(Math.floor(rand() * (bag.length + 1)), 0, p.file);
      });
      source = list;
    }

    function live(day) {
      return function (file) {
        var p = byFile[file];
        return Boolean(p) && (!p.until || day <= p.until);
      };
    }

    function nail(day) {
      refresh();
      bag = bag.filter(live(day));
      if (!bag.length) {
        bag = shuffle(Object.keys(byFile).filter(live(day)), rand);
        if (bag.length > 1 && bag[0] === last) bag.push(bag.shift());
      }
      if (!bag.length) return null;
      last = bag[0];
      bag = bag.slice(1);
      return { kind: 'nail', file: last, line: byFile[last].line, seconds: NAIL_SECONDS };
    }

    function next(day) {
      if (turn++ % 2 === 1) {
        var moment = nail(day);
        if (moment) return moment;
        turn++;
      }
      var list = root.Playlist.playlist('landscape', day);
      var s = list[slideIndex % list.length];
      slideIndex = (slideIndex + 1) % list.length;
      return { kind: 'slide', file: s.file, seconds: Math.max(s.seconds, SLIDE_SECONDS) };
    }
    next.bag = function () { return bag.slice(); };
    return next;
  }

  var api = { sequence: sequence };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Timeline = api;
})(typeof window !== 'undefined' ? window : global);
