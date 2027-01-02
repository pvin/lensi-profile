(() => {
  'use strict';

  // Formspree endpoint configured for lensi.dev@gmail.com recipient
  const INQUIRY_ENDPOINT = 'https://formspree.io/f/mzegwpob';

  // Dynamic Copyright Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Navbar Scroll Effect (passive + rAF)
  const navbar = document.getElementById('navbar');
  let ticking = false;
  const updateNavbar = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  }, { passive: true });
  updateNavbar();

  // Mobile Menu Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');

  const setMenuState = (isOpen) => {
    mobileMenu.classList.toggle('hidden', !isOpen);
    iconOpen.classList.toggle('hidden', isOpen);
    iconClose.classList.toggle('hidden', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  };

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuState(!isExpanded);
  });

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  // Accessible Code Tabs with Keyboard Navigation
  const tabs = Array.from(document.querySelectorAll('.code-tab'));
  const panels = Array.from(document.querySelectorAll('.code-panel'));

  const activateTab = (targetTab) => {
    const targetKey = targetTab.dataset.tab;
    tabs.forEach((t) => {
      const active = t === targetTab;
      t.setAttribute('aria-selected', String(active));
      t.setAttribute('tabindex', active ? '0' : '-1');
    });
    panels.forEach((p) => {
      p.classList.toggle('hidden', p.id !== `code-${targetKey}`);
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        activateTab(tabs[nextIdx]);
      }
    });
  });

  // IntersectionObserver Reveal Animations
  const revealItems = document.querySelectorAll('.reveal:not(.is-visible)');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Contact Form Handler
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusEl = document.getElementById('form-status');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    // Honeypot check (pretend success to bots without sending)
    if (form.elements.website.value.trim() !== '') {
      form.reset();
      statusEl.textContent = 'Thanks! Your inquiry has been received. We will reply shortly.';
      statusEl.className = 'form-status form-status-ok';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    const payload = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      service: form.elements.service.value,
      message: form.elements.message.value.trim(),
      _replyto: form.elements.email.value.trim(),
      _subject: `New Lensi Inquiry: ${form.elements.service.value}`,
    };

    try {
      const response = await fetch(INQUIRY_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'inquiry',
          event_label: payload.service,
        });
      }

      form.reset();
      statusEl.textContent = 'Thanks! Your inquiry has been received. We will reply shortly.';
      statusEl.className = 'form-status form-status-ok';
    } catch {
      statusEl.textContent = 'Something went wrong. Please email lensi.dev@gmail.com directly.';
      statusEl.className = 'form-status form-status-err';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Inquiry';
    }
  });
})();
