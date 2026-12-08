import { calm, onVisible } from './util.js';

const TEXT = [
  'No visible lesions. The job of the model here is to not invent any.',
  'Microaneurysms only: tiny round bulges in the capillary walls, the earliest sign.',
  'More than microaneurysms: dot and blot haemorrhages, hard yellow exudates and cotton wool spots.',
  'Haemorrhages in all four quadrants, beaded veins and abnormal vessels inside the retina.',
  'New, fragile vessels grow, often at the optic disc, and can bleed into the eye.',
];

// seeded random numbers, so the same eye is drawn every time
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const DISC = [0.68, 0.49];

function grow(out, r, x, y, angle, width, length, bend) {
  const pts = [[x, y]];
  for (let i = 0; i < length; i++) {
    angle += bend + (r() - 0.5) * 0.38;
    x += Math.cos(angle) * 0.017; y += Math.sin(angle) * 0.017;
    if (Math.hypot(x - 0.5, y - 0.5) > 0.47) break;
    pts.push([x, y]);
    if (width > 0.0017 && r() < 0.17) {
      grow(out, r, x, y, angle + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.5), width * 0.58, length * 0.6, -bend * 0.5);
    }
  }
  out.push({ pts, width });
}

function vessels() {
  const r = rng(11), out = [];
  // the four main arcades curve around the macula
  grow(out, r, ...DISC, -1.75, 0.0125, 44, -0.062);
  grow(out, r, ...DISC, 1.75, 0.0125, 44, 0.062);
  grow(out, r, ...DISC, -0.65, 0.009, 26, 0.012);
  grow(out, r, ...DISC, 0.65, 0.009, 26, -0.012);
  grow(out, r, ...DISC, -2.45, 0.004, 15, -0.03);
  grow(out, r, ...DISC, 2.45, 0.004, 15, 0.03);
  return out;
}

function lesions(grade) {
  const r = rng(40 + grade), list = [];
  const scatter = (type, n) => {
    for (let i = 0; i < n; i++) {
      let x, y;
      do { x = 0.1 + r() * 0.8; y = 0.1 + r() * 0.8; }
      while (Math.hypot(x - 0.5, y - 0.5) > 0.4 || Math.hypot(x - DISC[0], y - DISC[1]) < 0.1);
      list.push({ type, x, y, s: 0.5 + r(), a: r() * 6.28 });
    }
  };
  scatter('microaneurysm', [0, 9, 20, 34, 30][grade]);
  scatter('haemorrhage', [0, 0, 7, 32, 18][grade]);
  scatter('hard exudate', [0, 0, 4, 8, 7][grade]);
  scatter('cotton wool spot', [0, 0, 2, 5, 4][grade]);
  scatter('abnormal vessel', [0, 0, 0, 6, 4][grade]);
  if (grade === 4) {
    list.push({ type: 'new vessels', x: DISC[0] - 0.01, y: DISC[1] - 0.07, s: 1.3, a: 1 });
    list.push({ type: 'new vessels', x: 0.37, y: 0.26, s: 1, a: 4 });
    list.push({ type: 'vitreous bleed', x: 0.44, y: 0.76, s: 1, a: 0 });
  }
  return list;
}

export function retina() {
  const section = document.querySelector('.retina');
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const text = section.querySelector('.grade-text');
  const buttons = [...section.querySelectorAll('.grades button')];
  const base = document.createElement('canvas');
  const tree = vessels();
  let size = 0, grade = 2, found = lesions(2), born = performance.now(), visible = false, raf = 0;

  const paintBase = () => {
    base.width = base.height = size;
    const c = base.getContext('2d');
    c.scale(size, size);
    c.beginPath(); c.arc(0.5, 0.5, 0.48, 0, 7); c.clip();
    const bg = c.createRadialGradient(0.56, 0.48, 0.03, 0.5, 0.5, 0.5);
    bg.addColorStop(0, '#d9692a'); bg.addColorStop(0.55, '#a83c17'); bg.addColorStop(1, '#3d1208');
    c.fillStyle = bg; c.fillRect(0, 0, 1, 1);
    const grain = rng(5);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = grain() < 0.5 ? 'rgba(60,10,0,.09)' : 'rgba(255,170,90,.07)';
      c.beginPath(); c.arc(grain(), grain(), 0.002 + grain() * 0.006, 0, 7); c.fill();
    }
    const glow = (x, y, rad, inner, outer) => {
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, inner); g.addColorStop(1, outer);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
    };
    glow(0.39, 0.51, 0.11, 'rgba(70,14,5,.75)', 'rgba(70,14,5,0)');
    glow(...DISC, 0.12, 'rgba(255,205,110,.55)', 'rgba(255,205,110,0)');
    glow(...DISC, 0.058, '#fff3c4', '#f0a64e');
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const v of tree) {
      c.strokeStyle = 'rgba(98,14,12,.82)';
      for (let i = 1; i < v.pts.length; i++) {
        c.lineWidth = v.width * (1 - (i / v.pts.length) * 0.65);
        c.beginPath(); c.moveTo(...v.pts[i - 1]); c.lineTo(...v.pts[i]); c.stroke();
      }
    }
  };

  const paintLesion = (l, t) => {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.scale(t, t);
    const r = rng(Math.round(l.x * 9999));
    const blob = (rad, color, n = 1, spread = 0) => {
      ctx.fillStyle = color;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.ellipse((r() - 0.5) * spread, (r() - 0.5) * spread, rad * (0.7 + r() * 0.6), rad * (0.5 + r() * 0.5), r() * 3, 0, 7);
        ctx.fill();
      }
    };
    if (l.type === 'microaneurysm') blob(0.0036 * l.s, '#4d0505');
    if (l.type === 'haemorrhage') blob(0.0085 * l.s, 'rgba(70,3,3,.85)', 3, 0.012);
    if (l.type === 'hard exudate') blob(0.0034, '#ffe38a', 14, 0.04);
    if (l.type === 'cotton wool spot') { ctx.filter = 'blur(3px)'; blob(0.016, 'rgba(255,235,215,.55)', 3, 0.014); }
    if (l.type === 'abnormal vessel' || l.type === 'new vessels') {
      const n = l.type === 'new vessels' ? 11 : 2;
      ctx.strokeStyle = '#6d0c10'; ctx.lineWidth = 0.0022;
      for (let k = 0; k < n; k++) {
        let x = 0, y = 0, a = l.a + (k / n) * 6.28;
        ctx.beginPath(); ctx.moveTo(0, 0);
        for (let i = 0; i < 9; i++) { a += (r() - 0.5) * 2.2; x += Math.cos(a) * 0.0075 * l.s; y += Math.sin(a) * 0.0075 * l.s; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    if (l.type === 'vitreous bleed') { ctx.filter = 'blur(5px)'; blob(0.075, 'rgba(66,0,0,.55)', 6, 0.1); }
    ctx.restore();
  };

  // <fx retina>
  // A scan line sweeps the eye; every lesion it has passed gets a detection box.
  const draw = (now) => {
    cancelAnimationFrame(raf);
    const age = (now - born) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(base, 0, 0);
    ctx.save();
    ctx.scale(size, size);
    ctx.beginPath(); ctx.arc(0.5, 0.5, 0.48, 0, 7); ctx.clip();
    found.forEach((l, i) => paintLesion(l, calm() ? 1 : Math.min(1, Math.max(0, age * 2.5 - i / found.length))));
    ctx.restore();

    const scan = calm() ? 1 : (age % 6) / 3.2;
    const swept = calm() || age > 3.2 ? 1 : scan;
    const labelled = new Set(), taken = [];
    ctx.lineWidth = Math.max(1, size / 700);
    ctx.font = `${Math.max(11, size / 58)}px Mono, monospace`;
    for (const l of found) {
      if (l.y > swept) continue;
      const half = (l.type === 'vitreous bleed' ? 0.1 : l.type === 'new vessels' ? 0.055 : l.type === 'microaneurysm' ? 0.012 : 0.028) * size;
      const x = l.x * size, y = l.y * size;
      ctx.strokeStyle = 'rgba(240,238,230,.8)';
      ctx.strokeRect(x - half, y - half, half * 2, half * 2);
      if (labelled.has(l.type) || l.y < 0.17) continue;
      // name each lesion type once, on the first box whose label collides with no other
      const wide = ctx.measureText(l.type).width + 10, tall = Math.max(16, size / 38);
      const lx = Math.min(x - half, size - wide), ly = y - half - tall;
      if (taken.some(([a, b, c]) => lx < a + c && lx + wide > a && Math.abs(ly - b) < tall)) continue;
      labelled.add(l.type); taken.push([lx, ly, wide]);
      ctx.fillStyle = '#e9e7df'; ctx.fillRect(lx, ly, wide, tall);
      ctx.fillStyle = '#0c0d0c'; ctx.fillText(l.type, lx + 5, ly + tall * 0.72);
    }
    if (!calm() && scan <= 1) {
      const y = scan * size;
      ctx.save();
      ctx.beginPath(); ctx.arc(size / 2, size / 2, size * 0.48, 0, 7); ctx.clip();
      const g = ctx.createLinearGradient(0, y - size * 0.09, 0, y);
      g.addColorStop(0, 'rgba(255,90,31,0)'); g.addColorStop(1, 'rgba(255,90,31,.35)');
      ctx.fillStyle = g; ctx.fillRect(0, y - size * 0.09, size, size * 0.09);
      ctx.fillStyle = '#ff5a1f'; ctx.fillRect(0, y, size, 2);
      ctx.restore();
    }
    if (visible && !calm()) raf = requestAnimationFrame(draw);
  };
  // </fx>

  const select = (g) => {
    grade = g; found = lesions(g); born = performance.now();
    text.textContent = TEXT[g];
    buttons.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.g === g));
    if (size) draw(born);
  };
  buttons.forEach((b) => b.addEventListener('click', () => select(+b.dataset.g)));

  new ResizeObserver(() => {
    size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 1.75));
    if (!size) return;
    canvas.width = canvas.height = size;
    paintBase(); draw(performance.now());
  }).observe(canvas);
  onVisible(canvas, (v) => {
    if (v && !visible) born = performance.now();
    visible = v;
    if (v && size) draw(performance.now());
  });
  select(grade);
}
