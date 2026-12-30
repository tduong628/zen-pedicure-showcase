(function () {
  'use strict';

  var OUT = 'cubic-bezier(.16,1,.3,1)';
  var SOFT = 'cubic-bezier(.45,0,.2,1)';
  var IN = 'cubic-bezier(.6,0,.85,.3)';
  var eyebrow = '1-year VIP membership ($49 value)';
  var perks = [
    '15% off your first visit as a member',
    '15% off on your birthday',
    'Two 10%-off visits, whenever you like',
    'Exclusive VIP offers sent to your phone'
  ];

  function words(text) {
    return text.split(' ').map(function (word) {
      return '<span class="word-mask"><span class="word">' + word + '</span></span>';
    }).join(' ');
  }

  function letters(text) {
    return text.split(' ').map(function (word) {
      return '<span class="letter-word">' + word.split('').map(function (letter) {
        return '<span class="letter">' + letter + '</span>';
      }).join('') + '</span>';
    }).join('<span class="letter letter-space"> </span>');
  }

  function rise(node, api, delay) {
    node.querySelectorAll('.word').forEach(function (word, i) {
      api.animate(word, [
        { opacity: 0, transform: 'translateY(110%)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { delay: delay + i * 90, duration: 900, easing: OUT, fill: 'both' });
    });
  }

  ZenShow.register({
    id: 'vip',
    seconds: 10,
    html: '<div class="background velvet"></div><div class="card-position">' +
      '<div class="card-arrival"><div class="card-tilt"><div class="card-float">' +
      '<div class="card"><img src="assets/card_vip.jpg" alt="">' +
      '<div class="light-strip" aria-hidden="true"></div></div></div></div></div></div>' +
      '<div class="text-layer"><p class="eyebrow" aria-label="' + eyebrow + '">' +
      '<span aria-hidden="true">' + letters(eyebrow) + '</span></p>' +
      '<ul class="perks">' + perks.map(function (perk) {
        return '<li class="perk"><span class="diamond" aria-hidden="true"></span>' +
          '<p aria-label="' + perk + '"><span aria-hidden="true">' + words(perk) + '</span></p></li>';
      }).join('') + '</ul></div>',
    enter: function (el, api) {
      var img = el.querySelector('img');
      var active = true;
      var revealed = false;
      img.onload = function () {
        if (!active || revealed || !img.naturalWidth) return;
        revealed = true;
        api.animate(img, [{ opacity: 0 }, { opacity: 1 }],
          { duration: 600, easing: OUT, fill: 'both' });
      };
      img.onerror = function () { img.style.opacity = '0'; };
      if (img.complete && img.naturalWidth) img.onload();
      el._vipCleanup = function () { active = false; img.onload = null; img.onerror = null; };

      api.animate(el.querySelector('.background'), [
        { transform: 'scale(1)' }, { transform: 'scale(1.06)' }
      ], { duration: 10000, easing: 'linear', fill: 'both' });
      api.animate(el.querySelector('.card-arrival'), [
        { opacity: 0, transform: 'scale(.82) rotateY(-55deg)' },
        { opacity: 1, transform: 'scale(1) rotateY(-12deg)' }
      ], { delay: 600, duration: 1200, easing: OUT, fill: 'both' });
      // The outer arrival retains -12deg; this local turn gives -12deg to +12deg.
      api.animate(el.querySelector('.card-tilt'), [
        { transform: 'rotateY(0deg) rotateX(4deg)' },
        { transform: 'rotateY(24deg) rotateX(-4deg)' }
      ], { delay: 1800, duration: 6000, easing: SOFT,
        direction: 'alternate', iterations: Infinity, fill: 'both' });
      api.animate(el.querySelector('.card-float'), [
        { transform: 'translateY(-8px)' },
        { transform: 'translateY(8px)' }
      ], { delay: 1800, duration: 5000, easing: SOFT,
        direction: 'alternate', iterations: Infinity, fill: 'both' });
      var strip = el.querySelector('.light-strip');
      [1600, 6800].forEach(function (delay) {
        api.animate(strip, [
          { transform: 'translateX(-120%)' }, { transform: 'translateX(120%)' }
        ], { delay: delay, duration: 1400, easing: SOFT, fill: 'none' });
      });
      el.querySelectorAll('.letter').forEach(function (letter, index) {
        api.animate(letter, [
          { opacity: 0, transform: 'translateY(24px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { delay: 1800 + index * 28, duration: 600, easing: OUT, fill: 'both' });
      });
      el.querySelectorAll('.perk').forEach(function (row, index) {
        var delay = 2600 + index * 1000;
        api.animate(row.querySelector('.diamond'), [
          { opacity: 0, transform: 'rotate(0deg) scale(0)' },
          { opacity: 1, transform: 'rotate(45deg) scale(1)' }
        ], { delay: delay, duration: 450, easing: OUT, fill: 'both' });
        rise(row, api, delay + 450);
      });
      api.animate(el.querySelector('.text-layer'), [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-30px)' }
      ], { delay: 9300, duration: 400, easing: IN, fill: 'forwards' });
    },
    exit: function (el, api) {
      if (el._vipCleanup) el._vipCleanup();
    }
  });
})();
