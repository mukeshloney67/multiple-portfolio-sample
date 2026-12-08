import * as THREE from '../assets/vendor/three.js';

// A tiny "studio" lit by neon panels, baked into an environment map.
// Glossy and chrome surfaces reflect it, so they read as pink, orange and aqua instead of grey.
export function neonEnvironment(renderer, { front = false } = {}) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x0c0814);
  const panel = (color, power, w, h, x, y, z) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(0xff3e9d, 4, 7, 5, -6, 1.5, 2);   // pink, left
  panel(0x2de2d0, 3.5, 5, 5, 6, 0.5, -1); // aqua, right
  panel(0xff8c42, 3, 10, 2.5, 0, -5, 2);  // orange floor glow
  panel(0xffffff, 6, 3.5, 3.5, 2, 6, 4);  // key light, makes the highlight
  panel(0xffcf5a, 2.5, 5, 3, -1, 2, -7);  // sun behind
  panel(0x7a1c63, 2, 12, 4, 0, 7, -3);    // magenta ceiling
  if (front) {                            // chrome facing the viewer needs something to reflect
    panel(0xff8c42, 1.6, 9, 5, 0, -2, 8);
    panel(0x2de2d0, 1.2, 4, 6, 5, 3, 6);
    panel(0xff3e9d, 1.4, 4, 6, -5, 3, 6);
  }
  const texture = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return texture;
}
