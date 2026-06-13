(function () {
    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function normalize(value) {
        return String(value || '').toLowerCase().trim();
    }

    function card(movie) {
        return [
            '<a class="movie-card" href="' + movie.url + '" data-card data-title="' + escapeAttr(movie.title) + '" data-tags="' + escapeAttr(movie.tags.join(' ')) + '" data-type="' + escapeAttr(movie.type) + '" data-year="' + escapeAttr(movie.year) + '">',
            '<div class="poster"><img src="./' + movie.cover + '" alt="' + escapeAttr(movie.title) + '" loading="lazy"></div>',
            '<div class="movie-body">',
            '<span class="tag-pill">' + escapeHtml(movie.category) + '</span>',
            '<h3>' + escapeHtml(movie.title) + '</h3>',
            '<p>' + escapeHtml(movie.oneLine) + '</p>',
            '<div class="movie-meta"><span>' + escapeHtml(movie.year) + '</span><span>' + escapeHtml(movie.region) + '</span><span>' + escapeHtml(movie.genre) + '</span></div>',
            '</div>',
            '</a>'
        ].join('');
    }

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function escapeAttr(value) {
        return escapeHtml(value).replace(/`/g, '&#096;');
    }

    function initMenu() {
        var toggle = qs('[data-menu-toggle]');
        var panel = qs('[data-mobile-panel]');
        if (!toggle || !panel) {
            return;
        }
        toggle.addEventListener('click', function () {
            panel.classList.toggle('is-open');
        });
    }

    function initHero() {
        var hero = qs('[data-hero]');
        if (!hero) {
            return;
        }
        var slides = qsa('[data-hero-slide]', hero);
        var dots = qsa('[data-hero-dot]', hero);
        if (slides.length < 2) {
            return;
        }
        var current = 0;
        function show(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('is-active', i === current);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('is-active', i === current);
            });
        }
        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                show(index);
            });
        });
        window.setInterval(function () {
            show(current + 1);
        }, 5200);
    }

    function initFilters() {
        var groups = qsa('[data-filter-group]');
        groups.forEach(function (group) {
            var cards = qsa('[data-card]', group);
            var buttons = qsa('[data-filter]', group);
            buttons.forEach(function (button) {
                button.addEventListener('click', function () {
                    var filter = normalize(button.getAttribute('data-filter'));
                    buttons.forEach(function (item) {
                        item.classList.toggle('is-active', item === button);
                    });
                    cards.forEach(function (cardItem) {
                        var haystack = normalize([
                            cardItem.getAttribute('data-title'),
                            cardItem.getAttribute('data-tags'),
                            cardItem.getAttribute('data-type'),
                            cardItem.getAttribute('data-year')
                        ].join(' '));
                        cardItem.style.display = !filter || filter === 'all' || haystack.indexOf(filter) !== -1 ? '' : 'none';
                    });
                });
            });
        });
    }

    function initSearchPage() {
        var resultBox = qs('[data-search-results]');
        if (!resultBox || !window.MOVIES) {
            return;
        }
        var input = qs('[data-search-input]');
        var type = qs('[data-search-type]');
        var year = qs('[data-search-year]');
        var empty = qs('[data-empty-state]');
        var params = new URLSearchParams(window.location.search);
        var startQuery = params.get('q') || '';
        if (input) {
            input.value = startQuery;
        }
        function render() {
            var query = normalize(input && input.value);
            var selectedType = normalize(type && type.value);
            var selectedYear = normalize(year && year.value);
            var matches = window.MOVIES.filter(function (movie) {
                var haystack = normalize([
                    movie.title,
                    movie.region,
                    movie.type,
                    movie.year,
                    movie.genre,
                    movie.category,
                    movie.tags.join(' '),
                    movie.oneLine
                ].join(' '));
                var typeOk = !selectedType || normalize(movie.type).indexOf(selectedType) !== -1;
                var yearOk = !selectedYear || normalize(movie.year) === selectedYear;
                var queryOk = !query || haystack.indexOf(query) !== -1;
                return typeOk && yearOk && queryOk;
            }).slice(0, 120);
            resultBox.innerHTML = matches.map(card).join('');
            if (empty) {
                empty.style.display = matches.length ? 'none' : 'block';
            }
        }
        [input, type, year].forEach(function (control) {
            if (control) {
                control.addEventListener('input', render);
                control.addEventListener('change', render);
            }
        });
        render();
    }

    window.initMoviePlayer = function (streamUrl) {
        var video = qs('[data-player-video]');
        var cover = qs('[data-player-cover]');
        var button = qs('[data-player-button]');
        if (!video || !streamUrl) {
            return;
        }
        var attached = false;
        function attach() {
            if (attached) {
                return;
            }
            attached = true;
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = streamUrl;
            } else if (window.Hls && window.Hls.isSupported()) {
                var hls = new window.Hls({ enableWorker: true });
                hls.loadSource(streamUrl);
                hls.attachMedia(video);
            } else {
                video.src = streamUrl;
            }
        }
        function play() {
            attach();
            if (cover) {
                cover.classList.add('is-hidden');
            }
            video.controls = true;
            var request = video.play();
            if (request && request.catch) {
                request.catch(function () {});
            }
        }
        if (cover) {
            cover.addEventListener('click', play);
        }
        if (button) {
            button.addEventListener('click', function (event) {
                event.stopPropagation();
                play();
            });
        }
        video.addEventListener('click', function () {
            if (video.paused) {
                play();
            }
        });
    };

    document.addEventListener('DOMContentLoaded', function () {
        initMenu();
        initHero();
        initFilters();
        initSearchPage();
    });
})();
