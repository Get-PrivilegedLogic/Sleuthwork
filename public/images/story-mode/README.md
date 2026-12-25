# Story Mode images

These 6 full-size files (2816×1536) are the originals. The site never loads them; it uses the smaller copies described below.

| File | Description |
|------|-------------|
| `rook-pemberton.png` | Detective portrait (Rook Pemberton) |
| `chapter-1-maiden-voyage.png` | Ch.1 — Grand atrium, VIP lounge, golden lights |
| `chapter-2-calm-before-storm.png` | Ch.2 — Pool deck, overturned glass, unsettling |
| `chapter-3-deep-waters.png` | Ch.3 — Engine room, red emergency light, porthole |
| `chapter-4-the-storm.png` | Ch.4 — Storm, rain, lightning, clues on table |
| `chapter-5-final-port.png` | Ch.5 — Observation lounge, dawn, investigation board |

Generated images are saved by Cursor to your project assets folder. Copy them into this directory (e.g. from `assets/` if present, or from Cursor’s generated assets path).

## Copies the site loads

If you replace an original, remake its copies too, or the site keeps showing the old picture. Each copy exists as `.avif` and `.webp`.

| Files | Used by | Shape |
|-------|---------|-------|
| `sized/rook-square-{240,480}` | Story Mode page | Centered square |
| `sized/rook-face-square-{240,480}` | Story cases, beside Rook's name | 620 px square from left 1732, top 28 |
| `sized/chapter-{1-5}-square-{240,480}` | Story Mode page | Centered square |
| `sized/chapter-{1-5}-wide-{720,1344}` | Chapter pages | Centered 16:9 |
| `hero/rook-*` | Home page | See `src/components/StoryHero.tsx` |

The number is the width in pixels. The `sized/` copies were made with `sharp`: AVIF quality 58, WebP quality 78.
