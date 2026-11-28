/**
 * ORIGINAL ARTWORK DROP-IN
 * ------------------------
 * Drop a transparent PNG / SVG / WebP named after a furniture type into src/art/furniture/
 * (e.g. src/art/furniture/bed.png, src/art/furniture/teddy.png) and it automatically replaces
 * the temporary vector drawing everywhere in the game — no code changes needed.
 *
 *   src/art/room/room.png        → full room backdrop (replaces walls + floor drawing)
 *   src/art/room/wallpaper.png   → tiling wallpaper used by the "Your art" wallpaper preset
 *   src/art/characters/player.png→ the player character
 *   src/art/furniture/<type>.png → any item (see src/data/furniture.ts for type names)
 */
const files = import.meta.glob('./{room,furniture,objects,characters,patterns,houses,neighbourhoods,ui}/*.{png,svg,webp,jpg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export function art(folder: string, name: string): string | undefined {
  for (const ext of ['png', 'webp', 'svg', 'jpg']) {
    const hit = files[`./${folder}/${name}.${ext}`]
    if (hit) return hit
  }
  return undefined
}

export const furnitureArt = (type: string) => art('furniture', type) ?? art('objects', type)
export const hasCustomArt = Object.keys(files).length > 0
