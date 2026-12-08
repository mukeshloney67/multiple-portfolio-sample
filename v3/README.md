# Portfolio v3: Neon Night Drive

Live: https://mukeshloney67.github.io/multiple-portfolio-sample/v3/

A one-page portfolio: plain HTML, CSS and ES modules. There is no build step and no npm, and nothing is
loaded from a CDN. Every library, font and image is in `assets/`.

## Run it

It needs a local server, because ES modules don't load from `file://`.

```bash
cd v3 && python3 -m http.server 4300
```

Then open http://127.0.0.1:4300. To deploy, upload the `v3` folder as it is to any static host
(Vercel, Netlify, GitHub Pages).

## Files

| Path | What it does |
|---|---|
| `index.html` | All content: sections, overlays (loader, HUD, cursor, detector, toasts), the SVG filters |
| `css/style.css` | Tokens, components, breakpoints (1280, 1100, 999, 820, 560), reduced-motion block |
| `js/main.js` | Wires everything: Lenis, loader, intro, missions ride, entrances, night clock, HUD, Respect meter, keys |
| `js/util.js` | `calm()` (reduced motion), `fine()` (mouse), `$`, `$$`, the event bus |
| `js/hero3d.js` | The hero scene: sunset, terrain, palms and the eye (lids, pupil, blinks, sleep, poke), plus the headlight trail |
| `js/star3d.js` | The contact section's chrome sparkle, which you can drag and fling |
| `js/env.js` | A neon environment map, so chrome reflects pink, orange and aqua |
| `js/retina.js` | The procedural fundus image, scan, labelled boxes, attention heatmap, magnifier lens and confidence bars |
| `js/sphere.js` | The tool sphere, plus "Used in" |
| `js/detect.js` | Vision mode (V): a detector box with a label and score that follows the pointer |
| `js/flight.js` | The Delhi → Canberra great-circle map |
| `js/audio.js` | The radio (R): a generative synthwave loop made with Web Audio, with no audio files |
| `assets/vendor/` | GSAP 3 + ScrollTrigger, Lenis, and a trimmed three.js |
| `assets/fonts/` | Anton (display), Grotesk (body), Mono, Marker (hand-written notes) |
| `assets/img/` | WebP screenshots and the cut-out portrait; `mukesh.jpg` is the social preview image |

## Things to replace or check

- **Stat bars in Profile are my guesses.** `--v: .86 / .84 / .74 / .38` on the four `.stat` rows in
  `index.html` are labelled "self-rated". Set them to what you'd say yourself.
- **ANU start date.** The "ANU in ~N weeks" countdown counts to `2027-02-01` (Canberra time) in the
  `countdown` block of `js/main.js`. Change it there if the date moves.
- **Distance.** "About 10,350 km" is the computed great-circle distance from Delhi to Canberra (10,352 km).
- **Social preview.** `og:image` points to `assets/img/mukesh.jpg`. Once you have a domain, use an
  absolute URL.
- **New project.** Copy a `.mission` block in `index.html`, give it a `--c` accent and a `data-name`, and
  add its stack to the `USED` map in `js/sphere.js` so the sphere can light it.

## Keyboard

`V` vision mode · `R` radio · `G` next retina grade · `?` shortcuts · `Esc` closes whatever is open.

## Checked

- Chrome at 1440×900, 1024×768, 768×1024 and 390×844.
- Reduced motion: no loader, no ride (the missions stack), and the 3D renders still frames.
- No WebGL: a CSS sunset replaces the hero and the sparkle is removed.
- Keyboard focus and shortcuts.

Not yet checked: Safari, Firefox, a real phone, and a Lighthouse run.
