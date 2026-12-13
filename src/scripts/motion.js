// Page motion: reveal sections as they scroll in, and mark the header once the page scrolls.
document.documentElement.classList.add('js');

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  },
  { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
);

for (const el of document.querySelectorAll('[data-reveal]')) revealObserver.observe(el);

const header = document.querySelector('[data-header]');
if (header) {
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Edge light: tell the card under the pointer where the pointer is.
if (window.matchMedia('(pointer: fine)').matches) {
  document.addEventListener(
    'pointermove',
    (event) => {
      const card = event.target instanceof Element ? event.target.closest('.shine') : null;
      if (!(card instanceof HTMLElement)) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--sx', `${event.clientX - box.left}px`);
      card.style.setProperty('--sy', `${event.clientY - box.top}px`);
    },
    { passive: true },
  );
}
