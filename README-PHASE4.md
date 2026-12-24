# Phase 4: The Dimension: Visual Archive

Apply on top of Phases 1 to 3 (with the responsive and photo-fit fixes).
Unofficial fan-made project.

## Apply (Windows, PowerShell)
Stop `npm run dev`, then adjust the paths:

    cd C:\path\to\babymonster-3d
    Copy-Item . ..\babymonster-3d-before-phase4 -Recurse -Exclude node_modules
    Expand-Archive -Path "$HOME\Downloads\babymonster-phase4.zip" -DestinationPath . -Force
    npm run lint
    npm run build
    npm run dev

No packages changed. Your member photos and album artwork are not touched.
Open Gallery, or `#gallery/concept-01` for one photo.

## Adding photographs
WebP files under `public/images/gallery/`:

    concept\concept-01.webp ... concept-04.webp
    performance\performance-01.webp ... performance-04.webp
    behind-the-scenes\behind-the-scenes-01.webp ... -04.webp
    editorial\editorial-01.webp ... editorial-04.webp

Any shape is shown whole. About 1600 px on the long side, under 400 KB. Then press Ctrl+F5.
Only use photographs you are authorised or licensed to use.

## Titles, credits and more photos
Edit `src/data/gallery.ts`. Each photo has `title`, `category`, `src`, and optional
`description` and `credit`. Add only information you have verified. A category with no
photos loses its filter button. Halls hold 8 photos; more photos make more halls.

## Optional cleanup
The old "coming later" page is no longer used. Deleting it is safe but not required:

    Remove-Item -Recurse src\sections\Placeholder

## Files
New:
- public/images/gallery/README.txt
- public/images/gallery/behind-the-scenes/README.txt
- public/images/gallery/concept/README.txt
- public/images/gallery/editorial/README.txt
- public/images/gallery/performance/README.txt
- src/app/gallerySlots.ts
- src/data/gallery.ts
- src/sections/Gallery/Frame.tsx
- src/sections/Gallery/Gallery.tsx
- src/sections/Gallery/GalleryScene.tsx
- src/sections/Gallery/Museum.tsx
- src/sections/Gallery/Picture.tsx
- src/sections/Gallery/Viewer.tsx
- src/sections/Gallery/gallery.css
- src/sections/Gallery/photoTexture.ts
- README-PHASE4.md

Modified:
- src/App.tsx
- src/app/sceneSlot.ts
- src/app/sections.ts
- src/sections/Discography/discography.css
- src/three/Stage.tsx

## Remaining limits
- All photographs are placeholders until you add files. A missing file logs a 404 on some hosts.
- Frame rate not measured (testing used software rendering).
- Tested in headless Chromium with emulated phone sizes and touch; no real phone,
  Safari, Firefox or screen reader.
- A very large source file still has to be decoded once before it is scaled down.
- The build still warns that the 3D chunk is about 1 MB.
- The Home cards keep their earlier wording.
