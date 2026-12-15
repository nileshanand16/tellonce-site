// Page motion: reveal sections as they scroll in, type each section's prompt, mark the header once the page
// scrolls, and keep the status bar's path on the section in view.
document.documentElement.classList.add('js');

// Each label becomes a prompt: "❯ tellonce how". The command part types itself in when its section appears.
for (const el of document.querySelectorAll('.eyebrow')) {
  if (el.querySelector('.typed')) continue;
  const text = el.textContent.trim();
  const span = document.createElement('span');
  span.className = 'typed';
  span.textContent = text;
  span.style.setProperty('--n', String(text.length));
  el.replaceChildren(span);
}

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

// The status bar shows where you are, as a path: ~/tellonce/pricing.
const where = document.querySelector('[data-where]');
if (where) {
  const sections = [...document.querySelectorAll('main section[id]')];
  const names = { scene: 'watch-it-sync', how: 'how-it-works', try: 'demo', safety: 'privacy', pricing: 'pricing', faq: 'faq', start: 'why' };
  const pathObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const name = names[e.target.id];
        where.textContent = name ? `~/tellonce/${name}` : '~/tellonce';
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => pathObserver.observe(s));
}
