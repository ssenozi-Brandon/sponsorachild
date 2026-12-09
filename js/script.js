/* Rooted — motion + interactions
   Loads after script.js (legacy mobile menu fallback still works).
   All GSAP guarded for reduced-motion and load failure. */

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  /* ---------- Sticky nav shadow ---------- */
  const nav = document.querySelector('.site-nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-stuck', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Accessible mobile menu (idempotent) ---------- */
  const burger = document.querySelector('.hamburger-button');
  const menu = document.querySelector('.mobile-menu');
  if (burger && menu && !burger.dataset.menuWired) {
    burger.dataset.menuWired = 'true';

    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      menu.setAttribute('data-open', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      document.body.dataset.menuOpen = String(open);
      if (open) menu.querySelector('a')?.focus();
    };

    burger.addEventListener('click', () => {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        burger.focus();
      }
    });

    // Focus trap (light)
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = menu.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // Close on nav click
    menu.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => setOpen(false))
    );
  }

  /* ---------- Reveal fallback (no GSAP) ---------- */
  if (!hasScrollTrigger) {
    const els = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
      els.forEach(el => io.observe(el));
    } else {
      els.forEach(el => el.classList.add('is-in'));
    }
    return;
  }

  /* ---------- Lenis smooth scroll ---------- */
  if (hasLenis && !reduce) {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Hero split-line reveal ---------- */
  const heroTitle = document.querySelector('.hero h1');
  if (heroTitle && !reduce) {
    heroTitle.querySelectorAll('.line > span').forEach((span, i) => {
      gsap.fromTo(span,
        { yPercent: 110 },
        { yPercent: 0, duration: 1.1, ease: 'expo.out', delay: 0.15 + i * 0.08 }
      );
    });
    gsap.from('.hero__kicker, .hero__sub, .hero__actions > *', {
      opacity: 0, y: 20, duration: 0.9, ease: 'power2.out',
      stagger: 0.08, delay: 0.4
    });
    gsap.from('.hero__media img', {
      scale: 1.15, duration: 2.2, ease: 'expo.out', delay: 0
    });
  }

  /* ---------- Hero parallax on scroll ---------- */
  const heroImg = document.querySelector('.hero__media img');
  if (heroImg && !reduce) {
    gsap.to(heroImg, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ---------- Generic reveal on scroll ---------- */
  if (!reduce) {
    document.querySelectorAll('.reveal').forEach((el) => {
      gsap.fromTo(el,
        { opacity: 0, y: 28 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true }
        }
      );
    });

    /* Staggered card reveals */
    document.querySelectorAll('[data-stagger]').forEach((group) => {
      const items = group.children;
      gsap.fromTo(items,
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.12,
          scrollTrigger: { trigger: group, start: 'top 80%', once: true }
        }
      );
    });

    /* Image clip reveal */
    document.querySelectorAll('[data-clip] img').forEach((img) => {
      gsap.fromTo(img,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.out',
          scrollTrigger: { trigger: img, start: 'top 85%', once: true } }
      );
    });

    /* Animated counters */
    document.querySelectorAll('[data-counter]').forEach((el) => {
      const target = parseFloat(el.dataset.counter);
      const suffix = el.dataset.suffix || '';
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 85%', once: true,
        onEnter: () => gsap.to(obj, {
          v: target, duration: 1.6, ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; }
        })
      });
    });

    /* Magnetic buttons */
    document.querySelectorAll('[data-magnetic]').forEach((wrap) => {
      const inner = wrap.querySelector('.btn') || wrap;
      wrap.addEventListener('mousemove', (e) => {
        const r = wrap.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(inner, { x: x * 0.25, y: y * 0.35, duration: 0.4, ease: 'power2.out' });
      });
      wrap.addEventListener('mouseleave', () => {
        gsap.to(inner, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }
})();