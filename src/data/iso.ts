import type { IsoItem } from '../types'
import { getState } from '../state/store'

/**
 * The isometric sample room drawn by the team.
 * Positions are % of the room box: x = centre, y = bottom edge (feet), w = width.
 * Room box = the shell art (1682 × 1990 px in the original 2048 canvas, origin 158,13).
 */
export const ROOM_W = 1682
export const ROOM_H = 1990
const box = (x: number, y: number, w: number, h: number) => ({ x: ((x + w / 2 - 158) / ROOM_W) * 100, y: ((y + h - 13) / ROOM_H) * 100, w: (w / ROOM_W) * 100 })

/** Floor diamond (room %): back, right, front, left. Shrunk a little so feet stay inside. */
export const FLOOR: [number, number][] = [[49.4, 52], [93, 73.6], [49.4, 95], [6, 72.8]]

export type Layer = 'wall' | 'floor' | 'surface'
export type Cat = 'furniture' | 'decor' | 'tech' | 'toys' | 'stuff' | 'play' | 'mine'
export type IsoAction = 'door' | 'sleep' | 'window' | 'books' | 'water' | 'diary' | 'sit' | 'radio' | 'photo' | 'hug' | 'poster' | 'phone' | 'memories' | 'wardrobe' | 'play' | 'snack'
export type IsoDef = { type: string; name: string; src: string; w: number; layer: Layer; cat: Cat; tint?: boolean; flat?: boolean; accent?: boolean; act?: IsoAction; blurb: string }

const R = '/art/room/'
const I = '/art/items/'
const d = (type: string, name: string, w: number, layer: Layer, cat: Cat, act: IsoAction | undefined, blurb: string, opts: Partial<IsoDef> = {}): IsoDef =>
  ({ type, name, src: I + type + '.png', w, layer, cat, act, blurb, tint: true, flat: layer === 'wall', ...opts })

export const ISO_DEFS: IsoDef[] = [
  // sample room (coloured)
  { type: 'lilac-bed', name: 'Lilac flower bed', src: R + 'bed.png', w: 60.8, layer: 'floor', cat: 'furniture', act: 'sleep', blurb: 'Daisy sheets and a cat pillow that has heard every secret.' },
  { type: 'window', name: 'Night window', src: R + 'window.png', w: 23.2, layer: 'wall', cat: 'decor', act: 'window', blurb: 'The moon always finds this window.' },
  { type: 'shelf', name: 'Hanging shelf', src: R + 'shelf.png', w: 20.6, layer: 'wall', cat: 'decor', blurb: 'Held up by two strings and a lot of hope.' },
  { type: 'plant', name: 'Pothos', src: R + 'plant.png', w: 8.3, layer: 'surface', cat: 'decor', act: 'water', blurb: 'It survived three moves and one very dry summer.' },
  { type: 'book-red', name: 'Red book', src: R + 'book-red.png', w: 4.2, layer: 'surface', cat: 'decor', act: 'books', blurb: 'A memory book. The spine is soft from opening it.' },
  { type: 'book-green', name: 'Green book', src: R + 'book-green.png', w: 4.2, layer: 'surface', cat: 'decor', act: 'books', blurb: 'Pressed flowers fall out of it every time.' },
  { type: 'book-blue', name: 'Blue book', src: R + 'book-blue.png', w: 4.2, layer: 'surface', cat: 'decor', act: 'books', blurb: 'The diary with the tiny lock (the key is lost).' },
  { type: 'desk', name: 'Corner desk', src: R + 'desk.png', w: 27.3, layer: 'floor', cat: 'furniture', act: 'diary', blurb: 'Homework, late-night chats, and a lot of doodles.' },
  { type: 'monitors', name: 'Two monitors', src: R + 'monitors.png', w: 19, layer: 'surface', cat: 'tech', act: 'diary', blurb: 'One for homework, one for everything else.' },
  { type: 'chair', name: 'Lilac desk chair', src: R + 'chair.png', w: 15.9, layer: 'floor', cat: 'furniture', act: 'sit', blurb: 'Spins exactly three times if you push hard.' },
  // drawn for the room in the same isometric style (accent colour can be changed)
  { type: 'door', name: 'Front door', src: R + 'door.svg', w: 10.5, layer: 'wall', cat: 'furniture', act: 'door', accent: true, blurb: 'The way out to the street. It sticks a little in summer.' },
  { type: 'wardrobe', name: 'Wardrobe', src: R + 'wardrobe.svg', w: 13.5, layer: 'floor', cat: 'furniture', act: 'wardrobe', accent: true, blurb: 'Every outfit you ever loved is still in here somewhere.' },
  { type: 'radio', name: 'Old radio', src: R + 'radio.svg', w: 8.5, layer: 'surface', cat: 'tech', act: 'radio', accent: true, blurb: 'Tune it slowly. Home is on 94.2.' },
  { type: 'nightstand-iso', name: 'Mushroom lamp nightstand', src: R + 'nightstand-iso.svg', w: 9.5, layer: 'floor', cat: 'furniture', accent: true, blurb: 'The lamp clicks twice before it turns on.' },
  { type: 'bookshelf', name: 'Low bookshelf', src: R + 'bookshelf.svg', w: 14, layer: 'floor', cat: 'furniture', act: 'books', accent: true, blurb: 'Every book you were ever told to give back.' },
  { type: 'rug', name: 'Round rug', src: R + 'rug.svg', w: 22, layer: 'floor', cat: 'decor', accent: true, blurb: 'Soft enough to lie on and read.' },
  { type: 'floorlamp', name: 'Floor lamp', src: R + 'floorlamp.svg', w: 5.5, layer: 'floor', cat: 'decor', blurb: 'Warm light for late nights.' },
  // team drawings — furniture
  d('bigbed', 'Big comfy bed', 40, 'floor', 'furniture', 'sleep', 'Room for you, two pillows and a cat.'),
  d('studydesk', 'Study desk', 32, 'floor', 'furniture', 'diary', 'Books piled exactly how you left them.'),
  d('bearbed', 'Bear bed', 25, 'floor', 'furniture', 'sleep', 'The bear headboard watches over bad dreams.', { tint: false }),
  d('crib', 'Baby crib', 26, 'floor', 'furniture', 'sleep', 'Where it all started. The mobile still spins.', { tint: false }),
  d('bunkbed', 'Bunk bed', 32, 'floor', 'furniture', 'sleep', 'Top bunk was always the prize.', { tint: false }),
  d('bearwardrobe', 'Bear wardrobe', 18, 'floor', 'furniture', 'wardrobe', 'Star-shaped handles. Hide-and-seek champion spot.', { tint: false }),
  d('pillow', 'Checked cushion', 10, 'floor', 'furniture', 'hug', 'Perfect for blanket forts.'),
  // decor
  d('poster-a', 'Poster (tall)', 11, 'wall', 'decor', 'poster', 'Add any picture you like.'),
  d('poster-b', 'Poster (pinned)', 11, 'wall', 'decor', 'poster', 'Add any picture you like.'),
  d('poster-c', 'Poster (small)', 9, 'wall', 'decor', 'poster', 'Add any picture you like.'),
  d('photostring', 'Photo string & vines', 19, 'wall', 'decor', 'memories', 'Little polaroids of the best days.'),
  d('artprint', 'Holiday art print', 12, 'wall', 'decor', 'poster', 'Palm trees, a little car, somewhere sunny.'),
  // tech
  d('laptop', 'Laptop', 14, 'surface', 'tech', 'diary', 'Twenty tabs open, as always.'),
  d('tablet', 'Drawing tablet', 13, 'surface', 'tech', 'diary', 'For doodles and very serious art.'),
  d('phone', 'Phone', 5, 'surface', 'tech', 'phone', 'Three unread messages from the family chat.'),
  d('headphones', 'Headphones', 9, 'surface', 'tech', 'radio', 'Your playlist lives in here.'),
  d('earbuds', 'Earbuds', 5, 'surface', 'tech', 'radio', 'One is always missing.'),
  d('controller', 'Game controller', 9, 'surface', 'tech', 'play', 'Best of three. No, best of five.'),
  d('handheld', 'Handheld console', 10, 'surface', 'tech', 'play', 'Saved right before the boss.'),
  d('ringlight', 'Ring light', 11, 'floor', 'tech', 'photo', 'Golden hour, any hour.'),
  d('recordplayer', 'Record player', 13, 'surface', 'tech', 'radio', 'Crackles warmly before every song.'),
  d('instantcam', 'Instant camera', 8, 'surface', 'tech', 'photo', 'Shake it (you are not supposed to).'),
  d('notif-heart', 'Like bubble', 6, 'wall', 'tech', 'phone', 'Someone loved your room!'),
  d('notif-friend', 'Friend bubble', 6, 'wall', 'tech', 'phone', 'A new friend wants to visit.'),
  d('notif-bell', 'Bell bubble', 6, 'wall', 'tech', 'phone', 'Ding! Something is happening outside.'),
  d('cable', 'Charging cable', 8, 'floor', 'tech', undefined, 'Never long enough to reach the bed.'),
  d('charger', 'Plug', 4, 'wall', 'tech', undefined, 'Always warm.'),
  // toys
  d('teddy', 'Teddy bear', 9, 'floor', 'toys', 'hug', 'Has been loved bald in one spot.'),
  d('bunny', 'Bunny plush', 7, 'floor', 'toys', 'hug', 'Ears made for holding.'),
  d('puppy', 'Puppy plush', 8, 'floor', 'toys', 'hug', 'Floppy and loyal.'),
  d('kitten', 'Kitten plush', 7.5, 'floor', 'toys', 'hug', 'Judges you, softly.'),
  d('chick', 'Chick plush', 7.5, 'floor', 'toys', 'hug', 'Round. Very round.'),
  d('dino', 'Dino plush', 8, 'floor', 'toys', 'hug', 'Rawr (gently).'),
  d('unicorn', 'Unicorn plush', 8, 'floor', 'toys', 'hug', 'Has a heart on its bum.'),
  d('openbook', 'Picture book', 11, 'floor', 'toys', 'books', 'Read it until the pages went soft.'),
  d('storybooks', 'Storybooks', 8, 'surface', 'toys', 'books', 'Bedtime stories, in order of favourite.'),
  d('crayons', 'Crayon box', 8, 'floor', 'toys', 'photo', 'Every colour except the one you need.'),
  d('chalk', 'Chalk cup', 6, 'floor', 'toys', undefined, 'Pavement art supplies.'),
  d('doughtubs', 'Play dough', 10, 'floor', 'toys', undefined, 'Mixed into one brown colour by day two.'),
  d('paint', 'Paint pot', 8, 'floor', 'toys', undefined, 'Dripping, as all good paint pots should.'),
  d('kidbackpack', 'Bear backpack', 9, 'floor', 'toys', undefined, 'School, snacks, secret notes.'),
  d('lunchbag', 'Lunch bag', 8, 'floor', 'toys', 'snack', 'Still smells faintly of oranges.'),
  d('starbottle', 'Star bottle', 4.5, 'floor', 'toys', 'snack', 'Juice. Always juice.'),
  d('piggybank', 'Piggy bank', 9, 'surface', 'toys', undefined, 'Rattles with exactly 3 coins.'),
  d('playkitchen', 'Play kitchen', 15, 'floor', 'toys', 'snack', 'Serving invisible soup since forever.'),
  d('xylophone', 'Xylophone', 10, 'floor', 'toys', 'radio', 'Plink plonk plink.'),
  d('train', 'Toy train', 14, 'floor', 'toys', 'play', 'Choo choo, all aboard.'),
  d('blocks', 'Building blocks', 8, 'floor', 'toys', 'play', 'Ouch if you step on them.'),
  // stuff
  d('hoodie', 'Comfy hoodie', 13, 'floor', 'stuff', 'wardrobe', 'Borrowed, never returned.'),
  d('sneakers', 'Sneakers', 11, 'floor', 'stuff', undefined, 'Muddy from the park.'),
  d('backpack', 'Backpack', 9, 'floor', 'stuff', undefined, 'Has a pocket full of receipts.'),
  d('makeupbag', 'Brush pouch', 9, 'surface', 'stuff', undefined, 'Glitter gets everywhere.'),
  d('skincare', 'Skincare', 10, 'surface', 'stuff', undefined, 'Three steps. On a good night.'),
  d('palette', 'Eyeshadow palette', 8, 'surface', 'stuff', undefined, 'One shade is completely used up.'),
  d('lipbalm', 'Lip balm', 3, 'surface', 'stuff', undefined, 'Cherry flavour.'),
  d('energydrink', 'Energy drink', 4.5, 'surface', 'stuff', 'snack', 'Exam season fuel.'),
  d('waterbottle', 'Water bottle', 4.5, 'surface', 'stuff', 'snack', 'Covered in stickers.'),
  d('shoppingbag', 'Shopping bag', 10, 'floor', 'stuff', undefined, 'Something new inside.'),
  // play (outdoor toys, still fun indoors)
  d('springrider', 'Spring rider', 10, 'floor', 'play', 'play', 'Boing.'),
  d('bike', 'Little bike', 17, 'floor', 'play', 'play', 'Training wheels still on.'),
  d('beachball', 'Beach ball', 8, 'floor', 'play', 'play', 'Never fully inflated.'),
  d('trampoline', 'Mini trampoline', 15, 'floor', 'play', 'play', 'Bounce until dinner.'),
]
/** Furniture you can put things on top of. */
export const SURFACES = new Set(['lilac-bed', 'bigbed', 'bearbed', 'bunkbed', 'crib', 'desk', 'studydesk', 'nightstand-iso', 'bookshelf', 'wardrobe', 'shelf'])
export const isoDef = (type: string): IsoDef => {
  if (type.startsWith('custom:')) {
    const c = getState().creations.find((x) => 'custom:' + x.id === type)
    if (c) return { type, name: c.name, src: c.dataUrl, w: c.w, layer: c.layer, cat: 'mine', blurb: 'You made this yourself.', act: c.layer === 'wall' ? 'memories' : 'hug', flat: c.layer === 'wall' }
  }
  return ISO_DEFS.find((x) => x.type === type) ?? ISO_DEFS[0]
}
/** Line-art items are templates: you colour them in before they go in your room. */
export const isTemplate = (d: IsoDef) => !!d.tint
export const ISO_CATS: { id: Cat; name: string; icon: string }[] = [
  { id: 'furniture', name: 'Furniture', icon: '🛏' }, { id: 'decor', name: 'Decor', icon: '🖼' }, { id: 'tech', name: 'Tech', icon: '📺' },
  { id: 'toys', name: 'Toys', icon: '🧸' }, { id: 'stuff', name: 'My stuff', icon: '👕' }, { id: 'play', name: 'Play', icon: '🎈' }, { id: 'mine', name: 'Made by me', icon: '✎' },
]

let n = 0
const id = (t: string) => `iso-${t}-${Date.now().toString(36)}-${n++}`

/** The sample bedroom, exactly as drawn. */
export function sampleRoom(): IsoItem[] {
  const L = (type: string, x: number, y: number, w: number, h: number, z?: number): IsoItem => ({ id: id(type), type, ...box(x, y, w, h), z })
  return [
    L('window', 526, 173, 391, 943),
    L('shelf', 966, 435, 346, 346),
    L('plant', 1130, 564, 139, 122, 1.5),
    L('book-red', 1040, 488, 70, 139, 1.4),
    L('book-green', 1059, 496, 70, 139, 1.45),
    L('book-blue', 1079, 504, 70, 139, 1.5),
    L('lilac-bed', 589, 796, 1023, 586),
    L('desk', 1164, 998, 459, 454),
    L('monitors', 1237, 872, 320, 268, 72.4),
    L('chair', 1125, 1072, 267, 404),
    { id: id('door'), type: 'door', x: 91.5, y: 72.5, w: 10.5 },
    { id: id('wardrobe'), type: 'wardrobe', x: 14.5, y: 79, w: 13.5, flip: true },
    { id: id('radio'), type: 'radio', x: 84.5, y: 62, w: 7, z: 72.6 },
    { id: id('rug'), type: 'rug', x: 47, y: 90, w: 22, z: 60 },
  ]
}

/** Light-beam overlay from the window (drawn by the team). */
export const LIGHT = { src: R + 'light.png', ...box(622, 248, 189, 801) }
export const SHELL = R + 'shell.png'
/** The window follows the weather (sky recoloured from the team's night window). */
export const windowFor = (weather?: string) => (!weather || weather === 'night' ? R + 'window.png' : R + `window-${weather}.png`)

/** Rooms for the sample neighbours, built from the room pieces (+ a few of the team's plush drawings). */
const P = (type: string, x: number, y: number, w?: number, tint?: string, z?: number, flip?: boolean): IsoItem => ({ id: `c-${type}-${x}-${y}`, type, x, y, w: w ?? isoDef(type).w, tint, z, flip })
const B = (type: string, x: number, y: number, w: number, h: number, z?: number, tint?: string): IsoItem => ({ id: `c-${type}-${x}`, type, ...box(x, y, w, h), z, tint })
const WIN = B('window', 526, 173, 391, 943)
const DOOR = (tint?: string) => P('door', 91.5, 72.5, 10.5, tint)
export const COMMUNITY_ISO: Record<string, IsoItem[]> = {
  'home-hk': [WIN, DOOR('#F7D6DF'), P('photostring', 72, 40, 19), B('lilac-bed', 589, 796, 1023, 586), B('desk', 1164, 998, 459, 454), P('radio', 74, 58, 8, '#F7B7C3', 72.6),
    P('rug', 46, 90, 22, '#F7B7C3', 60), P('kitten', 58, 89, 7), P('floorlamp', 86, 82, 5.5)],
  'home-sh': [WIN, DOOR('#D9EFD3'), P('bookshelf', 72, 66, 15, '#BFD8C8'), P('bearbed', 30, 78, 26), P('nightstand-iso', 47, 63, 9, '#D9EFD3'),
    P('rug', 50, 90, 22, '#D9EFD3', 60), P('teddy', 42, 89, 8), P('wardrobe', 84, 80, 12, '#D9EFD3')],
  'home-ca': [WIN, DOOR('#D6E8F6'), P('bunkbed', 30, 78, 30), P('bookshelf', 72, 66, 15, '#D6E8F6'), P('rug', 52, 90, 22, '#A9CBEF', 60),
    P('dino', 62, 88, 8), P('blocks', 46, 92, 7), P('floorlamp', 85, 80, 5.5)],
  'home-dorm': [WIN, DOOR('#FFF0BF'), B('lilac-bed', 589, 796, 1023, 586), B('desk', 1164, 998, 459, 454), B('monitors', 1237, 872, 320, 268, 72.4), B('chair', 1125, 1072, 267, 404),
    P('rug', 46, 91, 22, '#FFE08A', 60), P('ringlight', 30, 88, 9)],
  'home-jp': [WIN, DOOR('#FBDCC8'), P('bearbed', 30, 78, 26), P('bookshelf', 72, 66, 15, '#FBDCC8'), P('nightstand-iso', 47, 63, 9, '#FBDCC8'),
    P('rug', 52, 90, 22, '#F5B58E', 60), P('bunny', 46, 89, 7), P('chick', 60, 91, 7), P('plant', 84, 78, 8)],
}
