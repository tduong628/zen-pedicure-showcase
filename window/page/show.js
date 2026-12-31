/* Draws the animated window show. Only transform and opacity move, for the small PC.
   ?capture=1 holds still so capture.py can step it frame by frame; ?date=YYYY-MM-DD tries a day. */
(function () {
  'use strict';

  var W = 1920, H = 1080, CHANGE = 1100; // ms of overlap between two scenes
  var BAG_KEY = 'zenNailBag';
  var EASE = 'cubic-bezier(.2,.8,.2,1)';
  var params = new URLSearchParams(location.search);
  var capture = params.has('capture');
  var stage = document.getElementById('stage');

  function fit() {
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    stage.style.transform = 'translate(' + (window.innerWidth - W * s) / 2 + 'px,' +
      (window.innerHeight - H * s) / 2 + 'px) scale(' + s + ')';
  }
  fit();
  window.addEventListener('resize', fit);

  function div(parent, cls) {
    var el = document.createElement('div');
    el.className = cls || '';
    parent.appendChild(el);
    return el;
  }
  function image(parent, src, cls) {
    var img = document.createElement('img');
    img.alt = '';
    img.src = src;
    img.className = cls || '';
    parent.appendChild(img);
    return img;
  }
  function text(words, parent, cls) {
    var el = div(parent, cls);
    el.textContent = words;
    return el;
  }
  function move(scene, el, frames, duration, delay, easing) {
    var a = el.animate(frames, { duration: duration, delay: delay || 0, easing: easing || EASE, fill: 'both' });
    scene.anims.push(a);
    return a;
  }
  function sweep(scene, parent, delay, from, to) {
    var el = div(parent, 'sweep');
    move(scene, el, [
      { transform: 'translateX(' + from + 'px) skewX(-18deg)', opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { opacity: 1, offset: 0.8 },
      { transform: 'translateX(' + to + 'px) skewX(-18deg)', opacity: 0 }
    ], 1300, delay, 'cubic-bezier(.4,0,.3,1)');
  }

  /* Four ways for a promo picture to arrive. Each ends as the whole, untouched picture. */
  var ARRIVALS = [
    function blinds(scene, card, src) {
      for (var i = 0; i < 8; i++) {
        var p = div(card, 'piece');
        p.style.cssText = 'left:' + i * 240 + 'px;width:241px;background-image:url("' + src + '");background-position:' + (-i * 240) + 'px 0';
        move(scene, p, [{ transform: 'translateY(' + (i % 2 ? -1080 : 1080) + 'px)' }, { transform: 'translateY(0px)' }], 900, i * 75);
      }
      move(scene, image(card, src), [{ opacity: 0 }, { opacity: 1 }], 200, 1450);
    },
    function goldWipe(scene, card, src) {
      var mask = div(card, 'layer');
      mask.style.overflow = 'hidden';
      var img = image(mask, src, 'full');
      move(scene, mask, [{ transform: 'translateX(-1920px)' }, { transform: 'translateX(0px)' }], 1200, 0, 'cubic-bezier(.6,0,.2,1)');
      move(scene, img, [{ transform: 'translateX(1920px)' }, { transform: 'translateX(0px)' }], 1200, 0, 'cubic-bezier(.6,0,.2,1)');
      var edge = div(card, 'edge');
      move(scene, edge, [{ transform: 'translateX(0px)' }, { transform: 'translateX(2100px)' }], 1200, 0, 'cubic-bezier(.6,0,.2,1)');
    },
    function doors(scene, card, src) {
      [0, 1].forEach(function (i) {
        var p = div(card, 'piece');
        p.style.cssText = 'left:' + i * 960 + 'px;width:961px;background-image:url("' + src + '");background-position:' + (-i * 960) + 'px 0';
        move(scene, p, [{ transform: 'translateX(' + (i ? 960 : -960) + 'px)' }, { transform: 'translateX(0px)' }], 1100, 100);
      });
      move(scene, image(card, src), [{ opacity: 0 }, { opacity: 1 }], 200, 1250);
    },
    function swing(scene, card, src) {
      image(card, src);
      move(scene, card.parentNode, [
        { transform: 'translateX(900px) rotateY(-55deg) scale(.8)', opacity: 0 },
        { transform: 'translateX(0px) rotateY(0deg) scale(1)', opacity: 1 }
      ], 1300, 0);
    }
  ];

  function drawSlide(scene, item, count) {
    var src = '../pictures/' + item.file, total = item.seconds * 1000 + CHANGE;
    var ghost = image(scene.el, '../pictures/back_' + item.file.replace('.png', '.jpg'), 'ghost'); // far, blurred layer
    move(scene, ghost, [
      { transform: 'translateX(-40px) scale(1.16)', opacity: 0 },
      { opacity: 0.85, offset: 0.12 },
      { transform: 'translateX(40px) scale(1.16)', opacity: 0.85 }
    ], total, 0, 'linear');
    var holder = div(scene.el, 'layer');
    var camera = div(holder, 'layer');
    var card = div(camera, 'card');
    // Slow push in. The picture stays smaller than the screen, so none of it is ever cut off.
    move(scene, camera, [{ transform: 'scale(.935)' }, { transform: 'scale(.99)' }], total, 0, 'linear');
    ARRIVALS[count % ARRIVALS.length](scene, card, src);
    sweep(scene, card, 1900, -700, 2300);
    sweep(scene, card, item.seconds * 1000 - 2200, -700, 2300);
    return [src];
  }

  function drawNail(scene, item, count) {
    var left = count % 2 === 0; // photo side alternates, so does the colour
    var src = '../photos/' + item.file, total = item.seconds * 1000 + CHANGE, side = left ? -1 : 1;
    scene.el.classList.add('nail', count % 4 < 2 ? 'cream' : 'teal');
    var x = left ? 90 : 930;

    var backing = div(scene.el, 'backing');
    backing.style.left = x + 'px';
    move(scene, backing, [
      { transform: 'translate(0px,0px)', opacity: 0 },
      { transform: 'translate(' + side * -34 + 'px,34px)', opacity: 1 }
    ], 1200, 600);

    var frame = div(scene.el, 'photo');
    frame.style.left = x + 'px';
    var inner = div(frame);
    image(inner, src);
    move(scene, frame, [
      { transform: 'translateX(' + side * 760 + 'px) rotateY(' + side * -48 + 'deg) scale(.86)', opacity: 0 },
      { transform: 'translateX(0px) rotateY(0deg) scale(1)', opacity: 1 }
    ], 1200, 0);
    move(scene, inner, [{ transform: 'translateY(8px) scale(1)' }, { transform: 'translateY(-10px) scale(1.035)' }],
      total, 0, 'linear'); // the whole square floats forward; nothing is cropped

    var words = div(scene.el, 'words');
    words.style.left = (left ? 1060 : 90) + 'px';
    var headline = div(words, 'headline');
    var parts = item.line.split(/\s+/), n = 0;
    parts.forEach(function (w, i) {
      var word = document.createElement('span');
      word.className = 'word' + (i === parts.length - 1 ? ' accent' : '');
      w.split('').forEach(function (ch) {
        var letter = document.createElement('span');
        letter.className = 'letter';
        letter.textContent = ch;
        word.appendChild(letter);
        move(scene, letter, [
          { transform: 'translateY(70px) rotate(7deg)', opacity: 0 },
          { transform: 'translateY(0px) rotate(0deg)', opacity: 1 }
        ], 620, 650 + n++ * 30);
      });
      headline.appendChild(word);
      headline.appendChild(document.createTextNode(' '));
    });
    var after = 650 + n * 30;
    move(scene, div(words, 'rule'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 700, after);
    [text('Zen Nail Spa', words, 'salon'), text('Every detail, beautifully done.', words, 'motto')]
      .forEach(function (el, i) {
        move(scene, el, [{ transform: 'translateX(-50px)', opacity: 0 }, { transform: 'translateX(0px)', opacity: 1 }],
          700, after + 250 + i * 220);
      });
    sweep(scene, scene.el, after + 900, left ? 960 : -260, left ? 1900 : 780);
    return [src];
  }

  function ready(src) {
    var img = new Image();
    img.src = src;
    return img.decode();
  }

  var counts = { slide: 0, nail: 0 };
  /* Builds one scene on top of the stage. Its way out is scheduled here too, after its hold. */
  async function mount(item) {
    await ready((item.kind === 'nail' ? '../photos/' : '../pictures/') + item.file);
    var el = document.createElement('section');
    el.className = 'scene';
    var scene = { el: el, anims: [], item: item };
    stage.appendChild(el);
    (item.kind === 'nail' ? drawNail : drawSlide)(scene, item, counts[item.kind]++);
    move(scene, el, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.9)', opacity: 0.15 }],
      CHANGE, item.seconds * 1000, 'ease-in').effect.updateTiming({ fill: 'forwards' });
    await Promise.all(Array.from(el.querySelectorAll('img'), function (i) { return i.decode().catch(function () {}); }));
    return scene;
  }

  function load() {
    try { return JSON.parse(localStorage.getItem(BAG_KEY)) || []; } catch (e) { return []; }
  }
  var next = window.Timeline.sequence(function () { return window.PHOTOS || (window.PHOTOS = []); }, capture ? [] : load(), capture ? seeded() : Math.random);
  function seeded() {
    var s = Number(params.get('seed')) || 7;
    return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }
  function day() { return window.Playlist.today(params.get('date'), new Date()); }

  if (capture) {
    var live = [], planned = 0; // planned = second at which the next scene starts
    window.seek = async function (seconds) {
      while (planned <= seconds) {
        var item = next(day());
        var scene = await mount(item);
        scene.start = planned;
        planned += item.seconds;
        live.push(scene);
      }
      live = live.filter(function (s) {
        if (seconds < s.start + s.item.seconds + CHANGE / 1000) return true;
        s.el.remove();
        return false;
      });
      live.forEach(function (s) {
        s.anims.forEach(function (a) { a.pause(); a.currentTime = (seconds - s.start) * 1000; });
      });
    };
    return;
  }

  /* The daily sync replaces photos.js; reread it so new approvals appear without a restart. */
  setInterval(function () {
    var tag = document.createElement('script');
    tag.src = 'photos.js?' + Date.now();
    tag.onload = tag.onerror = function () { tag.remove(); };
    document.body.appendChild(tag);
  }, 10 * 60 * 1000);

  async function step() {
    var item = next(day()), scene;
    try {
      scene = await mount(item);
    } catch (e) {
      if (window.console) console.error('cannot show ' + item.file, e);
      setTimeout(step, 500); // keep what is on screen and take the next one
      return;
    }
    try { localStorage.setItem(BAG_KEY, JSON.stringify(next.bag())); } catch (e) { /* private mode */ }
    setTimeout(function () {
      while (stage.firstChild && stage.firstChild !== scene.el) stage.firstChild.remove();
    }, CHANGE + 200);
    setTimeout(step, item.seconds * 1000);
  }
  step();
})();
