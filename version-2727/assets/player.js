(function () {
  function playVideo(video) {
    var playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {});
    }
  }

  function setupPlayer(panel) {
    var video = panel.querySelector('video');
    var trigger = panel.querySelector('[data-play-trigger]');
    var url = panel.getAttribute('data-url');
    var started = false;
    var hls = null;

    function begin() {
      if (!video || !url) {
        return;
      }

      if (trigger) {
        trigger.classList.add('is-hidden');
      }

      video.controls = true;

      if (!started) {
        started = true;
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = url;
          video.addEventListener('loadedmetadata', function () {
            playVideo(video);
          }, { once: true });
          video.load();
        } else if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
          });
          hls.loadSource(url);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            playVideo(video);
          });
        } else {
          video.src = url;
          video.load();
        }
      }

      playVideo(video);
    }

    if (trigger) {
      trigger.addEventListener('click', begin);
    }

    if (video) {
      video.addEventListener('click', function () {
        if (!started) {
          begin();
        }
      });
    }

    window.addEventListener('pagehide', function () {
      if (hls) {
        hls.destroy();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.slice.call(document.querySelectorAll('[data-player]')).forEach(setupPlayer);
  });
})();
