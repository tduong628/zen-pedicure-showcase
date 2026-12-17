(function () {
  'use strict';

  var OUT = 'cubic-bezier(.16,1,.3,1)';
  var SETTLE = 'cubic-bezier(.34,1.3,.5,1)';
  var SOFT = 'cubic-bezier(.45,0,.2,1)';
  var IN = 'cubic-bezier(.6,0,.85,.3)';

  function words(text) {
    return text.split(' ').map(function (word) {
      return '<span class="word-mask"><span class="word">' + word + '</span></span>';
    }).join(' ');
  }

  function rise(node, api, delay) {
    node.querySelectorAll('.word').forEach(function (word, i) {
      api.animate(word, [
        { opacity: 0, transform: 'translateY(110%)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { delay: delay + i * 90, duration: 900, easing: OUT, fill: 'both' });
    });
  }

  function sheen(node, api, delay) {
    node.querySelectorAll('.word').forEach(function (word, i) {
      api.animate(word, [
        { backgroundPosition: '120% 50%' },
        { backgroundPosition: '-20% 50%' }
      ], { delay: delay + i * 90, duration: 1600, easing: SOFT, fill: 'both' });
    });
  }

  function loadImages(el, api) {
    var active = true;
    var images = el.querySelectorAll('img');
    images.forEach(function (img) {
      var revealed = false;
      img.onload = function () {
        if (!active || revealed || !img.naturalWidth) return;
        revealed = true;
        api.animate(img, [{ opacity: 0 }, { opacity: 1 }],
          { duration: 600, easing: OUT, fill: 'both' });
      };
      img.onerror = function () { img.style.opacity = '0'; };
      if (img.complete && img.naturalWidth) img.onload();
    });
    return function () {
      active = false;
      images.forEach(function (img) { img.onload = null; img.onerror = null; });
    };
  }

  function breathe(node, api, delay) {
    api.animate(node, [
      { transform: 'translateY(-8px)' },
      { transform: 'translateY(8px)' }
    ], { delay: delay, duration: 5000, easing: SOFT, direction: 'alternate',
      iterations: Infinity, fill: 'both' });
  }

  // Invert the OUT curve's x coordinate for the rAF money roll.
  function outProgress(p) {
    var low = 0, high = 1, t = p;
    for (var i = 0; i < 18; i += 1) {
      t = (low + high) / 2;
      var x = 3 * (1 - t) * (1 - t) * t * 0.16 +
        3 * (1 - t) * t * t * 0.3 + t * t * t;
      if (x < p) low = t;
      else high = t;
    }
    return 1 - Math.pow(1 - t, 3);
  }

  function count(node, api, from, to, delay, duration) {
    api.after(delay, function () {
      var start = performance.now();
      node.textContent = '$' + from;
      function frame(now) {
        var progress = Math.min(1, Math.max(0, (now - start) / duration));
        var value = progress === 1 ? to : Math.round(from + (to - from) * outProgress(progress));
        node.textContent = '$' + value;
        if (progress < 1) api.raf(frame);
      }
      api.raf(frame);
    });
  }

  function pop(node, api, delay) {
    api.animate(node, [
      { transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }
    ], { delay: delay, duration: 450, easing: SOFT, fill: 'forwards' });
  }

  var stack = '';
  for (var i = 0; i < 20; i += 1) {
    stack += '<div class="bonus-arrival" style="left:' + (70 + i * 5) +
      'px;top:' + (560 + i * 5) + 'px;z-index:' + (20 - i) +
      '"><div class="card-float card"><img src="assets/card_bonus5.jpg" alt=""></div></div>';
  }

  ZenShow.register({
    id: 'buy200',
    seconds: 11,
    html: '<div class="background"><img src="assets/bg_marble.jpg" alt=""></div><div class="marble-wash"></div>' +
      '<div class="bonus-stack" aria-hidden="true">' + stack + '</div>' +
      '<div class="gift-arrival"><div class="card-float card">' +
      '<img src="assets/card_gift200.jpg" alt=""></div></div>' +
      '<div class="vip-position"><div class="vip-arrival"><div class="card-float card">' +
      '<img src="assets/card_vip.jpg" alt=""></div></div></div>' +
      '<div class="text-layer"><div class="pill">BEST VALUE</div>' +
      '<div class="total"><span class="number">$0</span></div>' +
      '<div class="captions"><p class="caption">$200 gift card</p>' +
      '<p class="caption">+ $100 in bonus cards (20 x $5)</p>' +
      '<p class="caption">+ 1-year VIP membership ($49 value)</p></div>' +
      '<p class="payoff" aria-label="$349 of value for $200"><span aria-hidden="true">' +
      words('$349 of value for $200') + '</span></p></div>',
    enter: function (el, api) {
      el._buy200Cleanup = loadImages(el, api);
      api.animate(el.querySelector('.background'), [
        { transform: 'scale(1)' }, { transform: 'scale(1.06)' }
      ], { duration: 11000, easing: 'linear', fill: 'both' });
      api.animate(el.querySelector('.pill'), [
        { opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }
      ], { delay: 600, duration: 600, easing: SETTLE, fill: 'both' });
      api.animate(el.querySelector('.gift-arrival'), [
        { opacity: 0, transform: 'translateY(-700px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { delay: 900, duration: 1000, easing: SETTLE, fill: 'both' });
      breathe(el.querySelector('.gift-arrival .card-float'), api, 1900);
      el.querySelectorAll('.bonus-arrival').forEach(function (card, index) {
        var delay = 3000 + index * 25;
        api.animate(card, [
          { opacity: 0, transform: 'translateX(-1100px)' },
          { opacity: 1, transform: 'translateX(0)' }
        ], { delay: delay, duration: 700, easing: OUT, fill: 'both' });
        breathe(card.querySelector('.card-float'), api, delay + 700);
      });
      api.animate(el.querySelector('.vip-arrival'), [
        { opacity: 0, transform: 'translateX(1100px) rotateY(70deg)' },
        { opacity: 1, transform: 'translateX(0) rotateY(0deg)' }
      ], { delay: 5300, duration: 1000, easing: OUT, fill: 'both' });
      breathe(el.querySelector('.vip-arrival .card-float'), api, 6300);

      var total = el.querySelector('.total');
      var number = el.querySelector('.number');
      api.animate(total, [{ opacity: 0 }, { opacity: 1 }],
        { delay: 1000, duration: 300, easing: OUT, fill: 'both' });
      count(number, api, 0, 200, 1000, 1200);
      count(number, api, 200, 300, 3200, 1400);
      count(number, api, 300, 349, 5600, 1000);
      pop(number, api, 2200);
      pop(number, api, 4600);
      pop(number, api, 6700);
      var captions = el.querySelectorAll('.caption');
      [1000, 3200, 5600].forEach(function (delay, index) {
        api.animate(captions[index], [{ opacity: 0 }, { opacity: 1 }],
          { delay: delay, duration: 400, easing: SOFT, fill: 'both' });
        if (index > 0) {
          api.animate(captions[index - 1], [{ opacity: 1 }, { opacity: 0 }],
            { delay: delay, duration: 400, easing: SOFT, fill: 'forwards' });
        }
      });
      rise(el.querySelector('.payoff'), api, 7100);
      sheen(el.querySelector('.payoff'), api, 7900);
      api.animate(el.querySelector('.text-layer'), [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-30px)' }
      ], { delay: 10300, duration: 400, easing: IN, fill: 'forwards' });
    },
    exit: function (el, api) {
      if (el._buy200Cleanup) el._buy200Cleanup();
    }
  });
})();
