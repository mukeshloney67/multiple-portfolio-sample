import * as THREE from '../assets/vendor/three.js';
import { neonEnvironment } from './env.js';
import { calm } from './util.js';

// The contact section's chrome sparkle. It idles, leans toward the pointer, and can be flung.

function sparkleShape(R = 1.5, pinch = 0.16) {
  const s = new THREE.Shape();
  const tip = (i) => [Math.cos((i * Math.PI) / 2 + Math.PI / 2) * R, Math.sin((i * Math.PI) / 2 + Math.PI / 2) * R];
  s.moveTo(...tip(0));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 2 + Math.PI / 4;
    s.quadraticCurveTo(Math.cos(a) * R * pinch, Math.sin(a) * R * pinch, ...tip(i + 1));
  }
  return s;
}

export function star3d(canvas, section, { onSpin } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { canvas.remove(); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.environment = neonEnvironment(renderer, { front: true });
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 9);

  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 1, roughness: 0.07,
    iridescence: 0.9, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 620],
    clearcoat: 1, clearcoatRoughness: 0.05,
  });

  const group = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(sparkleShape(), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.14, bevelSegments: 10, curveSegments: 64 });
  geo.center();
  const star = new THREE.Mesh(geo, chrome);
  group.add(star);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.07, 32, 200), chrome);
  ring.rotation.x = 1.25;
  group.add(ring);
  const minis = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sparkleShape(0.32, 0.2), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 5 }), chrome);
    m.geometry.center();
    minis.push(m); group.add(m);
  }
  scene.add(group);

  // drag to fling: angular velocity decays back to the idle turn
  const IDLE = 0.6;
  let spin = IDLE, tilt = 0, tiltV = 0, drag = null, flung = 0;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, t: performance.now() };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const now = performance.now(), dt = Math.max(8, now - drag.t) / 1000;
    spin = spin * 0.5 + ((e.clientX - drag.x) / dt) * 0.01 * 0.5;   // px/s → rad/s, smoothed
    tiltV += (e.clientY - drag.y) * 0.02;
    flung += Math.abs(e.clientX - drag.x);
    drag = { x: e.clientX, y: e.clientY, t: now };
  });
  const end = () => {
    if (drag && flung > 120) { onSpin?.(); flung = 0; }
    drag = null; canvas.style.cursor = '';
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  const mouse = { x: 0, y: 0 };
  section.addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (calm()) renderer.render(scene, camera);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = false, t = 0, last = performance.now(), running = false;
  const frame = (now) => {
    if (!visible || document.hidden) { running = false; return; }
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const still = calm();
    if (!still) t += dt;
    if (!drag) spin += (IDLE - spin) * (1 - Math.pow(0.15, dt));
    spin = Math.max(-30, Math.min(30, spin));
    tiltV *= Math.pow(0.02, dt);
    tilt = (tilt + tiltV * dt) * Math.pow(0.3, dt);
    if (!still || drag) star.rotation.y += spin * dt;   // reduced motion: it only moves when you move it
    star.rotation.x = Math.sin(t * 0.7) * 0.25 + tilt;
    ring.rotation.z = t * 0.4;
    ring.rotation.y = Math.sin(t * 0.5) * 0.3;
    minis.forEach((m, i) => {
      const a = t * (0.5 + i * 0.2) + i * 2.1;
      m.position.set(Math.cos(a) * (2.7 + i * 0.25), Math.sin(a * 1.3) * 1.5, Math.sin(a) * 1.2);
      m.rotation.set(t * 1.5 + i, t * 2 + i, 0);
    });
    const k = 1 - Math.pow(0.05, dt);
    group.rotation.x += (mouse.y * 0.5 - group.rotation.x) * k;
    group.rotation.y += (mouse.x * 0.7 - group.rotation.y) * k;
    group.position.y = Math.sin(t * 1.1) * 0.12;
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }, { rootMargin: '100px' }).observe(canvas);
  return { renderer };
}
