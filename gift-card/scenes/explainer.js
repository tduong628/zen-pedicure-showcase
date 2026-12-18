(function () {
  'use strict';

  var OUT = 'cubic-bezier(.16,1,.3,1)';

  ZenShow.register({
    id: 'explainer',
    seconds: 29,
    html: '<video src="assets/explainer.mp4" poster="assets/explainer-poster.jpg" ' +
      'muted playsinline preload="auto"></video>',
    enter: function (el, api) {
      var video = el.querySelector('video');
      video.muted = true;
      video.currentTime = 0;
      api.animate(video, [{ opacity: 0 }, { opacity: 1 }],
        { duration: 600, easing: OUT, fill: 'both' });
      var started = video.play();
      if (started && started.catch) started.catch(function () {});
    }
  });
})();
