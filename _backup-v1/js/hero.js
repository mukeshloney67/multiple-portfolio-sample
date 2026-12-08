import { createEngine, loadImage, KERNELS } from './gl.js';
import { calm, clamp, onVisible } from './util.js';

export async function hero() {
  const section = document.querySelector('.hero');
  const canvas = section.querySelector('.hero-gl');
  const lens = section.querySelector('.lens');
  const matrix = lens.querySelector('.matrix');
  const nameEl = lens.querySelector('.lens-name');
  const inEl = lens.querySelector('.in');
  const outEl = lens.querySelector('.out');
  const epoch = section.querySelector('.epoch');
  const buttons = [...section.querySelectorAll('.kernels button')];

  const img = await loadImage('assets/img/mukesh.jpg');
  const engine = createEngine(canvas);
  if (!engine) { section.querySelector('.hero-foot').hidden = true; return; }
  section.classList.add('gl-on');

  const probe = document.createElement('canvas');
  const pctx = probe.getContext('2d', { willReadFrequently: true });
  let w, h, dpr, pixels, focal, face, kernel = KERNELS[0];

  const resize = () => {
    w = section.clientWidth; h = section.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    focal = w < 900 ? [0.48, 0.2] : [0.5, 0.22];
    // a CPU copy of exactly what is on screen, so the readout is real arithmetic
    probe.width = w; probe.height = h;
    const s = Math.max(w / img.width, h / img.height);
    const left = (w - img.width * s) * focal[0], top = (h - img.height * s) * focal[1];
    pctx.drawImage(img, left, top, img.width * s, img.height * s);
    face = [left + img.width * s * 0.49, top + img.height * s * 0.43];
    pixels = pctx.getImageData(0, 0, w, h).data;
    dirty = true;
  };

  // <fx kernel>
  // What the readout prints: the centre pixel, before and after the 3×3 kernel.
  const lum = (x, y) => {
    const i = (clamp(y | 0, 0, h - 1) * w + clamp(x | 0, 0, w - 1)) * 4;
    return pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114;
  };
  const convolveAt = (x, y) => {
    let sum = 0;
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++)
        sum += lum(x + (i - 1) * kernel.step, y + (j - 1) * kernel.step) * kernel.k[j * 3 + i];
    return Math.round(sum / kernel.div);
  };

  const target = { x: 0, y: 0 };
  const pos = { x: 0, y: 0 };
  let lastMove = -1e9, start = null, dirty = true, visible = true;

  const aim = (e) => {
    const r = section.getBoundingClientRect();
    target.x = e.clientX - r.left; target.y = e.clientY - r.top;
    lastMove = performance.now(); dirty = true;
  };
  section.addEventListener('pointermove', aim);
  section.addEventListener('pointerdown', aim);

  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (start === null) start = now;
    const reveal = calm() ? 1 : clamp((now - start) / 2600, 0, 1);
    const idle = now - lastMove > 3500;
    // left alone, the lens wanders around the face on its own
    if (idle && !calm()) {
      target.x = face[0] + Math.sin(now / 2300) * Math.min(w * 0.17, 200);
      target.y = face[1] + Math.sin(now / 1500) * h * 0.08;
    }
    const dx = target.x - pos.x, dy = target.y - pos.y;
    if (reveal >= 1 && !dirty && Math.abs(dx) + Math.abs(dy) < 0.3) return;
    pos.x += dx * (calm() ? 1 : 0.14); pos.y += dy * (calm() ? 1 : 0.14);

    const size = w < 900 ? 140 : 220;
    const show = reveal > 0.85 && (!calm() || !idle);
    engine.draw(img, {
      width: Math.round(w * dpr), height: Math.round(h * dpr), scale: dpr, focal, kernel, reveal,
      lens: show ? [pos.x * dpr, pos.y * dpr] : null, half: (size / 2) * dpr,
    });
    lens.classList.toggle('on', show);
    lens.classList.toggle('left', pos.x > w - 280);
    lens.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
    inEl.textContent = Math.round(lum(pos.x, pos.y));
    outEl.textContent = convolveAt(pos.x, pos.y);
    epoch.innerHTML = reveal < 1 ? `resolving <b>${String(Math.round(reveal * 100)).padStart(3, '0')}</b>` : `input <b>${w}×${h}</b>`;
    dirty = false;
  };
  // </fx>

  const choose = (i) => {
    kernel = KERNELS[i];
    nameEl.textContent = kernel.name + (kernel.div > 1 ? ` ÷${kernel.div}` : '');
    matrix.innerHTML = kernel.k.map((v) => `<span>${v}</span>`).join('');
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    dirty = true;
  };
  buttons.forEach((b) => b.addEventListener('click', () => choose(+b.dataset.k)));
  addEventListener('keydown', (e) => {
    const n = +e.key;
    if (visible && n >= 1 && n <= KERNELS.length && !e.metaKey && !e.ctrlKey) choose(n - 1);
  });

  new ResizeObserver(resize).observe(section);
  resize();
  pos.x = target.x = face[0]; pos.y = target.y = face[1];
  choose(0);
  onVisible(section, (v) => { visible = v; dirty = true; });
  requestAnimationFrame(frame);
}
