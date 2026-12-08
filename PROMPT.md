# Build prompt: Mukesh Kumar's portfolio, "Neon Night Drive"

You are building a complete, award-level personal portfolio website from this brief. Everything you need is
here: the story, the real content, the design system, every section, the motion, the 3D, and how to check
your work. **Do not ask questions.** Where something is not specified, make the decision a senior
creative developer would make, write it down in `DESIGN.md`, and keep going until the site is finished
and verified.

---

## 0. Ground rules

- **Output:** a static site in a new folder named `v3/`. Plain HTML, CSS and JavaScript (ES modules).
  No framework, no build step. It must run with `python3 -m http.server` from inside `v3/`.
- **Libraries allowed:** three.js, GSAP + ScrollTrigger, Lenis. If an `assets/vendor/` folder exists
  next to `v3/`, copy those files into `v3/assets/vendor/`; otherwise download pinned versions into
  `v3/assets/vendor/`. No CDN links at runtime, nothing else.
- **Do not copy code** from any other site in this directory. Build it fresh.
- **Originality:** the mood is 1980s synthwave plus open-world game menus. Do **not** use any real
  game's name, logo, typeface (no Pricedown), characters, map or UI. It must feel original.
- **Honesty:** use only the facts in section 2. No invented clients, testimonials, metrics, employers or
  dates. If a project is unfinished, say so.
- **Finish line:** section 11. The job is not done until every item there passes.

---

## 1. The story

Mukesh Kumar is a designer who became a full-stack developer and is now moving into **computer vision**.
He starts a Master of Machine Learning & Computer Vision at the Australian National University (ANU),
Canberra, in **February 2027**.

The site is a **night drive into a neon sunset that ends at sunrise in Canberra.** It reads like the
menu of an open-world game: a player profile, missions, a vision lab, a map, a loadout, side quests and a
"mission passed" moment when you get in touch.

The through-line is **seeing**. The hero has a 3D eye that watches the visitor. The cursor can turn into
an object detector. The vision section draws and scans a retina. One line says it all, and it is the
hero's lede:

> I design and build software. **Now I'm teaching it to see.**

The **scroll is the time of night**: the page opens at dusk (19:42), passes midnight in the middle, and
the contact section is the sunrise (05:58). A small clock in the corner tells you the time.

---

## 2. Content (use exactly, do not invent more)

### Identity
- Name: **Mukesh Kumar**
- Path: **Designer → Full-stack → Computer vision**
- Next: **Master of Machine Learning & Computer Vision, ANU, from February 2027**
- Availability line: **Open to CV research + ML work**
- Looking for: computer vision research, agentic AI, and remote ML or data engineering work.
- Email: `mkloneyrr67@gmail.com`
- LinkedIn: https://www.linkedin.com/in/mukeshloney67/
- GitHub: https://github.com/mukeshloney67
- Short bio: *I started by drawing interfaces. Then I built the whole thing behind them: front end, API,
  database, sign-in, payments. Next I want software that can look at an image and say something true about it.*

### Achievements
1. **3rd place**, hackathon at IIT Delhi
2. **National Overseas Scholarship**, Government of India
3. **AWS Certified Cloud Practitioner**, Amazon Web Services
4. **B.Tech, Information Technology**, Bhagwan Parshuram Institute of Technology (BPIT), Delhi, full scholarship, CGPA 8.1

### Experience
- **Software Developer Intern, Daapen**: shipped an edtech MVP with WCAG-accessible interfaces.

### Missions (main projects, in this order)
| # | Name | Status (show as a pill) | One paragraph | Stack | Links | Accent |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | **CurryAF** | Backend built and tested · not launched yet | Exam prep for JKSSB aspirants in Jammu & Kashmir: daily question drops, full mocks, mocks built around each student's own mistakes, and a district league. | Next.js, TypeScript, Postgres, Drizzle, Better Auth, Razorpay | Code: https://github.com/mukeshloney67/curryaf | pink |
| 02 | **Retinopathy detection** | Research project · not a diagnostic device | Grades retinal fundus photographs into five severity levels with transfer learning on InceptionV3, two-stage fine-tuning and class weighting. About 84% accuracy. | Python, TensorFlow, Keras, React | Code: https://github.com/mukeshloney67/diabetic_retinopathy_project_ml · plus an in-page link to the Vision section | aqua |
| 03 | **Quizmify** | Complete | Type a topic and get multiple-choice or open-ended questions written by the OpenAI API, with Google sign-in, history and statistics. | Next.js, TypeScript, Prisma, NextAuth, OpenAI API | Code: https://github.com/mukeshloney67/next-quizmify | orange |
| 04 | **Blogosphere** | Live | A serverless publishing platform for writers and readers, with shared validation types published as my own npm packages. | React, Hono, Cloudflare Workers, Prisma, Zod | Live: https://blogsphere-serverless.vercel.app · Code: https://github.com/mukeshloney67/Blogsphere-serverless | sun |
| 05 | **FORM** | Prototype · accounts and sync are previews | A local-first strength training app: plan a week, log each set, and get an explanation of what to aim for next. Your data stays in your browser. | Next.js, React, Local-first | Code: https://github.com/mukeshloney67/form-training-app | pink |

### Side quests (archive, in this order)
| Name | One line | Stack | Link | Preview image |
| --- | --- | --- | --- | --- |
| Gemini mini | A chat interface on the Google Generative AI SDK | React · Vite | https://github.com/mukeshloney67/gemini-mini | gemini.jpg |
| ChatApp | Real-time messaging with accounts | Socket.IO · Express · MongoDB | https://github.com/mukeshloney67/chat-app | chat.jpg |
| Merkabah visa | Dubai visa applications and tracking | React · Node.js | https://github.com/mukeshloney67/visa-app-client | visa.jpg |
| Cara | A responsive e-commerce front end | HTML · CSS · JavaScript | https://cara-ecommerce-apps.netlify.app | cara.jpg |
| Studio portfolio | An earlier dark, product-style portfolio | JavaScript | https://github.com/mukeshloney67/modern-design-highly-interactive-portfolio | studio.jpg |
| Retinopathy, first pass | A web app serving a DenseNet classifier | Flask · Keras | https://github.com/mukeshloney67/Diabetic-Retinopathy-Detection-CNN | none |
| The first portfolio | With an SMTP contact form | PHP · JavaScript | https://github.com/mukeshloney67/Mukesh-Portfolio | none |

### Loadout (skills)
- **Building with:** TypeScript, JavaScript, React, Next.js, Node.js, Express, MongoDB, PostgreSQL, Prisma, Drizzle, Hono, Zod, C++, AWS, Figma
- **Learning:** Python, NumPy, pandas, TensorFlow, Keras, scikit-learn, linear algebra, probability. PyTorch next.

### Retinopathy grades (for the Vision section)
| Grade | Name | Description |
| --- | --- | --- |
| 0 | None | No visible lesions. The job of the model here is to not invent any. |
| 1 | Mild | Microaneurysms only: tiny round bulges in the capillary walls, the earliest sign. |
| 2 | Moderate | More than microaneurysms: dot and blot haemorrhages, hard yellow exudates and cotton wool spots. |
| 3 | Severe | Haemorrhages in all four quadrants, beaded veins and abnormal vessels inside the retina. |
| 4 | Proliferative | New, fragile vessels grow, often at the optic disc, and can bleed into the eye. |

Always show under it: *A procedural illustration, not patient data and not model output.*

### Assets
If an `assets/` folder exists next to `v3/`, copy what you use into `v3/assets/`:
- `img/mukesh-cut.png` 1100×1100, transparent cut-out portrait (hoodie, round glasses, looking up)
- `img/mukesh.jpg` 2000×1225 portrait photo (use for the social share image)
- Screenshots, all 1440×900: `curryaf.jpg`, `curryaf-pricing.jpg`, `curryaf-notes.jpg`, `retinopathy.jpg`,
  `quizmify.jpg`, `blogsphere.jpg`, `form.jpg`, `form-setup.jpg`, `gemini.jpg`, `chat.jpg`, `visa.jpg`, `cara.jpg`, `studio.jpg`
- Fonts: `fonts/anton.woff2`, `grotesk.woff2` (Space Grotesk, variable), `mono.woff2` (JetBrains Mono, variable), `marker.woff2` (Permanent Marker)

If they don't exist, download those four fonts (all SIL Open Font License) and make tasteful placeholder
images with the same file names and sizes, then list them in the README as "replace me".

---

## 3. Design system

### Colour
| Token | Value | Role |
| --- | --- | --- |
| `--ink` | `#0c0814` | Ground: dark plum, never pure black |
| `--ink-2` | `#140c20` | Alternate section ground |
| `--ink-3` | `#1d1230` | Raised surfaces |
| `--line` | `rgba(255,240,230,.12)` | Hairlines and borders |
| `--paper` | `#fff4ea` | Text |
| `--muted` | `#c7b7c3` | Secondary text |
| `--pink` | `#ff3e9d` | Primary neon accent |
| `--orange` | `#ff8c42` | Sunset middle, glows |
| `--sun` | `#ffcf5a` | Highlights, emphasis, stickers |
| `--aqua` | `#2de2d0` | "Computed" things: detection boxes, eyebrows, focus ring |
| `--hot` | `linear-gradient(100deg, pink, orange 55%, sun)` | Primary buttons, fills |
| `--sunset` | `linear-gradient(180deg, #2a0d3d, #7a1c63 30%, pink 58%, orange 80%, sun)` | Skies |

Rules: text on any accent is `--ink`. Section grounds use big soft radial washes of the accents at 10–35%
alpha, never flat blocks. A fixed SVG film grain sits over everything at ~7%. Every project has its own
accent through a `--c` custom property that tints its number, status pill, chips, links and glow via `color-mix()`.
Aqua is reserved for anything a "model" computes: boxes, labels, scan lines, confidence numbers.

### Type
- **Anton**, always uppercase: display. Hero name `clamp(84px, 16.5vw, 290px)/.8`, section titles
  `clamp(52px, 7.4vw, 124px)/.9`, project titles `clamp(44px, 4.6vw, 80px)/.9`.
- **Space Grotesk**: body, 17px/1.55 (16px on phones), leads `clamp(19px, 1.6vw, 24px)`, buttons 600.
- **JetBrains Mono**: labels, eyebrows, nav, chips, numbers, 11–14px, uppercase, letter-spacing .1–.2em.
- **Permanent Marker**: hand-written stickers and annotations only.
- Hero name: "MUKESH" in a paper → peach gradient fill, "KUMAR" as a 2px outline.
- Section eyebrows: numbered `01 · Player profile` … `07 · Contact`, aqua mono, with a 28px rule before them.

### Shape and space
- Container `min(100% - 2*gutter, 1400px)`; gutter `clamp(20px, 4.4vw, 64px)`; section padding `clamp(100px, 12vw, 170px)`.
- Radii: pills 99px, code chips 8px, screenshots 14px, small cards 18px, cards 22px, poster 28px, project cards 32px.
- Screenshots sit in browser frames: black body, a 26px `#1b1326` title bar with three dots in pink, sun and aqua, a deep shadow.
- Glass: `rgba(12,8,20,.4–.7)` + `backdrop-filter: blur(6–16px)`.

### Motion language
- One CSS ease for everything: `cubic-bezier(.2,.8,.2,1)`.
- GSAP: `expo.out` for entrances, `back.out` for small pops, `elastic.out(1,.4–.5)` for stickers and magnets,
  `sine.inOut` for idle loops, `none` for anything scrubbed by scroll.
- Smooth scroll with Lenis (`lerp .1`) driven by the GSAP ticker. In-page links glide (~1.6s).
- Headings split into letters and roll up from 110% with a slight tilt when they reach 88% of the viewport.
  Keep the original text in `aria-label`, hide the letter spans from screen readers.

---

## 4. Page chrome

1. **Loader.** Full-screen ink panel. Top: `MK / PORTFOLIO` and `V3 · 2026` in mono. A huge 0 → 100
   counter in the `--hot` gradient, a thin bar, and one rotating "Tip" line (e.g. *move your cursor around
   the hero. something up there is watching.*; *press V to see the page the way a model does.*). It
   finishes only when fonts and the hero scene are ready (minimum 1.4s), then wipes upward with
   `clip-path`. A 5-second failsafe always removes it.
2. **Nav.** A floating glass pill 16px from the top: a ✦ logo in a `--hot` circle that spins on hover;
   section links in mono that **scramble** through glyphs on hover and highlight for the section in view;
   the aqua "Open to CV research + ML work" status with a pinging dot. Under 820px: a Menu button
   opening a full-screen list in Anton.
3. **Scroll progress:** a 3px bar at the very top, pink → orange → sun → aqua.
4. **Night clock (new):** a small mono readout bottom-left: `19:42 PM · DUSK` mapped from scroll to
   `05:58 AM · SUNRISE`, with a tiny sun/moon glyph that arcs across. Hidden on phones.
5. **Speedometer (new):** bottom-right on desktop, a tiny analogue gauge whose needle follows scroll
   velocity, reading `MPH`. It settles back to idle. Purely decorative, `aria-hidden`.
6. **Cursor.** On fine pointers only: a 38px ring with `mix-blend-mode: difference`; a 64px paper disc
   over links; a 96px sun disc with a mono label (`open`, `live`, `hi`, `spin`, `drag`, `scan`) over
   elements with `data-cursor`. Buttons and the logo are magnetic.
7. **Detection mode (new, press `V` or the "Vision" toggle in the nav):** the cursor becomes an aqua
   bounding box that snaps around whatever element it is over, with a label and a confidence, e.g.
   `button 0.97`, `heading 0.99`, `photo · person 0.94`, `screenshot 0.92`. Confidence comes from a
   simple rule table, not randomness. The whole page gets a subtle Sobel-like edge look (an SVG filter
   or a CSS treatment is fine) and the colour drops toward aqua monochrome. Press `V` or `Esc` to leave.
   It must be keyboard reachable and announced (`aria-pressed`).

---

## 5. Sections, in order

### Hero (100svh)
A full-bleed **three.js** scene, a night drive toward the sunset:
- **Sky**: a shader gradient orange (horizon) → hot pink → magenta → plum → night, twinkling stars up high,
  slow fbm clouds crossing the sun.
- **Sun**: a big disc shading pink → gold, with horizontal stripe cuts that thicken toward the bottom and
  drift downward; an additive glow behind.
- **Road**: a ground plane whose sides rise into fbm hills; an anti-aliased neon grid (`fwidth`), pink on the
  road and aqua up the hills; a dashed gold centre line; haze into plum near the horizon. It scrolls toward
  the camera endlessly.
- **Palms**: ~16 procedural silhouettes (bent tube trunk, 8–10 curved fronds), recycled as they pass.
- **The eye**: a glossy clear-coated sphere with a canvas-painted iris in the site palette
  (sun → orange → pink → aqua → teal) with fibres and faint pink veins, orbited by an aqua ring and a pink
  arc. It **looks at the pointer** (raycast onto a plane), wanders on its own after 2.5s idle, and blinks
  every 2.5–6.5s.
  - **New:** the pupil **dilates** when the pointer is close and contracts when it is far or moving fast.
  - **New:** when the pointer leaves the window, the eye slowly closes and "sleeps"; it snaps open when you return.
  - **New:** clicking the eye triggers a double blink and draws an aqua detection box around the cursor
    for a second: `human · 0.98`.
- **Environment**: bake a tiny "neon studio" (glowing pink, aqua, orange, white, sun and magenta panels)
  into a PMREM environment map so glossy and chrome surfaces reflect the palette instead of grey.
- **Camera**: leans slightly with the pointer; as the hero scrolls away it lifts and pushes forward over the road.
- **New: headlight trail** — on desktop, the pointer leaves a short, fading long-exposure light streak
  (pink core, orange edge) over the hero only. Cheap: a 2D canvas or a ribbon mesh, capped to ~30 points.

Overlay content (left-aligned, bottom of the screen, over a dark gradient shade for legibility):
kicker chips `Designer → Full-stack → Computer vision` (the last one pink with a pinging dot), the name,
the lede plus a mono line *Master of Machine Learning & Computer Vision at ANU, from February 2027.*,
buttons **See the missions** (hot) and **Say hi** (ghost). Two stickers: a Marker note
*"↙ yes, it follows your cursor"* pointing at the eye, and a round aqua *ANU '27* badge that wobbles.
A scroll cue at the bottom.

Entrance after the loader: name letters rise with a 10° tilt (stagger .045s), nav drops in, chips and copy
rise, stickers pop in with elastic.

**Fallback without WebGL**: a CSS sunset (gradient sky, masked striped sun, a perspective CSS grid).

### Marquee bands
Two full-width bands crossing at −3.5° (pink) and +2.5° (aqua), overlapping the hero's bottom edge, in
Anton, ink text: `CREATIVE DEV ✦ COMPUTER VISION ✦ FULL-STACK ✦ UI/UX ✦ DEEP LEARNING ✦ NEXT.JS ✦ TENSORFLOW ✦`
and `TEACHING PIXELS TO TALK ✦ DESIGNER WHO SHIPS ✦ NIGHT SHIFT HOURS ✦ CANBERRA BOUND ✦`. They run in
opposite directions and **speed up with scroll velocity**, then settle.

### 01 · Player profile
Two columns.
- Left: a **game-poster portrait** (4:5, radius 28px) built from layers: sunset sky with a halftone dot
  overlay, a striped sun, two palm silhouettes (inline SVG symbol), the word "VISION" in huge outlined Anton,
  the cut-out photo with a pink/aqua RGB-split edge, the Marker script *"the one who builds"*, and a footer
  strip `PLAYER 1 · MUKESH KUMAR`. Layers **move with the pointer at different depths** (6–34px). The sun
  breathes, the script floats. The poster reveals with a clip-path wipe.
  - **New: holographic card tilt** — the poster tilts in 3D toward the pointer (max ~8°) with a moving
    iridescent sheen across it, like a foil trading card.
- Right: eyebrow, title **Designer. Then builder. Next: vision.**, the bio, then "Achievements unlocked":
  four cards with tinted line icons (pink trophy, aqua globe, orange cloud, sun cap). Cards slide in from
  the right with `back.out`.
  - **New: stat bars** under the bio, like a character sheet, labelled honestly as self-assessment:
    `Design`, `Front end`, `Back end`, `Computer vision (levelling up)`. The bars fill on scroll. Keep them
    clearly labelled "self-rated".

### 02 · Missions
Header row: eyebrow, **Selected work**, and a meter: `01 / 05`, a progress bar in `--hot`, `scroll →`.

Each mission is a card (radius 32px, faint paper gradient, `--line` border, a soft blurred accent glow in
a corner) with two columns: stacked browser-frame screenshots (main + up to two minis overlapping)
on the left, and on the right `Mission 0X`, the title, the status pill, the paragraph, mono stack chips
(fill with the accent on hover), and links with ↗ arrows.

- **Desktop (≥1000px wide and ≥620px tall):** the section **pins** and the cards ride **sideways** with
  scroll (scrub ~.8). Inside each card the main screenshot drifts ±6% against the ride (parallax) and the
  text slides in from 60px. The counter and meter follow.
- **Smaller screens:** cards stack and rise in.
- Hover: glow drifts, main frame lifts and its image zooms 3%, the minis fan out with small rotations.
- **New: "Mission start" title card** — as each card reaches the centre, its title briefly appears as a
  big diagonal banner sliding across (accent colour, ink text, `MISSION 0X · NAME`) and away. Once per
  card per visit, quick (≤ .9s), never blocking.
- **New: RGB-split hover** on the main screenshot: a light chromatic-aberration shift (pink/aqua channels)
  that follows the pointer position, done in a small WebGL pass or with layered CSS. Subtle.
- **New: scroll-velocity skew** on the screenshots (max ~4°), easing back to zero.

### 03 · Vision lab
Two columns over a faint aqua grid.
- Left: eyebrow, **What the model is looking for**, one line (*Pick a grade. The lesions that define it
  appear on a retina drawn live in your browser, and a scan boxes each one.*), five grade buttons
  (pills with a numbered circle; pressed = aqua with ink number, `aria-pressed`), the grade description
  (`aria-live="polite"`), and the disclaimer.
- Right: a **procedural retina on a canvas**: seeded random so it is identical every load; an orange-red
  fundus with a radial gradient and grain, a bright optic disc, a darker macula, branching vessels grown from
  the disc as four main arcades, and per-grade lesions (microaneurysms, haemorrhages, hard exudates, cotton
  wool spots, abnormal vessels, new vessels, a vitreous bleed for grade 4) in plausible counts. A **scan line**
  sweeps down; each lesion it passes gets an aqua box and a mono label (avoid overlapping labels). Two rings
  spin around the eye (dashed aqua 40s, pink arc 9s reversed), and a tag reads `scan · fundus · 512 × 512`.
- **New: magnifier lens** — hovering (or dragging on touch) the retina shows a 2.5× circular loupe with a
  crosshair and the name of the nearest lesion.
- **New: attention heatmap toggle** — a "Show attention" switch overlays a soft heat map (aqua → sun → pink)
  over the lesion clusters, labelled *illustrative, not real model attention*.
- **New: confidence bars** — five small horizontal bars (grades 0–4) that animate to an illustrative
  distribution peaked on the selected grade. Label them *illustrative*.

### 04 · Map: the route so far
- Title **The route so far**. A vertical route line in the middle (dashed track, gradient fill aqua → pink → sun
  with a glow) that **draws itself with scroll**, with a paper arrow riding its tip. Five stops zigzag left and
  right as glass cards; each pin lights pink as the line reaches it; the last is the gold goal.
  1. **Start** — B.Tech, Information Technology. BPIT, full scholarship, CGPA 8.1.
  2. **Skill tree** — UI/UX design, then full-stack. From wireframes and prototypes to React, Node.js and PostgreSQL in production-shaped apps.
  3. **Side job** — Software Developer Intern, Daapen. Shipped an edtech MVP with WCAG-accessible interfaces.
  4. **Loot** — Recognition along the way: 3rd place at an IIT Delhi hackathon, National Overseas Scholarship, AWS Certified Cloud Practitioner.
  5. **Waypoint · Feb 2027** — Australian National University. Master of Machine Learning & Computer Vision: statistical ML, computer vision and deep learning for vision.
- **New: the flight** — after the last stop, a wide stylised map panel (simple SVG outlines of India and
  Australia, no real map tiles) where a great-circle arc **Delhi → Canberra** draws with scroll and a small
  plane icon rides it, with the live countdown under it: `ANU in ~N weeks` (computed from today to
  2027-02-01, Canberra time; after that date: `Now at ANU, Canberra`).
- Phones: the route runs down the left edge.

### 05 · Loadout
Two columns: the two skill lists (with pink/aqua key squares) and a **draggable sphere of tags** in plain
CSS 3D (Fibonacci lattice; depth sets scale, opacity and z-index; slow idle spin; leans toward the pointer;
drag to throw it with inertia). Pink border = building with, aqua = learning.
- **New:** clicking a tag highlights, in the Missions section above, which projects used it (a small
  "used in: CurryAF, Quizmify" tooltip beside the sphere), using the stacks in section 2.

### 06 · Side quests
Title **More from the archive**. Seven full-width rows (name in Anton, the line, the stack in aqua mono).
Hover: the `--hot` gradient fills the row from the bottom, text turns ink, the row indents, and a
**preview screenshot follows the cursor**, tilting with horizontal speed. Rows without an image get no preview.

### 07 · Contact: sunrise
- Ground: the scroll clock reaches dawn here. Use a warmer gradient (ink → plum with pink and orange washes)
  and a **rising sun** half-visible at the bottom edge that climbs as you scroll in.
- A three.js **chrome sparkle** (a four-point star, extruded and bevelled, with a chrome ring and three
  orbiting mini sparkles) in iridescent physical material reflecting the neon studio map. It idles, tilts
  toward the pointer, and can be **dragged to spin** with inertia. Load this scene only when the section is
  within ~600px.
- Huge **LET'S / TALK** ("TALK" in a sun → orange → pink fill); letters lift and tilt on hover. One letter
  has a subtle **neon flicker** every few seconds (not when reduced motion is on).
- Line: *Computer vision research, agentic AI, and remote ML or data engineering work. Inbox is open.*
- Actions: **Email me** (mailto), **Copy address**, **Open LinkedIn**, **Open GitHub**.
- Copying the email shows a centred toast: **MISSION PASSED!** (sun Anton, ink stroke, pink offset shadow)
  and *email copied · respect +*, springing in for 2.4s. If the clipboard fails, show the address in the button.
- Footer: `© 2026 Mukesh Kumar`, the countdown, *Back to top ↑*, then the name repeated in giant outlined
  Anton as a slow marquee.

---

## 6. Extra ideas to include (the playful layer)

These make the site memorable. All are optional to the visitor and none ever blocks content.

1. **Respect meter:** five small ✦ in the nav fill as the visitor does things: watched the eye, tried a
   retina grade, dragged the sphere, turned on detection mode, copied the email. Each fill gives a small
   toast (`Explorer +1`). Saved in `localStorage`. Purely for fun.
2. **Radio (off by default):** a tiny "Radio" button that plays a short generative synthwave loop made with
   the Web Audio API (no audio files), with a station name in mono. Plus very quiet UI ticks on hover while
   the radio is on. Never autoplay.
3. **Hand-drawn annotations:** two or three Marker notes with SVG arrows that **draw themselves** (stroke
   dash) when they enter: e.g. next to the poster *"that's me"*, next to the retina *"try grade 4"*.
4. **Keyboard:** `V` detection mode, `R` radio, `G` goes to the next grade in the Vision lab, `?` shows a
   small shortcut sheet. Ignore keys while typing in a field.
5. **Section chapter cards:** a thin mono line appears top-centre as each section starts, like a chapter
   cue: `22:10 · Chapter 02 · Missions`, using the night clock time.
6. **Ending:** reaching the very bottom fills the progress bar fully, the clock reads `05:58 · SUNRISE`, and
   the sun finishes rising. A tiny line appears: *Next stop: Canberra.*

---

## 7. Accessibility (non-negotiable)

- Semantic landmarks, one `h1`, ordered headings, a "Skip to the work" link that appears on focus.
- All decorative layers (`canvas`, stickers, bands, grain, rings, gauges) are `aria-hidden`. The retina
  canvas is `role="img"` with a label that changes with the grade.
- Every control is a real `button` or `a`, keyboard reachable, with a visible 2px aqua focus ring and a
  target of at least 44×44px.
- Text contrast meets WCAG AA over every background, including over the hero scene (use the shade gradient).
- **`prefers-reduced-motion: reduce`:** no loader, no smooth scroll, no entrances, no marquee movement, no
  flicker, no idle loops, no pinned ride (stack the missions), no headlight trail; 3D scenes render a still
  frame; everything rests in its finished state and reads completely.
- Touch: everything hover-only has a tap or a static equivalent; nothing requires a cursor.

## 8. Performance

- Largest Contentful Paint under 2.5s on a fast laptop connection; no layout shift from fonts or images
  (set `width`/`height`, preload Anton and Grotesk).
- Hold 60fps on a recent laptop. Pause every render loop when its section is off screen or the tab is hidden.
- Cap pixel ratio at 1.75 (1.5 on small screens); fewer terrain segments and no antialias on phones.
- Lazy-load every image below the hero and the contact 3D scene.
- Each feature runs inside its own `try/catch` so one failure never blanks the page.

## 9. Responsive

| Width | Behaviour |
| --- | --- |
| ≥ 1000 × 620 | Full experience, sideways missions ride |
| ≤ 1100 | Nav status hides; achievements one column |
| ≤ 999 | All two-column sections stack; missions stack; sparkle moves above the contact text |
| ≤ 820 | Menu button; hero copy stacks; route on the left edge; archive rows one column; clock and gauge hide |
| ≤ 560 | 16px body; only the "Computer vision" chip; full-width buttons; mini screenshots hide |

Portrait screens: the eye sits above the name instead of to its right.

## 10. Files to deliver

```
v3/
  index.html          all words and structure, with meta, Open Graph and an inline SVG favicon (the ✦ in the --hot gradient)
  css/style.css       tokens, layout, components, keyframes, breakpoints, reduced motion
  js/main.js          Lenis, GSAP, loader, split text, ride, route, marquees, cursor, magnets, scramble, toasts, keyboard
  js/hero3d.js        hero scene and the eye
  js/env.js           neon studio environment map
  js/star3d.js        contact sparkle
  js/retina.js        procedural retina, scan, lens, heatmap, confidence bars
  js/sphere.js        CSS 3D tag sphere
  js/detect.js        detection mode
  js/audio.js         radio
  assets/             vendor, fonts, img
  README.md           how to run, file map, what to replace
  DESIGN.md           the design reference: idea, tokens, type, sections, motion, 3D, responsive, access, rules
```

Keep the code readable: short comments that say *why*, no dead code, no unused files.

## 11. Definition of done (check each one yourself)

1. Serve `v3/` locally and open it in a real browser. **No console errors** on load, while scrolling to the
   bottom, or after using every interaction.
2. Screenshot and inspect at **1440×900, 1024×768, 768×1024 and 390×844**. Nothing overflows horizontally,
   nothing overlaps unintentionally, every text is legible.
3. Turn on **reduced motion** and reload: the page is complete and still.
4. Disable WebGL (or force the fallback): the hero shows the CSS sunset and the page works.
5. Tab through the whole page with the keyboard: every control is reachable and visibly focused; `V`, `G`,
   `?`, `Esc` work.
6. Every link in section 2 is present and correct. Every fact matches section 2 word for word in meaning;
   nothing invented.
7. The eye follows the pointer, blinks, dilates, sleeps and wakes; the missions ride sideways on desktop;
   the route and flight draw with scroll; the night clock goes from 19:42 to 05:58; copying the email shows
   "MISSION PASSED!".
8. Lighthouse (desktop): Accessibility ≥ 95, Best Practices ≥ 95, Performance ≥ 85.
9. `DESIGN.md` and `README.md` are written and match what you built.

When everything passes, give a short summary: what you built, any decision you made that this brief did
not specify, and anything you could not verify.
