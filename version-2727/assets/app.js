(function () {
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function openSearch(query) {
    var value = normalize(query);
    if (value) {
      window.location.href = './search.html?q=' + encodeURIComponent(value);
    } else {
      window.location.href = './search.html';
    }
  }

  qsa('[data-search-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = qs('input[name="q"]', form) || qs('input[type="search"]', form);
      openSearch(input ? input.value : '');
    });
  });

  var toggle = qs('[data-menu-toggle]');
  var mobileMenu = qs('[data-mobile-menu]');
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () {
      mobileMenu.classList.toggle('open');
    });
  }

  var slides = qsa('[data-hero-slide]');
  var dots = qsa('[data-hero-dot]');
  var active = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }
    active = (index + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('active', slideIndex === active);
    });
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('active', dotIndex === active);
    });
  }

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      showSlide(parseInt(dot.getAttribute('data-hero-dot'), 10) || 0);
    });
  });

  if (slides.length > 1) {
    window.setInterval(function () {
      showSlide(active + 1);
    }, 5600);
  }

  var urlParams = new URLSearchParams(window.location.search);
  var query = urlParams.get('q') || '';
  var searchPageInput = qs('[data-search-page-input]');
  var liveSearch = qs('[data-live-search]');

  if (searchPageInput && query) {
    searchPageInput.value = query;
  }

  if (liveSearch && query) {
    liveSearch.value = query;
  }

  function filterCards() {
    var list = qs('[data-card-list]');
    if (!list) {
      return;
    }

    var searchValue = normalize(liveSearch ? liveSearch.value : '');
    var filters = {};
    qsa('[data-filter-select]').forEach(function (select) {
      filters[select.getAttribute('data-filter-select')] = normalize(select.value);
    });

    qsa('.movie-card', list).forEach(function (card) {
      var text = normalize([
        card.getAttribute('data-title'),
        card.getAttribute('data-year'),
        card.getAttribute('data-region'),
        card.getAttribute('data-type'),
        card.getAttribute('data-tags'),
        card.textContent
      ].join(' '));

      var ok = true;
      if (searchValue && text.indexOf(searchValue) === -1) {
        ok = false;
      }
      Object.keys(filters).forEach(function (key) {
        var selected = filters[key];
        if (!selected) {
          return;
        }
        var value = normalize(card.getAttribute('data-' + key));
        if (value !== selected) {
          ok = false;
        }
      });
      card.classList.toggle('is-hidden', !ok);
    });
  }

  if (liveSearch) {
    liveSearch.addEventListener('input', filterCards);
  }

  qsa('[data-filter-select]').forEach(function (select) {
    select.addEventListener('change', filterCards);
  });

  filterCards();
})();
