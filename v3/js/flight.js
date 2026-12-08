import { $ } from './util.js';

// The flight: simplified outlines of India and Australia, and the great circle from Delhi to Canberra.
// Equirectangular projection: x = (lon - 62) * 7, y = (38 - lat) * 7, inside a 680 × 590 box.

const P = ([lon, lat]) => [(lon - 62) * 7, (38 - lat) * 7];

const INDIA = [[74.0, 34.8], [77.0, 35.6], [79.5, 32.6], [81.2, 30.0], [84.5, 27.5], [88.0, 26.6], [89.8, 26.4], [92.0, 26.9], [95.5, 28.0], [96.5, 27.2], [94.6, 24.5], [92.8, 22.4], [91.8, 23.6], [90.0, 22.0], [88.5, 21.6], [86.8, 20.4], [85.0, 19.3], [82.3, 16.6], [80.3, 15.8], [80.2, 13.2], [79.8, 10.3], [78.2, 8.9], [77.5, 8.1], [76.6, 8.9], [75.8, 11.5], [74.8, 13.0], [73.9, 15.5], [73.0, 19.0], [72.8, 21.0], [72.5, 21.6], [70.5, 20.8], [69.0, 22.4], [68.3, 23.6], [70.0, 24.5], [71.0, 26.0], [70.0, 27.8], [72.0, 29.5], [74.0, 31.0]];
const LANKA = [[79.9, 9.8], [81.0, 8.6], [81.8, 7.0], [81.2, 6.1], [80.2, 6.0], [79.8, 7.5]];
const AUSTRALIA = [[113.5, -22.0], [114.2, -26.0], [115.0, -30.0], [115.6, -33.6], [117.8, -35.1], [120.0, -34.0], [123.5, -33.9], [126.0, -32.3], [131.0, -31.5], [134.0, -32.8], [135.6, -34.8], [137.8, -33.2], [137.6, -35.6], [139.5, -35.9], [140.8, -38.0], [143.5, -38.8], [146.4, -39.1], [147.8, -37.9], [149.9, -37.5], [150.2, -35.7], [151.3, -33.8], [152.9, -31.5], [153.6, -28.2], [153.1, -25.0], [150.8, -22.6], [149.0, -20.6], [146.3, -19.0], [145.4, -16.0], [145.3, -14.8], [143.5, -14.0], [142.5, -10.7], [141.6, -12.8], [141.5, -16.5], [140.0, -17.7], [137.5, -16.2], [135.8, -14.9], [136.8, -12.2], [133.0, -11.4], [131.0, -12.2], [130.0, -13.0], [129.5, -15.0], [128.0, -15.0], [126.0, -14.0], [124.5, -16.4], [122.2, -17.9], [121.0, -19.5], [118.8, -20.3], [116.7, -20.6], [114.6, -21.8]];
const TASMANIA = [[144.6, -40.7], [148.3, -40.9], [148.0, -43.0], [146.8, -43.6], [145.2, -42.2]];
// a few islands between, so the arc does not cross empty space
const SUMATRA = [[95.3, 5.6], [98.0, 4.0], [101.0, 1.0], [104.0, -1.5], [106.0, -3.5], [105.8, -5.8], [104.5, -5.9], [102.0, -4.0], [99.5, -1.0], [97.5, 1.5]];
const JAVA = [[105.2, -6.8], [108.0, -6.3], [111.0, -6.6], [114.5, -7.7], [114.4, -8.7], [111.0, -8.3], [108.0, -7.8], [106.0, -7.4]];
const BORNEO = [[109.0, 1.5], [111.0, 2.5], [115.5, 5.0], [117.5, 6.5], [119.0, 5.0], [118.0, 1.0], [116.5, -2.0], [116.0, -4.0], [113.0, -3.2], [110.5, -3.0], [109.5, -1.0]];

const DELHI = [77.21, 28.61];
const CANBERRA = [149.13, -35.28];

const path = (pts) => 'M' + pts.map((p) => P(p).map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';

function greatCircle(a, b, n = 90) {
  const rad = Math.PI / 180;
  const v = ([lon, lat]) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)];
  const A = v(a), B = v(b);
  const om = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
    const x = s1 * A[0] + s2 * B[0], y = s1 * A[1] + s2 * B[1], z = s1 * A[2] + s2 * B[2];
    out.push([Math.atan2(y, x) / rad, Math.atan2(z, Math.hypot(x, y)) / rad]);
  }
  return out;
}

export function flight(svg) {
  const land = $('.land', svg);
  land.innerHTML = [INDIA, LANKA, SUMATRA, JAVA, BORNEO, AUSTRALIA, TASMANIA].map((s) => `<path d="${path(s)}"/>`).join('');
  const arc = greatCircle(DELHI, CANBERRA);
  const d = 'M' + arc.map((p) => P(p).map((v) => v.toFixed(1)).join(' ')).join('L');
  const track = $('.arc-track', svg), line = $('.arc-line', svg), plane = $('.plane', svg);
  track.setAttribute('d', d); line.setAttribute('d', d);
  const place = (g, ll, dx, dy, anchor) => {
    const [x, y] = P(ll);
    g.setAttribute('transform', `translate(${x} ${y})`);
    const t = $('text', g);
    t.setAttribute('x', dx); t.setAttribute('y', dy); t.setAttribute('text-anchor', anchor);
  };
  place($('.delhi', svg), DELHI, -14, -14, 'end');
  place($('.canberra', svg), CANBERRA, -14, 26, 'end');
  const len = line.getTotalLength();
  line.style.strokeDasharray = `${len} ${len}`;

  // p in 0..1: how much of the route is flown
  const set = (p) => {
    line.style.strokeDashoffset = String(len * (1 - p));
    const at = line.getPointAtLength(len * p);
    const a = line.getPointAtLength(Math.max(0, Math.min(len - 2, len * p - 1)));
    const b = line.getPointAtLength(Math.max(2, Math.min(len, len * p + 1)));
    const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;   // the plane's nose points up in its own drawing
    plane.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
    plane.style.opacity = p > 0.002 ? 1 : 0;
  };
  set(0);
  return { set };
}
