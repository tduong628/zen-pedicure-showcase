(function () {
  'use strict';

  var OUT = 'cubic-bezier(.16,1,.3,1)';
  var SETTLE = 'cubic-bezier(.34,1.3,.5,1)';
  var SOFT = 'cubic-bezier(.45,0,.2,1)';
  var IN = 'cubic-bezier(.6,0,.85,.3)';

  function words(text) {
    return text.split(' ').map(function (word) {
      return '<span class="word-mask"><span class="rise-word">' + word + '</span></span>';
    }).join(' ');
  }

  function letters(text) {
    return text.split(' ').map(function (word) {
      return '<span class="letter-word">' + word.split('').map(function (letter) {
        return '<span class="letter">' + letter + '</span>';
      }).join('') + '</span>';
    }).join('<span class="letter">&nbsp;</span>');
  }

  function rise(node, api, delay) {
    node.querySelectorAll('.rise-word').forEach(function (word, i) {
      api.after(delay + i * 90, function () {
        api.animate(word, [
          { transform: 'translateY(110%)', opacity: 1 },
          { transform: 'translateY(0)', opacity: 1 }
        ], { duration: 900, easing: OUT, fill: 'both' });
      });
    });
  }

  function sheen(node, api, delay) {
    node.querySelectorAll('.rise-word').forEach(function (word, i) {
      api.animate(word, [
        { backgroundPosition: '120% 0' }, { backgroundPosition: '-20% 0' }
      ], { duration: 1600, delay: delay + i * 90, easing: SOFT, fill: 'both' });
    });
  }

  function floatCard(node, api, delay) {
    api.animate(node, [
      { transform: 'translateY(-8px)' }, { transform: 'translateY(8px)' }
    ], { duration: 5000, delay: delay, direction: 'alternate', iterations: Infinity,
      easing: SOFT, fill: 'both' });
  }

  function revealImages(el, api) {
    el.querySelectorAll('img').forEach(function (img) {
      var revealed = false;
      function ready() {
        if (revealed || !img.naturalWidth) return;
        revealed = true;
        api.animate(img, [{ opacity: 0 }, { opacity: 1 }],
          { duration: 600, easing: OUT, fill: 'both' });
      }
      img.onload = ready;
      img.onerror = function () { img.style.opacity = '0'; };
      if (img.complete) ready();
    });
  }

  var fan = '';
  for (var i = 0; i < 20; i += 1) {
    fan += '<div class="bonus-card"><div class="card-float">' +
      '<img src="assets/card_bonus5.jpg" alt=""></div></div>';
  }

  ZenShow.register({
    id: 'buy100',
    seconds: 10,
    html: '<div class="background"><img src="assets/bg_marble.jpg" alt=""></div><div class="marble-wash"></div>' +
      '<p class="eyebrow outgoing" aria-label="$100 gift card"><span aria-hidden="true">' +
        letters('$100 gift card') + '</span></p>' +
      '<div class="fan" aria-label="20 cards x $5 each">' + fan + '</div>' +
      '<div class="gift-card"><div class="card-float">' +
        '<img src="assets/card_gift100.jpg" alt="$100 gift card"></div></div>' +
      '<div class="counter outgoing"><div class="counter-reveal"><p class="amount">$5</p>' +
        '<p class="caption">in bonus cards (20 cards x $5 each)</p></div></div>' +
      '<p class="payoff outgoing" aria-label="$200 of pampering for $100"><span aria-hidden="true">' +
        '<span class="line">' + words('$200 of pampering') + '</span>' +
        '<span class="line">' + words('for $100') + '</span></span></p>',
    enter: function (el, api) {
      revealImages(el, api);
      api.animate(el.querySelector('.background'), [
        { transform: 'scale(1)' }, { transform: 'scale(1.06)' }
      ], { duration: 10000, easing: 'linear', fill: 'both' });
      el.querySelectorAll('.letter').forEach(function (letter, index) {
        api.animate(letter, [
          { opacity: 0, transform: 'translateY(24px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 600, delay: 600 + index * 28, easing: OUT, fill: 'both' });
      });
      var gift = el.querySelector('.gift-card');
      api.animate(gift, [
        { opacity: 0, transform: 'translateY(500px) rotate(8deg)' },
        { opacity: 1, transform: 'translateY(0) rotate(-3deg)' }
      ], { duration: 1000, delay: 800, easing: SETTLE, fill: 'both' });
      floatCard(gift.querySelector('.card-float'), api, 1800);

      var amount = el.querySelector('.amount');
      api.animate(el.querySelector('.counter-reveal'), [{ opacity: 0 }, { opacity: 1 }],
        { duration: 1, delay: 2700, fill: 'both' });
      el.querySelectorAll('.bonus-card').forEach(function (card, index) {
        var delay = 2000 + index * 95;
        var angle = -48 + index * 96 / 19;
        api.animate(card, [
          { opacity: 0, transform: 'translateY(-480px) rotate(0deg) scale(.75)' },
          { opacity: 1, transform: 'translateY(0) rotate(' + angle + 'deg) scale(1)' }
        ], { duration: 700, delay: delay, easing: OUT, fill: 'both' });
        floatCard(card.querySelector('.card-float'), api, delay + 700);
        api.after(delay + 700, function () { amount.textContent = '$' + (index + 1) * 5; });
      });
      api.animate(amount, [
        { transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }
      ], { duration: 450, delay: 4800, easing: OUT, fill: 'both' });
      rise(el.querySelector('.payoff'), api, 5300);
      sheen(el.querySelector('.payoff'), api, 6600);
    },
    exit: function (el, api) {
      el.querySelectorAll('.outgoing').forEach(function (node) {
        api.animate(node, [
          { opacity: 1, transform: 'translateY(0)' },
          { opacity: 0, transform: 'translateY(-30px)' }
        ], { duration: 400, easing: IN, fill: 'both' });
      });
      el.querySelectorAll('img').forEach(function (img) { img.onload = img.onerror = null; });
    }
  });
})();
