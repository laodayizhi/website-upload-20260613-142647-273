(function () {
    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    window.startMoviePlayer = function (videoId, buttonId, source) {
        var video = document.getElementById(videoId);
        var button = document.getElementById(buttonId);
        var bound = false;
        var hls = null;

        function bind() {
            if (!video || bound) {
                return;
            }
            bound = true;
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hls.loadSource(source);
                hls.attachMedia(video);
            } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = source;
            }
        }

        function begin() {
            bind();
            if (button) {
                button.classList.add("is-hidden");
            }
            if (video) {
                var playResult = video.play();
                if (playResult && typeof playResult.catch === "function") {
                    playResult.catch(function () {});
                }
            }
        }

        bind();

        if (button) {
            button.addEventListener("click", begin);
        }

        if (video) {
            video.addEventListener("click", function () {
                if (video.paused) {
                    begin();
                }
            });
            video.addEventListener("play", function () {
                bind();
                if (button) {
                    button.classList.add("is-hidden");
                }
            });
        }

        window.addEventListener("pagehide", function () {
            if (hls) {
                hls.destroy();
            }
        });
    };

    ready(function () {
        var toggle = document.querySelector("[data-nav-toggle]");
        var menu = document.querySelector("[data-nav-menu]");
        if (toggle && menu) {
            toggle.addEventListener("click", function () {
                menu.classList.toggle("is-open");
            });
        }

        var slider = document.querySelector("[data-hero-slider]");
        if (slider) {
            var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
            var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
            var prev = document.querySelector("[data-hero-prev]");
            var next = document.querySelector("[data-hero-next]");
            var current = 0;
            var timer = null;

            function show(index) {
                if (!slides.length) {
                    return;
                }
                current = (index + slides.length) % slides.length;
                slides.forEach(function (slide, slideIndex) {
                    slide.classList.toggle("is-active", slideIndex === current);
                });
                dots.forEach(function (dot, dotIndex) {
                    dot.classList.toggle("is-active", dotIndex === current);
                });
            }

            function restart() {
                if (timer) {
                    clearInterval(timer);
                }
                timer = setInterval(function () {
                    show(current + 1);
                }, 5200);
            }

            dots.forEach(function (dot, index) {
                dot.addEventListener("click", function () {
                    show(index);
                    restart();
                });
            });

            if (prev) {
                prev.addEventListener("click", function () {
                    show(current - 1);
                    restart();
                });
            }

            if (next) {
                next.addEventListener("click", function () {
                    show(current + 1);
                    restart();
                });
            }

            show(0);
            restart();
        }

        var searchInput = document.querySelector("[data-search-input]");
        var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
        var cards = Array.prototype.slice.call(document.querySelectorAll(".movie-card"));
        var empty = document.querySelector("[data-empty-state]");
        var activeFilter = "all";

        function normalize(value) {
            return String(value || "").toLowerCase();
        }

        function applyFilter() {
            var query = normalize(searchInput ? searchInput.value : "").trim();
            var shown = 0;
            cards.forEach(function (card) {
                var haystack = normalize([
                    card.getAttribute("data-title"),
                    card.getAttribute("data-year"),
                    card.getAttribute("data-type"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-genre"),
                    card.getAttribute("data-tags")
                ].join(" "));
                var typeValue = normalize(card.getAttribute("data-type"));
                var genreValue = normalize(card.getAttribute("data-genre"));
                var matchQuery = !query || haystack.indexOf(query) >= 0;
                var matchFilter = activeFilter === "all" || typeValue.indexOf(normalize(activeFilter)) >= 0 || genreValue.indexOf(normalize(activeFilter)) >= 0;
                var visible = matchQuery && matchFilter;
                card.style.display = visible ? "" : "none";
                if (visible) {
                    shown += 1;
                }
            });
            if (empty) {
                empty.classList.toggle("is-visible", shown === 0);
            }
        }

        if (searchInput || filterButtons.length) {
            if (searchInput) {
                searchInput.addEventListener("input", applyFilter);
            }
            filterButtons.forEach(function (button) {
                button.addEventListener("click", function () {
                    activeFilter = button.getAttribute("data-filter") || "all";
                    filterButtons.forEach(function (item) {
                        item.classList.toggle("is-active", item === button);
                    });
                    applyFilter();
                });
            });
            applyFilter();
        }
    });
})();
