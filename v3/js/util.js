// Small shared helpers.

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
/** true when the visitor asked for less motion: every animation checks this */
export const calm = () => reduce.matches;
export const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/** run cb(isVisible) whenever el enters or leaves the viewport (plus margin) */
export function onVisible(el, cb, margin = '0px') {
  const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin });
  io.observe(el);
  return io;
}

/** a tiny event bus so modules can talk without importing each other */
const bus = new EventTarget();
export const emit = (name, detail) => bus.dispatchEvent(new CustomEvent(name, { detail }));
export const on = (name, fn) => bus.addEventListener(name, (e) => fn(e.detail));
