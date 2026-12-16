const surisBtn = document.querySelector('.suris');
if (surisBtn) {
    const scrollToSeries = () => {
        const seriesSection = document.getElementById('series');
        if (seriesSection) {
            seriesSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    surisBtn.addEventListener('click', scrollToSeries);
    surisBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            scrollToSeries();
        }
    });
}

const headerEl = document.getElementById('topHeader');
const backToTopBtn = document.getElementById('backToTop');
const navLinks = document.querySelectorAll('header nav a[data-section]');
const trackedSections = document.querySelectorAll('section[id]');

function updateActiveNavOnScroll() {
    const scrollPos = window.scrollY;

    if (headerEl) {
        headerEl.classList.toggle('scrolled', scrollPos > 40);
    }
    if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', scrollPos > 420);
    }

    const mainEl = document.querySelector('main');
    const mainBottom = mainEl ? mainEl.offsetHeight - 160 : 500;

    if (scrollPos < mainBottom) {
        navLinks.forEach((link) => link.classList.remove('active-nav'));
        return;
    }

    let currentId = '';
    trackedSections.forEach((sec) => {
        const top = sec.offsetTop - 180;
        const height = sec.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
            currentId = sec.getAttribute('id');
        }
    });

    if (currentId) {
        navLinks.forEach((link) => {
            link.classList.toggle('active-nav', link.dataset.section === currentId);
        });
    }
}

window.addEventListener('scroll', updateActiveNavOnScroll);
updateActiveNavOnScroll();

if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

const featuredCard = document.getElementById('featuredTrendingCard');
const featuredSlides = [
    {
        title: 'MOBLAND',
        href: '#trending',
        image: './posters/main-card.webp'
    },
    {
        title: 'Attack on Titan',
        href: 'description-animes/attack-on-titan.html',
        image: './posters/animes/attack-on-titan.webp'
    },
    {
        title: 'Breaking Bad',
        href: 'description-series/breaking-bad.html',
        image: './posters/series/breaking-bad.webp'
    },
    {
        title: 'Deadpool',
        href: 'description-movies/deadpool.html',
        image: './posters/movies/deadpool.webp'
    }
];

let slideIndex = 0;
let slideTimer = null;

function startFeaturedRotation() {
    if (!featuredCard || featuredSlides.length <= 1) return;

    slideTimer = setInterval(() => {
        slideIndex = (slideIndex + 1) % featuredSlides.length;
        const current = featuredSlides[slideIndex];

        featuredCard.style.opacity = '0';
        setTimeout(() => {
            featuredCard.setAttribute('title', current.title);
            featuredCard.setAttribute('href', current.href);
            featuredCard.style.background = `linear-gradient(to top, rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.05)), url("${current.image}") no-repeat center`;
            featuredCard.style.backgroundSize = 'cover';
            featuredCard.style.opacity = '1';
        }, 280);
    }, 5000);
}

if (featuredCard) {
    startFeaturedRotation();
    featuredCard.addEventListener('mouseenter', () => clearInterval(slideTimer));
    featuredCard.addEventListener('mouseleave', startFeaturedRotation);
}

const searchInput = document.getElementById('quickSearch');
const clearSearchBtn = document.getElementById('clearSearch');
const searchResultsBox = document.getElementById('searchResults');
const allCards = document.querySelectorAll('.series-class .card, .movies-class .card, .animes-class .card, .trending-class .card, .favorit .card');
const searchableCards = document.querySelectorAll('.series-class .card, .movies-class .card, .animes-class .card');

const sectionThresholds = {
    series: 0,
    movies: 0,
    animes: 0,
    trending: 0
};

function getCardRating(card) {
    const paragraphs = card.querySelectorAll('p');
    const ratingText = paragraphs.length > 1 ? paragraphs[1].textContent : '';
    const match = ratingText.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 0;
}

function getCardCategory(card) {
    if (card.closest('#series')) return 'Series';
    if (card.closest('#movies')) return 'Movie';
    if (card.closest('#animes')) return 'Anime';
    return 'Trending';
}

function renderSearchDropdown(query) {
    if (!searchResultsBox) return;

    if (!query) {
        searchResultsBox.innerHTML = '';
        searchResultsBox.classList.remove('open');
        return;
    }

    const matches = [];
    const seenTitles = new Set();

    searchableCards.forEach((card) => {
        const title = (card.querySelector('h3')?.textContent || '').trim();
        const desc = (card.querySelector('p')?.textContent || '').trim();
        const lowerTitle = title.toLowerCase();
        const lowerDesc = desc.toLowerCase();

        if ((lowerTitle.includes(query) || lowerDesc.includes(query)) && !seenTitles.has(lowerTitle)) {
            seenTitles.add(lowerTitle);
            matches.push({
                card,
                title,
                rating: getCardRating(card),
                category: getCardCategory(card),
                bg: card.style.backgroundImage || ''
            });
        }
    });

    searchResultsBox.innerHTML = '';

    if (matches.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'search-empty';
        emptyMsg.textContent = `No results found for "${query}"`;
        searchResultsBox.appendChild(emptyMsg);
        searchResultsBox.classList.add('open');
        return;
    }

    matches.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'search-result-item';

        const thumb = document.createElement('div');
        thumb.className = 'search-result-thumb';
        thumb.style.backgroundImage = item.bg;

        const meta = document.createElement('div');
        meta.className = 'search-result-meta';

        const nameEl = document.createElement('strong');
        nameEl.textContent = item.title;

        const infoEl = document.createElement('span');
        infoEl.textContent = `${item.category} • ${item.rating > 0 ? item.rating + ' ★' : 'Featured'}`;

        meta.appendChild(nameEl);
        meta.appendChild(infoEl);
        row.appendChild(thumb);
        row.appendChild(meta);

        row.addEventListener('click', () => {
            searchResultsBox.classList.remove('open');
            openCardPreview(item.card);
        });

        searchResultsBox.appendChild(row);
    });

    searchResultsBox.classList.add('open');
}

function applyCardFilters() {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

    if (clearSearchBtn) {
        clearSearchBtn.style.display = query.length > 0 ? 'inline-block' : 'none';
    }

    renderSearchDropdown(query);

    allCards.forEach((card) => {
        const titleText = (card.querySelector('h3')?.textContent || '').toLowerCase();
        const descText = (card.querySelector('p')?.textContent || '').toLowerCase();
        const matchesSearch = !query || titleText.includes(query) || descText.includes(query);

        let sectionKey = null;
        if (card.closest('#series')) sectionKey = 'series';
        else if (card.closest('#movies')) sectionKey = 'movies';
        else if (card.closest('#animes')) sectionKey = 'animes';
        else if (card.closest('#trending')) sectionKey = 'trending';

        const minRating = sectionKey ? sectionThresholds[sectionKey] : 0;
        const cardRating = getCardRating(card);
        const matchesRating = cardRating >= minRating;

        card.style.display = matchesSearch && matchesRating ? '' : 'none';
    });
}

if (searchInput) {
    searchInput.addEventListener('input', applyCardFilters);
    searchInput.addEventListener('focus', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (q) renderSearchDropdown(q);
    });
}

document.addEventListener('click', (e) => {
    if (searchResultsBox && !e.target.closest('.search-box')) {
        searchResultsBox.classList.remove('open');
    }
});

if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        applyCardFilters();
        searchInput.focus();
    });
}

const filterGroups = document.querySelectorAll('.rating-filters');
filterGroups.forEach((group) => {
    const targetKey = group.dataset.target;
    const buttons = group.querySelectorAll('.filter-btn');

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            buttons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            sectionThresholds[targetKey] = parseFloat(btn.dataset.min || '0');
            applyCardFilters();
        });
    });
});

const modalEl = document.getElementById('previewModal');
const modalBackdrop = document.getElementById('previewBackdrop');
const modalClose = document.getElementById('previewClose');
const modalPoster = document.getElementById('modalPoster');
const modalRating = document.getElementById('modalRating');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalOpenPage = document.getElementById('modalOpenPage');
const modalDirectGo = document.getElementById('modalDirectGo');

let activeCardHref = '#';

function openCardPreview(card) {
    if (!modalEl) return;

    const href = card.getAttribute('href') || '#';
    const title = (card.querySelector('h3')?.textContent || 'Untitled').trim();
    const desc = (card.querySelector('p')?.textContent || 'No description available.').trim();
    const rating = getCardRating(card);
    const bgStyle = card.style.backgroundImage || '';

    activeCardHref = href;
    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    modalRating.textContent = rating > 0 ? `${rating} / 10` : 'Featured Pick';
    modalPoster.style.backgroundImage = bgStyle;
    modalOpenPage.setAttribute('href', href);

    if (!href || href === '#') {
        modalOpenPage.style.display = 'none';
        modalDirectGo.style.display = 'none';
    } else {
        modalOpenPage.style.display = 'inline-block';
        modalDirectGo.style.display = 'inline-block';
    }

    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeCardPreview() {
    if (!modalEl) return;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

allCards.forEach((card) => {
    card.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openCardPreview(card);
    });
});

if (modalDirectGo) {
    modalDirectGo.addEventListener('click', (e) => {
        e.preventDefault();
        const title = (modalTitle?.textContent || '').trim();
        if (!title) return;

        const netflixSearchUrl = `https://www.netflix.com/search?q=${encodeURIComponent(title)}`;
        window.open(netflixSearchUrl, '_blank', 'noopener,noreferrer');
    });
}

if (modalClose) modalClose.addEventListener('click', closeCardPreview);
if (modalBackdrop) modalBackdrop.addEventListener('click', closeCardPreview);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl && modalEl.classList.contains('open')) {
        closeCardPreview();
    }
});
const mobileHeaderEl = document.querySelector('header');
const mobileNavEl = document.querySelector('header nav');

if (mobileHeaderEl && mobileNavEl) {
    const burgerBtn = document.createElement('button');
    burgerBtn.type = 'button';
    burgerBtn.className = 'mobile-menu-btn';
    burgerBtn.setAttribute('aria-label', 'Toggle menu');
    burgerBtn.setAttribute('aria-expanded', 'false');
    burgerBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';

    mobileHeaderEl.appendChild(burgerBtn);

    const setMenuState = (isOpen) => {
        mobileNavEl.classList.toggle('mobile-open', isOpen);
        burgerBtn.setAttribute('aria-expanded', String(isOpen));
        burgerBtn.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    };

    burgerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = mobileNavEl.classList.contains('mobile-open');
        setMenuState(!isOpen);
    });

    mobileNavEl.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            setMenuState(false);
        });
    });

    document.addEventListener('click', (e) => {
        if (!mobileHeaderEl.contains(e.target)) {
            setMenuState(false);
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            setMenuState(false);
        }
    });
}
(() => {
  const slides = document.querySelectorAll(".hero-slide");
  const mediaQuery = window.matchMedia("(max-width: 700px)");

  function syncHeroImages() {
    const isMobile = mediaQuery.matches;

    document.querySelectorAll(".hero-slide-img").forEach((img) => {
      const targetSrc = isMobile ? img.dataset.mobile : img.dataset.desktop;
      if (targetSrc && img.getAttribute("src") !== targetSrc) {
        img.setAttribute("src", targetSrc);
      }
    });
  }

  syncHeroImages();

  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", syncHeroImages);
  } else {
    mediaQuery.addListener(syncHeroImages);
  }

  if (slides.length < 2) return;

  let current = 0;
  setInterval(() => {
    if (document.hidden) return;
    slides[current].classList.remove("is-active");
    current = (current + 1) % slides.length;
    slides[current].classList.add("is-active");
  }, 5500);
})();
document.querySelectorAll(".cards").forEach((slider) => {
    const parent = slider.parentElement;
    if (!parent) return;

    if (getComputedStyle(parent).position === "static") {
        parent.style.position = "relative";
    }

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let dragged = false;

    slider.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        isDown = true;
        dragged = false;
        startX = e.pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
        slider.classList.add("is-dragging");
    });

    slider.addEventListener("mouseleave", () => {
        isDown = false;
        slider.classList.remove("is-dragging");
    });

    window.addEventListener("mouseup", () => {
        if (!isDown) return;
        isDown = false;
        slider.classList.remove("is-dragging");
        setTimeout(() => {
            dragged = false;
        }, 0);
    });

    slider.addEventListener("mousemove", (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 1.4;
        if (Math.abs(walk) > 4) dragged = true;
        slider.scrollLeft = scrollLeft - walk;
    });

    slider.addEventListener(
        "click",
        (e) => {
            if (dragged) {
                e.preventDefault();
                e.stopPropagation();
            }
        },
        true
    );

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "cards-arrow-btn prev";
    prevBtn.setAttribute("aria-label", "Scroll left");
    prevBtn.innerHTML = "&#10094;";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "cards-arrow-btn next is-visible";
    nextBtn.setAttribute("aria-label", "Scroll right");
    nextBtn.innerHTML = "&#10095;";

    const updateArrows = () => {
        const centerY = slider.offsetTop + slider.offsetHeight / 2;
        prevBtn.style.top = `${centerY}px`;
        nextBtn.style.top = `${centerY}px`;

        const maxScroll = slider.scrollWidth - slider.clientWidth;
        if (maxScroll <= 2) {
            prevBtn.classList.remove("is-visible");
            nextBtn.classList.remove("is-visible");
            return;
        }
        prevBtn.classList.toggle("is-visible", slider.scrollLeft > 4);
        nextBtn.classList.toggle("is-visible", slider.scrollLeft < maxScroll - 4);
    };

    nextBtn.addEventListener("click", () => {
        slider.scrollBy({ left: 320, behavior: "smooth" });
        prevBtn.classList.add("is-visible");
    });

    prevBtn.addEventListener("click", () => {
        slider.scrollBy({ left: -320, behavior: "smooth" });
    });

    slider.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    setTimeout(updateArrows, 120);

    parent.appendChild(prevBtn);
    parent.appendChild(nextBtn);
});