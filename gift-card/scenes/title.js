(function () {
  'use strict';

  var OUT = 'cubic-bezier(.16,1,.3,1)';
  var SOFT = 'cubic-bezier(.45,0,.2,1)';
  var IN = 'cubic-bezier(.6,0,.85,.3)';

  function words(text, italic) {
    return text.split(' ').map(function (word) {
      return '<span class="word-mask"><span class="rise-word' +
        (word === italic ? ' italic' : '') + '">' + word + '</span></span>';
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

  // Late and missing images never change the scene's clock.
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

  ZenShow.register({
    id: 'title',
    seconds: 9,
    html: '<div class="background velvet"></div>' +
      '<div class="logo"><img src="assets/zen_logo.png" alt="Zen Nail Spa"></div>' +
      '<p class="eyebrow outgoing" aria-label="Valentine Gift Card Event"><span aria-hidden="true">' +
        letters('Valentine Gift Card Event') + '</span></p>' +
      '<h1 class="hero outgoing" aria-label="Give the Gift of Love"><span aria-hidden="true">' +
        '<span class="line">' + words('Give the Gift') + '</span>' +
        '<span class="line">' + words('of Love', 'Love') + '</span></span></h1>' +
      '<div class="rule" aria-hidden="true"></div>' +
      '<p class="date outgoing" aria-label="Through January 31, 2027"><span aria-hidden="true">' +
        words('Through January 31, 2027') + '</span></p>' +
      '<p class="love outgoing">For someone you love</p>',
    enter: function (el, api) {
      revealImages(el, api);
      api.animate(el.querySelector('.background'), [
        { transform: 'scale(1)' }, { transform: 'scale(1.06)' }
      ], { duration: 9000, easing: 'linear', fill: 'both' });
      api.animate(el.querySelector('.logo'), [
        { opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }
      ], { duration: 1000, delay: 600, easing: OUT, fill: 'both' });
      el.querySelectorAll('.letter').forEach(function (letter, i) {
        api.animate(letter, [
          { opacity: 0, transform: 'translateY(24px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 600, delay: 1300 + i * 28, easing: OUT, fill: 'both' });
      });
      rise(el.querySelector('.hero'), api, 2100);
      api.animate(el.querySelector('.rule'), [
        { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }
      ], { duration: 700, delay: 3800, easing: OUT, fill: 'both' });
      rise(el.querySelector('.date'), api, 4300);
      api.animate(el.querySelector('.love'), [
        { opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 900, delay: 5000, easing: OUT, fill: 'backwards' });
      sheen(el.querySelector('.hero'), api, 5500);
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
