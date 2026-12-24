# BABYMONSTER: The Dimension — Phase 1 (Home + shared foundation)

Unofficial fan-made project. Not affiliated with or endorsed by YG Entertainment.

This ZIP has only new and changed files, in their project folder structure.
Your original files are not changed until you follow the steps below.

## Apply the changes (Windows, PowerShell)

1. Stop `npm run dev` if it is running.
2. Back up the project (change the path to yours):

       cd C:\path\to\babymonster-3d
       Copy-Item . ..\babymonster-3d-backup -Recurse -Exclude node_modules

3. Unzip over the project, replacing files (change the ZIP path to yours):

       Expand-Archive -Path "$HOME\Downloads\babymonster-phase1.zip" -DestinationPath . -Force

4. Delete the Vite template files that are no longer used:

       Remove-Item src\App.css, src\index.css, src\assets\hero.png, src\assets\react.svg, src\assets\vite.svg, public\icons.svg

5. Install, check and run (Node 20.19+ or 22.12+; check with `node -v`):

       npm ci
       npm run lint
       npm run build
       npm run dev

Open the address Vite prints (normally http://localhost:5173).
To judge performance, use `npm run build` then `npm run preview`.
The intro plays once per browser tab session; open a new tab to see it again.

## Changed files
- `index.html` — title, description, unofficial-project label
- `package.json`, `package-lock.json` — only change: `react` and `react-dom` pinned to `~19.3.1`
- `public/favicon.svg` — new original icon
- `src/main.tsx`, `src/App.tsx`

## New files
- `README-PHASE1.md`
- `public/licenses/LICENSE-Inter.txt`
- `public/licenses/LICENSE-Sora.txt`
- `src/app/motionStore.ts`
- `src/app/sections.ts`
- `src/app/storage.ts`
- `src/app/useQuality.ts`
- `src/app/useSection.ts`
- `src/assets/fonts/LICENSE-Inter.txt`
- `src/assets/fonts/LICENSE-Sora.txt`
- `src/assets/fonts/inter-latin-400-normal.woff2`
- `src/assets/fonts/inter-latin-500-normal.woff2`
- `src/assets/fonts/sora-latin-400-normal.woff2`
- `src/assets/fonts/sora-latin-600-normal.woff2`
- `src/assets/fonts/sora-latin-800-normal.woff2`
- `src/assets/fonts/wordmark.typeface.json`
- `src/components/Fallback/Fallback.tsx`
- `src/components/Fallback/SceneBoundary.tsx`
- `src/components/Fallback/supportsWebGL.ts`
- `src/components/LoadingScreen/LoadingScreen.tsx`
- `src/components/Navigation/Navigation.tsx`
- `src/hooks/useMouseParallax.ts`
- `src/hooks/useReducedMotion.ts`
- `src/hooks/useScrollAnimation.ts`
- `src/sections/Home/Home.tsx`
- `src/sections/Home/HomeScene.tsx`
- `src/sections/Home/Intro.tsx`
- `src/sections/Home/Wordmark.tsx`
- `src/sections/Placeholder/Placeholder.tsx`
- `src/sections/Placeholder/PlaceholderScene.tsx`
- `src/styles/global.css`
- `src/styles/variables.css`
- `src/three/Atmosphere.tsx`
- `src/three/CameraRig.tsx`
- `src/three/Lighting.tsx`
- `src/three/Particles.tsx`
- `src/three/Stage.tsx`
- `src/three/textures.ts`

## Files to delete (step 4)
`src/App.css`, `src/index.css`, `src/assets/hero.png`, `src/assets/react.svg`,
`src/assets/vite.svg`, `public/icons.svg`

Vite, TypeScript and ESLint configuration are unchanged.

## Fonts
Sora and Inter, SIL Open Font License 1.1, bundled locally. Licence texts are in
`src/assets/fonts/` and `public/licenses/` (the latter ships with the build).
`wordmark.typeface.json` is the Sora 800 letters of "BABYMONSTER" converted for 3D.
It contains no other characters.

## Remaining issues and limits
- **Frame rate not measured.** Testing used Chrome with software rendering, no GPU.
- **Not tested** on a real phone, in Firefox, Safari or Edge, or with a screen reader.
- **Console warning:** `THREE.Clock` is deprecated. It comes from React Three Fiber; harmless.
- **Build warning:** the 3D chunk is about 1 MB (272 kB gzipped). It loads after the page shell.
- **Placeholders:** Members, Discography and Gallery show abstract frames and rings only.
- **No photos, album art, music or real member content** is included.
- **Custom cursor:** deferred, as requested.
- **Reflection** under the wordmark is a faded mirrored copy (wide screens), not a real reflection.
