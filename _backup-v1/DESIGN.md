# Design reference

## The idea
A designer who became a full-stack developer and is moving into computer vision.
So the portfolio is something a vision model is looking at. Every signature motion is a
real image operation, not decoration.

## Tokens
| Token | Value | Use |
| --- | --- | --- |
| Ink | `#0c0d0c` | Dark ground |
| Paper | `#e9e7df` | Light ground and text on ink |
| Signal | `#ff5a1f` | Means "computed". Whole ground only on the last screen |

Type: Bricolage Grotesque (variable weight 200–800, width 75–100) for everything;
JetBrains Mono only for numbers, code and stack tags. Both are under the SIL Open Font License.

## Rhythm
Photo (dark) → statement (paper) → work (ink) → retina (black) → route (paper) → archive (ink) → contact (signal).

## Motion
| Moment | What happens | Input |
| --- | --- | --- |
| Convolution cursor | 3×3 kernel on the portrait, with a live readout | Pointer, touch, keys 1–5 |
| Entrance | Noise → feature map → pooled blocks → photo | Load, 2.6 s |
| Reading focus | Words sharpen as you reach them | Scroll |
| Decoding screens | The same decode, one per screenshot | Scroll, hover |
| Retina | Seeded vessels, lesions per grade, scan and boxes | Buttons |
| Route | The path is drawn by scrolling | Scroll |
| Archive peek | Preview decodes beside the cursor | Hover |
| Leaning type | Letter weight follows cursor distance | Pointer |
| Show the working | Design notes and live source per section | X |

## Rules
- No invented clients, quotes or figures.
- Under reduced motion everything rests in its finished state.
- Without WebGL the portrait and screenshots show as plain images.
- One hidden WebGL canvas serves all screenshots; the hero has its own.
- Awwwards weighs design 40%, usability 30%, creativity 20%, content 10%
  (https://www.awwwards.com/about-evaluation/), so the work and contact are never locked behind an effect.
