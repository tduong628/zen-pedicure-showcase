(function () {
  'use strict';

  var GIFT_END = '2027-01-31'; // default last day a scene may play (New York)
  var FALLBACK = '../';
  var W = 1080, H = 1920;
  var RIBBON_HALF_MS = 600;
  var RELOAD_MS = 60 * 60 * 1000;

  var scenes = [];
  var loadedAt = Date.now();
  var params = new URLSearchParams(location.search);

  function nyToday() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      var o = {};
      p.forEach(function (x) { o[x.type] = x.value; });
      return o.year + '-' + o.month + '-' + o.day;
    } catch (e) {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
  }

  function getToday() {
    var q = params.get('date');
    return q && /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : nyToday();
  }

  function guard(label, fn) {
    try { return fn(); } catch (e) {
      if (window.console) console.error('[ZenShow] ' + label + ':', e);
    }
  }

  function makeApi(today) {
    var timeouts = [], intervals = [], rafs = [], anims = [], dead = false;
    var api = {
      today: today,
      after: function (ms, fn) {
        if (dead) return 0;
        var id = setTimeout(function () { guard('after', fn); }, ms);
        timeouts.push(id);
        return id;
      },
      every: function (ms, fn) {
        if (dead) return 0;
        var id = setInterval(function () { guard('every', fn); }, ms);
        intervals.push(id);
        return id;
      },
      raf: function (fn) {
        if (dead) return 0;
        var id = requestAnimationFrame(function (t) { guard('raf', function () { fn(t); }); });
        rafs.push(id);
        return id;
      },
      animate: function (node, keyframes, opts) {
        if (dead || !node || !node.animate) return null;
        var a = node.animate(keyframes, opts);
        anims.push(a);
        return a;
      },
      count: function (node, from, to, ms, format) {
        if (!node) return;
        var fmt = format || function (n) { return String(Math.round(n)); };
        var t0 = null;
        node.textContent = fmt(from);
        (function step(t) {
          if (dead) return;
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / Math.max(1, ms));
          var e = 1 - Math.pow(1 - p, 3);
          node.textContent = fmt(from + (to - from) * e);
          if (p < 1) rafs.push(requestAnimationFrame(step));
        })(performance.now());
      },
      cancel: function () {
        dead = true;
        timeouts.forEach(clearTimeout);
        intervals.forEach(clearInterval);
        rafs.forEach(cancelAnimationFrame);
        anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
        timeouts = []; intervals = []; rafs = []; anims = [];
      }
    };
    return api;
  }

  function register(def) {
    if (!def || !def.id) return;
    scenes.push(def);
  }

  function start() {
    var stage = document.getElementById('stage');
    if (!stage || !scenes.length) return;

    var only = params.get('scene');
    function playlistFor(day) {
      var eligible = scenes.filter(function (s) { return day <= (s.until || GIFT_END); });
      var wanted = eligible.filter(function (s) { return s.id === only; });
      return wanted.length ? wanted : eligible;
    }
    if (!playlistFor(getToday()).length) {
      location.replace(FALLBACK);
      return;
    }

    function fit() {
      var s = Math.min(window.innerWidth / W, window.innerHeight / H);
      stage.style.transform = 'scale(' + s + ')';
      stage.style.left = ((window.innerWidth - W * s) / 2) + 'px';
      stage.style.top = ((window.innerHeight - H * s) / 2) + 'px';
    }
    fit();
    window.addEventListener('resize', fit);

    // Keep the satin above every scene, including the last-to-first swap.
    var ribbon = document.createElement('div');
    ribbon.id = 'ribbon';
    ribbon.setAttribute('aria-hidden', 'true');
    stage.appendChild(ribbon);
    var ribbonAnimation = null;
    var ribbonBefore = 'translate(-2300px, 2800px) rotate(-18deg)';
    var ribbonCover = 'translate(0px, 0px) rotate(-18deg)';
    var ribbonAfter = 'translate(2300px, -2800px) rotate(-18deg)';

    function moveRibbon(from, to) {
      if (ribbonAnimation) ribbonAnimation.cancel();
      ribbon.style.transform = to;
      ribbonAnimation = ribbon.animate ? ribbon.animate([
        { transform: from }, { transform: to }
      ], {
        duration: RIBBON_HALF_MS, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both'
      }) : null;
    }

    var bar = document.createElement('div');
    bar.id = 'progress';
    stage.appendChild(bar);
    var barAnimation = null;
    var list = [], listDate = '', loopMs = 0, idx = 0;

    function playNext(covered) {
      var today = getToday();
      if (today !== listDate) {
        // A new day (kiosk left on overnight) restarts the loop with that day's scenes.
        listDate = today;
        var next = playlistFor(today);
        var ids = next.map(function (s) { return s.id; }).join(',');
        if (!next.length) { location.replace(FALLBACK); return; }
        if (ids !== stage.getAttribute('data-playlist')) {
          list = next;
          idx = 0;
          loopMs = list.reduce(function (n, s) { return n + (s.seconds || 5) * 1000; }, 0);
          stage.setAttribute('data-playlist', ids);
        }
      }
      if (idx >= list.length) idx = 0;
      if (idx === 0) {
        if (Date.now() - loadedAt > RELOAD_MS) { location.reload(); return; }
        if (bar.animate) {
          if (barAnimation) barAnimation.cancel();
          barAnimation = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
            { duration: loopMs, easing: 'linear', fill: 'forwards' });
        }
      }
      var def = list[idx++];
      var ms = (def.seconds || 5) * 1000;
      var api = makeApi(today);
      var el = document.createElement('section');
      el.className = 'scene s-' + def.id;
      el.innerHTML = def.html || '';
      stage.appendChild(el);

      el.classList.add('is-in');
      if (def.enter) guard('enter ' + def.id, function () { def.enter(el, api); });
      if (covered) moveRibbon(ribbonCover, ribbonAfter);

      api.after(ms - 700, function () {
        if (def.exit) guard('exit ' + def.id, function () { def.exit(el, api); });
      });
      api.after(ms - RIBBON_HALF_MS, function () {
        moveRibbon(ribbonBefore, ribbonCover);
      });
      api.after(ms, function () {
        // The ribbon covers the stage: remove the old scene immediately.
        el.classList.add('is-out');
        api.cancel();
        if (el.parentNode) el.parentNode.removeChild(el);
        playNext(true);
      });
    }

    playNext();
  }

  window.ZenShow = { register: register, start: start };
})();
