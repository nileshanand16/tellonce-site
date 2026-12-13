// The hero showcase: your one file on the left, each tool's file on the right, joined by plain lines.
// When a line changes, a mark runs down each line and the tool card shows the new rule.
// Clicking a tool card opens that file in the live copy.
// Decorative motion is skipped when the visitor prefers reduced motion.

const PULSE_MS = 1000;
const STAGGER_MS = 170;
const LOOP_MS = 4800;
const FIRST_SEND_MS = 700;
const DASH = 120;
const SVG_NS = 'http://www.w3.org/2000/svg';

export interface Scene {
  /** Show this line as the newest rule in every card, then send it down the paths. */
  send(line?: string): void;
}

export function initScene(root: HTMLElement, onPick: (id: string) => void): Scene {
  const svg = root.querySelector<SVGSVGElement>('[data-paths]');
  const source = root.querySelector<HTMLElement>('[data-source-card]');
  const cards = [...root.querySelectorAll<HTMLElement>('[data-tool-card]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let started = false;

  for (const card of cards) card.addEventListener('click', () => onPick(card.dataset.toolCard ?? 'claude'));

  // One faint rail and one glowing pulse per tool, redrawn whenever the cards move.
  const rails = cards.map(() => {
    const rail = document.createElementNS(SVG_NS, 'path');
    rail.setAttribute('class', 'rail');
    const pulse = document.createElementNS(SVG_NS, 'path');
    pulse.setAttribute('class', 'pulse');
    pulse.setAttribute('pathLength', '1000');
    pulse.style.strokeDasharray = `${DASH} 2000`;
    pulse.style.strokeDashoffset = `${DASH}`;
    svg?.append(rail, pulse);
    return { rail, pulse };
  });

  function layout() {
    if (!svg || !source) return;
    const box = root.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const from = source.getBoundingClientRect();
    const x0 = from.right - box.left;
    const y0 = from.top + from.height * 0.62 - box.top;
    cards.forEach((card, i) => {
      const to = card.getBoundingClientRect();
      const x1 = to.left - box.left;
      const y1 = to.top + to.height / 2 - box.top;
      const bend = (x1 - x0) * 0.5;
      const d = `M ${x0} ${y0} C ${x0 + bend} ${y0}, ${x1 - bend} ${y1}, ${x1} ${y1}`;
      rails[i].rail.setAttribute('d', d);
      rails[i].pulse.setAttribute('d', d);
    });
  }

  const setLine = (line: string) => {
    for (const el of root.querySelectorAll<HTMLElement>('[data-new-line]')) el.textContent = line;
  };

  function send(line?: string) {
    if (line) setLine(line);
    if (reduced || !visible) return;
    source?.classList.remove('sending');
    void source?.offsetWidth;
    source?.classList.add('sending');
    rails.forEach(({ pulse }, i) => {
      const run = pulse.animate([{ strokeDashoffset: DASH }, { strokeDashoffset: -1000 }], {
        duration: PULSE_MS,
        delay: i * STAGGER_MS,
        easing: 'cubic-bezier(0.5, 0, 0.3, 1)',
      });
      run.onfinish = () => {
        const card = cards[i];
        card.classList.remove('got');
        void card.offsetWidth;
        card.classList.add('got');
      };
    });
  }

  new ResizeObserver(layout).observe(root);
  layout();

  // Only animate while the stage is on screen. The first time it appears, send straight away.
  let loop = 0;
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      window.clearInterval(loop);
      if (!visible || reduced) return;
      layout();
      if (!started) {
        started = true;
        window.setTimeout(() => send(), FIRST_SEND_MS);
      }
      loop = window.setInterval(() => send(), LOOP_MS);
    },
    { threshold: 0.35 },
  ).observe(root);

  return { send };
}
