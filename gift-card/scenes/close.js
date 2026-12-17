(function () {
  'use strict';

  var OUT = 'cubic-bezier(.16,1,.3,1)';
  var SOFT = 'cubic-bezier(.45,0,.2,1)';
  var IN = 'cubic-bezier(.6,0,.85,.3)';
  var cleanups = new WeakMap();

  function words(text, sheen) {
    return text.split(' ').map(function (word) {
      return '<span class="word-mask" aria-hidden="true"><span class="word' +
        (sheen ? ' sheen' : '') + '">' + word + '</span></span>';
    }).join(' ');
  }

  function letters(text) {
    return text.split('').map(function (letter) {
      return '<span class="letter" aria-hidden="true">' +
        (letter === ' ' ? '&nbsp;' : letter) + '</span>';
    }).join('');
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
    el.querySelectorAll('.headline .sheen').forEach(function (word, index) {
      api.animate(word, [
        { backgroundPosition: '120% 50%' },
        { backgroundPosition: '-20% 50%' }
      ], { duration: 1600, delay: delay + index * 90, easing: SOFT, fill: 'none' });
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

  ZenShow.register({
    id: 'close',
    seconds: 11,
    html: '<div class="background" aria-hidden="true"><img alt=""></div>' +
      '<div class="copy">' +
        '<div class="logo"><img data-src="assets/zen_logo.png" alt="Zen Nail Spa" width="260" height="168"></div>' +
        '<h1 class="headline" aria-label="Ask us at the front desk">' +
          '<span class="headline-line">' + words('Ask us at the', true) + '</span>' +
          '<span class="headline-line">' + words('front desk', true) + '</span>' +
        '</h1>' +
        '<div class="rule" aria-hidden="true"></div>' +
        '<p class="address">Zen Nail Spa<br>105 NC-54, Suite 277A, Durham, NC 27713</p>' +
        '<p class="phone" aria-label="(919) 316-7856">' + letters('(919) 316-7856') + '</p>' +
        '<p class="date" aria-label="Through January 31, 2027">' + words('Through January 31, 2027') + '</p>' +
        '<p class="fine-print">Bonus cards: one per visit. Cannot be combined with other promotions or other bonus cards. Can be used with reward points and VIP perks. Not redeemable for cash. No expiration date.</p>' +
      '</div>',
    enter: function (el, api) {
      el.querySelector('.background img').setAttribute('data-src',
        api.today <= '2026-12-25' ? 'assets/bg_box_christmas.jpg' : 'assets/bg_box_ribbon.jpg');
      loadImages(el, api);
      api.animate(el.querySelector('.background'), [
        { transform: 'scale(1)' }, { transform: 'scale(1.06)' }
      ], { duration: 11000, easing: 'linear', fill: 'both' });
      api.animate(el.querySelector('.logo'), [{ opacity: 0 }, { opacity: 1 }],
        { duration: 800, delay: 600, easing: OUT, fill: 'both' });
      rise(el, api, '.headline', 1100);
      api.animate(el.querySelector('.rule'), [
        { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }
      ], { duration: 700, delay: 2500, easing: OUT, fill: 'both' });
      api.animate(el.querySelector('.address'), [
        { opacity: 0, transform: 'translateY(30px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 700, delay: 2900, easing: OUT, fill: 'both' });
      el.querySelectorAll('.phone .letter').forEach(function (letter, index) {
        api.animate(letter, [
          { opacity: 0, transform: 'translateY(24px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 600, delay: 3600 + index * 28, easing: OUT, fill: 'both' });
      });
      rise(el, api, '.date', 4600);
      api.animate(el.querySelector('.fine-print'), [{ opacity: 0 }, { opacity: 1 }],
        { duration: 800, delay: 5400, easing: OUT, fill: 'both' });
      sheen(el, api, 6400);
      sheen(el, api, 8600);
      api.animate(el.querySelector('.copy'), [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-30px)' }
      ], { duration: 400, delay: 10300, easing: IN, fill: 'both' });
    },
    exit: function (el, api) {
      var cleanup = cleanups.get(el);
      if (cleanup) cleanup();
      cleanups.delete(el);
    }
  });
})();
