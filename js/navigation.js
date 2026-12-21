'use strict';
(() => {
  const root = document.documentElement;
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  const picker = document.querySelector('#language-picker');
  const compact = window.matchMedia('(max-width: 1100px)');
  if (!menu || !nav || !picker) return;

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? menu.dataset.closeLabel : menu.dataset.openLabel);
    if (!open) picker.open = false;
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (compact.matches && !link.closest('.language-picker')) setMenu(false);
  }));
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) picker.open = false;
    if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (picker.open) {
      picker.open = false;
      picker.querySelector('summary').focus();
    } else if (nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  const sameSection = () => {
    if (location.hash) return location.hash;
    const sections = [...document.querySelectorAll('main > section[id], #servicos')];
    const current = sections.filter(section => section.getBoundingClientRect().top <= 120).pop();
    return current && current.id !== 'experience' ? '#' + current.id : '';
  };
  picker.querySelectorAll('a[data-lang]').forEach(link => {
    link.addEventListener('click', () => {
      if (link.getAttribute('aria-current') === 'page') return;
      const destination = new URL(link.href);
      destination.hash = sameSection();
      link.href = destination.href;
    });
  });
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());
  try { localStorage.setItem('lealdev-language', root.lang); } catch {}
  root.classList.add('nav-ready');
})();
