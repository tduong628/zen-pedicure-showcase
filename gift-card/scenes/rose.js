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

  function lines(list) {
    return list.map(function (text) {
      return '<span class="line">' + words(text) + '</span>';
    }).join(' ');
  }

  // Petals drift down the two side margins only, clear of the words.
  var petals = [40, 985, 12, 1020, 70, 955].map(function (x, i) {
    return '<span class="petal" aria-hidden="true" style="left:' + x + 'px" data-i="' + i + '"></span>';
  }).join('');

  var html = '<div class="background rose-frame"></div>' + petals +
    '<div class="copy">' +
      '<p class="eyebrow" data-copy>Valentine Special</p>' +
      '<h1 class="name" data-copy>' + lines(['Romance Rose', 'Pedicure']) + '</h1>' +
      '<div class="price"><p class="now" data-copy>$69</p><p class="was" data-copy>$75</p></div>' +
      '<div class="band"><p data-copy>' + lines(['Bring someone you love.', 'You both save 10% more.']) + '</p></div>' +
      '<p class="who" data-copy>' + lines(['Your sweetheart, your best friend,', 'your mom.']) + '</p>' +
      '<p class="book" data-copy>Book ahead for two.</p>' +
      '<p class="dates" data-copy>February 1-28, 2027</p>' +
      '<div class="logo"><img src="assets/zen_logo.png" alt="Zen Nail Spa"></div>' +
    '</div>';

  ZenShow.register({
    id: 'rose',
    seconds: 11,
    until: '2027-02-28',
    html: html,
    enter: function (el, api) {
      function show(selector, frames, delay, duration, easing) {
        api.animate(el.querySelector(selector), frames,
          { delay: delay, duration: duration, easing: easing || OUT, fill: 'backwards' });
      }
      var up = [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'translateY(0)' }];
      function rise(selector, delay) {
        el.querySelectorAll(selector + ' .word').forEach(function (word, i) {
          api.animate(word, [{ transform: 'translateY(115%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
            { delay: delay + i * 90, duration: 900, easing: OUT, fill: 'backwards' });
        });
      }
      api.animate(el.querySelector('.background'), [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }],
        { duration: 11000, easing: 'linear', fill: 'both' });
      show('.eyebrow', [{ opacity: 0, transform: 'scale(1.15)' }, { opacity: 1, transform: 'scale(1)' }], 600, 1000);
      rise('.name', 800);
      show('.now', [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], 1400, 900, SETTLE);
      show('.was', up, 1900, 600);
      show('.band', [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)' }], 2400, 700);
      rise('.band', 2700);
      rise('.who', 3400);
      show('.book', up, 4100, 700);
      show('.dates', up, 4400, 700);
      show('.logo', [{ opacity: 0 }, { opacity: 1 }], 1200, 900);

      // Gold light sweeps across the price twice, then it breathes.
      [2400, 7200].forEach(function (delay) {
        api.animate(el.querySelector('.now'), [{ backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0' }],
          { delay: delay, duration: 1600, easing: SOFT });
      });
      api.animate(el.querySelector('.price'), [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }],
        { delay: 3200, duration: 1800, easing: SOFT, direction: 'alternate', iterations: Infinity });

      el.querySelectorAll('.petal').forEach(function (petal) {
        var i = Number(petal.getAttribute('data-i'));
        api.animate(petal, [
          { transform: 'translate(0,-120px) rotate(0deg)' },
          { transform: 'translate(' + (i % 2 ? -50 : 50) + 'px,2040px) rotate(' + (i % 2 ? -420 : 420) + 'deg)' }
        ], { delay: -i * 1700, duration: 9000 + i * 500, iterations: Infinity, easing: 'linear' });
      });

      api.animate(el.querySelector('.copy'), [
        { opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-30px)' }
      ], { delay: 10300, duration: 400, easing: IN, fill: 'forwards' });
    }
  });
})();
