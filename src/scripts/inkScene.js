// The hero drawing, made at build time: a blue ink landscape on cream paper, drawn in code.
// A tower of stacked books with a pen nib on top stands on the hill: everything you write is kept there.
// At its foot one spring rises (your one file). Its river runs down the hill and splits into a delta,
// one stream to each village: one village per AI tool Tell Once writes to. Forest, fields, bridges, birds and loose pages fill the rest.
// Same seed, same drawing, every build. Colours come from classes styled in InkScene.astro, never hard-coded.

export const W = 1600;
export const H = 780;

const SOURCE = { x: 800, y: 232 };
const FORK = { x: 800, y: 486 };

export function buildScene(villages) {
  let seed = 20261215;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rr = (a, b) => a + (b - a) * rnd();
  const f = (n) => Math.round(n * 10) / 10;
  const g = (n) => Math.round(n);

  // ---------- shapes ----------
  const circle = (x, y, r) => {
    const R = g(r);
    return `M${g(x - R)} ${g(y)}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`;
  };
  const arc = (cx, cy, r, a0, a1) => {
    const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${g(x0)} ${g(y0)}A${g(r)} ${g(r)} 0 0 1 ${g(x1)} ${g(y1)}`;
  };
  const bez = (p0, c1, c2, p1, t) => {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x,
      y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y,
    };
  };

  // ---------- the land ----------
  const yTop = (x) => {
    const d = (x - 800) / 340;
    return 214 + 380 * (1 - Math.exp(-d * d)) + 5 * Math.sin(x / 23) + 3 * Math.sin(x / 9.7);
  };
  const ridgeNear = (x) => 372 + 34 * Math.sin(x / 170 + 0.6) + 18 * Math.sin(x / 61 + 1);
  const ridgeFar = (x) => 318 + 30 * Math.sin(x / 230 + 2) + 14 * Math.sin(x / 88);

  // ---------- rivers ----------
  const P = (x, y) => ({ x, y });
  const main = [
    [P(SOURCE.x, SOURCE.y), P(772, 280), P(846, 318), P(806, 368)],
    [P(806, 368), P(768, 414), P(832, 456), P(FORK.x, FORK.y)],
  ];
  const branchSegs = (tx) => {
    const dx = tx - FORK.x;
    const m = P(FORK.x + dx * 0.62, 606 + Math.abs(dx) * 0.02);
    return [
      [P(FORK.x, FORK.y), P(FORK.x + dx * 0.08, 530), P(m.x - dx * 0.32, m.y - 26), m],
      [m, P(m.x + dx * 0.24, m.y + 22), P(tx + dx * 0.02, 700), P(tx, H + 20)],
    ];
  };
  const sample = (segs, w0, w1) => {
    const pts = [];
    const n = segs.length * 48;
    segs.forEach((s, si) => {
      for (let i = si === 0 ? 0 : 1; i <= 48; i++) {
        const p = bez(...s, i / 48);
        const k = (si * 48 + i) / n;
        pts.push({ ...p, w: w0 + (w1 - w0) * k + Math.sin(k * 40) * 1.2 });
      }
    });
    return pts;
  };
  const rivers = [
    { pts: sample(main, 6, 15), segs: main, main: true },
    ...villages.map((v) => {
      const segs = branchSegs(v.x);
      return { pts: sample(segs, 11, 24), segs, main: false };
    }),
  ];
  const riverPts = rivers.flatMap((r) => r.pts.filter((_, i) => i % 3 === 0));
  const distRiver = (x, y) => {
    let d = Infinity;
    for (const p of riverPts) d = Math.min(d, Math.hypot(p.x - x, p.y - y) - p.w / 2);
    return d;
  };

  // ---------- layout: fields, houses, trees ----------
  const boxes = [];
  const hits = (x, y, w, h, pad = 3) =>
    boxes.some((b) => x < b.x + b.w + pad && x + w + pad > b.x && y < b.y + b.h + pad && y + h + pad > b.y);

  const fields = [];
  for (let tries = 0; fields.length < 16 && tries < 2000; tries++) {
    const w = rr(80, 150);
    const h = rr(20, 34);
    const x = rr(-30, W - w + 30);
    const y = rr(598, 664);
    if (distRiver(x + w / 2, y + h / 2) < w * 0.45 + 8) continue;
    if (hits(x, y, w, h, 10)) continue;
    boxes.push({ x, y, w, h });
    fields.push({ x, y, w, h, skew: rr(-24, 24), dir: rnd() < 0.5 ? 'a' : 'b' });
  }

  const houses = [];
  for (const v of villages) {
    let n = 0;
    for (let tries = 0; n < 40 && tries < 4000; tries++) {
      const w = rr(20, 40);
      const h = rr(15, 34);
      const x = v.x + rr(-250, 230);
      const base = rr(668, 800);
      const d = w * 0.38;
      if (x < -10 || x + w + d > W + 10) continue;
      if (distRiver(x + w / 2, base - h / 2) < w * 0.65 + 5) continue;
      if (hits(x, base - h - w * 0.5, w + d, h + w * 0.5, 2)) continue;
      boxes.push({ x, y: base - h - w * 0.5, w: w + d, h: h + w * 0.5 });
      houses.push({ x, y: base, w, h, d, pitched: rnd() < 0.55 });
      n++;
    }
  }

  const inBoxes = (x, y, pad = 0) => boxes.some((b) => x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad);

  // Forest on the hill, smaller and paler as it climbs: the air between you and the summit.
  const hillTrees = [];
  for (let y = 222; y < 650; ) {
    const k = (y - 214) / 436;
    const r = 8 + k * 11;
    const step = r * 1.6;
    for (let x = -20 + rnd() * step; x < W + 20; x += step * rr(0.85, 1.15)) {
      const by = y + rr(-step * 0.3, step * 0.3);
      if (by < yTop(x) + r * 0.2) continue;
      if (((x - SOURCE.x) / 70) ** 2 + ((by - 222) / 30) ** 2 < 1) continue;
      if (distRiver(x, by - r) < r * 1.15 + 3) continue;
      if (inBoxes(x, by, r * 0.6)) continue;
      if (by > 590 && rnd() < 0.55) continue;
      hillTrees.push({ x, y: by, r: r * rr(0.85, 1.2), far: by < 330, deep: rnd() < 0.3 });
    }
    y += step * 0.6;
  }

  const valleyTrees = [];
  for (let tries = 0; valleyTrees.length < 150 && tries < 3000; tries++) {
    const y = rr(640, 812);
    const x = rr(-30, W + 30);
    const r = rr(9, 15) * (1 + (y - 640) / 380);
    if (distRiver(x, y - r) < r + 6) continue;
    if (inBoxes(x, y, 2) || inBoxes(x, y - r, 2)) continue;
    valleyTrees.push({ x, y, r, trunk: true, deep: rnd() < 0.35 });
  }
  for (let tries = 0, n = 0; n < 14 && tries < 400; tries++) {
    const x = rnd() < 0.5 ? rr(-40, 170) : rr(W - 170, W + 40);
    const y = rr(770, 820);
    const r = rr(20, 30);
    if (distRiver(x, y - r) < r + 6) continue;
    valleyTrees.push({ x, y, r, trunk: true });
    n++;
  }

  // ---------- drawing helpers ----------
  const lumps = (t) => {
    const { x, y, r } = t;
    return [
      [x, y - r, r],
      [x - r * 0.62, y - r * 0.8, r * 0.66],
      [x + r * 0.35, y - r * 1.5, r * 0.68],
    ];
  };
  const crownDetail = (ls) => {
    let hi = '';
    let sh = '';
    const [m, l, t] = ls;
    hi += arc(m[0], m[1], m[2] * 0.62, 195, 255) + arc(t[0], t[1], t[2] * 0.6, 195, 255) + arc(l[0], l[1], l[2] * 0.5, 200, 250);
    hi += arc(m[0], m[1], m[2] * 0.3, 190, 240);
    sh += arc(m[0], m[1], m[2] * 0.84, 10, 100);
    return { hi, sh };
  };

  const defs = [];
  const layers = [];

  // Hill trees, merged into bands so the drawing stays small; front bands cover the ones behind.
  hillTrees.sort((a, b) => a.y - b.y);
  const bands = new Map();
  for (const t of hillTrees) {
    const tone = t.far ? 'far' : t.deep ? 'deep' : 'mid';
    const key = `${Math.floor(t.y / 26)}-${tone}`;
    if (!bands.has(key)) bands.set(key, { d: '', hi: '', sh: '', tone, y: Math.floor(t.y / 26) });
    const b = bands.get(key);
    const ls = lumps(t);
    for (const [lx, ly, lr] of ls) b.d += circle(lx, ly, lr);
    const { hi, sh } = crownDetail(ls);
    b.hi += hi;
    b.sh += sh;
  }
  let forest = '';
  [...bands.entries()]
    .sort((a, b) => a[1].y - b[1].y || (a[1].tone === 'deep' ? -1 : 1))
    .forEach(([key, b]) => {
      const id = `ink-b${key}`;
      defs.push(`<path id="${id}" d="${b.d}"/>`);
      const tone = b.tone === 'mid' ? '' : ` ${b.tone}`;
      forest += `<use href="#${id}" class="crown-o${tone}"/><use href="#${id}" class="crown-f${tone}"/>`;
      forest += `<path class="crown-hi" d="${b.hi}"/><path class="crown-sh${tone}" d="${b.sh}"/>`;
    });

  const tree = (t) => {
    const ls = lumps(t);
    const d = ls.map(([lx, ly, lr]) => circle(lx, ly, lr)).join('');
    const { hi, sh } = crownDetail(ls);
    const trunk = t.trunk ? `<path class="trunk" d="M${f(t.x)} ${f(t.y + 2)}V${f(t.y - t.r * 0.5)}"/>` : '';
    const tone = t.deep ? ' deep' : '';
    return `${trunk}<path class="crown-o${tone}" d="${d}"/><path class="crown-f${tone}" d="${d}"/><path class="crown-hi" d="${hi}"/><path class="crown-sh${tone}" d="${sh}"/>`;
  };

  const house = (o) => {
    const { x, y, w, h, d } = o;
    const dy = -d * 0.55;
    const top = y - h;
    let s = '';
    s += `<path class="wall-side" d="M${f(x + w)} ${f(y)}l${f(d)} ${f(dy)}V${f(top + dy)}l${f(-d)} ${f(-dy)}Z"/>`;
    s += `<rect class="wall" x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h)}"/>`;
    if (o.pitched) {
      const ph = w * 0.42;
      s += `<path class="roof" d="M${f(x + w / 2)} ${f(top - ph)}l${f(d)} ${f(dy)}L${f(x + w + d)} ${f(top + dy)}L${f(x + w)} ${f(top)}Z"/>`;
      s += `<path class="wall" d="M${f(x)} ${f(top)}L${f(x + w / 2)} ${f(top - ph)}L${f(x + w)} ${f(top)}Z"/>`;
    } else {
      s += `<path class="wall" d="M${f(x)} ${f(top)}l${f(d)} ${f(dy)}h${f(w)}l${f(-d)} ${f(-dy)}Z"/>`;
    }
    const cols = Math.max(1, Math.floor((w - 4) / 8));
    const rows = Math.max(1, Math.floor((h - 6) / 9));
    let win = '';
    const gx = (w - cols * 8) / 2 + 2;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (r === rows - 1 && c === Math.floor(cols / 2) && h > 18) continue;
        win += `M${f(x + gx + c * 8)} ${f(top + 4 + r * 9)}h3.6v4.6h-3.6Z`;
      }
    if (h > 18) win += `M${f(x + gx + Math.floor(cols / 2) * 8)} ${f(y - 7)}h3.6v7h-3.6Z`;
    s += `<path class="win" d="${win}"/>`;
    return s;
  };

  const bridge = (r) => {
    let best = r.pts[0];
    for (const p of r.pts) if (Math.abs(p.y - 742) < Math.abs(best.y - 742)) best = p;
    const half = best.w / 2 + 9;
    const x0 = best.x - half;
    return `<path class="bridge" d="M${f(x0)} ${f(best.y + 3)}h${f(2 * half)}v-5h${f(-2 * half)}Z"/><path class="bridge-arch" d="M${f(x0 + 5)} ${f(best.y + 3)}Q${f(best.x)} ${f(best.y - 7)} ${f(x0 + 2 * half - 5)} ${f(best.y + 3)}"/>`;
  };

  const field = (o) => {
    const { x, y, w, h, skew } = o;
    return `<path class="field field-${o.dir}" d="M${f(x)} ${f(y + h)}l${f(skew)} ${f(-h)}h${f(w)}l${f(-skew)} ${f(h)}Z"/>`;
  };

  // ---------- assemble, back to front ----------
  // Sky: an engraved sun, a few strokes of cloud, birds, and loose pages drifting off the tower.
  defs.push('<clipPath id="ink-sun"><circle cx="1270" cy="128" r="46"/></clipPath>');
  let sunLines = '';
  for (let y = 84; y < 176; y += 5) sunLines += `M1220 ${y}H1320`;
  layers.push(`<g class="sky"><circle class="sun" cx="1270" cy="128" r="46"/><path class="sun-lines" clip-path="url(#ink-sun)" d="${sunLines}"/>`);
  let clouds = '';
  for (const [cx, cy, len] of [[300, 120, 180], [420, 150, 120], [1080, 210, 150], [1420, 240, 130], [190, 230, 110]]) {
    clouds += `M${cx} ${cy}q${len / 4} -8 ${len / 2} 0t${len / 2} 0`;
  }
  layers.push(`<path class="cloud" d="${clouds}"/>`);
  let birds = '';
  for (const [bx, by, s] of [[560, 96, 1], [590, 112, 0.8], [620, 90, 0.7], [1010, 70, 1], [1040, 86, 0.8], [1150, 250, 0.9], [380, 210, 0.8], [1460, 160, 0.9]]) {
    birds += `M${bx} ${by}q${5 * s} ${-5 * s} ${10 * s} 0q${5 * s} ${-5 * s} ${10 * s} 0`;
  }
  layers.push(`<path class="bird" d="${birds}"/></g>`);

  // Far hills, hatched like an engraving, then the main hill's ground.
  const ridge = (fn, base) => {
    let d = `M-10 ${base}`;
    for (let x = -10; x <= W + 10; x += 10) d += `L${x} ${f(fn(x))}`;
    return `${d}L${W + 10} ${base}Z`;
  };
  const ridgeLine = (fn) => {
    let d = '';
    for (let x = -10; x <= W + 10; x += 10) d += `${x === -10 ? 'M' : 'L'}${x} ${f(fn(x))}`;
    return d;
  };
  layers.push(
    `<g class="ridges" data-parallax><path class="ridge-far" d="${ridge(ridgeFar, 700)}"/><path class="ridge-edge far" d="${ridgeLine(ridgeFar)}"/>` +
      `<path class="ridge-near" d="${ridge(ridgeNear, 700)}"/><path class="ridge-edge" d="${ridgeLine(ridgeNear)}"/></g>`,
  );
  layers.push(`<path class="ground" d="${ridge(yTop, H + 20)}"/>`);
  layers.push(`<g class="fields">${fields.map(field).join('')}</g>`);

  // Rivers: paper-coloured water with inked banks and ripples.
  let water = '';
  let banks = '';
  let ripples = '';
  let flow = '';
  for (const r of rivers) {
    const L = [];
    const R = [];
    r.pts.forEach((p, i) => {
      const a = r.pts[Math.max(0, i - 1)];
      const b = r.pts[Math.min(r.pts.length - 1, i + 1)];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = -(b.y - a.y) / len;
      const ny = (b.x - a.x) / len;
      L.push([p.x + (nx * p.w) / 2, p.y + (ny * p.w) / 2]);
      R.push([p.x - (nx * p.w) / 2, p.y - (ny * p.w) / 2]);
      if (i % 4 === 2) {
        const o = rr(-0.25, 0.25) * p.w;
        const tx = (b.x - a.x) / len;
        const ty = (b.y - a.y) / len;
        const l = rr(3, 7);
        ripples += `M${f(p.x + nx * o - tx * l)} ${f(p.y + ny * o - ty * l)}l${f(tx * 2 * l)} ${f(ty * 2 * l)}`;
      }
    });
    const line = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
    water += `${line(L)}${line([...R].reverse()).replace(/^M/, 'L')}Z`;
    banks += line(L) + line(R);
    const [s0, s1] = r.segs;
    const c = (s) => `C${f(s[1].x)} ${f(s[1].y)} ${f(s[2].x)} ${f(s[2].y)} ${f(s[3].x)} ${f(s[3].y)}`;
    flow += `<path class="flow${r.main ? ' main' : ''}" pathLength="1" d="M${f(s0[0].x)} ${f(s0[0].y)}${c(s0)}${c(s1)}"/>`;
  }
  layers.push(`<g class="river"><path class="water" d="${water}"/><path class="ripple" d="${ripples}"/><path class="bank" d="${banks}"/><g class="flows">${flow}</g></g>`);

  layers.push(`<g class="forest">${forest}</g>`);

  // The tower: a stack of books, with a pen nib for a spire.
  let by = SOURCE.y - 8;
  let books = '';
  for (let i = 0; i < 10; i++) {
    const h = rr(10, 13.5);
    const w = rr(78, 100) * (1 - i * 0.035);
    const x = SOURCE.x - w / 2 + rr(-4, 4);
    const tone = ['book-a', 'book-b', 'book-c'][i % 3];
    books += `<rect class="${tone}" x="${f(x)}" y="${f(by - h)}" width="${f(w)}" height="${f(h)}" rx="1.2"/>`;
    books += `<path class="${tone}-band" d="M${f(x + 7)} ${f(by - h + 1.5)}v${f(h - 3)}M${f(x + 11)} ${f(by - h + 1.5)}v${f(h - 3)}M${f(x + w - 7)} ${f(by - h + 1.5)}v${f(h - 3)}M${f(x + w / 2 - 12)} ${f(by - h / 2)}h24"/>`;
    by -= h;
  }
  const nx = SOURCE.x;
  const nib =
    `<rect class="collar" x="${nx - 25}" y="${f(by - 7)}" width="50" height="8" rx="1.5"/>` +
    `<path class="nib" d="M${nx - 21} ${f(by - 7)}C${nx - 21} ${f(by - 32)} ${nx - 8} ${f(by - 54)} ${nx} ${f(by - 82)}C${nx + 8} ${f(by - 54)} ${nx + 21} ${f(by - 32)} ${nx + 21} ${f(by - 7)}Z"/>` +
    `<path class="nib-shade" d="M${nx} ${f(by - 82)}C${nx + 8} ${f(by - 54)} ${nx + 21} ${f(by - 32)} ${nx + 21} ${f(by - 7)}H${nx}Z"/>` +
    `<path class="nib-slit" d="M${nx} ${f(by - 34)}V${f(by - 78)}"/><circle class="nib-hole" cx="${nx}" cy="${f(by - 30)}" r="4"/>`;
  layers.push(`<g class="tower">${books}${nib}</g>`);

  let pages = '';
  const pageSpots = [[690, 110, -16, 0], [905, 84, 12, 1], [612, 178, -26, 2], [985, 158, 20, 3], [520, 74, -8, 4], [1100, 120, 24, 5], [440, 160, -20, 6]];
  for (const [px, py, rot, i] of pageSpots) {
    pages += `<g class="page" style="--i:${i}" transform="translate(${px} ${py}) rotate(${rot})"><g class="page-in"><rect class="sheet" x="-9" y="-11.5" width="18" height="23" rx="1"/><path class="sheet-lines" d="M-5 -6h10M-5 -2h10M-5 2h10M-5 6h6"/></g></g>`;
  }
  layers.push(`<g class="pages">${pages}</g>`);

  // The village floor, drawn back to front so nearer things cover farther ones.
  const items = [
    ...houses.map((o) => ({ y: o.y, s: house(o) })),
    ...valleyTrees.map((t) => ({ y: t.y, s: tree(t) })),
    ...rivers.filter((r) => !r.main).map((r) => ({ y: 745, s: bridge(r) })),
  ].sort((a, b) => a.y - b.y);
  layers.push(`<g class="valley">${items.map((i) => i.s).join('')}</g>`);

  // The source: your one file.
  layers.push(
    `<g class="source"><circle class="src-halo" cx="${SOURCE.x}" cy="${SOURCE.y}" r="15"/><circle class="src-ring" cx="${SOURCE.x}" cy="${SOURCE.y}" r="10"/><circle class="src-dot" cx="${SOURCE.x}" cy="${SOURCE.y}" r="5.5"/></g>`,
  );

  // Signposts: which tool lives in which village.
  let signs = '';
  for (const v of villages) {
    const r = rivers.find((rv) => !rv.main && Math.abs(rv.pts[rv.pts.length - 1].x - v.x) < 1);
    let p = r.pts[0];
    for (const q of r.pts) if (Math.abs(q.y - 652) < Math.abs(p.y - 652)) p = q;
    const side = v.x < W / 2 ? -1 : 1;
    const tw = v.file.length * 10.4 + 26;
    const x = side < 0 ? p.x - p.w / 2 - 16 - tw : p.x + p.w / 2 + 16;
    const y = p.y - 15;
    signs += `<g class="sign"><rect x="${f(x)}" y="${f(y)}" width="${f(tw)}" height="30" rx="15"/><circle cx="${f(x + 14)}" cy="${f(y + 15)}" r="3.5"/><text x="${f(x + 24)}" y="${f(y + 20.5)}">${v.file}</text></g>`;
  }
  layers.push(`<g class="signs">${signs}</g>`);

  return { defs: defs.join(''), body: layers.join(''), counts: { hillTrees: hillTrees.length, valleyTrees: valleyTrees.length, houses: houses.length, fields: fields.length } };
}
