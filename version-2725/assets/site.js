(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  ready(function () {
    document.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        img.classList.add("is-empty");
        img.removeAttribute("src");
      });
    });

    var toggle = document.querySelector("[data-menu-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");
    if (toggle && mobileNav) {
      toggle.addEventListener("click", function () {
        mobileNav.classList.toggle("open");
      });
    }

    document.querySelectorAll("[data-global-search]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        var input = form.querySelector("input[name='q']");
        if (!input || !input.value.trim()) {
          event.preventDefault();
          window.location.href = "./search.html";
        }
      });
    });

    var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
    if (slides.length) {
      var active = 0;
      var show = function (index) {
        active = (index + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle("active", i === active);
        });
        dots.forEach(function (dot, i) {
          dot.classList.toggle("active", i === active);
        });
      };
      dots.forEach(function (dot, i) {
        dot.addEventListener("click", function () {
          show(i);
        });
      });
      show(0);
      window.setInterval(function () {
        show(active + 1);
      }, 5200);
    }

    var filterInput = document.querySelector("[data-filter-input]");
    var filterCards = Array.prototype.slice.call(document.querySelectorAll("[data-title]"));
    var emptyState = document.querySelector("[data-empty-state]");
    var chips = Array.prototype.slice.call(document.querySelectorAll("[data-chip]"));
    var activeChip = "";

    var applyFilter = function () {
      if (!filterCards.length) {
        return;
      }
      var query = normalize(filterInput ? filterInput.value : "");
      var shown = 0;
      filterCards.forEach(function (card) {
        var text = normalize([
          card.getAttribute("data-title"),
          card.getAttribute("data-tags"),
          card.getAttribute("data-region"),
          card.getAttribute("data-year")
        ].join(" "));
        var ok = (!query || text.indexOf(query) !== -1) && (!activeChip || text.indexOf(activeChip) !== -1);
        card.style.display = ok ? "" : "none";
        if (ok) {
          shown += 1;
        }
      });
      if (emptyState) {
        emptyState.classList.toggle("show", shown === 0);
      }
    };

    if (filterInput) {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("q");
      if (q) {
        filterInput.value = q;
      }
      filterInput.addEventListener("input", applyFilter);
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var value = normalize(chip.getAttribute("data-chip"));
        activeChip = activeChip === value ? "" : value;
        chips.forEach(function (item) {
          item.classList.toggle("active", item === chip && activeChip);
        });
        applyFilter();
      });
    });
    applyFilter();

    document.querySelectorAll(".player-box").forEach(function (box) {
      var video = box.querySelector("video");
      var layer = box.querySelector(".play-layer");
      var button = box.querySelector(".play-toggle");
      var started = false;
      var start = function () {
        if (!video || started) {
          if (video) {
            video.play().catch(function () {});
          }
          return;
        }
        started = true;
        var source = video.getAttribute("data-video");
        if (source) {
          if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
            hls.loadSource(source);
            hls.attachMedia(video);
          } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = source;
          } else {
            video.src = source;
          }
        }
        if (layer) {
          layer.classList.add("is-hidden");
        }
        video.play().catch(function () {});
      };
      if (button) {
        button.addEventListener("click", start);
      }
      if (video) {
        video.addEventListener("click", start);
        video.addEventListener("play", function () {
          if (layer) {
            layer.classList.add("is-hidden");
          }
        });
      }
    });
  });
})();
