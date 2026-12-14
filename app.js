/* ==========================================================================
   Israel Castillo — Portafolio
   ========================================================================== */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Custom cursor ---------- */

  const dot = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');

  if (dot && ring && finePointer && !reduceMotion) {
    document.body.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';

    document.addEventListener('pointermove', (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    }, { passive: true });

    const renderRing = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      requestAnimationFrame(renderRing);
    };
    requestAnimationFrame(renderRing);

    const interactive = 'a, button, summary, input, textarea, .project, .skill-card, .profile-card';

    document.addEventListener('pointerover', (event) => {
      if (event.target.closest(interactive)) {
        document.body.classList.add('is-hovering');
        document.documentElement.style.setProperty('--cursor-scale', '1.9');
      }
    }, { passive: true });

    document.addEventListener('pointerout', (event) => {
      const from = event.target.closest(interactive);
      if (from && !from.contains(event.relatedTarget)) {
        document.body.classList.remove('is-hovering');
        document.documentElement.style.setProperty('--cursor-scale', '1');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      dot.style.opacity = '1';
      ring.style.opacity = '';
    });
  }

  /* ---------- Mobile navigation ---------- */

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const setMenu = (open) => {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.querySelector('.sr-only').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    navLinks.classList.toggle('open', open);
  };

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setMenu(false);
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('#navLinks') && !event.target.closest('#navToggle')) setMenu(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) setMenu(false);
    }, { passive: true });
  }

  /* ---------- Header, progress bar, active section ---------- */

  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const navAnchors = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = navAnchors
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let ticking = false;

  const updateScrollUI = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle('scrolled', y > 12);
    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (backToTop) backToTop.classList.toggle('visible', y > 700);

    let current = null;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 140 && rect.bottom > 140) {
        current = section.id;
        break;
      }
    }

    navAnchors.forEach((link) => {
      if (current && link.getAttribute('href') === '#' + current) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    ticking = false;
  };

  const requestScrollUI = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollUI);
    }
  };

  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Reveal on scroll ---------- */

  const revealItems = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ---------- Terminal tilt ---------- */

  const heroVisual = document.querySelector('.hero-visual');
  const terminal = document.getElementById('heroTerminal');

  if (heroVisual && terminal && finePointer && !reduceMotion) {
    let tiltFrame = null;

    heroVisual.addEventListener('pointermove', (event) => {
      if (tiltFrame) cancelAnimationFrame(tiltFrame);
      tiltFrame = requestAnimationFrame(() => {
        const rect = terminal.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        terminal.style.transform =
          'perspective(900px) rotateX(' + (-py * 5).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg)';
      });
    }, { passive: true });

    heroVisual.addEventListener('pointerleave', () => {
      if (tiltFrame) cancelAnimationFrame(tiltFrame);
      terminal.style.transform = '';
    });
  }

  /* ---------- Clock (Spain) ---------- */

  const localTime = document.getElementById('localTime');

  const updateClock = () => {
    if (!localTime) return;
    try {
      const time = new Intl.DateTimeFormat('es-ES', {
        timeZone: 'Europe/Madrid',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      localTime.textContent = 'España · ' + time;
    } catch {
      localTime.textContent = 'España';
    }
  };

  updateClock();
  setInterval(updateClock, 30000);

  /* ---------- Year ---------- */

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Contact form ---------- */

  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  if (form && status) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      const original = button.innerHTML;
      const data = new FormData(form);

      button.disabled = true;
      button.textContent = 'Enviando…';
      status.classList.remove('is-error');
      status.textContent = '';

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' }
        });

        if (response.ok) {
          form.reset();
          status.textContent = '¡Mensaje enviado! Te responderé lo antes posible.';
        } else {
          const payload = await response.json().catch(() => null);
          const detail = payload && payload.errors
            ? payload.errors.map((error) => error.message).join(' ')
            : 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme por correo.';
          throw new Error(detail);
        }
      } catch (error) {
        status.classList.add('is-error');
        status.textContent = error.message || 'No se pudo enviar el mensaje. Escríbeme a israelcastillo14c@email.com.';
      } finally {
        button.disabled = false;
        button.innerHTML = original;
      }
    });
  }
})();
