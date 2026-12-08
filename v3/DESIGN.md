# v3 design reference: Neon Night Drive

The page is one night's drive. It opens at dusk (19:42) and ends at sunrise (05:58) in Contact. A clock
in the HUD keeps time as you scroll. Each section is a "chapter", and the visitor earns Respect stars
for finding the toys.

## 1. Tokens

| Token | Value | Use |
|---|---|---|
| `--ink` / `--ink-2` / `--ink-3` | `#0c0814` / `#140c20` / `#1d1230` | Night grounds, darkest first |
| `--paper` | `#fff4ea` | Text, light buttons |
| `--muted` | `#c7b7c3` | Secondary text |
| `--pink` `--orange` `--sun` | `#ff3e9d` `#ff8c42` `#ffcf5a` | The sunset; `--hot` is a 100° gradient of all three |
| `--aqua` | `#2de2d0` | Machine colour: focus rings, vision mode, retina boxes, "illustrative" labels |
| `--line` | paper at 12% | Hairlines and card borders |
| `--glass` | ink at 55% + blur | Nav, HUD, cues |
| `--ease` | `cubic-bezier(.2,.8,.2,1)` | Every CSS transition |
| `--gut` | `clamp(20px, 4.4vw, 64px)` | Left and right page edge |

Rule: pink, orange and sun mean the human, warm side. Aqua means the model is looking.

## 2. Type

- **Anton**: display, all caps, tight leading (0.86–0.9). Headings split into letters that roll up.
- **Grotesk**: body, 17–19px, line height 1.55.
- **Mono**: labels, chapter numbers, chips, the HUD, 11–13px, letter-spaced 0.12–0.2em.
- **Marker**: only for the hand-written notes ("that's me", "try grade 4", "drag it"). Each note draws
  its arrow on entry.

## 3. Sections

| # | id | Chapter | What moves |
|---|---|---|---|
| 0 | `top` | Dusk | 3D sunset drive. The eye follows the pointer, dilates near it, shrinks with speed, blinks, sleeps when the pointer leaves, double-blinks on click. Headlight trail. |
| 1 | `about` | Player profile | Holo poster (tilt ±8°, foil, depth layers). Stat bars fill. Achievements slide in. |
| 2 | `work` | Missions | Pinned sideways ride (≥1000×620, motion allowed). Title card per mission, counter, parallax, velocity skew, RGB split on hover. Stacks otherwise. |
| 3 | `vision` | The lab | Procedural retina, grades 0–4, scan line, boxes, attention heatmap, 2.5× lens, confidence bars. All labelled illustrative. |
| 4 | `route` | Route | Timeline pins light up, then the Delhi → Canberra great-circle flight is scrubbed by scroll. |
| 5 | `loadout` | Loadout | Draggable tool sphere; picking a tool says where it was used and lights the matching chips. |
| 6 | `archive` | Side quests | Rows fill pink on hover with an image peek following the cursor. |
| 7 | `contact` | Sunrise | Striped sun rises with scroll, chrome sparkle you can fling, copy toast, countdown. |

## 4. Motion system

- **Scroll:** Lenis drives smooth scroll. Its velocity (`motion.v`, px/s) feeds the speed gauge (MPH =
  |v|/28, max 140), the marquee speed, and the missions skew.
- **Ownership:** GSAP owns `transform`. CSS hover and press effects use the separate `translate` and
  `scale` properties, so a CSS transition never smooths a GSAP tween. Keep it that way: a
  `transition: transform` on anything GSAP moves makes it lag or stall partway.
- **Entrances** run once (`once: true`). Durations are 0.7–1.6s; eases are `expo.inOut` for reveals and
  `back.out` for small pops.
- **Springs:** the eyelids and the sparkle spin use frame-rate-independent damping
  (`Math.pow(k, dt)`), so they feel the same at 60 and 120 Hz.
- **Off-screen:** both WebGL scenes stop rendering while off-screen or while the tab is hidden.

## 5. Systems that span the page

- **Night clock:** scroll progress maps 19:42 → 05:58 (24h). The phases are Dusk, Night, Midnight,
  Late night, Before dawn and Sunrise, and the arc dot changes colour with them.
- **Chapter cues:** a glass pill under the nav names the chapter on entry. The last one reads
  "05:58 · Next stop: Canberra."
- **HUD:** clock on the left, gauge on the right. It appears once the hero is 35% scrolled away and
  hides under 820px.
- **Respect meter:** five stars in the nav, one each for watching or poking the eye, picking a retina
  grade, turning on vision mode, throwing the sphere, and copying the email. Stored in
  `localStorage['mk-respect']`.
- **Vision mode (V):** the page turns aqua mono, images get an edge filter, and a detector box labels
  whatever is under the pointer with a score.
- **Radio (R):** Web Audio synthwave at 96 BPM, Am–F–C–G. Off by default. Hover ticks only while it plays.

## 6. Fallbacks

- **Reduced motion:** no loader, no Lenis, no entrances, no ride (the missions stack), no marquee, no
  flicker, no trail. 3D renders a still frame (the sparkle turns only while dragged). Everything rests in
  its finished state.
- **No WebGL:** `html.no-gl`. The CSS sunset stays, the eye sticker hides, the sparkle canvas is removed.
- **Touch:** no custom cursor, magnets, RGB split or archive peek. The poster tilts with a finger drag.
  Nothing needs hover to be read.

## 7. Decisions to revisit

- The stat values (.86 / .84 / .74 / .38) are placeholders, labelled self-rated.
- The ride needs at least 620px of height; shorter laptop windows get the stacked version.
- The images are WebP, encoded by Chrome at q 0.8 (q 0.84 for the cut-out). The originals are in `v2/`.
- No GTA names, logos or the Pricedown font. The mood is borrowed; nothing else is.
