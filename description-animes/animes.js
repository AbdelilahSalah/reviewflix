document.addEventListener("DOMContentLoaded", () => {
const scoreEl = document.querySelector(".score");
if (scoreEl) {
    const scoreValueEl = scoreEl.querySelector(".score-value");
    const target = Math.max(0, Math.min(100, Number(scoreEl.dataset.score) || 0));
    const color = target >= 75 ? "#21d07a" : target >= 50 ? "#f2c14e" : "#e5484d";
    scoreEl.style.setProperty("--score-color", color);

    if (scoreValueEl) scoreValueEl.textContent = "0%";

    let animated = false;
    const runCounter = () => {
        if (animated || !scoreValueEl) return;
        animated = true;
        const duration = 1200;
        const start = performance.now();

        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            scoreValueEl.textContent = `${current}%`;
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
        (entries) => {
            if (entries[0].isIntersecting) {
                runCounter();
                observer.disconnect();
            }
        },
        { threshold: 0.2 }
    );
    observer.observe(scoreEl);
}

    /* 2. TRAILER MODAL (LOCAL VIDEO) */
    const modal = document.createElement("div");
    modal.className = "trailer-modal";
    modal.innerHTML = `
        <div class="trailer-box" role="dialog" aria-modal="true">
            <button type="button" class="trailer-close" aria-label="Close">&times;</button>
            <video controls playsinline></video>
        </div>
    `;
    document.body.appendChild(modal);

    const videoEl = modal.querySelector("video");
    const closeBtn = modal.querySelector(".trailer-close");

    const openTrailer = (src) => {
        if (!src) return;
        videoEl.src = src;
        modal.classList.add("open");
        videoEl.play().catch(() => {});
    };

    const closeTrailer = () => {
        modal.classList.remove("open");
        videoEl.pause();
        videoEl.removeAttribute("src");
        videoEl.load();
    };

    document.querySelectorAll(".play-trailer, .content .card[data-trailer]").forEach((el) => {
        el.addEventListener("click", (e) => {
            e.preventDefault();
            const src = el.dataset.trailer || el.closest("[data-trailer]")?.dataset.trailer;
            openTrailer(src);
        });
    });

    closeBtn.addEventListener("click", closeTrailer);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeTrailer();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("open")) closeTrailer();
    });

    /* 3. CAST DRAG-TO-SCROLL + PREV/NEXT BUTTONS */
    const castSection = document.querySelector(".cast-cards");
    const castCards = document.querySelector(".cast-cards .cards");

    if (castSection && castCards) {
        let isDown = false;
        let startX = 0;
        let scrollLeft = 0;

        castCards.addEventListener("mousedown", (e) => {
            isDown = true;
            castCards.classList.add("dragging");
            startX = e.pageX - castCards.offsetLeft;
            scrollLeft = castCards.scrollLeft;
        });

        window.addEventListener("mouseup", () => {
            isDown = false;
            castCards.classList.remove("dragging");
        });

        castCards.addEventListener("mousemove", (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - castCards.offsetLeft;
            const walk = (x - startX) * 1.4;
            castCards.scrollLeft = scrollLeft - walk;
        });

        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "cast-nav-btn prev";
        prevBtn.innerHTML = "&#8249;";
        prevBtn.setAttribute("aria-label", "Previous cast");

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "cast-nav-btn next";
        nextBtn.innerHTML = "&#8250;";
        nextBtn.setAttribute("aria-label", "Next cast");

        castSection.append(prevBtn, nextBtn);

        const updateNavButtons = () => {
            const maxScroll = castCards.scrollWidth - castCards.clientWidth;
            prevBtn.classList.toggle("hidden", castCards.scrollLeft <= 2);
            nextBtn.classList.toggle("hidden", castCards.scrollLeft >= maxScroll - 2 || maxScroll <= 2);
        };

        prevBtn.addEventListener("click", () => {
            castCards.scrollBy({ left: -320, behavior: "smooth" });
        });

        nextBtn.addEventListener("click", () => {
            castCards.scrollBy({ left: 320, behavior: "smooth" });
        });

        castCards.addEventListener("scroll", updateNavButtons);
        window.addEventListener("resize", updateNavButtons);
        updateNavButtons();
    }

    /* 4. POSTER SUBTLE 3D TILT (DESKTOP ONLY) */
    const posterCard = document.querySelector(".content .card");
    if (posterCard && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        posterCard.addEventListener("mousemove", (e) => {
            const rect = posterCard.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            const rotateY = x * 10;
            const rotateX = -y * 10;
            posterCard.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.02)`;
        });

        posterCard.addEventListener("mouseleave", () => {
            posterCard.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)";
        });
    }
});
document.addEventListener("DOMContentLoaded", () => {
    const TMDB_KEY = "f33fb8355f71e9b12d30b94a423c4c71";
    const cards = document.querySelectorAll(".cast-cards .cards .card");

    cards.forEach(async (card) => {
        const img = card.querySelector("img");
        const actorName = card.querySelector("h4")?.textContent.trim();
        if (!img || !actorName) return;

        const fallbackImg = `https://ui-avatars.com/api/?name=${encodeURIComponent(actorName)}&background=10141a&color=f2c14e&size=300&bold=true`;

        img.onerror = () => {
            img.onerror = null;
            img.src = fallbackImg;
        };

        if (!TMDB_KEY || TMDB_KEY === "PUT_YOUR_REAL_TMDB_KEY_HERE") {
            img.src = fallbackImg;
            return;
        }

        try {
            const res = await fetch(
                `https://api.themoviedb.org/3/search/person?api_key=${encodeURIComponent(TMDB_KEY)}&query=${encodeURIComponent(actorName)}`
            );
            const data = await res.json();
            const path = data.results?.[0]?.profile_path;

            img.src = path ? `https://image.tmdb.org/t/p/w342${path}` : fallbackImg;
        } catch {
            img.src = fallbackImg;
        }
    });
});
document.addEventListener("DOMContentLoaded", () => {
    const isSubPage = window.location.pathname.split("/").filter(Boolean).length > 1;
    const iconPath = isSubPage ? "../icon.png" : "icon.png";

    let favicon = document.querySelector("link[rel~='icon']");
    if (!favicon) {
        favicon = document.createElement("link");
        favicon.rel = "icon";
        document.head.appendChild(favicon);
    }
    favicon.type = "image/png";
    favicon.sizes = "64x64";
    favicon.href = iconPath;
});
document.addEventListener("DOMContentLoaded", () => {
    const contents = document.querySelectorAll(".content");

    contents.forEach((content) => {
        const card = content.querySelector(".card");
        const cardContent = content.querySelector(".card-content");
        const h2 = cardContent?.querySelector("h2");

        if (!card || !h2) return;

        // K-n-h-y-do (2015) wla ay haja f-<span> bash t-bqa ghir smiyt l-3amal
        const h2Clone = h2.cloneNode(true);
        h2Clone.querySelectorAll("span").forEach((sp) => sp.remove());
        const title = h2Clone.textContent.trim();

        if (!title) return;

        card.style.cursor = "pointer";

        card.addEventListener("click", () => {
            const netflixSearchUrl = `https://www.netflix.com/search?q=${encodeURIComponent(title)}`;
            window.open(netflixSearchUrl, "_blank", "noopener,noreferrer");
        });
    });
});