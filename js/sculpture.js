// A faceted torus knot. Each ring is perpendicular to the path tangent.
import { calm } from './util.js';

function center(t) {
  const radius = 1 + 0.42 * Math.cos(3 * t);
  return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), 0.52 * Math.sin(3 * t)];
}

function cross(a, b) {
  return [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
}

function unit(v) {
  const length = Math.hypot(...v);
  return v.map(value => value / length);
}

export function sculpture() {
  const canvas = document.querySelector('.knot');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rings = 84, sides = 12, points = [], faces = [];
  for (let i = 0; i < rings; i++) {
    const t = i * Math.PI * 2 / rings;
    const p = center(t);
    const tangent = unit(center(t + 0.001).map((v, axis) => v - p[axis]));
    const normal = unit(cross(tangent, [0, 0, 1]));
    const binormal = cross(tangent, normal);
    for (let j = 0; j < sides; j++) {
      const angle = j * Math.PI * 2 / sides;
      points.push(p.map((v, k) => v + 0.235 * (normal[k] * Math.cos(angle) + binormal[k] * Math.sin(angle))));
      const nextRing = (i + 1) % rings, nextSide = (j + 1) % sides;
      faces.push([i*sides+j, i*sides+nextSide, nextRing*sides+nextSide, nextRing*sides+j]);
    }
  }

  function draw(time) {
    const size = canvas.width;
    const yaw = Math.cos(time / 7900) * 0.6, roll = time / 10500;
    const rotated = points.map(([x,y,z]) => {
      const a = x*Math.cos(yaw) + z*Math.sin(yaw);
      return [a*Math.cos(roll) - y*Math.sin(roll), a*Math.sin(roll) + y*Math.cos(roll), z*Math.cos(yaw) - x*Math.sin(yaw)];
    });
    const screen = rotated.map(([x,y,z]) => [size*(0.5+x/(4.55-z*0.25)), size*(0.5+y/(4.55-z*0.25))]);
    const depths = faces.map(face => face.reduce((sum, index) => sum + rotated[index][2], 0));
    const order = faces.map((_, i) => i).sort((a,b) => depths[a]-depths[b]);
    ctx.clearRect(0,0,size,size);
    for (const i of order) {
      const face = faces[i], [a,b,c] = face.map(index => rotated[index]);
      const [nx,ny,nz] = unit(cross(b.map((v,k) => v-a[k]), c.map((v,k) => v-a[k])));
      const light = Math.max(0, -nx*0.35 - ny*0.65 + nz*0.67);
      const shine = light ** 6;
      ctx.fillStyle = ctx.strokeStyle = 'hsl(' + (273 + 95*light) + ' 85% ' + (21 + 48*light + 26*shine) + '%)';
      ctx.beginPath();
      face.forEach((index,j) => j === 0 ? ctx.moveTo(...screen[index]) : ctx.lineTo(...screen[index]));
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, frame = 0, previous = 0;
  function tick(now) {
    if (now - previous >= 32) { draw(now); previous = now; }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (calm()) draw(0);
    else frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', refresh);
  draw(0);
}
