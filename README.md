# Mukesh Kumar · portfolio (v2, "Vice City after dark")

Static HTML, CSS and JavaScript. No build step: the libraries are already copied into `assets/vendor`.

```sh
python3 -m http.server 4000     # then open http://localhost:4000
```

Opening `index.html` straight from disk won't work, because the site uses JavaScript modules.
To publish, upload this folder to any static host (Vercel, Netlify, GitHub Pages).

| Path | What it holds |
| --- | --- |
| `index.html` | All the words and structure |
| `css/style.css` | Tokens (GTA 6 sunset palette), layout, every hover and keyframe |
| `js/main.js` | Smooth scroll (Lenis), GSAP timelines, loader, cursor, magnets, marquees, sideways missions ride |
| `js/hero3d.js` | three.js hero: synthwave road, palms, striped sun, the eye that follows your cursor |
| `js/star3d.js` | three.js chrome sparkle in the contact section (drag to spin) |
| `js/env.js` | Neon "studio" the chrome and the eye reflect |
| `js/sphere.js` | CSS 3D sphere of tools |
| `js/retina.js` | Procedural retina and the five grades |
| `assets/vendor` | three.js (trimmed bundle), GSAP + ScrollTrigger, Lenis |
| `_backup-v1/` | The previous version, untouched |

Under `prefers-reduced-motion` the loader, smooth scroll and all movement are off and everything rests in its final state.
Without WebGL the hero falls back to a CSS sunset.
