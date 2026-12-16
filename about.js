const aboutHeader = document.getElementById('aboutHeader');
window.addEventListener('scroll', () => {
    if (!aboutHeader) return;
    aboutHeader.classList.toggle('scrolled', window.scrollY > 30);
});

const statNumbers = document.querySelectorAll('.stat-number');
let statsAnimated = false;

function animateCounters() {
    if (statsAnimated) return;
    statsAnimated = true;

    statNumbers.forEach((el) => {
        const target = parseInt(el.dataset.target || '0', 10);
        const duration = 1200;
        const startTime = performance.now();

        function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const current = Math.floor(progress * target);
            el.textContent = target === 100 ? `${current}%` : `${current}+`;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = target === 100 ? '100%' : `${target}+`;
            }
        }

        requestAnimationFrame(step);
    });
}

const statsSection = document.getElementById('statsSection');
if (statsSection) {
    const statsObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounters();
                }
            });
        },
        { threshold: 0.3 }
    );
    statsObserver.observe(statsSection);
}

const pillarData = {
    story: {
        title: 'Story & Plot Depth',
        text: 'We look at pacing, originality, and how well a story holds your attention from the first episode or scene to the finale.'
    },
    characters: {
        title: 'Memorable Characters',
        text: 'Strong writing shines through character development, motivations, and chemistry that stay with you long after the credits roll.'
    },
    vibe: {
        title: 'Visuals, Direction & Vibe',
        text: 'From cinematography and animation quality to soundtrack and atmosphere, we highlight the craft behind every title.'
    },
    rating: {
        title: 'Honest, Clear Ratings',
        text: 'No hype-inflated scores—just straightforward ratings and key takeaways so you can pick your next watch with confidence.'
    }
};

const pillarTabs = document.querySelectorAll('.pillar-tab');
const pillarPanel = document.getElementById('pillarPanel');
const pillarTitle = document.getElementById('pillarTitle');
const pillarText = document.getElementById('pillarText');

pillarTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        const key = tab.dataset.tab;
        const info = pillarData[key];
        if (!info || !pillarPanel) return;

        pillarTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');

        pillarPanel.style.opacity = '0';
        setTimeout(() => {
            pillarTitle.textContent = info.title;
            pillarText.textContent = info.text;
            pillarPanel.style.opacity = '1';
        }, 160);
    });
});
const aboutHeaderEl = document.querySelector('header');
const aboutNavEl = document.querySelector('header nav');

if (aboutHeaderEl && aboutNavEl && !aboutHeaderEl.querySelector('.mobile-menu-btn')) {
    const aboutBurgerBtn = document.createElement('button');
    aboutBurgerBtn.type = 'button';
    aboutBurgerBtn.className = 'mobile-menu-btn';
    aboutBurgerBtn.setAttribute('aria-label', 'Toggle menu');
    aboutBurgerBtn.setAttribute('aria-expanded', 'false');
    aboutBurgerBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';

    aboutHeaderEl.appendChild(aboutBurgerBtn);

    const setAboutMenu = (open) => {
        aboutNavEl.classList.toggle('mobile-open', open);
        aboutBurgerBtn.setAttribute('aria-expanded', String(open));
        aboutBurgerBtn.innerHTML = open
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    };

    aboutBurgerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setAboutMenu(!aboutNavEl.classList.contains('mobile-open'));
    });

    aboutNavEl.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setAboutMenu(false));
    });

    document.addEventListener('click', (e) => {
        if (!aboutHeaderEl.contains(e.target)) {
            setAboutMenu(false);
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            setAboutMenu(false);
        }
    });
}