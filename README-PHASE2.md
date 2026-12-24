# Phase 2: Members

Apply on top of Phase 1 **and** the responsive fix. Unofficial fan-made project.

## Apply (Windows, PowerShell)
Stop `npm run dev`, then adjust the paths:

    cd C:\path\to\babymonster-3d
    Copy-Item . ..\babymonster-3d-before-phase2 -Recurse -Exclude node_modules
    Expand-Archive -Path "$HOME\Downloads\babymonster-phase2.zip" -DestinationPath . -Force
    npm run lint
    npm run build
    npm run dev

No packages changed (no `npm ci` needed) and no files need deleting.
Then open the Members section, or `#members/ruka` for a profile directly.

## Adding photos
Copy authorised photos into `public/images/members/`:
`ruka.webp pharita.webp asa.webp ahyeon.webp rami.webp rora.webp chiquita.webp`

3:4, about 1200 x 1600, under 300 KB works best. Other shapes are shown whole, not
cropped or stretched. No code change is needed; reload the page (rebuild for production).
Use real `.webp` files; renaming a JPG extension is not a conversion.

## Editing member information
Everything is in `src/data/members.ts`. Source checked 22 December 2026:
https://www.ygfamily.com/en/artists/babymonster/profile
It lists stage names, birth dates and the debut date only, so full names, positions
and biographies are intentionally empty. RAMI's note cites the May 2025 announcement
as reported by Soompi; check for newer official news before publishing.

## Files
New:
- public/images/members/README.txt
- src/app/hoverStore.ts
- src/data/members.ts
- src/sections/Members/DetailRoom.tsx
- src/sections/Members/MemberDetail.tsx
- src/sections/Members/MemberPanel.tsx
- src/sections/Members/Members.tsx
- src/sections/Members/MembersScene.tsx
- src/sections/Members/Portrait.tsx
- src/sections/Members/layout.ts
- src/sections/Members/members.css
- src/sections/Members/portraitTexture.ts
- README-PHASE2.md

Modified:
- src/App.tsx
- src/app/motionStore.ts
- src/app/sceneSlot.ts
- src/app/useSection.ts
- src/sections/Placeholder/PlaceholderScene.tsx
- src/styles/global.css
- src/three/CameraRig.tsx
- src/three/Stage.tsx

## Remaining limits
- Photos are placeholders until you add files. A missing file logs a 404 on some hosts.
- Frame rate not measured (testing used software rendering).
- Tested in headless Chromium with emulated phone sizes; no real phone, Safari, Firefox or screen reader.
- Phone profiles scroll: portrait first, then details.
- The build still warns that the 3D chunk is about 1 MB.
- Discography and Gallery remain placeholders.
