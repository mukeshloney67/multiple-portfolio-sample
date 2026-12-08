import * as THREE from '../assets/vendor/three.js';
import { neonEnvironment } from './env.js';
import { calm, clamp, lerp, emit } from './util.js';

// The hero: a night drive into a neon sunset, and an eye that watches you.

const NOISE = /* glsl */`
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= .5; } return v; }`;

const UV_VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

/* ---------- scenery ---------- */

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
        vec3 c = vec3(1., .55, .26);                                  // orange at the horizon
        c = mix(c, vec3(1., .24, .6), smoothstep(0., 7., y));         // hot pink
        c = mix(c, vec3(.48, .11, .39), smoothstep(6., 18., y));      // magenta
        c = mix(c, vec3(.16, .05, .24), smoothstep(16., 34., y));     // plum
        c = mix(c, vec3(.05, .03, .08), smoothstep(32., 60., y));     // night
        vec2 g = floor(vW.xy * 1.2);                                  // stars, only up high
        float s = step(.996, hash(g)) * smoothstep(20., 40., y);
        s *= .5 + .5 * sin(uTime * 2. + hash(g + 3.) * 30.);
        c += s * .9;
        float cl = fbm(vec2(vW.x * .05 + uTime * .01, y * .22)) * smoothstep(4., 9., y) * (1. - smoothstep(14., 22., y));
        c = mix(c, vec3(.35, .06, .25), smoothstep(.55, .8, cl) * .7); // soft clouds across the sun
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
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: UV_VERT,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec2 vUv;
      void main() {
        float y = vUv.y;
        vec3 c = mix(vec3(1., .24, .6), vec3(1., .82, .36), smoothstep(.05, .95, y));
        float s = .58 - y;                                            // stripes, thicker toward the bottom, drifting down
        if (s > 0.) { float band = fract(y * 13. + uTime * .25); if (band < s * 1.7) discard; }
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  group.add(new THREE.Mesh(new THREE.CircleGeometry(17, 96), mat));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: UV_VERT,
    fragmentShader: `varying vec2 vUv; void main() { float d = length(vUv - .5) * 2.; float a = pow(max(0., 1. - d), 2.2) * .75; gl_FragColor = vec4(vec3(1., .35, .45) * a, 1.); }`,
  }));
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
        vec3 lc = mix(vec3(1., .24, .62), vec3(.18, .89, .82), smoothstep(0., 6., vH));
        if (abs(vW.x) < 3.2) lc = vec3(1., .24, .62);
        vec3 base = mix(vec3(.035, .02, .06), vec3(.1, .03, .13), smoothstep(0., 8., vH));
        float dist = -vW.z + 10.;
        float near = smoothstep(95., 6., dist);
        vec3 c = base + lc * line * (.25 + .9 * near);
        float dash = step(.5, fract((vW.z - uTime) * .22)) * (1. - smoothstep(.06, .14, abs(vW.x)));
        c = mix(c, vec3(1., .82, .36), dash * near);                 // dashed centre line
        c = mix(c, vec3(.3, .06, .25), smoothstep(30., 92., dist));   // haze into the horizon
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

/* ---------- the eye ---------- */

// the iris is painted once on a canvas; the pupil is drawn by the shader so it can dilate
function irisTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const x = c.getContext('2d');
  const sclera = x.createLinearGradient(0, 0, 0, 512);
  sclera.addColorStop(0, '#f2dbe6'); sclera.addColorStop(0.5, '#fff6f0'); sclera.addColorStop(1, '#f2dbe6');
  x.fillStyle = sclera; x.fillRect(0, 0, 1024, 512);
  let seed = 3;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  x.strokeStyle = 'rgba(214, 40, 110, .22)'; x.lineWidth = 1.4;           // faint veins toward the back
  for (let i = 0; i < 46; i++) {
    let px = 512 + r() * 512, py = r() * 512;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 70; py += (r() - 0.5) * 50; x.lineTo(px, py); }
    x.stroke();
  }
  const cx = 256, cy = 256, R = 92;                                        // u = .25 is +z on a SphereGeometry
  const iris = x.createRadialGradient(cx, cy, 8, cx, cy, R);
  iris.addColorStop(0, '#ffcf5a'); iris.addColorStop(0.32, '#ff8c42'); iris.addColorStop(0.55, '#ff3e9d'); iris.addColorStop(0.82, '#2de2d0'); iris.addColorStop(1, '#0f5d63');
  x.fillStyle = iris; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
  for (let i = 0; i < 300; i++) {                                         // fibres
    const a = r() * Math.PI * 2, r0 = R * (0.22 + r() * 0.15), r1 = R * (0.75 + r() * 0.25);
    x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(40,0,40,.35)';
    x.lineWidth = 0.6 + r() * 1.4;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    x.lineTo(cx + Math.cos(a + 0.05) * r1, cy + Math.sin(a + 0.05) * r1); x.stroke();
  }
  x.lineWidth = 7; x.strokeStyle = '#140820'; x.beginPath(); x.arc(cx, cy, R - 2, 0, 7); x.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildEye() {
  const pupil = { value: 0.2 };                                           // angular radius, radians
  const ballMat = new THREE.MeshPhysicalMaterial({ map: irisTexture(), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.1 });
  ballMat.onBeforeCompile = (sh) => {
    sh.uniforms.uPupil = pupil;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;\nuniform float uPupil;')
      .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
        float pa = acos(clamp(dot(normalize(vObj), vec3(0., 0., 1.)), -1., 1.));
        float pm = 1. - smoothstep(uPupil - .012, uPupil + .004, pa);
        float rim = smoothstep(uPupil + .06, uPupil + .004, pa) * (1. - pm);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.02, .008, .035), pm);
        diffuseColor.rgb += rim * vec3(.32, .1, .04);`);
  };
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), ballMat);
  const eye = new THREE.Group();
  eye.add(ball);

  // lids: two glossy shells that rotate shut; their edges always meet at the corners, so the opening is almond-shaped
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0x2a0d33, roughness: 0.32, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, side: THREE.DoubleSide, envMapIntensity: 1.3 });
  const lid = (upper) => {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1.07, 72, 24, 0, Math.PI * 2, upper ? 0 : Math.PI / 2 - 0.015, Math.PI / 2 + 0.015), lidMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.024, 10, 120), new THREE.MeshBasicMaterial({ color: upper ? 0xff3e9d : 0xff8c42, toneMapped: false, fog: false }));
    rim.rotation.x = Math.PI / 2;
    g.add(shell, rim);
    return g;
  };
  const upper = lid(true), lower = lid(false);
  const socket = new THREE.Group();
  socket.add(eye, upper, lower);
  return { socket, eye, ball, upper, lower, pupil };
}

/* ---------- headlight trail: a long-exposure streak behind the pointer ---------- */

function trail(canvas) {
  const ctx = canvas.getContext('2d');
  const pts = [];
  let dpr = 1;
  const LIFE = 0.55;
  return {
    resize(w, h) { dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = w * dpr; canvas.height = h * dpr; },
    add(x, y, t) { pts.push({ x, y, t }); if (pts.length > 32) pts.shift(); },
    draw(now) {
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (pts.length < 2) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'lighter';
      const pass = (width, color) => {
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          const life = 1 - (now - b.t) / LIFE;
          if (life <= 0) continue;
          ctx.strokeStyle = color(life);
          ctx.lineWidth = width * (0.3 + 0.7 * life);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      };
      pass(16, (l) => `rgba(255,140,66,${0.16 * l})`);
      pass(6, (l) => `rgba(255,62,157,${0.55 * l})`);
      pass(1.6, (l) => `rgba(255,240,230,${0.8 * l})`);
    },
    get busy() { return pts.length > 0; },
  };
}

/* ---------- the scene ---------- */

export function hero3d({ canvas, section, trailCanvas, fine }) {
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

  // the eye and its two scanner rings
  const E = buildEye();
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: 0x2de2d0, transparent: true, opacity: 0.9, fog: false, toneMapped: false }));
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.008, 8, 160, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: 0xff3e9d, fog: false, toneMapped: false }));
  const holder = new THREE.Group();
  holder.add(E.socket, ringA, ringB);
  scene.add(holder);

  const tr = trailCanvas && fine ? trail(trailCanvas) : null;

  /* ----- pointer ----- */
  const pointer = new THREE.Vector2(0, 0);   // NDC, what the eye aims at
  const hand = new THREE.Vector2(0, 0);      // NDC of the real pointer
  let lastMove = -1e9, speed = 0, lastPX = 0, lastPY = 0, lastPT = 0, inside = true, attention = 0;
  const look = new THREE.Vector3();
  const lookNow = new THREE.Vector3(0, 2.4, 9);
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -7);
  const ray = new THREE.Raycaster();
  const toNdc = (cx, cy, out) => {
    const r = canvas.getBoundingClientRect();
    return out.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  };

  section.addEventListener('pointermove', (e) => {
    toNdc(e.clientX, e.clientY, hand);
    pointer.copy(hand);
    const now = performance.now();
    const dt = Math.max(1, now - lastPT);
    speed = lerp(speed, Math.hypot(e.clientX - lastPX, e.clientY - lastPY) / dt, 0.3); // px per ms
    lastPX = e.clientX; lastPY = e.clientY; lastPT = now; lastMove = now;
    if (tr && !calm()) { const r = section.getBoundingClientRect(); tr.add(e.clientX - r.left, e.clientY - r.top, now / 1000); }
    attention += dt / 1000;
    if (attention > 3) { attention = -1e9; emit('respect', 'eye'); }
    wake();
  });

  // the eye sleeps when the pointer leaves the window, and snaps open when it comes back
  let sleeping = false;
  function sleep() { if (fine) sleeping = true; }
  function wake() { sleeping = false; }
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) { inside = false; sleep(); } });
  document.addEventListener('mouseover', () => { if (!inside) { inside = true; wake(); } });

  /* ----- lids: a spring toward a target closure (0 open, 1 shut, negative = wide) ----- */
  const OPEN_UP = -0.7, OPEN_DOWN = 0.62;
  let lidC = 0, lidV = 0, blinkAt = [], nextBlink = 2.5;
  const blink = (delay = 0) => blinkAt.push(delay);

  function hitEye(cx, cy) {
    camera.updateMatrixWorld();
    ray.setFromCamera(toNdc(cx, cy, new THREE.Vector2()), camera);
    return ray.intersectObjects([E.ball, E.upper, E.lower], true).length > 0;
  }

  let w = 0, h = 0;
  const resize = () => {
    w = section.clientWidth; h = section.clientHeight;
    renderer.setSize(w, h, false);
    tr?.resize(w, h);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 68 : 52;
    camera.updateProjectionMatrix();
    const portrait = w / h < 1;
    holder.position.set(portrait ? -0.2 : 3.3, portrait ? 5.9 : 3.5, portrait ? 0.5 : 1.4);
    holder.scale.setScalar(portrait ? 0.8 : 1.02);
    holder.updateMatrixWorld();
    E.socket.lookAt(camBase);                       // the lids face the viewer; only the ball turns
    if (calm()) render(performance.now());
  };

  let visible = true, t = 0, last = performance.now(), running = false;
  const SPEED = 4.2;
  const eyeNdc = new THREE.Vector3();

  function render(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const still = calm();
    if (!still) t += dt;

    ground.mat.uniforms.uTime.value = t * SPEED;
    skyMesh.material.uniforms.uTime.value = t;
    theSun.mat.uniforms.uTime.value = t;
    if (!still) for (const p of palms) {
      p.position.z += SPEED * dt;
      if (p.position.z > 12) p.position.z -= ROW * GAP;
    }

    // where to look: the pointer, or a slow wander when left alone
    const idle = now - lastMove > 2500;
    if (idle && !still) pointer.set(Math.sin(t * 0.6) * 0.6, Math.sin(t * 0.9) * 0.3 + 0.1);
    camera.updateMatrixWorld();
    ray.setFromCamera(pointer, camera);
    ray.ray.intersectPlane(plane, look);
    lookNow.lerp(look, still ? 1 : 1 - Math.pow(0.0008, dt));
    E.eye.lookAt(lookNow);

    // how close the real pointer is to the eye on screen: close = wide lids and a big pupil
    eyeNdc.setFromMatrixPosition(holder.matrixWorld).project(camera);
    const d = Math.hypot((hand.x - eyeNdc.x) * camera.aspect, hand.y - eyeNdc.y);
    const near = idle ? 0 : 1 - clamp((d - 0.15) / 0.9, 0, 1);
    speed *= Math.pow(0.02, dt);
    const fast = clamp(speed / 2.5, 0, 1);
    const pupilTarget = lerp(0.15, 0.29, near * near) - fast * 0.06;
    E.pupil.value = lerp(E.pupil.value, pupilTarget, 1 - Math.pow(0.004, dt));

    // blinks: random, queued (clicks), and sleep
    if (!still) {
      nextBlink -= dt;
      if (nextBlink < 0 && !sleeping) { blink(); nextBlink = 2.5 + Math.random() * 4; }
    }
    let target = sleeping ? 1 : -0.22 * near;
    blinkAt = blinkAt.map((b) => b - dt).filter((b) => b > -0.17);
    for (const b of blinkAt) if (b <= 0) target = Math.max(target, Math.sin(Math.PI * clamp(-b / 0.17, 0, 1)) * 1.05);
    if (still) { lidC = target; lidV = 0; }
    else {
      const k = sleeping ? 14 : blinkAt.some((b) => b <= 0) ? 900 : 260;   // slow to doze, quick to blink, springy to wake
      const c = sleeping ? 7.5 : blinkAt.some((b) => b <= 0) ? 60 : 17;
      lidV += (k * (target - lidC) - c * lidV) * dt;
      lidC += lidV * dt;
    }
    const shut = clamp(lidC, -0.3, 1.02);
    E.upper.rotation.x = OPEN_UP * (1 - shut);
    E.lower.rotation.x = OPEN_DOWN * (1 - shut);

    ringA.rotation.set(Math.PI / 2 + Math.sin(t * 0.7) * 0.4, t * 0.6, 0);
    ringB.rotation.set(Math.sin(t * 0.5) * 0.6, Math.PI / 2.4, t * 1.3);
    E.socket.position.y = Math.sin(t * 1.2) * 0.06;

    // scrolling away lifts the camera over the road
    const r = section.getBoundingClientRect();
    const scroll = clamp(-r.top / r.height, 0, 1);
    const lean = still ? 0 : 1;
    camera.position.set(camBase.x + hand.x * 0.25 * lean, camBase.y + scroll * 2.4 + hand.y * 0.12 * lean, camBase.z - scroll * 3);
    camera.lookAt(0, 2.2 - scroll * 1.2, -30);

    renderer.render(scene, camera);
    if (tr && !still) tr.draw(now / 1000);
  }

  const frame = (now) => {
    if (!visible || document.hidden || calm()) { running = false; last = now; return; }
    requestAnimationFrame(frame);
    render(now);
  };
  const start = () => { if (!running && !calm()) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

  new ResizeObserver(resize).observe(section);
  resize();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(section);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  if (calm()) {
    render(performance.now());
    section.addEventListener('pointermove', () => requestAnimationFrame(render));
    addEventListener('scroll', () => { if (visible) requestAnimationFrame(render); }, { passive: true });
  }
  start();
  section.classList.add('gl-on');

  return {
    hitEye,
    poke() { blink(0); blink(0.3); emit('respect', 'eye'); },
  };
}
