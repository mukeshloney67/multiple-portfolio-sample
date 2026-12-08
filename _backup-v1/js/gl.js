// A tiny WebGL engine: one image, one 3×3 convolution, no libraries.

export const KERNELS = [
  { name: 'outline', k: [-1, -1, -1, -1, 8, -1, -1, -1, -1], div: 1, mode: 0, step: 1.5 },
  { name: 'sobel x', k: [-1, 0, 1, -2, 0, 2, -1, 0, 1], div: 1, mode: 0, step: 1.5 },
  { name: 'emboss', k: [-2, -1, 0, -1, 1, 1, 0, 1, 2], div: 1, mode: 1, step: 2 },
  { name: 'blur', k: [1, 2, 1, 2, 4, 2, 1, 2, 1], div: 16, mode: 1, step: 7 },
  { name: 'sharpen', k: [0, -1, 0, -1, 5, -1, 0, -1, 0], div: 1, mode: 2, step: 1.5 },
];

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// <fx shader>
const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uFocal, uLens;
uniform float uHalf, uStep, uDiv, uMode, uReveal, uSeed;
uniform float uK[9];

// "cover" fit, like CSS object-fit, around a focal point
vec2 cover(vec2 px) {
  float s = max(uRes.x / uImg.x, uRes.y / uImg.y);
  vec2 size = uImg * s;
  return (px - (uRes - size) * uFocal) / size;
}
vec3 tex(vec2 px) { return texture2D(uTex, cover(px)).rgb; }

// the actual convolution: nine neighbours, nine weights
vec3 conv(vec2 px, float st) {
  vec3 sum = vec3(0.);
  for (int y = 0; y < 3; y++)
    for (int x = 0; x < 3; x++)
      sum += tex(px + vec2(float(x - 1), float(y - 1)) * st) * uK[y * 3 + x];
  return sum / uDiv;
}

// a feature map in signal orange on ink
vec3 featureMap(vec2 px, float st) {
  vec3 w = vec3(.299, .587, .114);
  float c = dot(tex(px), w) * 8.;
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++)
      if (x != 0 || y != 0) c -= dot(tex(px + vec2(float(x), float(y)) * st), w);
  float e = clamp(abs(c) * 2.4, 0., 1.);
  vec3 col = mix(vec3(.047, .051, .047), vec3(1., .353, .122), e);
  return mix(col, vec3(1., .93, .85), smoothstep(.75, 1., e));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec3 col = tex(px);

  // decode: noise → feature map → pooled blocks → pixels
  if (uReveal < 1.) {
    vec2 cell = floor(px / (uRes.x / 36.));
    float order = px.y / uRes.y * .55 + px.x / uRes.x * .2 + hash(cell) * .25;
    float t = uReveal * 2.1 - order;
    if (t < .75) {
      float block = max(1., floor((1. - clamp((t - .35) / .4, 0., 1.)) * uRes.x / 70.));
      vec2 q = (floor(px / block) + .5) * block;
      vec3 edges = featureMap(px, max(1., uRes.x / 900.));
      col = t < .35 ? edges : tex(q);
      if (t < .0) col = edges * step(hash(floor(px / 3.)), clamp(t + .8, 0., 1.));
      if (abs(t - .35) < .015) col = vec3(1., .353, .122);
    }
  }

  // the lens under the cursor
  vec2 d = abs(px - uLens);
  if (max(d.x, d.y) < uHalf) {
    if (uMode < .5) {
      float v = clamp(dot(abs(conv(px, uStep)), vec3(.333)) * 2.2, 0., 1.);
      col = mix(vec3(.047, .051, .047), vec3(1., .353, .122), v);
      col = mix(col, vec3(1., .93, .85), smoothstep(.75, 1., v));
    } else if (uMode < 1.5) {
      col = conv(px, uStep);
    } else {
      col = clamp(conv(px, uStep), 0., 1.);
    }
  }
  gl_FragColor = vec4(col, 1.);
}`;
// </fx>

export function createEngine(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };

  let u, textures;
  const init = () => {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    u = {};
    for (const n of ['uRes', 'uImg', 'uFocal', 'uLens', 'uHalf', 'uStep', 'uDiv', 'uMode', 'uReveal', 'uSeed', 'uK']) {
      u[n] = gl.getUniformLocation(prog, n === 'uK' ? 'uK[0]' : n);
    }
    textures = new Map();
  };
  init();
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', init);

  const texture = (img) => {
    let t = textures.get(img);
    if (!t) {
      t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      textures.set(img, t);
    }
    gl.bindTexture(gl.TEXTURE_2D, t);
  };

  return {
    canvas,
    draw(img, { width, height, scale = 1, lens = null, half = 0, kernel = KERNELS[0], reveal = 1, focal = [0.5, 0.5], seed = 1 }) {
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      gl.viewport(0, 0, width, height);
      texture(img);
      gl.uniform2f(u.uRes, width, height);
      gl.uniform2f(u.uImg, img.naturalWidth, img.naturalHeight);
      gl.uniform2f(u.uFocal, focal[0], focal[1]);
      gl.uniform2f(u.uLens, lens ? lens[0] : -9999, lens ? lens[1] : -9999);
      gl.uniform1f(u.uHalf, half);
      gl.uniform1f(u.uStep, kernel.step * scale);
      gl.uniform1f(u.uDiv, kernel.div);
      gl.uniform1f(u.uMode, kernel.mode);
      gl.uniform1f(u.uReveal, reveal);
      gl.uniform1f(u.uSeed, seed);
      gl.uniform1fv(u.uK, new Float32Array(kernel.k));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});
