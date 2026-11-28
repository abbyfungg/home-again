# HOME AGAIN 🏡

*No matter how much you grow, there's always a place to come home to.*

A cozy life-sim prototype. You can recreate the homes you grew up in, decorate them, draw your own fabrics, keep memories inside objects, listen to the home radio, explore a world map, visit other people's homes, and grow up through life chapters without losing a single home.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173. `npm run build` makes a production build in `dist/`.

## Demo cheats

- At home, press **I** to summon the ice cream truck right away. Without it, the truck comes on its own after 45 s. Profile → Demo controls has the same button.
- Profile → **Start over** wipes the save. Everything else stays saved in the browser's localStorage.
- To walk, use the arrow keys / WASD or click the floor. Press **E** next to a glowing object to interact with it.

## 🎨 Your team's artwork (from the Rekindle doc)

Everything the team drew is now in the game, cut out of the PDF at full resolution:

| Where | What |
|---|---|
| `public/art/crayon/` | The crayon "home again!" drawing for the title screen. The sun, clouds, birds and door are separate pieces so they can move. |
| `public/art/room/` | The isometric sample room, one PNG per layer (shell, window, light beams, bed, shelf, books, plant, desk, monitors, chair). |
| `public/art/items/` | 63 drawn items (furniture, posters, tech, plushies, toys, stuff, play) as transparent stickers. |
| `public/art/chars/` | Character sketches split into line + fill layers (2 bodies, 5 hairstyles, 2 outfits), coloured in at runtime. |

**To add a new item:** draw it on white, save a PNG, trim it, and drop it in `public/art/items/<name>.png`. Then add one line to `ISO_DEFS` in `src/data/iso.ts` (name, default width, wall/floor/surface, category, and what happens when you use it). Line-art items can be "coloured in" from build mode.

**Room layout:** positions in `src/data/iso.ts` are percentages of the room box (x = centre, y = feet, w = width). `sampleRoom()` is the room exactly as drawn.

## What's in the game

- **Title screen**: the team's crayon drawing. Clouds drift and birds flap; knock on the door to go in.
- **Onboarding**: the sample bedroom, a home name and region, your character (body, 5 hairstyles, 2 outfits, skin/hair/eye/clothes colours) and a life chapter.
- **My Home**: the team's isometric sample room, full screen. Walk with arrow keys or by clicking the floor; press E near something to use it (sleep, look outside, read memory books, write a diary at the desk, water the plant, hang your own picture on a poster, hug plushies, keep a memory inside anything).
- **Build & decorate**: drag anything around the room, add any of the team's drawn items, resize, flip, colour in line art, bring to front/back, remove. Undo/redo, reset to the sample room, save.
- **Drawing editor**: pencil, soft brush, eraser, fill, stamps, colours, brush size, undo/redo, clear and pattern starters, with a live preview. Designs apply to bedsheets, rugs, curtains, posters, fabrics, wallpaper, floors and T-shirts.
- **Memory journal**: scrapbook with photo upload or illustrated photos, diary entries, voice recordings, object-linked memories (✦ sparkles in the room) and privacy settings (private by default).
- **Radio**: tuning dial and knob with static between stations. Stations: My Memories, Diary FM (reads your diary aloud), Home Sounds, My Mixtape (add music you own) and Community Radio. Record your voice and save tracks to the journal.
- **World map**: 4 illustrated regions you can pan and zoom, with home previews.
- **Visiting**: 5 community homes, each with its own owner, layout, public memories, radio station and guestbook, plus reactions.
- **Neighbourhood**: a side-scrolling street with neighbours who talk to you, a swing, a bench and weather events (puddles, fireflies, snowman, sunset). The **ice cream truck** plays its tune louder as you get closer; pick a flavour, meet Kai and save the moment.
- **Life chapters + Time Capsules**: switch chapters (your avatar changes), move to a new home, seal snapshots and revisit or restore old homes.
- **Weather & atmosphere**: sunny, cloudy, rainy, snowy, sunset and night, with matching lighting, window views and ambient sound.

## Simulated for the prototype

- **Other players.** The community homes, guestbooks and reactions are sample data stored locally. The data model (`src/types.ts`) is ready for a real backend.
- **Audio.** All sounds and music are synthesised live with the Web Audio API, so there's no copyrighted audio. Spoken radio uses the browser's text-to-speech.
- **Ice cream truck.** It's a scripted, timed event.

## Known limitations

- One sample room for now (every home uses it). Objects can be placed anywhere; there's no collision, so you can walk "through" furniture.
- Most team items are drawn front-on, so they read like stickers in the isometric room. Wall items tilt to match the wall.
- The old 8 templates and wallpaper/floor painting still exist in code but aren't shown.
- Uploaded mixtape songs only last for the current session. Large photos and recordings can fill localStorage, and you'll see a warning if that happens.
- Text-to-speech voices sound different in each browser.
