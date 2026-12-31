/* Which picture plays on the Zen screen on which day. No DOM here, so the tests can load it. */
(function (root) {
  'use strict';

  var SEASON_END = '2027-02-28';       // Valentine and Fall/Winter
  var FEBRUARY = ['2027-02-01', '2027-02-28']; // the Romance Rose is $69 then, so the $75 page rests

  function pic(file, seconds, until, hidden) {
    return { file: file, seconds: seconds, until: until || null, hidden: hidden || null };
  }

  var valentine = pic('window_06_valentine.jpg', 11, SEASON_END);
  var SLIDES = [
    pic('window_01_welcome.jpg', 7), pic('window_02_lavender.jpg', 7), pic('window_03_greentea.jpg', 7),
    pic('window_04_ocean.jpg', 7), pic('window_05_honeyorange.jpg', 7),
    valentine,
    pic('window_08_pearl.jpg', 7), pic('window_07_rose.jpg', 7, null, FEBRUARY), pic('window_09_herbal.jpg', 7),
    pic('window_10_collagen.jpg', 7), pic('window_11_fall.jpg', 7, SEASON_END),
    valentine,
    pic('window_12_book.jpg', 7)
  ];

  /* The ?date= override if well formed, otherwise the calendar day in New York. */
  function today(override, now) {
    if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override;
    var o = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now).forEach(function (p) { o[p.type] = p.value; });
    return o.year + '-' + o.month + '-' + o.day;
  }

  function playlist(screen, day) {
    return SLIDES.filter(function (s) {
      return (!s.until || day <= s.until) && !(s.hidden && day >= s.hidden[0] && day <= s.hidden[1]);
    });
  }

  var api = { today: today, playlist: playlist };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Playlist = api;
})(this);
