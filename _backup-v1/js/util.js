const query = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => query.matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function onVisible(el, cb, margin = '0px') {
  new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }).observe(el);
}

// one scroll/resize listener for the whole page, run once per frame
const jobs = new Set();
let queued = false;
const run = () => { queued = false; jobs.forEach((j) => j()); };
export const kick = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
addEventListener('scroll', kick, { passive: true });
addEventListener('resize', kick);
export function onScroll(job) { jobs.add(job); kick(); }
