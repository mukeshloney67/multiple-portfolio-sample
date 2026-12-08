import { hero } from './hero.js';
import { focusText, decodeShots } from './work.js';
import { retina } from './retina.js';
import { route, peek, reach } from './page.js';
import { working } from './working.js';

// each effect stands alone: if one fails, the page still reads
for (const part of [hero, focusText, decodeShots, retina, route, peek, reach, working]) {
  try { Promise.resolve(part()).catch((e) => console.error(part.name, e)); }
  catch (e) { console.error(part.name, e); }
}
