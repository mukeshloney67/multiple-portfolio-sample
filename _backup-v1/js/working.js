// "Show the working": the code shown here is read from the files that are running.
import { onScroll, kick } from './util.js';

const NOTES = {
  kernel: {
    title: 'A cursor that convolves', file: 'js/hero.js',
    note: 'The square under your cursor applies a 3×3 kernel to the photograph on the GPU. The readout redoes the same sum for the centre pixel on the CPU.',
    design: { Idea: 'Show what a vision model does before it says anything', Type: 'Bricolage Grotesque at 75% width, set to the full measure', Colour: 'The photo stays monochrome. Orange only ever means “computed”' },
  },
  focus: {
    title: 'Reading pulls focus', file: 'js/work.js',
    note: 'Every word is blurred until your scroll position reaches it, then sharpens over a window of eight words.',
    design: { Idea: 'One paragraph, read at your own pace', Ground: 'The first warm paper screen, a rest after the dark hero', Motion: 'Tied to scroll, so it reverses. Off under reduced motion' },
  },
  decode: {
    title: 'Screens that decode', file: 'js/work.js',
    note: 'Noise, then a feature map, then pooled blocks, then real pixels, in a diagonal order. One hidden WebGL canvas serves every screenshot.',
    design: { Idea: 'The work arrives the way a network builds it up', Grid: '12 columns, image on eight, alternating sides', Proof: 'Real screenshots of the running projects' },
  },
  retina: {
    title: 'A retina drawn from numbers', file: 'js/retina.js',
    note: 'Vessels are grown by a seeded recursive walk. Each grade adds the lesion types used to define it, and the scan boxes them. It is an illustration, not model output.',
    design: { Idea: 'Explain the project’s five classes instead of listing them', Contrast: 'The darkest ground on the page', Control: 'Five buttons, keyboard friendly' },
  },
  route: {
    title: 'A path you draw', file: 'js/page.js',
    note: 'An SVG path is rebuilt from the real marker positions on every resize, then revealed with its dash offset.',
    design: { Idea: 'A descent, like a training curve settling', Order: 'Study, design, building, then vision', Facts: 'Taken from the GitHub profile, no invented dates' },
  },
  peek: {
    title: 'Previews on demand', file: 'js/page.js',
    note: 'Older work stays a quiet list. A screenshot decodes beside the cursor only when you ask for it.',
    design: { Idea: 'Hierarchy: five projects big, the rest brief', Type: 'Rows widen and gain weight on hover', Load: 'Preview images fetch on first hover' },
  },
  type: {
    title: 'Type that leans in', file: 'js/page.js',
    note: 'A single variable font file. Letters thin out as your cursor approaches.',
    design: { Idea: 'End on the loudest, simplest screen', Colour: 'The accent becomes the whole ground', Action: 'Email first, three alternatives beside it' },
  },
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sources = new Map();
const source = (file) => {
  if (!sources.has(file)) sources.set(file, fetch(file).then((r) => r.text()));
  return sources.get(file);
};

async function excerpt(file, tag) {
  const text = await source(file);
  const grab = (src, t) => src.match(new RegExp(`// <fx ${t}>\\n([\\s\\S]*?)// </fx>`))?.[1] ?? '';
  let code = grab(text, tag);
  if (tag === 'kernel') code += '\n// the fragment shader, from js/gl.js\n' + grab(await source('js/gl.js'), 'shader');
  const indent = Math.min(...code.split('\n').filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return code.split('\n').map((l) => esc(l.slice(indent))).map((l) => l.replace(/(^|\s)(\/\/.*)$/, '$1<span class="c">$2</span>')).join('\n');
}

export function working() {
  const bar = document.querySelector('.bar');
  onScroll(() => bar.classList.toggle('solid', scrollY > innerHeight * 0.4));
  const panel = document.querySelector('.working');
  const button = document.querySelector('.xbtn');
  const sections = [...document.querySelectorAll('[data-fx]')];
  let on = false, shown = null;

  const show = async (section) => {
    if (section === shown) return;
    shown = section;
    sections.forEach((s) => s.classList.toggle('current', s === section));
    const tag = section.dataset.fx, n = NOTES[tag];
    panel.querySelector('.w-title').textContent = n.title;
    panel.querySelector('.w-note').textContent = n.note;
    panel.querySelector('.w-design').innerHTML = Object.entries(n.design).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    panel.querySelector('.w-file').textContent = `Live source: ${n.file}`;
    const code = panel.querySelector('.w-code');
    try {
      const html = await excerpt(n.file, tag);
      if (shown === section) { code.innerHTML = html; code.parentElement.scrollTop = 0; }
    } catch {
      code.textContent = 'Serve the folder over http to read the source here.';
    }
  };

  const follow = () => {
    if (!on) return;
    const mid = innerHeight * 0.5;
    const section = sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    if (section) show(section);
  };

  const toggle = (value = !on) => {
    on = value; shown = null;
    panel.hidden = !on;
    document.body.classList.toggle('xray', on);
    button.setAttribute('aria-pressed', on);
    follow(); kick();
  };

  button.addEventListener('click', () => toggle());
  panel.querySelector('.w-close').addEventListener('click', () => { toggle(false); button.focus(); });
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'x' || e.key === 'X') toggle();
    if (e.key === 'Escape' && on) toggle(false);
  });
  onScroll(follow);
}
