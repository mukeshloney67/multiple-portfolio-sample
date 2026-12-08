import * as THREE from '../assets/vendor/three.js';

// A tiny "studio" lit by neon panels. Chrome and glossy surfaces reflect it,
// which is what makes them read as pink, orange and aqua instead of grey.
export function neonEnvironment(renderer) {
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
  panel(0xff3e9d, 4, 7, 5, -6, 1.5, 2);
  panel(0x2de2d0, 3.5, 5, 5, 6, 0.5, -1);
  panel(0xff8c42, 3, 10, 2.5, 0, -5, 2);
  panel(0xffffff, 6, 3.5, 3.5, 2, 6, 4);
  panel(0xffcf5a, 2.5, 5, 3, -1, 2, -7);
  panel(0x7a1c63, 2, 12, 4, 0, 7, -3);
  const texture = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return texture;
}
