# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Sleuthwork serves four audiences. None has been ranked above the others.

- **Daily-ritual players:** one case a day, often on a phone in a short break, for the streak and the share.
- **Logic-grid enthusiasts:** experienced puzzlers in longer sessions who want hard, fair deduction and larger grids.
- **Mystery and story fans:** here for characters and narrative, mostly in Story Mode.
- **The maker's own circle:** friends, family and the maker; the project is also personal.

The shared job: read a case, mark what the clues prove on a logic grid, and name the culprit, weapon and location (plus motive, where a case has one).

## Product Purpose

Sleuthwork is a murder mystery logic puzzle game, live at https://sleuthwork.app. Players solve cases by deduction, either one at a time (daily and archive) or as a continuing story (Story Mode).

No success metric has been set.

## Positioning

A serialized mystery told through logic puzzles: facts proven in one case carry forward into the next. The first campaign, "Murder on the Utopia", is planned as five chapters building to a single mastermind.

Today, carried facts appear only within a chapter. Continuity between chapters is written into the story plan but not yet playable, because only Chapter 1 has content.

## Operating Context

- **Daily** (`/daily`, `/daily/:date`): one generated case per date. Difficulty follows a five-day cycle with 3, 4 or 5 items per category. Past dates can be replayed but do not count toward the streak.
- **Archive** (`/puzzles`, `/puzzle/:id`): 14 handwritten classic cases, plus past dailies.
- **Story Mode** (`/story`, `/story/:chapterId/:puzzleIndex`): linear chapters. Solved cases can be revisited; later ones stay locked until reached.
- **Solving loop:** backstory, profile cards, clues and statements, then grid marking, then an accusation. A wrong accusation unlocks hints, except on easy Story Mode cases, which have none.
- **Return loop:** solve timer, best times, daily streak, detective rank, and copyable daily results.

## Capabilities and Constraints

- React, TypeScript, Vite and Tailwind single-page app, hosted as static files on AWS S3 and CloudFront. A push to `main` deploys to production.
- There are no accounts and no backend. Progress lives in the browser's localStorage, so it does not follow a player between devices, and renaming storage keys would lose existing progress.
- Difficulty levels: easy, medium, hard, ludicrous.
- Grid cells have three states: empty, check, cross. The grid shows one category pair at a time.
- Light and dark themes both exist; the first visit follows the system setting.
- Giving up shows the answer but never counts as a solve. On today's Daily Case it ends the streak, unless that day's case was already solved. In Story Mode the next case still opens.

**Story content status:** Chapter 1 has six complete cases. Chapters 2 to 5 each hold one placeholder that shows "Coming soon".

**Spoilers:** `docs/CHAPTER_BOOK_DESIGN.md` names the campaign's mastermind, so it is kept out of the public repository. Never reveal it in marketing, previews, metadata or early-chapter UI.

**Undecided:**
- Whether Story Mode will carry ads. The story design doc plans slots; this is not confirmed.
- Whether the current Story Mode artwork is final.
- Which audience wins when their needs conflict.

## Brand Commitments

- **Two detectives, both kept, each with their own territory:**
  - **Marlowe Finch** hosts daily and archive cases. A former mathematician who works by "controlled chaos", drinks chamomile tea, and keeps a raven named Evidence.
  - **Rook Pemberton** stars in Story Mode. An eccentric genius, supposedly on holiday, who talks too fast and notices what nobody else does.
- **Name in use:** Sleuthwork. Tagline in use: "Daily mysteries. Pure deduction."
- **Story voice, per the design doc:** brief but detailed, and charismatic.

## Evidence on Hand

- Classic cases: `src/data/puzzles/`
- Story content: `src/data/chapters/` (Chapter 1 is the only complete sample)
- Story plan, characters and arc: `docs/CHAPTER_BOOK_DESIGN.md` (local only, not in the public repository)
- Story Mode review: `docs/STORY_MODE_REVIEW.md` (partly outdated; several items are already fixed)
- Artwork: Rook's portrait and five chapter illustrations in `public/images/story-mode/`. Marlowe Finch has no portrait.
- Link-preview image: `public/og-image.jpg`, made from the Rook hero artwork.

There are no testimonials, press, player counts or ratings. Do not invent any.

## Product Principles

1. **The story accumulates.** What a player proves should matter later; make carried facts and continuity visible.
2. **Deduction decides.** The evidence given must be enough to reach the answer without guessing.
3. **Serve the short visit and the long session.** A daily player on a phone and an enthusiast on a large grid are both core.
4. **Each detective owns their world.** Always make clear whose case the player is on.
5. **Protect the mystery.** Never spoil a solution, a later chapter or the mastermind.
