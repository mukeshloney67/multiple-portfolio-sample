import { calm, clamp, emit, $, $$ } from './util.js';

// The vision lab: a procedural retina, drawn live, with a scan that boxes each lesion,
// a magnifier, an illustrative attention map and illustrative confidence bars.

const GRADES = [
  ['None', 'No visible lesions. The job of the model here is to not invent any.'],
  ['Mild', 'Microaneurysms only: tiny round bulges in the capillary walls, the earliest sign.'],
  ['Moderate', 'More than microaneurysms: dot and blot haemorrhages, hard yellow exudates and cotton wool spots.'],
  ['Severe', 'Haemorrhages in all four quadrants, beaded veins and abnormal vessels inside the retina.'],
  ['Proliferative', 'New, fragile vessels grow, often at the optic disc, and can bleed into the eye.'],
];

// illustrative only: a distribution peaked on the chosen grade
const CONF = [
  [0.86, 0.09, 0.03, 0.01, 0.01],
  [0.12, 0.71, 0.13, 0.03, 0.01],
  [0.03, 0.11, 0.74, 0.09, 0.03],
  [0.01, 0.03, 0.14, 0.69, 0.13],
  [0.01, 0.01, 0.05, 0.16, 0.77],
];

// seeded random numbers, so the same eye is drawn on every visit
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const DISC = [0.68, 0.49];
const MACULA = [0.4, 0.51];

function grow(out, r, x, y, angle, width, length, bend) {
  const pts = [[x, y]];
  for (let i = 0; i < length; i++) {
    angle += bend + (r() - 0.5) * 0.38;
    x += Math.cos(angle) * 0.017; y += Math.sin(angle) * 0.017;
    if (Math.hypot(x - 0.5, y - 0.5) > 0.47) break;
    pts.push([x, y]);
    if (width > 0.0017 && r() < 0.17) grow(out, r, x, y, angle + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.5), width * 0.58, length * 0.6, -bend * 0.5);
  }
  out.push({ pts, width });
}

function vessels() {
  const r = rng(11), out = [];
  grow(out, r, ...DISC, -1.75, 0.0125, 44, -0.062);   // the four arcades curve around the macula
  grow(out, r, ...DISC, 1.75, 0.0125, 44, 0.062);
  grow(out, r, ...DISC, -0.65, 0.009, 26, 0.012);
  grow(out, r, ...DISC, 0.65, 0.009, 26, -0.012);
  grow(out, r, ...DISC, -2.45, 0.004, 15, -0.03);
  grow(out, r, ...DISC, 2.45, 0.004, 15, 0.03);
  return out;
}

const HALF = { microaneurysm: 0.012, haemorrhage: 0.028, 'hard exudate': 0.026, 'cotton wool spot': 0.03, 'abnormal vessel': 0.03, 'new vessels': 0.055, 'vitreous bleed': 0.1 };
const WEIGHT = { microaneurysm: 0.35, haemorrhage: 0.7, 'hard exudate': 0.55, 'cotton wool spot': 0.6, 'abnormal vessel': 0.8, 'new vessels': 1, 'vitreous bleed': 1 };

function lesions(grade) {
  const r = rng(40 + grade), list = [];
  const scatter = (type, n) => {
    for (let i = 0; i < n; i++) {
      let x, y;
      do { x = 0.1 + r() * 0.8; y = 0.1 + r() * 0.8; }
      while (Math.hypot(x - 0.5, y - 0.5) > 0.4 || Math.hypot(x - DISC[0], y - DISC[1]) < 0.1);
      list.push({ type, x, y, s: 0.5 + r(), a: r() * 6.28, d: r() * 0.6 });
    }
  };
  scatter('microaneurysm', [0, 9, 20, 34, 30][grade]);
  scatter('haemorrhage', [0, 0, 7, 32, 18][grade]);
  scatter('hard exudate', [0, 0, 4, 8, 7][grade]);
  scatter('cotton wool spot', [0, 0, 2, 5, 4][grade]);
  scatter('abnormal vessel', [0, 0, 0, 6, 4][grade]);
  if (grade === 4) {
    list.push({ type: 'new vessels', x: DISC[0] - 0.01, y: DISC[1] - 0.07, s: 1.3, a: 1, d: 0.1 });
    list.push({ type: 'new vessels', x: 0.37, y: 0.26, s: 1, a: 4, d: 0.3 });
    list.push({ type: 'vitreous bleed', x: 0.44, y: 0.76, s: 1, a: 0, d: 0.45 });
  }
  return list;
}

export function retina() {
  const section = $('#vision');
  const canvas = $('canvas.retina', section);
  const ctx = canvas.getContext('2d');
  const text = $('.grade-text', section);
  const buttons = $$('.grades button', section);
  const rows = $$('.conf-row', section);
  const heatToggle = $('.heat-toggle', section);
  const base = document.createElement('canvas');
  const frame = document.createElement('canvas');
  const fctx = frame.getContext('2d');
  const tree = vessels();
  const gsap = window.gsap;

  let size = 0, grade = 2, found = lesions(2), born = performance.now(), visible = false, running = false;
  let heat = null, heatAlpha = 0, heatOn = false;
  const lens = { on: false, x: 0, y: 0, tx: 0, ty: 0, a: 0 };

  /* ----- the fundus, vessels and disc: painted once per size ----- */
  const paintBase = () => {
    base.width = frame.width = size; base.height = frame.height = size;
    const c = base.getContext('2d');
    c.save();
    c.scale(size, size);
    c.beginPath(); c.arc(0.5, 0.5, 0.5, 0, 7); c.clip();
    const bg = c.createRadialGradient(0.52, 0.48, 0.03, 0.5, 0.5, 0.52);
    bg.addColorStop(0, '#e8703e'); bg.addColorStop(0.55, '#c2442a'); bg.addColorStop(0.85, '#7a2216'); bg.addColorStop(1, '#2a0808');
    c.fillStyle = bg; c.fillRect(0, 0, 1, 1);
    const glow = (x, y, rad, inner, outer) => {
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, inner); g.addColorStop(1, outer);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
    };
    glow(...MACULA, 0.11, 'rgba(80,14,10,.55)', 'rgba(80,14,10,0)');
    glow(...MACULA, 0.025, 'rgba(50,6,6,.6)', 'rgba(50,6,6,0)');
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const pass of [['#6a120d', 1], ['#a82a1c', 0.4]]) {
      c.strokeStyle = pass[0];
      for (const v of tree) {
        c.lineWidth = v.width * pass[1];
        c.beginPath(); c.moveTo(...v.pts[0]);
        for (const p of v.pts) c.lineTo(...p);
        c.stroke();
      }
    }
    glow(...DISC, 0.11, 'rgba(255,190,120,.55)', 'rgba(255,190,120,0)');
    glow(...DISC, 0.062, '#fff1c8', '#ffb36a');
    glow(DISC[0] + 0.008, DISC[1] - 0.004, 0.028, 'rgba(255,255,240,.95)', 'rgba(255,255,240,0)');
    c.restore();
    // grain
    const r = rng(5), img = c.getImageData(0, 0, size, size), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 18; d[i] += n; d[i + 1] += n * 0.6; d[i + 2] += n * 0.4; }
    c.putImageData(img, 0, 0);
  };

  /* ----- one lesion, grown in by k (0..1) ----- */
  const paintLesion = (c, l, k) => {
    if (k <= 0) return;
    const x = l.x * size, y = l.y * size, u = size / 600, r = rng(Math.round(l.x * 9999));
    c.save();
    c.globalAlpha = Math.min(1, k * 1.5);
    const blob = (rad, color, n = 1, spread = 0) => {
      c.fillStyle = color;
      for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + (r() - 0.5) * spread, y + (r() - 0.5) * spread, rad * (0.6 + r() * 0.5) * k, 0, 7); c.fill(); }
    };
    switch (l.type) {
      case 'microaneurysm': blob(2.4 * u * l.s, '#4a0606'); break;
      case 'haemorrhage': blob(7 * u * l.s, '#5a0808', 4, 9 * u * l.s); break;
      case 'hard exudate': blob(2.6 * u, '#ffe08a', 7, 16 * u * l.s); break;
      case 'cotton wool spot': {
        const g = c.createRadialGradient(x, y, 0, x, y, 14 * u * l.s * k);
        g.addColorStop(0, 'rgba(255,240,220,.85)'); g.addColorStop(1, 'rgba(255,240,220,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 14 * u * l.s * k, 0, 7); c.fill(); break;
      }
      case 'abnormal vessel': case 'new vessels': {
        const n = l.type === 'new vessels' ? 11 : 2;
        c.strokeStyle = '#7a0f0b'; c.lineWidth = 1.3 * u; c.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          let px = x, py = y, a = l.a + i * 0.6;
          c.beginPath(); c.moveTo(px, py);
          for (let s = 0; s < 9 * k; s++) { a += (r() - 0.5) * 1.6; px += Math.cos(a) * 4 * u * l.s; py += Math.sin(a) * 4 * u * l.s; c.lineTo(px, py); }
          c.stroke();
        }
        break;
      }
      case 'vitreous bleed': {
        const g = c.createRadialGradient(x, y, 0, x, y, 70 * u * k);
        g.addColorStop(0, 'rgba(70,0,6,.8)'); g.addColorStop(1, 'rgba(70,0,6,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 70 * u * k, 0, 7); c.fill(); break;
      }
    }
    c.restore();
  };

  /* ----- illustrative attention map: soft blobs over the lesion clusters ----- */
  const buildHeat = () => {
    // accumulate gaussians in floats (canvas blending would clip at 255), then normalise
    const N = 128, acc = new Float32Array(N * N);
    const spot = (x, y, sigma, w) => {
      const r = Math.ceil(sigma * 3 * N), cx = x * N, cy = y * N, s2 = 2 * (sigma * N) ** 2;
      for (let j = Math.max(0, Math.floor(cy - r)); j < Math.min(N, cy + r); j++)
        for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(N, cx + r); i++)
          acc[j * N + i] += w * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / s2);
    };
    spot(...DISC, 0.045, 0.6);
    for (const l of found) spot(l.x, l.y, 0.022 + HALF[l.type] * 0.6, WEIGHT[l.type]);
    const sorted = Float32Array.from(acc).sort();
    const max = Math.max(1e-6, sorted[Math.floor(sorted.length * 0.97)]);   // a percentile, so one hot spot cannot dim the rest
    const h = document.createElement('canvas');
    h.width = h.height = N;
    const c = h.getContext('2d'), img = c.createImageData(N, N), d = img.data;
    const ramp = [[45, 226, 208], [255, 207, 90], [255, 62, 157]];
    for (let k = 0; k < acc.length; k++) {
      const v = clamp((acc[k] / max - 0.15) / 0.85, 0, 1);
      const t = v * 2, n = Math.min(1, Math.floor(t)), f = t - n;
      const A = ramp[n], B = ramp[Math.min(2, n + 1)], o = k * 4;
      d[o] = A[0] + (B[0] - A[0]) * f; d[o + 1] = A[1] + (B[1] - A[1]) * f; d[o + 2] = A[2] + (B[2] - A[2]) * f;
      d[o + 3] = Math.pow(v, 0.9) * 170;
    }
    c.putImageData(img, 0, 0);
    heat = h;
  };

  /* ----- one frame ----- */
  const draw = (now) => {
    const age = (now - born) / 1000;
    const still = calm();
    const c = fctx;
    c.clearRect(0, 0, size, size);
    c.drawImage(base, 0, 0);
    c.save();
    c.beginPath(); c.arc(size / 2, size / 2, size / 2, 0, 7); c.clip();

    for (const l of found) paintLesion(c, l, still ? 1 : clamp((age - l.d) / 0.5, 0, 1));

    // the scan: first sweep after the lesions settle, then every 6 s
    const sweepAge = age - 1;
    const cycle = still ? 99 : sweepAge < 0 ? -1 : (sweepAge % 6) / 3.2;
    const swept = still || sweepAge > 3.2 ? 1 : Math.max(0, cycle);

    // boxes + labels for what the scan has passed
    c.font = `600 ${Math.max(10, Math.round(size / 46))}px Mono, monospace`;
    c.lineWidth = Math.max(1, size / 420);
    const placed = [], counts = {};
    for (const l of found) {
      if (l.y > swept) continue;
      const half = HALF[l.type] * size, x = l.x * size, y = l.y * size;
      const pop = still ? 1 : clamp((swept - l.y) * 12, 0, 1);
      const hh = half * (1.6 - 0.6 * pop);
      c.strokeStyle = `rgba(45,226,208,${0.95 * pop})`;
      c.strokeRect(x - hh, y - hh, hh * 2, hh * 2);
      counts[l.type] = (counts[l.type] || 0) + 1;
      if (counts[l.type] > 2) continue;
      const label = l.type, tw = c.measureText(label).width + 10, th = Math.max(16, size / 34);
      const lx = Math.min(x - half, size - tw - 4), ly = y - half - th - 2;
      if (placed.some((p) => lx < p[0] + p[2] && lx + tw > p[0] && ly < p[1] + p[3] && ly + th > p[1])) continue;
      placed.push([lx, ly, tw, th]);
      c.globalAlpha = pop;
      c.fillStyle = '#2de2d0'; c.fillRect(lx, ly, tw, th);
      c.fillStyle = '#0c0814'; c.textBaseline = 'middle'; c.fillText(label, lx + 5, ly + th / 2 + 1);
      c.globalAlpha = 1;
    }

    if (cycle >= 0 && cycle < 1) {
      const y = cycle * size;
      const g = c.createLinearGradient(0, y - size * 0.1, 0, y);
      g.addColorStop(0, 'rgba(45,226,208,0)'); g.addColorStop(1, 'rgba(45,226,208,.35)');
      c.fillStyle = g; c.fillRect(0, y - size * 0.1, size, size * 0.1);
      c.fillStyle = '#2de2d0'; c.fillRect(0, y - 1, size, Math.max(2, size / 300));
    }

    heatAlpha += ((heatOn ? 1 : 0) - heatAlpha) * (still ? 1 : 0.12);
    if (heat && heatAlpha > 0.01) {
      c.globalAlpha = heatAlpha * 0.85; c.imageSmoothingEnabled = true;
      c.drawImage(heat, 0, 0, size, size);
      c.globalAlpha = 1;
    }
    c.restore();

    // blit, then the magnifier on top
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(frame, 0, 0);
    lens.a += ((lens.on ? 1 : 0) - lens.a) * (still ? 1 : 0.2);
    if (lens.a > 0.02) {
      const k = still ? 1 : 0.3;
      lens.x += (lens.tx - lens.x) * k; lens.y += (lens.ty - lens.y) * k;
      const R = size * 0.13 * (0.8 + 0.2 * lens.a), Z = 2.5;
      ctx.save();
      ctx.globalAlpha = lens.a;
      ctx.beginPath(); ctx.arc(lens.x, lens.y, R, 0, 7); ctx.clip();
      ctx.fillStyle = '#0c0814'; ctx.fillRect(lens.x - R, lens.y - R, R * 2, R * 2);
      ctx.drawImage(frame, lens.x - R / Z, lens.y - R / Z, (R * 2) / Z, (R * 2) / Z, lens.x - R, lens.y - R, R * 2, R * 2);
      ctx.strokeStyle = 'rgba(45,226,208,.7)'; ctx.lineWidth = Math.max(1, size / 500);
      ctx.beginPath(); ctx.moveTo(lens.x - R, lens.y); ctx.lineTo(lens.x - R * 0.25, lens.y); ctx.moveTo(lens.x + R * 0.25, lens.y); ctx.lineTo(lens.x + R, lens.y);
      ctx.moveTo(lens.x, lens.y - R); ctx.lineTo(lens.x, lens.y - R * 0.25); ctx.moveTo(lens.x, lens.y + R * 0.25); ctx.lineTo(lens.x, lens.y + R); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = lens.a;
      ctx.strokeStyle = '#2de2d0'; ctx.lineWidth = Math.max(2, size / 260);
      ctx.beginPath(); ctx.arc(lens.x, lens.y, R, 0, 7); ctx.stroke();
      // name the nearest lesion
      let best = null, bd = 0.05;
      for (const l of found) { const dd = Math.hypot(l.x - lens.x / size, l.y - lens.y / size); if (dd < bd) { bd = dd; best = l; } }
      const name = best ? best.type : grade === 0 ? 'no lesion' : 'background';
      ctx.font = `600 ${Math.max(11, Math.round(size / 42))}px Mono, monospace`;
      const tw = ctx.measureText(name).width + 14, th = Math.max(18, size / 30);
      const lx = clamp(lens.x - tw / 2, 4, size - tw - 4), ly = Math.min(lens.y + R + 8, size - th - 4);
      ctx.fillStyle = best ? '#2de2d0' : 'rgba(12,8,20,.85)'; ctx.fillRect(lx, ly, tw, th);
      ctx.fillStyle = best ? '#0c0814' : '#fff4ea'; ctx.textBaseline = 'middle'; ctx.fillText(name, lx + 7, ly + th / 2 + 1);
      ctx.restore();
    }
  };

  const loop = (now) => {
    if (!visible) { running = false; return; }
    draw(now);
    requestAnimationFrame(loop);
  };
  const kick = () => { if (!running && visible) { running = true; requestAnimationFrame(loop); } };

  const fit = () => {
    const s = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!s || s === size) return;
    size = canvas.width = canvas.height = s;
    paintBase();
    draw(performance.now());
  };

  /* ----- confidence bars ----- */
  const showConf = (g, animate) => {
    const top = CONF[g].indexOf(Math.max(...CONF[g]));
    rows.forEach((row, i) => {
      const v = CONF[g][i], bar = $('i', row), num = $('em', row);
      row.classList.toggle('top', i === top);
      if (animate && gsap && !calm()) {
        gsap.to(bar, { scaleX: v, duration: 1.1, ease: 'expo.out', delay: i * 0.04 });
        const o = { v: parseFloat(num.textContent) / 100 || 0 };
        gsap.to(o, { v, duration: 1.1, ease: 'expo.out', delay: i * 0.04, onUpdate: () => { num.textContent = `${Math.round(o.v * 100)}%`; } });
      } else { bar.style.transform = `scaleX(${v})`; num.textContent = `${Math.round(v * 100)}%`; }
    });
  };

  const select = (g, user) => {
    grade = g; found = lesions(g); born = performance.now();
    text.textContent = GRADES[g][1];
    canvas.setAttribute('aria-label', `Illustrated retina showing the lesions of grade ${g}, ${GRADES[g][0].toLowerCase()}`);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.g === g)));
    buildHeat();
    showConf(g, user !== undefined);
    if (user) emit('respect', 'retina');
    if (!visible) draw(performance.now());
  };

  buttons.forEach((b) => b.addEventListener('click', () => select(+b.dataset.g, true)));
  heatToggle.addEventListener('change', () => { heatOn = heatToggle.checked; if (calm() || !visible) draw(performance.now()); });

  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * size, ((e.clientY - r.top) / r.height) * size];
  };
  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = toCanvas(e);
    if (!lens.on) { lens.x = x; lens.y = y; }
    lens.tx = x; lens.ty = y; lens.on = true;
    if (calm()) draw(performance.now());
  });
  canvas.addEventListener('pointerleave', () => { lens.on = false; if (calm()) draw(performance.now()); });

  new ResizeObserver(fit).observe(canvas);
  // the lesions grow in again on each visit
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { if (!calm()) born = performance.now(); kick(); } }, { rootMargin: '100px' }).observe(canvas);
  document.fonts?.ready.then(() => draw(performance.now()));

  fit();
  select(2);
  return { next: () => select((grade + 1) % 5, true) };
}
