# Responsive layout fix (apply on top of Phase 1)

## Root cause
The HTML reflowed correctly, but the 3D scenes used fixed world-unit layouts with
only a rough scale factor (never below 0.42). On portrait phones the content was
wider than the camera's view, so frames, rings and the portal were cut off, and on
some screens sat behind the text. Sideways camera parallax was also not reduced on
narrow screens, which could push content further out after a touch.

## Fix
On constrained screens CSS reserves an empty `.scene-slot` in the space left by the
navigation and text. The 3D scene measures it and fits itself inside, choosing a
row or stacked arrangement. Wide desktop layouts show no slot and are unchanged.

## Apply (Windows, PowerShell)
Apply Phase 1 first. Stop `npm run dev`, then:

    cd C:\path\to\babymonster-3d
    Copy-Item . ..\babymonster-3d-phase1-backup -Recurse -Exclude node_modules
    Expand-Archive -Path "$HOME\Downloads\babymonster-responsive-fix.zip" -DestinationPath . -Force
    npm run lint
    npm run build
    npm run dev

No dependencies changed, so `npm ci` is not needed. No files need deleting.

To test on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the
"Network" address Vite prints.

## Files
Modified:
- `src/hooks/useMouseParallax.ts`
- `src/sections/Home/Home.tsx`
- `src/sections/Home/HomeScene.tsx`
- `src/sections/Home/Wordmark.tsx`
- `src/sections/Placeholder/Placeholder.tsx`
- `src/sections/Placeholder/PlaceholderScene.tsx`
- `src/styles/global.css`
- `src/three/CameraRig.tsx`
- `src/three/Stage.tsx`

New:
- `README-RESPONSIVE.md`
- `src/app/sceneSlot.ts`
- `src/three/camera.ts`
- `src/three/fit.ts`

## Remaining limits
- Tested in Chrome with emulated screen sizes and touch, not on a real phone or in Safari/Firefox.
- Members, Discography and Gallery are still placeholders: there are no profiles,
  album images or image viewer yet. Each later phase needs its own responsive check.
- Short landscape screens (e.g. 844x390) scroll on Home; content passes under the
  navigation, which now has a backdrop.
