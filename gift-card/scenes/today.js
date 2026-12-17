(function () {
  'use strict';

  var OUT = 'cubic-bezier(.16,1,.3,1)';
  var SETTLE = 'cubic-bezier(.34,1.3,.5,1)';
  var SOFT = 'cubic-bezier(.45,0,.2,1)';
  var IN = 'cubic-bezier(.6,0,.85,.3)';
  var cleanups = new WeakMap();

  function words(text, sheen) {
    return text.split(' ').map(function (word) {
      return '<span class="word-mask" aria-hidden="true"><span class="word' +
        (sheen ? ' sheen' : '') + '">' + word + '</span></span>';
    }).join(' ');
  }

  function rise(el, api, selector, delay) {
    el.querySelectorAll(selector + ' .word').forEach(function (word, index) {
      api.animate(word, [
        { opacity: 0, transform: 'translateY(110%)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 900, delay: delay + index * 90, easing: OUT, fill: 'both' });
    });
  }

  function sheen(el, api, delay) {
    el.querySelectorAll('.sheen').forEach(function (word, index) {
      api.animate(word, [
        { backgroundPosition: '120% 50%' },
        { backgroundPosition: '-20% 50%' }
      ], { duration: 1600, delay: delay + index * 90, easing: SOFT, fill: 'both' });
    });
  }

  function loadImages(el, api) {
    var disposers = [];
    el.querySelectorAll('img').forEach(function (img) {
      var settled = false;
      function loaded() {
        if (settled || !img.naturalWidth) return;
        settled = true;
        api.animate(img, [{ opacity: 0 }, { opacity: 1 }],
          { duration: 450, easing: OUT, fill: 'both' });
      }
      function failed() { settled = true; }
      img.addEventListener('load', loaded);
      img.addEventListener('error', failed);
      disposers.push(function () {
        settled = true;
        img.removeEventListener('load', loaded);
        img.removeEventListener('error', failed);
      });
      img.src = img.getAttribute('data-src');
      if (img.complete) loaded();
    });
    cleanups.set(el, function () {
      disposers.forEach(function (dispose) { dispose(); });
    });
  }

  function fadeUp(node, api, delay) {
    api.animate(node, [
      { opacity: 0, transform: 'translateY(30px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 700, delay: delay, easing: OUT, fill: 'both' });
  }

  function card(el, api, selector, delay, from, to) {
    var node = el.querySelector(selector);
    api.animate(node, [
      { opacity: 0, transform: from },
      { opacity: 1, transform: to }
    ], { duration: 800, delay: delay, easing: SETTLE, fill: 'both' });
    api.animate(node.querySelector('.card-float'), [
      { transform: 'translateY(-8px)' },
      { transform: 'translateY(8px)' }
    ], { duration: 5000, delay: delay + 800, easing: SOFT,
      direction: 'alternate', iterations: Infinity, fill: 'both' });
  }

  ZenShow.register({
    id: 'today',
    seconds: 9,
    html: '<div class="background" aria-hidden="true"><img data-src="assets/bg_marble.jpg" alt=""></div><div class="marble-wash"></div>' +
      '<div class="copy">' +
        '<h1 class="headline first" aria-label="Use it today.">' + words('Use it today.') + '</h1>' +
        '<p class="headline more" aria-label="Come back for more.">' + words('Come back for more.', true) + '</p>' +
        '<p class="support">The gift card is money:<br>use it the same day.</p>' +
        '<p class="fact">One bonus card per visit,<br>on the visits that come after.</p>' +
      '</div>' +
      '<div class="card gift"><div class="card-float"><img data-src="assets/card_gift200.jpg" alt="$200 gift card"></div></div>' +
      '<div class="card bonus bonus-one"><div class="card-float"><img data-src="assets/card_bonus5.jpg" alt="$5 bonus card"></div></div>' +
      '<div class="card bonus bonus-two"><div class="card-float"><img data-src="assets/card_bonus5.jpg" alt="$5 bonus card"></div></div>' +
      '<div class="card bonus bonus-three"><div class="card-float"><img data-src="assets/card_bonus5.jpg" alt="$5 bonus card"></div></div>',
    enter: function (el, api) {
      loadImages(el, api);
      api.animate(el.querySelector('.background'), [
        { transform: 'scale(1)' }, { transform: 'scale(1.06)' }
      ], { duration: 9000, easing: 'linear', fill: 'both' });
      rise(el, api, '.first', 600);
      rise(el, api, '.more', 1400);
      fadeUp(el.querySelector('.support'), api, 2300);
      card(el, api, '.gift', 1600, 'translateY(-160px) rotate(8deg)', 'translateY(0) rotate(-5deg)');
      card(el, api, '.bonus-one', 2600, 'translateY(-900px) rotate(6deg)', 'translateY(0) rotate(6deg)');
      card(el, api, '.bonus-two', 3400, 'translateY(-900px) rotate(-4deg)', 'translateY(0) rotate(-4deg)');
      card(el, api, '.bonus-three', 4200, 'translateY(-900px) rotate(3deg)', 'translateY(0) rotate(3deg)');
      sheen(el, api, 3300);
      fadeUp(el.querySelector('.fact'), api, 4600);
      api.animate(el.querySelector('.copy'), [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-30px)' }
      ], { duration: 400, delay: 8300, easing: IN, fill: 'both' });
    },
    exit: function (el, api) {
      var cleanup = cleanups.get(el);
      if (cleanup) cleanup();
      cleanups.delete(el);
    }
  });
})();
