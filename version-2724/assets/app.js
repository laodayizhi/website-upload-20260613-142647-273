(function () {
  var mobileToggle = document.querySelector('[data-mobile-toggle]');
  var mobileNav = document.querySelector('[data-mobile-nav]');

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', function () {
      mobileNav.classList.toggle('open');
    });
  }

  document.querySelectorAll('[data-hero-carousel]').forEach(function (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('[data-hero-dot]'));
    var prev = carousel.querySelector('[data-hero-prev]');
    var next = carousel.querySelector('[data-hero-next]');
    var current = 0;
    var timer;

    function show(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    if (prev) {
      prev.addEventListener('click', function () {
        show(current - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(current + 1);
        start();
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        show(index);
        start();
      });
    });

    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    show(0);
    start();
  });

  document.querySelectorAll('[data-local-filter]').forEach(function (panel) {
    var section = panel.closest('.content-section');
    var input = panel.querySelector('[data-local-search]');
    var buttons = Array.prototype.slice.call(panel.querySelectorAll('[data-filter]'));
    var cards = section ? Array.prototype.slice.call(section.querySelectorAll('[data-movie-card]')) : [];
    var activeType = 'all';

    function normalize(value) {
      return String(value || '').toLowerCase().trim();
    }

    function applyFilter() {
      var query = normalize(input ? input.value : '');
      cards.forEach(function (card) {
        var haystack = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-type'),
          card.getAttribute('data-region'),
          card.getAttribute('data-tags')
        ].join(' '));
        var cardType = card.getAttribute('data-type') || '';
        var typeMatch = activeType === 'all' || cardType.indexOf(activeType) !== -1 || haystack.indexOf(activeType.toLowerCase()) !== -1;
        var queryMatch = !query || haystack.indexOf(query) !== -1;
        card.classList.toggle('is-hidden', !(typeMatch && queryMatch));
      });
    }

    if (input) {
      input.addEventListener('input', applyFilter);
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        buttons.forEach(function (item) {
          item.classList.remove('active');
        });
        button.classList.add('active');
        activeType = button.getAttribute('data-filter') || 'all';
        applyFilter();
      });
    });
  });

  function renderSearchCard(movie) {
    var tags = [movie.year, movie.region, movie.category].filter(Boolean).map(function (item) {
      return '<span>' + escapeHtml(item) + '</span>';
    }).join('');

    return '' +
      '<a class="movie-card" href="' + escapeAttribute(movie.url) + '">' +
        '<div class="card-cover">' +
          '<img src="' + escapeAttribute(movie.cover) + '" alt="' + escapeAttribute(movie.title) + '" loading="lazy">' +
          '<div class="card-shade"></div>' +
          '<span class="card-duration">' + escapeHtml(movie.duration || '') + '</span>' +
          '<span class="card-play">▶</span>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + escapeHtml(movie.title) + '</h3>' +
          '<p>' + escapeHtml(movie.oneLine || '') + '</p>' +
          '<div class="card-meta">' + tags + '</div>' +
        '</div>' +
      '</a>';
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function escapeAttribute(value) {
    return escapeHtml(value).replace(/`/g, '&#096;');
  }

  var globalInput = document.querySelector('[data-global-search-input]');
  var globalButton = document.querySelector('[data-global-search-button]');
  var globalResults = document.querySelector('[data-global-results]');
  var globalTypeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-global-type]'));
  var globalType = 'all';

  function getInitialQuery() {
    var params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  }

  function renderGlobalSearch() {
    if (!globalResults || !window.MOVIE_SEARCH_DATA) {
      return;
    }

    var query = String(globalInput ? globalInput.value : '').toLowerCase().trim();
    var results = window.MOVIE_SEARCH_DATA.filter(function (movie) {
      var haystack = [
        movie.title,
        movie.year,
        movie.region,
        movie.type,
        movie.category,
        movie.genre,
        (movie.tags || []).join(' '),
        movie.oneLine
      ].join(' ').toLowerCase();
      var typeMatch = globalType === 'all' || String(movie.type || '').indexOf(globalType) !== -1 || haystack.indexOf(globalType.toLowerCase()) !== -1;
      var queryMatch = !query || haystack.indexOf(query) !== -1;
      return typeMatch && queryMatch;
    }).slice(0, 160);

    if (!results.length) {
      globalResults.innerHTML = '<div class="empty-state">没有找到匹配内容</div>';
      return;
    }

    globalResults.innerHTML = results.map(renderSearchCard).join('');
  }

  if (globalInput && globalResults) {
    globalInput.value = getInitialQuery();
    globalInput.addEventListener('input', renderGlobalSearch);
    if (globalButton) {
      globalButton.addEventListener('click', renderGlobalSearch);
    }
    globalTypeButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        globalTypeButtons.forEach(function (item) {
          item.classList.remove('active');
        });
        button.classList.add('active');
        globalType = button.getAttribute('data-global-type') || 'all';
        renderGlobalSearch();
      });
    });
    renderGlobalSearch();
  }

  function loadHlsScript() {
    return new Promise(function (resolve, reject) {
      if (window.Hls) {
        resolve(window.Hls);
        return;
      }

      var existing = document.querySelector('script[data-hls-loader]');
      if (existing) {
        existing.addEventListener('load', function () {
          resolve(window.Hls);
        });
        existing.addEventListener('error', reject);
        return;
      }

      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/hls.js@latest';
      script.async = true;
      script.setAttribute('data-hls-loader', 'true');
      script.addEventListener('load', function () {
        resolve(window.Hls);
      });
      script.addEventListener('error', reject);
      document.head.appendChild(script);
    });
  }

  document.querySelectorAll('.video-player').forEach(function (player) {
    var video = player.querySelector('video');
    var overlay = player.querySelector('.player-overlay');
    var source = player.getAttribute('data-src');
    var attached = false;
    var hlsInstance = null;

    function canPlayNativeHls() {
      return video && video.canPlayType('application/vnd.apple.mpegurl');
    }

    function attachSource() {
      if (!video || !source || attached) {
        return Promise.resolve();
      }

      if (canPlayNativeHls()) {
        video.src = source;
        attached = true;
        return Promise.resolve();
      }

      return loadHlsScript().then(function (Hls) {
        if (Hls && Hls.isSupported()) {
          hlsInstance = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
          });
          hlsInstance.loadSource(source);
          hlsInstance.attachMedia(video);
          attached = true;
        } else {
          video.src = source;
          attached = true;
        }
      }).catch(function () {
        video.src = source;
        attached = true;
      });
    }

    function playVideo() {
      attachSource().then(function () {
        if (overlay) {
          overlay.classList.add('hidden');
        }
        video.controls = true;
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {
            video.controls = true;
          });
        }
      });
    }

    if (video && source) {
      attachSource();
    }

    if (overlay) {
      overlay.addEventListener('click', playVideo);
    }

    if (video) {
      video.addEventListener('play', function () {
        if (overlay) {
          overlay.classList.add('hidden');
        }
      });
      video.addEventListener('click', function () {
        if (video.paused) {
          playVideo();
        }
      });
    }

    window.addEventListener('beforeunload', function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  });
})();
