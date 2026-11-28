# HOME AGAIN: handoff

A cozy, nostalgic life-sim prototype for the **Rekindle** challenge: rebuild the homes you grew up in, keep memories inside the objects in them, and visit other people's homes. React 19 + Vite 8 + TypeScript. Everything runs in the browser, and saves go to localStorage. There's no backend.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```

Typecheck only: `npx tsc --noEmit -p .`

---

## Design source #2: the team's Figma (latest)
https://www.figma.com/proto/j2GNvOqtyjDBxuaOyzvVXC/Home-Again-UI (frames 4-33 … 4-42: title, character, home, object card, build, journal, radio, map, visit, life). The current UI follows it:
- **Font:** Bree Serif, the closest free match to the team's Animal Crossing–style sample (`index.html`, `--display`/`--ui` in `globals.css`).
- **Title:** the whole crayon drawing with white space around it, links above, a "knock knock!" tag. The sun sprite had a cloud fragment, now removed.
- **Home:** room name and place/time top-left, Wardrobe and Build mode top-right, key hints bottom-left, ice cream note bottom-right, slim text+icon nav (Home, Build, Journal, Radio, Map, Life). Clicking an object opens a centred card with a picture, the latest memory as a quote, and full-width actions.
- **Window follows the weather:** `public/art/room/window-<weather>.png` (sky recoloured from the team's night window), plus `windowFor()`. Light beams show only in sun/sunset/night.
- **New isometric pieces**, drawn by `tools/draw_iso.py` in the room's 30° style: door (goes outside), wardrobe (opens the wardrobe), radio (opens the radio), nightstand, bookshelf, rug, floor lamp. They're SVGs whose lilac accents are recoloured at runtime (`accentSvg` in `src/game/paint.ts`). Older saves get the door/wardrobe/radio/rug added once.
- **Colouring line art:** build mode → select a drawing → "Colour it in" opens a colouring page with a paint bucket (`bucketFill` in `src/game/paint.ts`: closes small gaps, stops at lines and at the white sticker rim). The result is stored as `item.paint` (PNG data URL).
- **Build:** room on the left, "Add the team's drawings" sidebar on the right, a toolbar under the selected item, Save & go home.
- **Journal and Radio** are full pages (`.page-overlay`). **Map** is `src/features/MapPage.tsx`, a hand-drawn region map with friend cards (the old `WorldMap.tsx` is unused). **Visit**: greeting with inline choices top-left, home info + guestbook panel on the right.
- **Clothes:** the chest contour lines were erased from the sweater sketch, and outfit fills now reach the outline so the body sketch doesn't show through.

## Where things stand

The team's design document is [`docs/Rekindle.pdf`](docs/Rekindle.pdf). **It is the source of truth for the look.** Its direction, summarised:
- The title screen is their crayon "home again!" drawing. Clouds can move, and the game starts by *doing something*, not by pressing a button.
- The font should look like their sample (an Animal Crossing–style rounded serif). We use **Coustard** from Google Fonts.
- One **isometric sample room** (their drawing), full screen, no background. It should be "workable for our specific example", not a full app.
- The UI should match the hand-drawn art: polished, **less round boxes, less clutter**, "not AI-generated slop", homey and nostalgic.
- Characters should look like their sketches, coloured in, with customisable hair, clothes and eye colour.
- Their drawn items should become real things you can put in the room. Posters should allow image upload.

All of that is implemented (details below). The latest state builds cleanly and every main flow was clicked through in a browser.

### What the player can do
| Area | What happens | Main files |
|---|---|---|
| Title | Crayon drawing fills the screen. The sun turns, clouds drift and birds flap. Clicking the door (or pressing Enter) knocks, lights the windows, opens the door and zooms inside. Small crayon links: "draw a new home", "peek at the neighbourhood". | `src/features/Welcome.tsx` |
| Onboarding | 4 steps: the sample bedroom, home name and fictional region, your character, life chapter. | `src/features/Onboarding.tsx` (`AvatarEditor` is reused by the wardrobe) |
| Home | Isometric sample room. Arrow keys/WASD or click the floor to walk, **E** near a glowing object to use it. The object card offers actions like sleep (day/night), look outside / go outside, read memory books, diary, water plant, music, hug a plush, put a picture on a poster (upload), wardrobe, and "keep a memory here". ✦ sparkles show objects with memories. Press **I** (or wait 45 s) and the ice cream truck arrives. | `src/features/IsoHome.tsx`, `src/game/IsoRoom.tsx` |
| Build | Drag items; add any of the team's drawn items (6 tabs); size slider; flip; "colour it in" tints for line art; front/back; remove; undo/redo (Cmd-Z); reset to sample room; save. | `src/features/IsoBuild.tsx` |
| Journal | Scrapbook of memories (photo / diary / voice / event / object / milestone). Private by default; can be attached to room objects. | `src/features/Journal.tsx` |
| Radio | Synthesised stations: My Memories, Diary FM (text-to-speech), Home Sounds, My Mixtape, Community. Voice recording. | `src/features/Radio.tsx`, `src/audio/*` |
| World map | 4 fictional regions (inspired by HK, Shanghai, Canada, rural Japan) with pins for 5 sample friends. | `src/features/WorldMap.tsx` |
| Visiting | Each friend's home is an isometric room built from the team's items, with the owner standing in it, a greeting dialogue with choices, reactions, guestbook, their radio station, and shared memories inside objects. | `src/features/Visit.tsx`, `COMMUNITY_ISO` in `src/data/iso.ts`, `src/data/community.ts` |
| Street | Side-scrolling neighbourhood with neighbours who talk (dialogue at the top of the screen). Ice cream truck: walk to it, press E, pick a flavour, you and Kai **eat** the cones bite by bite, then save the moment to the journal. | `src/features/Neighbourhood.tsx` |
| Life | Life chapters (avatar changes), move to a new home, seal or revisit Time Capsules, profile, settings, demo controls (send the truck, start over). | `src/features/Life.tsx` |

### Art pipeline (important)
The team's art was cut out of the PDF with small Swift tools. This Mac has no Pillow and no poppler, so the tools use built-in PDFKit/CoreGraphics. They're in `tools/`:
- `extract.swift`: pulls every embedded image out of the PDF at full resolution.
- `imgtool.swift`: `stats`, `crop`, `trim`, `unwhite`, `rectcut`/`polycut` (cut one item off a sheet, close gaps in the lines, make the outside transparent while keeping white inside), `line` / `sil` / `seed` / `polymask` (turn a sketch into a line layer plus fill masks), `grid` (coordinate grid overlay for finding positions), `montage`, `scale`, `jpeg`, `fillwhite`.
- `pdf-pages.swift`: renders each PDF page to PNG and prints its text.

Compile with `swiftc -O tools/imgtool.swift -o /tmp/imgtool`, then run e.g. `/tmp/imgtool trim in.png out.png 4 white`.

Output lives in `public/art/`:
- `crayon/`: the title drawing (`base.jpg` with the sun, clouds and birds erased) plus each moving piece. Pieces use `mix-blend-mode: multiply`, so their white disappears.
- `room/`: the 12 layers of the sample room. **They share one 2048×2048 canvas.** Positions in `src/data/iso.ts` come from each layer's bounding box (`box()` helper), so the room matches the drawing exactly.
- `items/`: 63 drawn items as transparent stickers, with interiors kept white so they can be tinted.
- `chars/`: character parts. Each part is a `*-line.png` (strokes) plus fill masks (`*-fill`, `*-front` for hair over the face, `*-sclera`, `*-iris`, outfit `*-top`/`*-bottom`).

### Key code concepts
- **Room coordinates** (`src/data/iso.ts`): items are `{ x, y, w }` in % of the room box (x = centre, y = feet/bottom, w = width). Depth = `z ?? y`; wall items sit behind. `FLOOR` is the walkable diamond. `ISO_DEFS` is the catalogue: name, PNG, default width, `layer` (wall/floor/surface), category, `act` (what E does), `tint` (can be coloured), and `flat` (front-view wall art, skewed ±27° to sit on the wall).
- **Tinting**: a coloured div masked by the item's PNG, using `mix-blend-mode: multiply`, so the black lines stay black and the white fill takes the colour (`IsoSprite` in `IsoRoom.tsx`).
- **Characters** (`src/art/AvatarArt.tsx`): layered PNGs tinted with CSS `mask-image`. Placement numbers are in `HAIR` and `OUTFIT` (in the base sketch's ~588×1084 px space). `resolveAvatar()` maps old saves to the new fields (`body`, `cut`, `style`, `eyes`, `top`, `bottom`).
- **State**: `src/state/store.ts` is a small custom store (`useGame`, `useUI`, `go(screen)`, `openOverlay`, `toast`). It persists to localStorage key `home-again/save/v1`. Actions are in `src/state/actions.ts`. A home without `iso` gets `sampleRoom()` the first time it's shown.
- **Styling**: `src/styles/globals.css`. The **last big block ("REKINDLE RESTYLE")** overrides the earlier bubbly theme: inked 2px brown outlines with a slight wobble (`::after` + SVG `#sketch` filter from `src/art/kit.tsx`), small corners, flat offset shadows, peach/lilac palette tokens on `:root`. Put new UI in this style.
- **Dialogue** (`src/components/Dialogue.tsx`): `DialogueBox` (typewriter, name tag, choices with keyboard support, `placement="top"`), `TabStrip`, `ButtonHints`, `ClockHUD`. `src/components/Icon.tsx` maps emoji keys to Lucide icons for buttons.
- **Audio**: everything is synthesised with the Web Audio API (no audio files). Spoken radio uses browser text-to-speech.
- **Accessibility**: dialogs trap focus and close with Escape (the drawing editor doesn't, to protect unsaved work); reduced motion is respected; inputs are labelled.

### Legacy code still in the tree
Still used, or kept for later:
- `src/game/Room.tsx`: the old 2.5D front-view room. The Time Capsule viewer still uses it, as do template previews.
- `src/features/HomeScreen.tsx`: no longer routed, but it exports `triggerIceCream`, `AMBIENT_FOR`, `ObjectCard`.
- `src/features/Build.tsx`: old build mode, no longer routed.
- `src/data/furniture.ts`, `src/art/FurnitureArt.tsx`: old SVG furniture.
- `src/art/overrides.ts`: old drop-in art system (superseded by `public/art`).

### Known gaps and ideas for next steps
- One sample room for every home. The old templates still exist but aren't shown.
- No collision: you can walk through furniture. Items can be placed anywhere.
- Most team items are drawn front-on, so they read as stickers in the isometric room.
- Front-facing team drawings (plushies, tech, toys) still read as stickers in the isometric room. The big furniture now has isometric versions; more could be redrawn with `tools/draw_iso.py`.
- The street (`Neighbourhood.tsx`) and the character creator still use the earlier layout, restyled by CSS only.
- Dropped assets: the basketball and frisbee (cut off at the page edge in the PDF). The middle-part hairstyle's sideburns were trimmed (they landed on the cheeks).
- We never received the Rekindle challenge pack's exact problem statement. Check the demo against it.
- Uploaded mixtape audio lasts for the session only. Big photos can fill localStorage (there's a warning).
- Main JS chunk is about 580 kB. Screens are lazy-loaded; more splitting is possible.

### User preferences learned
- The look must follow the team's drawings (in `docs/`), hand-drawn and homey. Avoid generic rounded "app" UI.
- Keep it a polished demo of the sample room's features rather than a sprawling app.
- They like playful interactions in place of plain buttons (e.g. knock on the door).
