# Design reference · v2, "Vice City after dark"

This file describes the site as it is built now. If the code and this file disagree, fix one of them.
The previous direction (v1, a vision model looking at the page) is kept in `_backup-v1/DESIGN.md`.

---

## 1. The idea

A designer who became a full-stack developer and is moving into computer vision, told as a **night drive
into a neon sunset**. The page reads like an open-world game menu: a player profile, missions, a map,
a loadout, side quests, and a "Mission passed!" when you copy the email.

The through-line is **seeing**. The hero's 3D eye follows your cursor, the Vision section draws a retina
and scans it, and the copy says it plainly: *"I design and build software. Now I'm teaching it to see."*

### Principles
1. **Play, then proof.** Every toy sits next to real work. The fun never hides the projects or the contact.
2. **Honest labels.** Project statuses say what is true ("Backend built and tested · not launched yet",
   "Prototype · accounts and sync are previews"). The retina is marked as an illustration, not model output.
3. **One world.** Every colour, glow and reflection comes from the same five-colour sunset, including
   what the 3D chrome reflects.
4. **It rests.** With reduced motion on, everything sits in its finished state and still reads fully.

---

## 2. Colour

### Tokens (`css/style.css`, `:root`)
| Token | Value | Role |
| --- | --- | --- |
| `--ink` | `#0c0814` | Ground. A dark plum, never pure black |
| `--ink-2` | `#140c20` | Alternate section ground (Missions, Route, Side quests) |
| `--ink-3` | `#1d1230` | Deepest raised surface |
| `--line` | `rgba(255,240,230,.12)` | Hairlines, card borders, dividers |
| `--paper` | `#fff4ea` | Text, warm off-white |
| `--muted` | `#c7b7c3` | Secondary text, captions |
| `--pink` | `#ff3e9d` | Primary accent, neon. Active states, route pins, selection |
| `--orange` | `#ff8c42` | Sunset middle. Glows, shadows on hover |
| `--sun` | `#ffcf5a` | Highlight. Emphasis in copy (`em`), stickers, the goal pin |
| `--aqua` | `#2de2d0` | Second accent: "computed" things, eyebrows, focus ring, status dots |

### Gradients
| Token | Value | Use |
| --- | --- | --- |
| `--hot` | `100deg: pink → orange 55% → sun` | Primary buttons, loader number, row hover fill, progress bars |
| `--sunset` | `180deg: #2a0d3d → #7a1c63 → pink → orange → sun` | The profile poster's sky |
| Progress bar | `90deg: pink → orange → sun → aqua` | The 3px page progress at the top |
| Route line | `aqua → pink 60% → sun` | The drawn route |

### How colour is used
- Accents are **light on dark**: text over pink, aqua, sun or `--hot` is always `--ink`.
- Each mission carries its own accent through `--c` (`pink, aqua, orange, sun, pink`). It tints the
  mission number, the status pill, chip hovers, link hovers and the soft glow behind the card via
  `color-mix()`.
- Section grounds are shaped with large, soft `radial-gradient` washes of pink, aqua or orange at
  10–35% alpha. No hard-edged colour blocks except the two marquee bands.
- A fixed SVG film grain at 7% opacity sits over everything and steps through six offsets per second.
- `::selection` is pink with ink text. Focus is a 2px aqua outline, offset 4px.

---

## 3. Type

| Family | File | Role |
| --- | --- | --- |
| **Anton** | `anton.woff2` | Display. Always uppercase. Headings, mission titles, archive names, marquees, the loader number |
| **Space Grotesk** (`Grotesk`, 300–700) | `grotesk.woff2` | Body copy, buttons, card titles in the route |
| **JetBrains Mono** (`Mono`, 100–800) | `mono.woff2` | Labels, eyebrows, nav, chips, statuses, captions, numbers |
| **Permanent Marker** (`Marker`) | `marker.woff2` | Stickers and the poster script only. Never for reading text |

All four are under the SIL Open Font License, self-hosted, `font-display: swap`. Anton and Grotesk are preloaded.

### Scale
| Role | Size | Line height |
| --- | --- | --- |
| Hero name | `clamp(84px, 16.5vw, 290px)`; phones `clamp(76px, 27vw, 150px)` | .8 |
| "Let's talk" | `clamp(96px, 15.5vw, 260px)` | .82 |
| Loader number | `clamp(120px, 26vw, 380px)` | .8 |
| Section `h2` | `clamp(52px, 7.4vw, 124px)` | .9 |
| Mission `h3` | `clamp(44px, 4.6vw, 80px)` | .9 |
| Archive name | `clamp(28px, 3vw, 44px)` | 1 |
| Lead paragraphs | `clamp(19px, 1.6vw, 24px)` | 1.5 |
| Body | 17px (16px under 560px) | 1.55 |
| Mono labels | 11–14px, `letter-spacing .1–.2em`, uppercase | 1 |

### Type treatments
- **Hero name:** "MUKESH" fills with a paper → peach gradient; "KUMAR" is a 2px paper outline.
- **"Let's talk":** "TALK" fills with sun → orange → pink. Each letter lifts and tilts on hover.
- **Eyebrows:** mono, aqua, uppercase, preceded by a 28px rule, numbered `01 · Player profile` to `07 · Contact`.
- **Footer band:** the name repeated in giant 1.5px outlined Anton at 22% opacity.
- Headings marked `data-split` are split into words and letters at runtime; the original text moves to
  `aria-label` so screen readers hear one word, not letters.

---

## 4. Layout and shape

- **Container:** `.wrap` = `min(100% − 2 × gutter, 1400px)`, centred.
- **Gutter:** `--gut: clamp(20px, 4.4vw, 64px)`.
- **Section padding:** `clamp(100px, 12vw, 170px)` top and bottom for most sections.
- **Grids:** two equal columns (`minmax(0,1fr)` × 2) for Profile, Vision and Loadout; missions are
  `1.35fr / 1fr` (screens / words). Everything drops to one column under 1000px.

### Radii
| Thing | Radius |
| --- | --- |
| Buttons, nav, chips, pills | 99px |
| Code chips | 8px |
| Achievement icons | 12px |
| Browser frames, peek image | 14px |
| Achievement cards | 18px |
| Route cards, `--r` | 22px |
| Profile poster | 28px |
| Mission cards | 32px |

### Surfaces
- **Glass:** `rgba(12,8,20,.4–.7)` with `backdrop-filter: blur(6–16px)` for the nav, chips, route cards, poster footer.
- **Card:** a faint paper gradient (`6% → 1.5%`) on ink, 1px `--line` border.
- **Browser frame:** black, 26px title bar `#1b1326` with three dots in pink, sun and aqua, deep drop shadow.

---

## 5. Sections, top to bottom

| # | Section | Ground | What it is |
| --- | --- | --- | --- |
| — | Loader | Ink | `MK / PORTFOLIO · V2 · 2026`, a 0 → 100 count in `--hot`, a bar, and a tip: the cursor is being watched |
| — | Hero | three.js scene | Synthwave road, palms, striped sun, the eye. Kicker chips *Designer → Full-stack → Computer vision*, the name, lede, two buttons, two stickers |
| — | Bands | Pink and aqua | Two crossing marquees, rotated −3.5° and +2.5°, overlapping the hero's bottom edge |
| 01 | Player profile | Ink with pink and aqua washes | A game-poster portrait (sunset, striped sun, palms, "VISION" outline, cut-out photo with pink/aqua RGB split, Marker script "the one who builds"), plus four achievements |
| 02 | Missions | `--ink-2` band | Five projects, each a card with stacked browser frames, number, title, status pill, one paragraph, stack chips, links. A meter shows `01 / 05` |
| 03 | Vision | Ink with a faint aqua grid | Five grade buttons; a procedural retina with scan line, boxed and labelled lesions, two spinning rings |
| 04 | Map | `--ink-2` with contour circles | A vertical route that zigzags left and right; the last stop, ANU Feb 2027, is the gold "goal" |
| 05 | Loadout | Ink | Two short lists (building with, learning) and a draggable sphere of tool tags (pink = building, aqua = learning) |
| 06 | Side quests | `--ink-2` | Seven archive rows: name, one line, stack |
| 07 | Contact | Ink → `#1c0a2a`, pink and orange washes | The chrome sparkle, "LET'S TALK", four actions, footer with a live countdown to Canberra, outlined name band |

---

## 6. Components

- **Nav:** a floating glass pill 16px from the top. ✦ logo in a `--hot` circle (turns 180° on hover),
  mono section links that scramble on hover and highlight for the section in view, and an aqua
  "Open to CV research + ML work" status with a pinging dot. Under 820px it becomes a Menu button that
  opens a full-screen list in Anton, odd links in pink.
- **Buttons:** 54px tall pills, Grotesk 600. `btn-hot` is the `--hot` gradient with a pink glow;
  a paper fill wipes up from below on hover. `btn-ghost` is a blurred outline; an aqua fill wipes up and the text turns ink.
  Both press to 96%.
- **Text links:** a 2px underline grows from the left on hover, the colour turns to the section accent,
  and the arrow nudges up and right.
- **Chips:** mono uppercase pills on glass. The `hot` chip (Computer vision) is pink with a pinging dot.
- **Status pill:** mono, tinted with the mission accent at 14% fill and 40% border, with a dot.
- **Achievements:** a 44px tinted icon tile + title and source. Lift 3px with a gold border on hover.
- **Grade buttons:** pills with a numbered circle; the pressed one turns aqua with an ink number (`aria-pressed`).
- **Archive rows:** a three-column grid. On hover the `--hot` gradient fills up from the bottom, text turns ink,
  the row indents 28px, and a screenshot follows the cursor, tilting with horizontal speed.
- **Stickers:** "↙ yes, it follows your cursor" in Marker, sun-coloured, rotated −6°; an aqua "ANU '27" disc rotated 12° that wobbles.
- **Toast:** "MISSION PASSED!" in sun Anton with an ink stroke and pink offset shadow, "email copied · respect +" beneath. Springs in, leaves after 2.4s.

---

## 7. Cursor

On fine pointers only, a 38px ring with `mix-blend-mode: difference` trails the pointer (0.35s ease).

| State | Look |
| --- | --- |
| Default | 38px paper ring, difference blend |
| Over a link or button | 64px solid paper disc |
| Over `data-cursor` | 96px sun disc with a mono label: `open`, `live`, `hi`, `spin`, `drag` |

`.mag` elements (logo, every button) are magnetic: they lean up to 30% × 40% toward the pointer and
spring back with `elastic.out(1, .4)`.

---

## 8. Motion

### Easing
- CSS: `--ease: cubic-bezier(.2, .8, .2, 1)` for every transition.
- GSAP: `expo.out` for entrances, `back.out` for small pops, `elastic.out` for stickers and magnets,
  `sine.inOut` for idle loops, `none` for anything scrubbed by scroll.
- Smooth scroll: Lenis, `lerp 0.1`, driven by the GSAP ticker. In-page links glide for 1.6s.

### Moments
| Moment | What happens | Timing |
| --- | --- | --- |
| Loader | Counts to 92 in 1.4s, waits for fonts and the hero scene (at least 1.4s), finishes to 100, then the panel wipes up with `clip-path` | ~1.8s; forced off after 5s if a script fails |
| Hero entrance | Name letters rise from 115% with a 10° tilt (0.045s stagger); nav drops in; chips, lede and buttons rise; stickers pop from 0 with elastic | 1.3s, staggered over ~2s |
| Hero scroll | The camera lifts and pulls forward over the road as the hero scrolls away | Scroll-linked |
| Bands | Marquees run in opposite directions and speed up with scroll velocity, then settle | Continuous |
| Headings | Letters roll up from 110% with a 6° tilt as each heading reaches 88% of the viewport | 1.1s, 0.022s stagger |
| Profile | Poster reveals with a `clip-path` wipe; layers move with the pointer at depths 6–34px; the sun breathes; the script floats; achievements slide in from the right | 1.4s reveal |
| Missions (≥1000 × 620) | The section pins and the cards ride sideways with scroll (scrub 0.8). Inside each card the main screenshot drifts ±6% against the ride and the words slide in from 60px. The counter and meter follow | Scroll-linked |
| Missions (smaller) | Cards rise 80px and fade in, once | 1.1s |
| Mission hover | Glow drifts; main frame lifts 4px and its image zooms 3%; mini frames fan out and rotate | 0.6–1s |
| Vision | Rings spin (40s dashed, 9s pink arc, reversed); the eye scales in from 60% with a −30° turn; picking a grade redraws the lesions and a scan sweeps down, boxing and labelling each one | Scan 3.2s, repeats every 6s |
| Route | The gradient line draws with scroll (scrub 0.6); a paper arrow rides its tip; pins light pink (the goal lights gold) as they pass 65% of the viewport; cards rise in | Scroll-linked |
| Loadout | The tag sphere turns slowly, leans toward the pointer, and can be dragged; depth sets each tag's scale and opacity | Continuous |
| Side quests | Rows rise in; hover fill and cursor preview as above | 0.8s |
| Contact | The chrome sparkle spins (drag to fling it, it eases back), tilts toward the pointer, three small sparkles orbit; "LET'S TALK" rolls up | Continuous |
| Copy email | Button reads "Copied", toast springs in with `cubic-bezier(.3, 1.6, .5, 1)` | 2.4s |

---

## 9. The 3D scenes

Both use the trimmed three.js in `assets/vendor/three.js`, ACES filmic tone mapping, a pixel ratio capped at 1.75
(1.5 on small screens), and pause when off screen or when the tab is hidden.

### Hero (`js/hero3d.js`)
- **Sky:** a shader plane fading orange → hot pink → magenta → plum → night, with twinkling stars up high and
  slow fbm clouds crossing the sun.
- **Sun:** a disc shading pink → gold with the classic horizontal stripes, thicker toward the bottom and drifting down,
  plus an additive glow.
- **Road:** a 90 × 100 plane whose sides rise into fbm hills. A neon grid (pink on the road, turning aqua up the hills),
  a dashed gold centre line, and haze into plum at the horizon. It scrolls toward the camera at speed 4.2.
- **Palms:** 16 procedural silhouettes (curved tube trunk, 8–10 fronds) in near-black, recycled as they pass.
- **The eye:** a glossy clear-coated sphere with a hand-painted iris in the site's own palette (sun → orange → pink → aqua → teal)
  and faint pink veins. It looks where the pointer is, wanders on its own after 2.5s idle, blinks every 2.5–6.5s,
  and is circled by an aqua ring and a pink arc that turn slowly. It sits right of the name on wide screens and above it on portrait ones.
- **Fog** in `#3a0d3a` from 14 to 80 units.

### Neon studio (`js/env.js`)
A small room of glowing panels (pink, aqua, orange, white, sun, magenta) baked into a PMREM environment map.
The eye and the chrome reflect it, which is why they read as pink, orange and aqua rather than grey.

### Contact sparkle (`js/star3d.js`)
A four-point sparkle extruded and bevelled, a ring, and three small sparkles, all in iridescent chrome
(metalness 1, roughness .07, iridescence .9). Loaded only when the contact section is within 600px.

### Without WebGL
The hero shows a CSS sunset: a gradient sky, a masked striped sun, and a perspective grid. The contact canvas is removed.

---

## 10. Responsive

| Width | Change |
| --- | --- |
| ≤ 1100px | Nav status hides; achievements stack to one column |
| ≤ 999px | Profile, Vision and Loadout become one column; missions stack vertically instead of riding sideways; the sparkle moves above the contact text |
| ≤ 820px | Nav links become the Menu button; hero lede and buttons stack; the hero shade darkens from the bottom; the route runs down the left edge; archive rows become one column |
| ≤ 560px | Body 16px; only the "Computer vision" chip shows; buttons go full width; scroll hint and eye sticker hide; mini frames hide |

The sideways ride also needs at least 620px of height, so short laptop windows get the stacked version.

---

## 11. Access and fallbacks

- A "Skip to the work" link appears on focus.
- Decorative layers (canvases, stickers, bands, rings, grain) are `aria-hidden`. The retina canvas is `role="img"` with a label;
  the grade description is `aria-live="polite"`.
- Every interactive target is at least 44px tall.
- **Reduced motion:** no loader, no smooth scroll, no entrances, no idle loops, no marquee movement; the 3D scenes render a still
  frame; the route and nav state still update.
- Each script part runs inside its own `try`, so one failure never blanks the page.

---

## 12. Content rules

- No invented clients, quotes, testimonials or numbers. Every figure (84% accuracy, CGPA 8.1, 3rd place) comes from the CV or the repo.
- Status pills say what is true, including "not launched yet" and "prototype".
- The retina demo always carries "A procedural illustration, not patient data and not model output."
- Voice: plain, first person, short. Game words are for labels (Missions, Loadout, Side quests), never to dress up facts.

---

## 13. Files

| Path | What it holds |
| --- | --- |
| `index.html` | All words and structure |
| `css/style.css` | Tokens, layout, components, keyframes, breakpoints, reduced motion |
| `js/main.js` | Lenis, GSAP timelines, loader, split text, ride, route, marquees, cursor, magnets, scramble, poster depth, peek, copy toast, countdown |
| `js/hero3d.js` | The hero scene and the eye |
| `js/env.js` | Neon studio environment map |
| `js/star3d.js` | Contact chrome sparkle |
| `js/retina.js` | Procedural retina, five grades, scan and boxes |
| `js/sphere.js` | CSS 3D tag sphere |
| `js/util.js` | `calm()` (reduced motion) and small helpers |
| `js/sculpture.js` | Unused (a canvas torus knot, not loaded by the page) |
| `assets/vendor/` | three.js, GSAP + ScrollTrigger, Lenis |
| `assets/fonts/` | Anton, Space Grotesk, JetBrains Mono, Permanent Marker |
| `_backup-v1/` | The previous version, untouched |
