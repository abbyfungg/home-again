import type { Home, Memory, GuestEntry, RadioStation, Weather, Avatar } from '../types'
import { it } from './world'

export type CommunityHome = Home & {
  owner: { name: string; handle: string; look: Avatar; bio: string }
  weather: Weather
  publicMemories: Memory[]
  guestbook: GuestEntry[]
  station: RadioStation
  reactions: Record<string, number>
  mapPos: { x: number; y: number }
  blurbShort: string
}

const P = (id: string) => ({ kind: 'preset' as const, id })
const mem = (id: string, title: string, description: string, type: Memory['type'], assetUrl: string, createdAt: string, objectId?: string): Memory => ({
  id, title, description, type, assetUrl, createdAt, objectId, visibility: 'public',
})

export const COMMUNITY_HOMES: CommunityHome[] = [
  {
    id: 'home-hk', name: 'Balcony of Small Lights', ownerId: 'u-meimei', ownerName: 'Mei Ling', templateId: 'apartment', regionId: 'harbour', lifeChapter: 'young-adult',
    visibility: 'public', createdAt: '2026-03-02', weather: 'sunset', mapPos: { x: 1230, y: 300 },
    blurbShort: 'A 14th-floor flat with a jungle of balcony plants.',
    description: "My grandmother's flat on the 14th floor, rebuilt from memory. The balcony was her jungle — chillies, pothos and laundry flapping like flags. Evenings smelled like steamed fish and the neighbours' TV.",
    owner: { name: 'Mei Ling', handle: '@meimei', bio: 'Grew up above a bakery. Collects bus tickets and tiny teapots.', look: { skin: '#EBC09C', hair: '#2F2A26', hairStyle: 'bob', outfit: '#FFAFAE', accessory: 'none' } },
    wallpaper: P('waves-sky'), floor: P('terrazzo'),
    furniture: [
      it('balcony', 34, 59), it('hangingplant', 14, 24), it('fairylights', 34, 12, { on: true }), it('calendar', 58, 30), it('photo', 66, 38, { id: 'hk-photo' }), it('lantern', 78, 14, { on: true, color: '#FFAFAE' }), it('door', 92, 59),
      it('rug', 54, 94, { textureId: 'p:waves-sky' }), it('kitchen', 72, 77, { id: 'hk-kitchen' }), it('fridge', 88, 80, { scale: 0.9 }), it('diningtable', 46, 84, { textureId: 'p:gingham-rose' }), it('chair', 34, 86),
      it('radio', 46, 70, { z: 1, id: 'hk-radio' }), it('plant', 10, 94), it('monstera', 22, 90), it('tv', 60, 92, { on: true, id: 'hk-tv' }), it('guestbook', 6, 82),
    ],
    publicMemories: [
      mem('hk-m1', 'Poh Poh’s balcony jungle', 'She talked to every plant by name. The chilli plant was called “Trouble”. I still water my own plants at 6pm like she did.', 'photo', 'scene:balcony', '1998-06-14', 'hk-photo'),
      mem('hk-m2', 'Sunday steamed fish', 'The kitchen fan roared, the windows fogged up and everyone squeezed around the folding table.', 'diary', 'scene:kitchen', '2001-11-04', 'hk-kitchen'),
      mem('hk-m3', 'Typhoon night 8', 'No school! We watched cartoons by candlelight and ate instant noodles straight from the pot.', 'diary', 'scene:rainwindow', '2003-09-02', 'hk-tv'),
    ],
    guestbook: [
      { id: 'g1', author: 'Theo', message: 'The balcony light here is unreal. Felt like I could smell the cooking.', createdAt: '2026-10-02', sticker: '🌇' },
      { id: 'g2', author: 'Hana', message: 'Your Poh Poh would be proud of these plants 🌱', createdAt: '2026-10-18', sticker: '🪴' },
    ],
    reactions: { '❤️': 42, '🏡': 17, '✨': 23, '🥟': 9 },
    station: {
      id: 'hk-radio', name: 'Balcony FM', freq: 98.4, blurb: "Mei Ling's shared recordings",
      tracks: [
        { id: 'hk-t1', title: 'Evening street, 14th floor', type: 'ambient', source: 'street' },
        { id: 'hk-t2', title: 'Poh Poh’s kitchen', type: 'ambient', source: 'kitchen' },
        { id: 'hk-t3', title: 'Mei Ling reads: “The chilli plant”', type: 'speech', source: 'This is Mei Ling. My grandmother kept a chilli plant called Trouble. Every evening at six, she would water it and tell it about her day. I like to think it was listening.' },
      ],
    },
  },
  {
    id: 'home-sh', name: 'No. 7 Plane Tree Lane', ownerId: 'u-xiaowen', ownerName: 'Xiaowen', templateId: 'grandparents', regionId: 'lanes', lifeChapter: 'later-life',
    visibility: 'public', createdAt: '2026-04-11', weather: 'cloudy', mapPos: { x: 880, y: 230 },
    blurbShort: 'An old lane house with a creaky wooden staircase.',
    description: 'The lane house where four families shared one courtyard. Mahjong tiles clacking, bicycles squeaking past and a radio always tuned to opera.',
    owner: { name: 'Xiaowen', handle: '@xiaowen', bio: 'Architect. Draws doorways. Misses the plane trees in autumn.', look: { skin: '#F6D9C3', hair: '#6B4F3A', hairStyle: 'long', outfit: '#8FD18A', accessory: 'glasses' } },
    wallpaper: P('floral-cream'), floor: P('planks-walnut'),
    furniture: [
      it('window', 26, 46, { textureId: 'p:plain-sage', id: 'sh-window' }), it('clock', 48, 20), it('photo', 60, 36, { id: 'sh-photo', color: '#B47E55' }), it('wallshelf', 76, 26), it('door', 92, 59),
      it('rug', 46, 94, { textureId: 'p:plaid-terracotta' }), it('wardrobe', 10, 80), it('diningtable', 48, 84, { textureId: 'p:floral-sage' }), it('chair', 36, 86), it('chair', 60, 86, { flip: true }),
      it('armchair', 76, 88), it('radio', 48, 70, { z: 1, id: 'sh-radio' }), it('bookshelf', 88, 78), it('vase', 24, 92), it('cushion', 64, 96), it('guestbook', 96, 94, { scale: 0.9 }),
    ],
    publicMemories: [
      mem('sh-m1', 'The courtyard in autumn', 'Plane tree leaves the size of my face. We made crowns out of them.', 'photo', 'scene:garden', '1994-10-21', 'sh-photo'),
      mem('sh-m2', 'Grandpa’s opera radio', 'He hummed along, always half a beat behind. I can still hear it.', 'audio', 'track:sh-t2', '1996-03-08', 'sh-radio'),
    ],
    guestbook: [
      { id: 'g3', author: 'Mei Ling', message: 'That floral wallpaper!! My grandma had the exact same one.', createdAt: '2026-09-12', sticker: '🌸' },
      { id: 'g4', author: 'Priya', message: 'So peaceful. I sat in the armchair for ten minutes.', createdAt: '2026-11-01', sticker: '🍵' },
    ],
    reactions: { '❤️': 31, '🏡': 22, '✨': 8, '🍵': 14 },
    station: {
      id: 'sh-radio', name: 'Lane House Radio', freq: 92.1, blurb: 'Bicycles, birds and old songs',
      tracks: [
        { id: 'sh-t1', title: 'Morning courtyard birds', type: 'ambient', source: 'birds' },
        { id: 'sh-t2', title: 'Grandpa’s music box tune', type: 'synth', source: 'musicbox' },
        { id: 'sh-t3', title: 'Xiaowen reads: “Four families, one courtyard”', type: 'speech', source: 'Four families shared our courtyard. We shared a tap, a clothesline, and every bit of gossip. When it rained, someone always brought in everyone else’s laundry.' },
      ],
    },
  },
  {
    id: 'home-ca', name: 'Maple Street Living Room', ownerId: 'u-theo', ownerName: 'Theo', templateId: 'family-home', regionId: 'maple', lifeChapter: 'childhood',
    visibility: 'public', createdAt: '2026-01-20', weather: 'snowy', mapPos: { x: 300, y: 330 },
    blurbShort: 'Snow days, a crackling fire and a very old couch.',
    description: 'Our family living room in winter. Snow pants drying by the fire, hockey on the TV, and Mum’s hot chocolate with too many marshmallows.',
    owner: { name: 'Theo', handle: '@theo.b', bio: 'Middle child. Professional fort builder. Still can’t skate backwards.', look: { skin: '#F2CFB6', hair: '#9C6B4E', hairStyle: 'short', outfit: '#F5875F', accessory: 'scarf' } },
    wallpaper: P('plaid-forest'), floor: P('planks-honey'),
    furniture: [
      it('window', 24, 46, { id: 'ca-window', textureId: 'p:plaid-terracotta' }), it('photo', 50, 32, { id: 'ca-photo' }), it('pennant', 66, 18, { color: '#F5875F' }), it('clock', 78, 26), it('kite', 8, 40), it('door', 92, 59),
      it('rug', 50, 94, { textureId: 'p:plaid-terracotta' }), it('fireplace', 52, 74, { id: 'ca-fire' }), it('sofa', 32, 89, { textureId: 'p:plaid-forest' }), it('armchair', 72, 87), it('tv', 86, 80),
      it('blocks', 52, 96), it('teddy', 62, 92, { label: 'Captain Maple', id: 'ca-teddy' }), it('bookshelf', 8, 78), it('floorlamp', 18, 88, { on: true }), it('guestbook', 96, 95, { scale: 0.9 }),
    ],
    publicMemories: [
      mem('ca-m1', 'The Great Snow Fort of ’05', 'Dad said it would collapse. It lasted until March. We named it Fort Marshmallow.', 'photo', 'scene:snowday', '2005-01-15', 'ca-photo'),
      mem('ca-m2', 'Captain Maple', 'Won at the fall fair ring toss. Has survived two moves, one washing machine and a dog.', 'object', 'scene:teddy', '2004-09-30', 'ca-teddy'),
      mem('ca-m3', 'Hot chocolate by the fire', 'Mum always made it in the dented pot. Marshmallows: too many, never enough.', 'diary', 'scene:fireplace', '2006-12-22', 'ca-fire'),
    ],
    guestbook: [
      { id: 'g5', author: 'Hana', message: 'Fort Marshmallow is legendary. Long may it stand ❄️', createdAt: '2026-02-01', sticker: '⛄' },
      { id: 'g6', author: 'Xiaowen', message: 'This feels like a holiday movie. I love the plaid!', createdAt: '2026-03-14', sticker: '🍁' },
    ],
    reactions: { '❤️': 56, '🏡': 30, '✨': 19, '☕': 21 },
    station: {
      id: 'ca-radio', name: 'Snow Day Radio', freq: 101.7, blurb: 'Fireplace crackles and family stories',
      tracks: [
        { id: 'ca-t1', title: 'Fire crackling, snow outside', type: 'ambient', source: 'fire' },
        { id: 'ca-t2', title: 'Saturday cartoons (in the next room)', type: 'ambient', source: 'tv' },
        { id: 'ca-t3', title: 'Theo reads: “Fort Marshmallow”', type: 'speech', source: 'Hi, it is Theo. The winter I was eight, my sister and I built a snow fort so big we could both sit inside with a flashlight. Dad said it would collapse by the weekend. It lasted until March.' },
      ],
    },
  },
  {
    id: 'home-dorm', name: 'Room 214, Birch Hall', ownerId: 'u-priya', ownerName: 'Priya', templateId: 'dorm', regionId: 'maple', lifeChapter: 'young-adult',
    visibility: 'public', createdAt: '2026-09-05', weather: 'night', mapPos: { x: 440, y: 410 },
    blurbShort: 'First year, first room, way too many posters.',
    description: 'My first-year dorm. Tiny, loud and full of fairy lights. Where I learned to cook pasta in a kettle and made friends for life.',
    owner: { name: 'Priya', handle: '@priya.writes', bio: 'Literature student. Night owl. Will lend you a highlighter.', look: { skin: '#B07A55', hair: '#2F2A26', hairStyle: 'buns', outfit: '#D9A8F0', accessory: 'glasses' } },
    wallpaper: P('stripes-rose'), floor: P('carpet-lilac'),
    furniture: [
      it('window', 52, 44, { id: 'dorm-window' }), it('poster', 20, 38, { color: '#FFAFAE' }), it('poster', 30, 44, { color: '#6CC6EB' }), it('pennant', 74, 18), it('fairylights', 50, 12, { on: true }), it('photo', 70, 40, { id: 'dorm-photo' }), it('door', 92, 59),
      it('rug', 50, 94, { textureId: 'p:hearts-rose' }), it('bunkbed', 14, 90, { textureId: 'p:hearts-rose' }), it('desk', 64, 76, { id: 'dorm-desk' }), it('desklamp', 68, 63, { z: 1, on: true }), it('chair', 58, 81),
      it('laundry', 82, 88), it('snacks', 72, 62.5, { z: 1 }), it('beanbag', 40, 93, { textureId: 'p:stars-sky' }), it('radio', 32, 74, { id: 'dorm-radio' }), it('guitar', 88, 84), it('globe', 60, 62.5, { z: 1 }), it('guestbook', 96, 95, { scale: 0.85 }),
    ],
    publicMemories: [
      mem('dorm-m1', 'Move-in day', 'Mum cried, I pretended I didn’t. Then we assembled a lamp with zero instructions.', 'photo', 'scene:graduation', '2026-09-01', 'dorm-photo'),
      mem('dorm-m2', '3am essay crisis', 'Fueled by cup noodles and a playlist my roommate made me. Got a B+. Worth it.', 'diary', 'scene:desk', '2026-10-13', 'dorm-desk'),
    ],
    guestbook: [
      { id: 'g7', author: 'Theo', message: 'Kettle pasta is a rite of passage. Respect.', createdAt: '2026-10-21', sticker: '🍝' },
      { id: 'g8', author: 'Mei Ling', message: 'The fairy lights are everything ✨', createdAt: '2026-11-03', sticker: '✨' },
    ],
    reactions: { '❤️': 28, '🏡': 6, '✨': 40, '📚': 12 },
    station: {
      id: 'dorm-radio', name: 'Study Hall Lo-Fi', freq: 88.8, blurb: "Priya's late-night mixtape",
      tracks: [
        { id: 'dorm-t1', title: 'Rainy study session (original)', type: 'synth', source: 'lofi-rain' },
        { id: 'dorm-t2', title: 'Night outside the dorm', type: 'ambient', source: 'night' },
        { id: 'dorm-t3', title: 'Priya reads: “Notes to first-year me”', type: 'speech', source: 'Dear first-year me. You will get lost on the way to every lecture. You will burn toast in the shared kitchen and set off the alarm. And in that hallway, at two in the morning, you will meet your best friends.' },
      ],
    },
  },
  {
    id: 'home-jp', name: 'Hillside Cottage', ownerId: 'u-hana', ownerName: 'Hana', templateId: 'cottage', regionId: 'valley', lifeChapter: 'later-life',
    visibility: 'public', createdAt: '2025-12-12', weather: 'rainy', mapPos: { x: 790, y: 640 },
    blurbShort: 'Rain on the roof and persimmons drying by the door.',
    description: 'My grandparents’ farmhouse at the end of the rice fields. Frogs singing after rain, a low table, warm tea and the smell of tatami.',
    owner: { name: 'Hana', handle: '@hana.garden', bio: 'Grows too many tomatoes. Makes pickles for everyone.', look: { skin: '#F6D9C3', hair: '#CFC7BE', hairStyle: 'buns', outfit: '#6CC6EB', accessory: 'none' } },
    wallpaper: P('plain-sage'), floor: P('tatami'),
    furniture: [
      it('window', 30, 46, { id: 'jp-window', textureId: 'p:plain-cream' }), it('lantern', 52, 16, { on: true }), it('wallshelf', 72, 28), it('photo', 70, 44, { id: 'jp-photo' }), it('hangingplant', 10, 24), it('door', 92, 59),
      it('coffeetable', 50, 86, { color: '#B47E55' }), it('cushion', 38, 92, { textureId: 'p:plain-sage' }), it('cushion', 62, 92, { textureId: 'p:floral-sage' }), it('kitchen', 82, 78, { id: 'jp-kitchen' }),
      it('vase', 14, 92), it('radio', 50, 77, { z: 1, id: 'jp-radio', scale: 0.8 }), it('plant', 4, 94), it('books', 24, 84), it('teddy', 70, 96, { label: 'Mochi', scale: 0.8 }), it('guestbook', 96, 95, { scale: 0.85 }),
    ],
    publicMemories: [
      mem('jp-m1', 'Fireflies at the rice field', 'Grandpa held a lantern, we held our breath. Hundreds of tiny lights over the water.', 'photo', 'scene:fireflies', '1999-07-20', 'jp-photo'),
      mem('jp-m2', 'Rain on the roof', 'The best sleep of my life was on this tatami, listening to the rain.', 'audio', 'track:jp-t1', '2000-06-11', 'jp-window'),
      mem('jp-m3', 'Pickling day', 'Every summer: cucumbers, salt, stones, and Grandma’s secret.', 'diary', 'scene:kitchen', '2001-08-03', 'jp-kitchen'),
    ],
    guestbook: [
      { id: 'g9', author: 'Priya', message: 'I could stay here forever listening to the rain 🌧', createdAt: '2026-06-08', sticker: '🌧' },
      { id: 'g10', author: 'Xiaowen', message: 'The fireflies photo made me cry a little.', createdAt: '2026-07-21', sticker: '✨' },
    ],
    reactions: { '❤️': 64, '🏡': 41, '✨': 33, '🍵': 27 },
    station: {
      id: 'jp-radio', name: 'Valley Rain Radio', freq: 95.3, blurb: 'Rain, frogs and a kettle',
      tracks: [
        { id: 'jp-t1', title: 'Rain on the cottage roof', type: 'ambient', source: 'rain' },
        { id: 'jp-t2', title: 'Summer evening lullaby (original)', type: 'synth', source: 'lullaby' },
        { id: 'jp-t3', title: 'Hana reads: “Firefly night”', type: 'speech', source: 'When I was little, my grandfather would wake me after dark and we would walk to the rice field with a paper lantern. Then he would blow it out, and the fireflies would come.' },
      ],
    },
  },
]
export const communityHomeById = (id: string) => COMMUNITY_HOMES.find((h) => h.id === id)

/* ---------- Radio ---------- */

export const HOME_SOUNDS: RadioStation = {
  id: 'home-sounds', name: 'Home Sounds', freq: 94.2, blurb: 'The sounds of a home, all day long',
  tracks: [
    { id: 'hs-rain', title: 'Rain against the window', type: 'ambient', source: 'rain' },
    { id: 'hs-kitchen', title: 'Someone cooking downstairs', type: 'ambient', source: 'kitchen' },
    { id: 'hs-birds', title: 'Birds outside in the morning', type: 'ambient', source: 'birds' },
    { id: 'hs-street', title: 'Neighbourhood afternoon', type: 'ambient', source: 'street' },
    { id: 'hs-tv', title: 'TV playing in another room', type: 'ambient', source: 'tv' },
    { id: 'hs-fire', title: 'Fireplace on a snowy night', type: 'ambient', source: 'fire' },
    { id: 'hs-night', title: 'Crickets on a summer night', type: 'ambient', source: 'night' },
  ],
}

export const MIXTAPE_BASE: RadioStation = {
  id: 'mixtape', name: 'My Mixtape', freq: 103.5, blurb: 'Original tunes + music you own',
  tracks: [
    { id: 'mx-1', title: 'Sunday Pancakes (original)', type: 'synth', source: 'lofi-sunday', credit: 'HOME AGAIN house band' },
    { id: 'mx-2', title: 'Walking Home From School (original)', type: 'synth', source: 'walk-home', credit: 'HOME AGAIN house band' },
    { id: 'mx-3', title: 'Rainy Window (original)', type: 'synth', source: 'lofi-rain', credit: 'HOME AGAIN house band' },
    { id: 'mx-4', title: 'Music Box Lullaby (original)', type: 'synth', source: 'lullaby', credit: 'HOME AGAIN house band' },
  ],
}

export const COMMUNITY_RADIO: RadioStation = {
  id: 'community', name: 'Community Radio', freq: 106.9, blurb: 'Public stories from homes around the world',
  tracks: COMMUNITY_HOMES.flatMap((h) => h.station.tracks.filter((t) => t.type === 'speech').map((t) => ({ ...t, title: `${t.title} · ${h.name}` }))),
}

export const SAMPLE_DIARY_TRACKS = [
  { id: 'diary-sample', title: 'Welcome to Diary FM', type: 'speech' as const, source: 'Welcome to Diary FM. Every diary entry you write in your journal can be read aloud here, like a letter from yourself.' },
]

export const MY_MEMORIES_SAMPLE = [
  { id: 'mm-sample', title: 'A voice from the past (sample)', type: 'speech' as const, source: 'Hey, it is me. You, I mean. If you are hearing this, you finally came home. Record your own message with the red button, and it will play here forever.' },
]

/* ---------- Starter memories for a new player ---------- */

export function starterMemories(homeId: string, homeName: string, objects: { teddy?: string; photo?: string; desk?: string; radio?: string; teddyName?: string }): Memory[] {
  const today = new Date().toISOString().slice(0, 10)
  const out: Memory[] = [
    { id: 'm-welcome-' + homeId, title: `Moved into ${homeName}`, description: 'The first day back. Everything smelled exactly the same.', type: 'milestone', assetUrl: 'scene:family', createdAt: today, homeId, visibility: 'private' },
  ]
  if (objects.teddy) out.push({ id: 'm-teddy-' + homeId, title: `${objects.teddyName ?? 'Teddy'}, my oldest friend`, description: 'Won at a school fair when I was six. One ear is a slightly different colour because of a very serious accident with a dog.', type: 'object', assetUrl: 'scene:teddy', createdAt: '2006-05-12', homeId, objectId: objects.teddy, visibility: 'private' })
  if (objects.photo) out.push({ id: 'm-photo-' + homeId, title: 'Beach day with everyone', description: 'Sandy sandwiches, a sunburnt nose and Dad pretending he could build the best sandcastle.', type: 'photo', assetUrl: 'scene:beach', createdAt: '2008-08-09', homeId, objectId: photoOr(objects.photo), visibility: 'private' })
  if (objects.desk) out.push({ id: 'm-diary-' + homeId, title: 'Dear diary', description: 'Today I decided I am going to be an astronaut AND a baker. Mum says I can be both.', type: 'diary', assetUrl: 'scene:desk', createdAt: '2007-03-21', homeId, objectId: objects.desk, visibility: 'private' })
  return out
}
const photoOr = (id: string) => id
