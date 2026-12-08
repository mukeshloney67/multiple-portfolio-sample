# Mukesh Kumar · portfolio

Static HTML, CSS and JavaScript. No build step and no dependencies.

```sh
python3 -m http.server 4000     # then open http://localhost:4000
```

Opening `index.html` directly from disk will not work: the site uses JavaScript modules.
To publish, upload this folder to any static host (Vercel, Netlify, GitHub Pages).

| Path | What it holds |
| --- | --- |
| `index.html` | All the words and structure |
| `css/style.css` | The design system |
| `js/gl.js` | The WebGL convolution engine |
| `js/hero.js` | Convolution cursor on the portrait |
| `js/work.js` | Scroll-focus paragraph and decoding screenshots |
| `js/retina.js` | Procedural retina and the five grades |
| `js/page.js` | Route line, archive previews, contact lettering |
| `js/working.js` | "Show the working" mode (press X) |
| `DESIGN.md` | Design reference |

The code shown in "Show the working" is read from the files between `// <fx name>` and `// </fx>`.
