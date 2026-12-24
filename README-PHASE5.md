# Phase 5 — Final Integration

Unofficial fan-made project. Only new and modified files are in this ZIP.

## Apply
1. Back up your project folder.
2. Extract the ZIP over the project root and replace files when asked.
3. Delete the unused folder `src/sections/Placeholder/` (a ZIP cannot delete files).
   Leaving it in place does not break lint or build.
4. Run `npm run lint`, `npm run build`, then `npm run dev`.

`package.json` and `package-lock.json` are unchanged. Your images are not included or touched.

## Changes
**Navigation and transitions**
- Section flight 2.0 s → 1.5 s, detail view 1.7 s → 1.4 s, defined once in `three/camera.ts`.
- Sections fade in during the flight (off with reduced motion).
- Clicking the current section in the navigation returns to its top.
- With reduced motion or "Pause motion", the previous 3D scene is now released at once.

**Loading and errors**
- A neutral surface replaces the "coming soon" art while an image loads; placeholders now mean the file is missing.
- After the intro, a slow 3D load shows a small notice instead of covering the page.
- New page error boundary with a reload button.
- The footer says when 3D is unavailable.

**Layout**
- Without WebGL, large covers and gallery frames no longer clip or overflow.
- Discography: lighter scrim so the lower covers keep their colour; two background albums moved away from the brand name.

**Performance**
- The ten albums share one set of geometry.
- Desktop portrait and cover textures 768 → 640 px.
- Pixel density is capped on very large screens.
- Removed the unused placeholder section and its CSS.

## Checks (automated, headless Chromium with software WebGL)
| Check | Result |
| --- | --- |
| `npm run lint` | pass |
| `npm run build` | pass, with a warning: the 3D chunk is 1,030 kB (280 kB gzip) |
| Members: 3D click, touch, keyboard, Escape, Back/Forward, deep link | pass |
| Discography: 10 releases, tracklists, filters, sorting, Back, deep link | pass |
| Gallery: 16 entries, filters, previous/next, keys, swipe, deep link | pass |
| 7 routes at 360, 375, 390, 430, 768, 1024, 1280, 1440 and 844×390 landscape | no horizontal scroll, text overlap or small targets flagged |
| Same matrix without WebGL | pass after the gallery fix |
| One canvas; texture and buffer counts stable over repeated and rapid switching | pass |
| Paused motion | 0 draw calls per frame when idle |
| 3D chunk slow or blocked, lost WebGL context, forced render error | page stays usable |

## Not tested
No manual testing on real hardware. Frame rate, real phones, Safari, Firefox, screen readers
and whether the external links are still reachable remain to be checked.

## Before publishing
- Make sure you have permission to publish the member photos and cover art.
- `public/images/members/rora.webp` has a small mark in the bottom-right corner that looks like an AI-edit watermark.
- The gallery has no photos yet.
- After a lost WebGL context the flat version stays until the page is reloaded.
