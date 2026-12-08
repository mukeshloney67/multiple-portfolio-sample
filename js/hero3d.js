import * as THREE from '../assets/vendor/three.js';
import { neonEnvironment } from './env.js';

// The hero: a night drive into a Vice City sunset, and an eye that watches you.

const NOISE = /* glsl */`
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= .5; } return v; }`;

function sky() {
  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec3 vW;
      void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec3 vW;
      ${NOISE}
      void main() {
        float y = vW.y;
        vec3 c = vec3(1., .55, .26);                                   // orange at the horizon
        c = mix(c, vec3(1., .24, .6), smoothstep(0., 7., y));          // hot pink
        c = mix(c, vec3(.48, .11, .39), smoothstep(6., 18., y));       // magenta
        c = mix(c, vec3(.16, .05, .24), smoothstep(16., 34., y));      // plum
        c = mix(c, vec3(.05, .03, .08), smoothstep(32., 60., y));      // night
        // stars, only up high
        vec2 g = floor(vW.xy * 1.2);
        float s = step(.996, hash(g)) * smoothstep(20., 40., y);
        s *= .5 + .5 * sin(uTime * 2. + hash(g + 3.) * 30.);
        c += s * .9;
        // a few soft clouds crossing the sun
        float cl = fbm(vec2(vW.x * .05 + uTime * .01, y * .22)) * smoothstep(4., 9., y) * (1. - smoothstep(14., 22., y));
        c = mix(c, vec3(.35, .06, .25), smoothstep(.55, .8, cl) * .7);
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(600, 160), mat);
  mesh.position.set(0, 60, -95);
  return mesh;
}

function sun() {
  const group = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec2 vUv;
      void main() {
        float y = vUv.y;
        vec3 c = mix(vec3(1., .24, .6), vec3(1., .82, .36), smoothstep(.05, .95, y));
        // the classic stripes, thicker toward the bottom, drifting down
        float s = .58 - y;
        if (s > 0.) { float band = fract(y * 13. + uTime * .25); if (band < s * 1.7) discard; }
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(17, 96), mat);
  group.add(disc);
  const glowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; void main() { float d = length(vUv - .5) * 2.; float a = pow(max(0., 1. - d), 2.2) * .75; gl_FragColor = vec4(vec3(1., .35, .45) * a, 1.); }`,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), glowMat);
  glow.position.z = -1;
  group.add(glow);
  group.position.set(0, 10, -90);
  return { group, mat };
}

function terrain(segments) {
  const geo = new THREE.PlaneGeometry(90, 100, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`
      uniform float uTime; varying vec3 vW; varying float vH;
      ${NOISE}
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.);
        float side = smoothstep(3.2, 16., abs(w.x));
        float n = fbm(vec2(w.x * .16, (w.z - uTime) * .16));
        float h = side * (n * n * 14. + side * 3.);
        w.y += h; vH = h; vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec3 vW; varying float vH;
      float grid(float c) { float d = abs(fract(c - .5) - .5); float fw = fwidth(c); return 1. - smoothstep(fw * .6, fw * 2.2, d); }
      void main() {
        vec2 g = vec2(vW.x, vW.z - uTime) / 1.8;
        float line = max(grid(g.x), grid(g.y));
        vec3 lo = vec3(.18, .89, .82), hi = vec3(1., .24, .62);
        vec3 lc = mix(hi, lo, smoothstep(0., 6., vH));
        if (abs(vW.x) < 3.2) lc = hi;
        vec3 base = mix(vec3(.035, .02, .06), vec3(.1, .03, .13), smoothstep(0., 8., vH));
        float dist = -vW.z + 10.;
        float near = smoothstep(95., 6., dist);
        vec3 c = base + lc * line * (.25 + .9 * near);
        // dashed centre line in sunset gold
        float dash = step(.5, fract((vW.z - uTime) * .22)) * (1. - smoothstep(.06, .14, abs(vW.x)));
        c = mix(c, vec3(1., .82, .36), dash * near);
        // haze into the horizon
        c = mix(c, vec3(.3, .06, .25), smoothstep(30., 92., dist));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.z = -40;
  return { mesh, mat };
}

function frond(len) {
  const geo = new THREE.PlaneGeometry(len, 0.62, 14, 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getX(i) + len / 2) / len;
    const w = Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - t * 0.35);
    p.setXYZ(i, t * len, -t * t * len * 0.75 + t * 0.35, p.getY(i) * w);
  }
  geo.computeVertexNormals();
  return geo;
}

function palm(rand, mat) {
  const g = new THREE.Group();
  const h = 4.2 + rand() * 2.8, lean = (rand() - 0.5) * 1.6;
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.5, 0), new THREE.Vector3(lean * 0.15, h * 0.55, 0), new THREE.Vector3(lean, h, 0));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.11, 6, false), mat));
  const top = curve.getPoint(1);
  const n = 8 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    const f = new THREE.Mesh(frond(1.9 + rand() * 1.1), mat);
    f.position.copy(top);
    f.rotation.set(0, (i / n) * Math.PI * 2 + rand() * 0.4, (rand() - 0.3) * 0.35);
    g.add(f);
  }
  g.rotation.y = rand() * 6.28;
  return g;
}

// the iris is painted once on a canvas and wrapped onto a glossy sphere
function eyeTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const x = c.getContext('2d');
  const sclera = x.createLinearGradient(0, 0, 0, 512);
  sclera.addColorStop(0, '#f2dbe6'); sclera.addColorStop(0.5, '#fff6f0'); sclera.addColorStop(1, '#f2dbe6');
  x.fillStyle = sclera; x.fillRect(0, 0, 1024, 512);
  // faint veins toward the back
  x.strokeStyle = 'rgba(214, 40, 110, .22)'; x.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    let px = 512 + Math.random() * 512, py = Math.random() * 512;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 8; k++) { px += (Math.random() - 0.5) * 70; py += (Math.random() - 0.5) * 50; x.lineTo(px, py); }
    x.stroke();
  }
  const cx = 256, cy = 256, R = 92;
  const iris = x.createRadialGradient(cx, cy, 8, cx, cy, R);
  iris.addColorStop(0, '#ffcf5a'); iris.addColorStop(0.32, '#ff8c42'); iris.addColorStop(0.55, '#ff3e9d'); iris.addColorStop(0.82, '#2de2d0'); iris.addColorStop(1, '#0f5d63');
  x.fillStyle = iris; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
  // fibres
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * Math.PI * 2, r0 = R * (0.3 + Math.random() * 0.15), r1 = R * (0.75 + Math.random() * 0.25);
    x.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(40,0,40,.35)';
    x.lineWidth = 0.6 + Math.random() * 1.4;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    x.lineTo(cx + Math.cos(a + 0.05) * r1, cy + Math.sin(a + 0.05) * r1); x.stroke();
  }
  x.lineWidth = 7; x.strokeStyle = '#140820'; x.beginPath(); x.arc(cx, cy, R - 2, 0, 7); x.stroke();
  x.fillStyle = '#07030c'; x.beginPath(); x.arc(cx, cy, R * 0.36, 0, 7); x.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function hero3d(canvas, section, { calm }) {
  const small = innerWidth < 820;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x3a0d3a, 14, 80);
  scene.environment = neonEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 220);
  const camBase = new THREE.Vector3(0, 2.1, 9);
  camera.position.copy(camBase);

  const skyMesh = sky(); scene.add(skyMesh);
  const theSun = sun(); scene.add(theSun.group);
  const ground = terrain(small ? 90 : 150); scene.add(ground.mesh);

  // palms lining the road, recycled as we drive past them
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const palmMat = new THREE.MeshBasicMaterial({ color: 0x0a0310, side: THREE.DoubleSide });
  const palms = [];
  const ROW = 8, GAP = 11;
  for (let i = 0; i < ROW * 2; i++) {
    const p = palm(rand, palmMat);
    const side = i % 2 ? 1 : -1;
    p.position.set(side * (4 + rand() * 1.4), 0, 8 - Math.floor(i / 2) * GAP - (side > 0 ? GAP / 2 : 0));
    p.scale.setScalar(0.9 + rand() * 0.35);
    palms.push(p); scene.add(p);
  }

  // the eye, plus two scanner rings
  const eye = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.MeshPhysicalMaterial({ map: eyeTexture(), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.1 }),
  );
  // the iris is painted at u = .25, which SphereGeometry maps to +z: the way lookAt points
  eye.add(ball);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: 0x2de2d0, transparent: true, opacity: 0.9, fog: false }));
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.008, 8, 160, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: 0xff3e9d, fog: false }));
  const holder = new THREE.Group();
  holder.add(eye, ringA, ringB);
  scene.add(holder);

  const pointer = new THREE.Vector2(0, 0);
  let lastMove = -1e9;
  const look = new THREE.Vector3();
  const lookNow = new THREE.Vector3(0, 2.4, 9);
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -7);
  const ray = new THREE.Raycaster();
  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    lastMove = performance.now();
  });

  let w = 0, h = 0;
  const resize = () => {
    w = section.clientWidth; h = section.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 68 : 52;
    camera.updateProjectionMatrix();
    const portrait = w / h < 1;
    holder.position.set(portrait ? -0.9 : 3.3, portrait ? 5.8 : 3.5, portrait ? 0.5 : 1.4);
    holder.scale.setScalar(portrait ? 0.72 : 1.02);
  };
  new ResizeObserver(resize).observe(section);
  resize();

  let visible = true, scroll = 0, t = 0, last = performance.now(), blink = 0, nextBlink = 2.5;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(section);
  const SPEED = 4.2;

  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const still = calm();
    if (!still) t += dt;

    ground.mat.uniforms.uTime.value = t * SPEED;
    skyMesh.material.uniforms.uTime.value = t;
    theSun.mat.uniforms.uTime.value = t;
    for (const p of palms) {
      p.position.z = still ? p.position.z : p.position.z + SPEED * dt;
      if (p.position.z > 12) p.position.z -= ROW * GAP;
    }

    // the eye looks at the pointer, or wanders when left alone
    const idle = now - lastMove > 2500;
    if (idle) pointer.set(Math.sin(t * 0.6) * 0.6, Math.sin(t * 0.9) * 0.3 + 0.1);
    camera.updateMatrixWorld();
    ray.setFromCamera(pointer, camera);
    ray.ray.intersectPlane(plane, look);
    lookNow.lerp(look, still ? 1 : 0.12);
    eye.lookAt(lookNow);

    // a blink now and then: the ball squashes for 120 ms
    if (!still) {
      nextBlink -= dt;
      if (nextBlink < 0) { blink = 0.16; nextBlink = 2.5 + Math.random() * 4; }
      blink = Math.max(0, blink - dt);
      ball.scale.y = blink > 0 ? 0.12 + Math.abs(blink - 0.08) * 10 : 1;
    }
    ringA.rotation.set(Math.PI / 2 + Math.sin(t * 0.7) * 0.4, t * 0.6, 0);
    ringB.rotation.set(Math.sin(t * 0.5) * 0.6, Math.PI / 2.4, t * 1.3);
    holder.position.y += (Math.sin(t * 1.2) * 0.002);

    // scrolling away lifts the camera over the road
    const r = section.getBoundingClientRect();
    scroll = Math.min(1, Math.max(0, -r.top / r.height));
    camera.position.set(camBase.x + pointer.x * 0.25, camBase.y + scroll * 2.4 + pointer.y * 0.12, camBase.z - scroll * 3);
    camera.lookAt(0, 2.2 - scroll * 1.2, -30);

    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);
  section.classList.add('gl-on');
  return { renderer };
}
