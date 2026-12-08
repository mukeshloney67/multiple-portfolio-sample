import { calm, emit, $$ } from './util.js';

// A sphere of tool tags in plain CSS 3D: no WebGL, so it costs almost nothing.
// Drag it to throw it; pick a tool to see where it was used.

const BUILD = ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Prisma', 'Drizzle', 'Hono', 'Zod', 'C++', 'AWS', 'Figma'];
const LEARN = ['Python', 'NumPy', 'pandas', 'TensorFlow', 'Keras', 'scikit-learn', 'Linear algebra', 'Probability', 'PyTorch'];

// from the stacks listed on the page (missions and side quests)
const USED = {
  TypeScript: ['CurryAF', 'Quizmify'],
  JavaScript: ['Cara', 'Studio portfolio', 'The first portfolio'],
  React: ['Retinopathy detection', 'Blogosphere', 'FORM', 'Gemini mini', 'Merkabah visa'],
  'Next.js': ['CurryAF', 'Quizmify', 'FORM'],
  'Node.js': ['Merkabah visa'],
  Express: ['ChatApp'],
  MongoDB: ['ChatApp'],
  PostgreSQL: ['CurryAF'],
  Prisma: ['Quizmify', 'Blogosphere'],
  Drizzle: ['CurryAF'],
  Hono: ['Blogosphere'],
  Zod: ['Blogosphere'],
  Python: ['Retinopathy detection'],
  TensorFlow: ['Retinopathy detection'],
  Keras: ['Retinopathy detection', 'Retinopathy, first pass'],
};
// chip text on the mission cards that means the same tool
const ALIAS = { PostgreSQL: 'Postgres' };

export function sphere(el, out) {
  const words = [...BUILD.map((w) => [w, 0]), ...LEARN.map((w) => [w, 1])];
  const n = words.length;
  const nodes = words.map(([w, learn], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = w;
    if (learn) b.className = 'learn';
    el.appendChild(b);
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;   // Fibonacci lattice: even spread
    return { b, w, learn, x: Math.cos(a) * r, y, z: Math.sin(a) * r };
  });

  /* ----- spin with inertia ----- */
  const IDLE_X = 0.0018, IDLE_Y = 0.0036;
  let ax = IDLE_X, ay = IDLE_Y, drag = null, moved = 0, visible = false, R = 200, running = false;
  const fit = () => { R = el.clientWidth * 0.4; place(); };

  el.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY };
    moved = 0;
  });
  addEventListener('pointermove', (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6 && !el.classList.contains('dragging')) el.classList.add('dragging');
      ay = dx * 0.0016; ax = -dy * 0.0016;
      drag = { x: e.clientX, y: e.clientY };
      if (calm()) step();
    }
  });
  addEventListener('pointerup', () => {
    if (!drag) return;
    if (moved > 60) emit('respect', 'sphere');
    drag = null;
    setTimeout(() => el.classList.remove('dragging'));
  });
  el.addEventListener('pointermove', (e) => {
    if (drag || calm()) return;
    const r = el.getBoundingClientRect();
    ay += (((e.clientX - r.left) / r.width - 0.5) * 0.012 - ay) * 0.04;
    ax += (-((e.clientY - r.top) / r.height - 0.5) * 0.012 - ax) * 0.04;
  });

  /* ----- pick a tool ----- */
  let sel = null;
  const pick = (node) => {
    if (moved > 6) return;                      // it was a drag, not a click
    sel?.b.classList.remove('sel');
    $$('.chips li.lit').forEach((li) => li.classList.remove('lit'));
    if (sel === node) { sel = null; out.innerHTML = '<span class="used-hint">Pick a tool on the sphere to see where I used it.</span>'; return; }
    sel = node;
    node.b.classList.add('sel');
    const list = USED[node.w];
    const label = `<b>${node.w}</b>`;
    out.innerHTML = list ? `${label}Used in ${list.join(', ')}.` : `${label}${node.learn ? 'Learning it now; no project on this page uses it yet.' : 'Used outside the projects listed here.'}`;
    const name = ALIAS[node.w] || node.w;
    $$('.mission .chips li').forEach((li) => { if (li.textContent === name) li.classList.add('lit'); });
  };
  nodes.forEach((node) => node.b.addEventListener('click', () => pick(node)));

  /* ----- draw ----- */
  function place() {
    for (const p of nodes) {
      const depth = (p.z + 1) / 2;
      p.b.style.transform = `translate(-50%, -50%) translate3d(${(p.x * R).toFixed(1)}px, ${(p.y * R).toFixed(1)}px, 0) scale(${(0.62 + depth * 0.5).toFixed(3)})`;
      p.b.style.opacity = (0.22 + 0.78 * depth).toFixed(3);
      p.b.style.zIndex = Math.round(depth * 100);
      p.b.tabIndex = depth > 0.35 ? 0 : -1;     // only the front half is in the tab order
    }
  }
  function step() {
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    for (const p of nodes) {
      const y1 = p.y * cx - p.z * sx, z1 = p.y * sx + p.z * cx;
      const x2 = p.x * cy + z1 * sy, z2 = -p.x * sy + z1 * cy;
      p.x = x2; p.y = y1; p.z = z2;
    }
    place();
  }
  const tick = () => {
    if (!visible || calm()) { running = false; return; }
    requestAnimationFrame(tick);
    if (el.matches(':focus-within') && !drag) return;   // hold still while a tag is focused
    step();
    if (!drag) { ax += (IDLE_X - ax) * 0.02; ay += (IDLE_Y - ay) * 0.02; }
  };
  new ResizeObserver(fit).observe(el);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !running && !calm()) { running = true; requestAnimationFrame(tick); }
  }).observe(el);
  fit();
}
