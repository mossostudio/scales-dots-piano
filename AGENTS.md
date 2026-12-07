# Scales Dots for Piano

A piano scale practice game for beginner pianists. Thirty-six scales across three
categories — 12 Major, 12 Harmonic Minor, and 12 Melodic Minor — three questions each:
identify the black/white key of every note, pick the illustration that matches the scale,
and choose the correct two-hand fingering. Warm cream (#F5F0E8) Japanese-minimalist design
with a four-colour dot system and category tabs on Home.

Stack: React 19, TypeScript 5.6, Vite 7, Wouter 3.7.1 (patched), Tailwind 4,
framer-motion, Radix Dialog, Vitest. Static frontend only — there is no backend and no
API. Everything the learner does is stored in `localStorage` / `sessionStorage`.

Current release: **v3.2.0, 6 December 2026** (see `client/src/components/scales/version.ts`).

## Commands

```
pnpm install
pnpm dev                 # Vite dev server on :3000
pnpm check               # tsc --noEmit — must be clean before any hand-off
pnpm test                # 134 Vitest regression tests across all 36 scales (EN & 繁中)
pnpm build               # production build
```

Run `pnpm check` and the Vitest suite after any change to the question flow, the
fingering data, or the routes. Both are fast and both have caught real regressions.

## Architecture

```
client/src/
  App.tsx                      builds all 36 routes from SCALE_ROWS
  pages/
    Home.tsx                   the 4×3 scale grid, completion badges, Reset Progress
    ScaleQuestion.tsx          three exported components, one per question type
  components/scales/
    scaleData.ts               ALL scale data: notes, dot coordinates, fingering
                               options, cell rectangles, illustration options
    QuizQuestions.tsx          BlackWhiteQuestion, IllustrationQuestion, FingeringQuestion
    QuizLayout.tsx             nav bar, stepper, AnswerBar, CompletionDialog, SoundToggle
    quizLogic.ts               pure helpers: cycleKey, incorrectNotes, wrongNotesToClear,
                               questionPath, previousPath, shuffleOptions
    scaleMedia.ts              per-scale image paths + SCALE_PITCH for the audio
    scaleMeta.ts               slug list, labels, nextScale
    imageAspect.ts             intrinsic pixel size of all 36 images
    useImageReady.ts           decode-then-fade, preloadImages, aspectStyle
    audio.ts                   Web Audio piano, mute state
    progress.ts                completion list + per-run score
    explanations.ts            12 illustration notes + 12 fingering notes (English)
    scales.css                 all component styles
client/public/media/           36 WebP images, served at /media/*.webp
```

There is no longer one file per scale. `scaleData.ts` holds twelve rows per question,
keyed by slug, and `ScaleQuestion.tsx` picks the row that matches the URL. To change a
scale's notes, coordinates or fingerings, edit that table — not a page.

`App.tsx` builds the routes by mapping `SCALE_ROWS` through `scaleRoutes()`, which
returns a flat array of `<Route>` elements. Keep it flat: `Switch` only inspects its
direct children, so wrapping the routes in a component makes the wrapper match every
URL and silently kills the legacy redirects below it.

### Two traps that will otherwise cost you an hour

1. **The route names are inverted relative to what the learner sees.**
   `/question2` renders the *illustration* and `/question3` renders the *fingering*.
   This dates from a swap the user requested; the UI, the stepper and the routes are
   all consistent, only the numbering looks odd next to the component names. Do not
   "fix" it without an explicit instruction, and do not renumber the steps.

2. **Some illustration file names do not match the scale they show.** For example
   `illus_d_major.webp` is actually the A major score. Every row pairs the correct
   image with the correct scale; the file names are historical. Identify an image by
   where it is referenced, never by its name.

## Data that must not drift

Fingering, right hand then left hand, for all twelve scales:

| Scale | RH | LH |
|---|---|---|
| C, G, D, A, E | 12312345 | 54321321 |
| B | 12312345 | 43214321 |
| F♯ | 23412312 | 43213212 |
| F | 12341234 | 54321321 |
| B♭ | 21231234 | 32143213 |
| E♭ | 31234123 | 32143213 |
| A♭ | 34123123 | 32143213 |
| D♭ | 23123412 | 32143212 |

Each scale's `cells` array in `scaleData.ts` holds 16 percentage rectangles that position
the blank digit cells over the clean fingering sheet: eight for the right hand row, eight
for the left. The coordinates are measured from the image, not guessed — if you replace a
fingering image, you must re-measure them. D major's note dots were originally stored in
pixels and have been converted to percentages; the values are already correct.

Illustration logic (verified against the printed textbook): the dice illustrations show
one pip per black key in that scale; the glasses character has the scale's only two white
keys as its lenses; the F major house, E♭ mushrooms and B♭ ghost follow their own rules.
`explanations.ts` states the reason for each scale and should stay consistent with the art.

## Interaction rules

- **No auto-advance anywhere.** A correct answer shows `Correct!` plus the explanation,
  and the learner presses `Next Question` or `Finish` themselves. Timers were removed
  deliberately after user feedback; do not reintroduce them.
- **Two attempts on multiple choice.** The first miss marks only the chosen card red and
  offers `Try Again`; the second miss reveals the answer in green. Revealing shows the
  explanation and a forward button.
- **Question 1 retry is surgical.** `wrongNotesToClear` returns only the notes that were
  answered incorrectly; notes already marked right keep their state, and notes never
  touched stay as `?`.
- **Question 3 previews live.** Selecting any option immediately fills all 16 cells with
  that option's digits; colours only change after `Check Answer`.
- **Sound is on by default** and is unlocked by the first click. The mute state persists.
- Every route keeps a visible way back: `Back to Home` on Question 1, `Previous Question`
  on Questions 2 and 3, and the brand mark in the nav bar on every page.

## Routes

D major is `/d-major/play`, `/d-major/question2`, `/d-major/question3`. The bare `/play`,
`/question2` and `/question3` are legacy paths that redirect to the D major routes and
must stay. All other scales follow `/<slug>/play`, `/<slug>/question2`, `/<slug>/question3`
where slug is `c-major`, `g-major`, `d-major`, `a-major`, `e-major`, `b-major`,
`fsharp-major`, `f-major`, `bb-major`, `eb-major`, `ab-major`, `db-major`.

## Design constraints the user cares about

- Keep the cream background #F5F0E8 and the four-colour dot language.
- Keep the home page as a 4×3 grid of scale cards with the three-step progress strip.
- Mobile first. The score scrolls horizontally below 600px rather than shrinking; touch
  targets stay at least 44px.
- English UI copy, formal and concise. The user writes in Traditional Chinese and expects
  replies in Traditional Chinese.
- Bump both the version and the date in `version.ts` with every release.

## Assets

All 36 images are WebP in `client/public/media/` and are referenced as `/media/<name>.webp`.
They were originally hosted on Manus storage and have been localised for this repository.
Do not move them back to a remote host, and do not place them in `src/assets` — Vite
serves `public/` directly and the paths in `scaleMedia.ts` assume that.

If a new image is needed, keep it WebP, keep it under roughly 800px on the long edge, and
add its intrinsic size to `imageAspect.ts` so the skeleton reserves the right space.
