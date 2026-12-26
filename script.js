(function () {
  'use strict';

  /* Sticky header elevation on scroll */
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    const syncHeader = () => {
      topbar.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* Mobile navigation drawer */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (navToggle && mobileMenu) {
    const setMenuOpen = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      mobileMenu.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* Active section highlight for homepage navigation */
  const sectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (sectionLinks.length && 'IntersectionObserver' in window) {
    const targets = sectionLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          sectionLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* Screenshot gallery filtering */
  const tabs = Array.from(document.querySelectorAll('.gallery-tab'));
  const cards = Array.from(document.querySelectorAll('.gallery-card'));
  if (tabs.length && cards.length) {
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.filter || 'all';
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        cards.forEach((card) => {
          const category = card.dataset.category || '';
          const match = filter === 'all' || category === filter;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* Screenshot lightbox */
  const lightbox = document.getElementById('lightbox');
  if (lightbox && cards.length) {
    const lbImg = lightbox.querySelector('.lightbox-img');
    const lbTitle = lightbox.querySelector('.lightbox-title');
    const lbDesc = lightbox.querySelector('.lightbox-desc');
    const lbClose = lightbox.querySelector('.lightbox-close');
    const lbPrev = lightbox.querySelector('.lightbox-prev');
    const lbNext = lightbox.querySelector('.lightbox-next');

    let currentIndex = 0;
    let lastTrigger = null;

    const visibleCards = () => cards.filter((c) => !c.classList.contains('is-hidden'));

    const renderLightbox = (card) => {
      const img = card.querySelector('img');
      if (!img) return;
      lbImg.src = card.dataset.fullSrc || img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = card.dataset.title || '';
      lbDesc.textContent = card.dataset.desc || '';
    };

    const openLightbox = (card) => {
      const list = visibleCards();
      currentIndex = Math.max(0, list.indexOf(card));
      lastTrigger = card;
      renderLightbox(card);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    };

    const stepLightbox = (delta) => {
      const list = visibleCards();
      if (!list.length) return;
      currentIndex = (currentIndex + delta + list.length) % list.length;
      renderLightbox(list[currentIndex]);
    };

    cards.forEach((card) => {
      card.addEventListener('click', () => openLightbox(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(card);
        }
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => stepLightbox(-1));
    lbNext.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }
})();
