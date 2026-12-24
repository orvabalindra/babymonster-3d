# Phase 3: The Dimension: Sound Archive

Apply on top of Phase 1, the responsive fix, Phase 2 and the photo-fit fix.
Unofficial fan-made project.

## Apply (Windows, PowerShell)
Stop `npm run dev`, then adjust the paths:

    cd C:\path\to\babymonster-3d
    Copy-Item . ..\babymonster-3d-before-phase3 -Recurse -Exclude node_modules
    Expand-Archive -Path "$HOME\Downloads\babymonster-phase3.zip" -DestinationPath . -Force
    npm run lint
    npm run build
    npm run dev

No packages changed and nothing needs deleting. Your member photos are not touched.
Open the Discography section, or `#discography/drip` for one release.

## Adding artwork
Square WebP files in `public/images/discography/`:
`deserve sugar-honey-ice-tea choom we-go-up hot-sauce drip forever babymons7er
stuck-in-the-middle batter-up` (each `.webp`). No code change needed; then press Ctrl+F5.
Only use artwork you are authorised or licensed to use.

## Data
`src/data/discography.ts`, checked 22 December 2026 against
https://www.ygfamily.com/en/artists/babymonster/discography and each release page.
- Title tracks are marked only where the page names one (CHOOM, WE GO UP, CLIK CLAK
  and DRIP, SHEESH). Singles carry no label.
- DESERVE's page embeds no video, so it links the official channel and release page.
- The official pages link no Spotify or Apple Music releases, so none are included.
  To add one, add a field to the release and a link in `ReleaseDetail.tsx`.
- The BATTER UP video is the one on its release page; its YouTube title was not
  checked separately (the other eight were).

## Files
New:
- public/images/discography/README.txt
- src/app/cellStore.ts
- src/data/discography.ts
- src/sections/Discography/Album.tsx
- src/sections/Discography/ArchiveRoom.tsx
- src/sections/Discography/Artwork.tsx
- src/sections/Discography/Discography.tsx
- src/sections/Discography/DiscographyScene.tsx
- src/sections/Discography/ReleaseDetail.tsx
- src/sections/Discography/artworkTexture.ts
- src/sections/Discography/discography.css
- README-PHASE3.md

Modified:
- src/App.tsx
- src/app/sceneSlot.ts
- src/app/sections.ts
- src/sections/Members/MembersScene.tsx
- src/sections/Placeholder/PlaceholderScene.tsx
- src/three/Stage.tsx

## Remaining limits
- Artwork is placeholder art until you add files. A missing file logs a 404 on some hosts.
- Frame rate not measured (testing used software rendering).
- Tested in headless Chromium with emulated phone sizes; no real phone, Safari,
  Firefox or screen reader.
- On phones the archive and release pages scroll.
- The build still warns that the 3D chunk is about 1 MB.
- The Home card still reads "Music Universe" (Home was left unchanged).
- Gallery remains a placeholder.
