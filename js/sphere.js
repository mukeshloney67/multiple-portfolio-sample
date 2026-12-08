// A sphere of tags in plain CSS 3D: no WebGL, so it costs almost nothing.

const BUILD = ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Prisma', 'C++', 'AWS', 'Figma', 'Drizzle', 'Hono', 'Zod'];
const LEARN = ['Python', 'NumPy', 'pandas', 'TensorFlow', 'scikit-learn', 'Keras', 'Linear algebra', 'Probability', 'PyTorch'];

export function sphere(el, { calm }) {
  const words = [...BUILD.map((w) => [w, 0]), ...LEARN.map((w) => [w, 1])];
  const n = words.length;
  const nodes = words.map(([w, learn], i) => {
    const s = document.createElement('span');
    s.textContent = w;
    if (learn) s.className = 'learn';
    el.appendChild(s);
    // a Fibonacci lattice spreads the points evenly
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return { s, x: Math.cos(a) * r, y, z: Math.sin(a) * r };
  });

  let ax = 0.002, ay = 0.004, drag = null, visible = false, R = 200;
  const fit = () => { R = el.clientWidth * 0.4; };
  new ResizeObserver(fit).observe(el);
  fit();

  el.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (drag) {
      ay = (e.clientX - drag.x) * 0.0006; ax = -(e.clientY - drag.y) * 0.0006;
      drag = { x: e.clientX, y: e.clientY };
    } else {
      const r = el.getBoundingClientRect();
      ay += (((e.clientX - r.left) / r.width - 0.5) * 0.02 - ay) * 0.05;
      ax += (-((e.clientY - r.top) / r.height - 0.5) * 0.02 - ax) * 0.05;
    }
  });
  const up = () => { drag = null; };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(el);

  const place = () => {
    for (const p of nodes) {
      const scale = (p.z + 2) / 3;
      p.s.style.transform = `translate(-50%, -50%) translate3d(${p.x * R}px, ${p.y * R}px, 0) scale(${scale})`;
      p.s.style.opacity = (0.25 + 0.75 * ((p.z + 1) / 2)).toFixed(3);
      p.s.style.zIndex = Math.round((p.z + 1) * 100);
    }
  };
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible || calm()) return;
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    for (const p of nodes) {
      const y1 = p.y * cx - p.z * sx, z1 = p.y * sx + p.z * cx;
      const x2 = p.x * cy + z1 * sy, z2 = -p.x * sy + z1 * cy;
      p.x = x2; p.y = y1; p.z = z2;
    }
    if (!drag) { ax += (0.002 - ax) * 0.01; ay += (0.004 - ay) * 0.01; }
    place();
  };
  place();
  requestAnimationFrame(tick);
}
