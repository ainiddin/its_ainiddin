// Entry point for every page.
import { init, setLanguage } from './i18n.js';

function initSwitcher() {
  document.querySelectorAll('[data-lang]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      setLanguage(link.dataset.lang);
    });
  });
}

function initMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
  items.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 6) * 60}ms`;
    observer.observe(el);
  });
}

// 'js' again in case boot.js already gave up waiting for this module.
document.documentElement.classList.add('js', 'js-ready');
initSwitcher();
initMenu();
initReveal();
await init();

const form = document.getElementById('contact-form');
if (form) {
  const { initContactForm } = await import('./contact.js');
  initContactForm(form);
}
