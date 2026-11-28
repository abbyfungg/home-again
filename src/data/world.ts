import type { LifeChapter, FurnitureItem, SurfaceStyle, Avatar } from '../types'

export const CHAPTERS: { id: LifeChapter; name: string; ages: string; blurb: string; color: string; unlocks: string[]; icon: string }[] = [
  { id: 'childhood', name: 'Childhood', ages: 'ages 4 – 12', blurb: 'Bunk beds, toy blocks, blanket forts and the ice cream truck tune.', color: '#FFD35A', unlocks: ['Bunk bed', 'Toy blocks', 'Kite', 'School bag'], icon: '🧸' },
  { id: 'teenage', name: 'Teenage years', ages: 'ages 13 – 18', blurb: 'Posters, mixtapes, late-night phone calls and sleepovers.', color: '#D9A8F0', unlocks: ['Guitar', 'Beanbag', 'Snack pile', 'Posters'], icon: '🎧' },
  { id: 'young-adult', name: 'Young adulthood', ages: 'ages 19 – 35', blurb: 'First apartments, dorm rooms, houseplants and new routines.', color: '#8FD18A', unlocks: ['Laundry basket', 'Monstera', 'Snack pile'], icon: '🪴' },
  { id: 'later-life', name: 'Later life', ages: 'ages 36+', blurb: 'Family homes, gardens, keepsakes and long-standing traditions.', color: '#F5875F', unlocks: ['Armchair', 'Fireplace', 'Family table'], icon: '🍵' },
]
export const chapterById = (id: LifeChapter) => CHAPTERS.find((c) => c.id === id)!

export type Region = { id: string; name: string; inspired: string; blurb: string; color: string; x: number; y: number; emoji: string }

/** Fictional, illustrated regions. Artistic inspirations — not real addresses. */
export const REGIONS: Region[] = [
  { id: 'harbour', name: 'Harbour Heights', inspired: 'inspired by Hong Kong', blurb: 'Stacked balconies, neon-lit corner shops and the smell of egg tarts.', color: '#6CC6EB', x: 1180, y: 330, emoji: '🏙' },
  { id: 'lanes', name: 'Plane Tree Lanes', inspired: 'inspired by Shanghai', blurb: 'Old lane houses, courtyards and long tree-lined streets.', color: '#D9A8F0', x: 860, y: 260, emoji: '🌳' },
  { id: 'maple', name: 'Maple Hollow', inspired: 'inspired by Canada', blurb: 'Snowy front yards, porches, gardens and a little college town.', color: '#F5875F', x: 340, y: 300, emoji: '🍁' },
  { id: 'valley', name: 'Rice Field Valley', inspired: 'inspired by the Japanese countryside', blurb: 'Quiet rural roads, vegetable gardens and hillside cottages.', color: '#8FD18A', x: 760, y: 640, emoji: '🌾' },
]
export const regionById = (id: string) => REGIONS.find((r) => r.id === id) ?? REGIONS[0]

let n = 0
export const it = (type: string, x: number, y: number, extra: Partial<FurnitureItem> = {}): FurnitureItem => ({
  id: `${type}-${(++n).toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  type,
  x,
  y,
  rotation: 0,
  scale: 1,
  ...extra,
})

export type Template = {
  id: string
  name: string
  blurb: string
  icon: string
  chapter: LifeChapter
  wallpaper: SurfaceStyle
  floor: SurfaceStyle
  build: () => FurnitureItem[]
}

const P = (id: string): SurfaceStyle => ({ kind: 'preset', id })

export const TEMPLATES: Template[] = [
  {
    id: 'childhood-bedroom', name: 'Childhood bedroom', blurb: 'Glow-in-the-dark stars and a teddy who knows everything.', icon: '🧸', chapter: 'childhood',
    wallpaper: P('stars-lilac'), floor: P('planks-oak'),
    build: () => [
      it('window', 42, 46), it('vines', 20, 21), it('vines', 72, 21), it('fairylights', 42, 13), it('poster', 18, 42), it('photo', 64, 36), it('clock', 76, 22), it('door', 90, 59),
      it('kite', 8, 40),
      it('rug', 50, 93), it('bed', 25, 84), it('nightstand', 8, 79), it('radio', 8, 67.5, { z: 1 }),
      it('desk', 69, 75), it('desklamp', 74, 62.5, { z: 1, on: true }), it('chair', 61, 80), it('bookshelf', 86, 76),
      it('teddy', 32, 72, { z: 1, label: 'Mr. Buttons' }), it('blocks', 48, 88), it('plant', 92, 93), it('schoolbag', 80, 90),
    ],
  },
  {
    id: 'family-home', name: 'Family home', blurb: 'The living room where everyone ends up after dinner.', icon: '🏡', chapter: 'later-life',
    wallpaper: P('stripes-sage'), floor: P('planks-honey'),
    build: () => [
      it('window', 30, 46), it('photo', 55, 34), it('photo', 62, 40, { color: '#FFAFAE' }), it('clock', 72, 20), it('door', 90, 59), it('wallshelf', 56, 22),
      it('rug', 46, 92), it('fireplace', 58, 74), it('sofa', 36, 88), it('armchair', 76, 86), it('floorlamp', 88, 86, { on: true }),
      it('coffeetable', 50, 95), it('radio', 12, 70), it('dresser', 12, 78, { z: -1 }), it('teddy', 30, 79, { z: 1, scale: 0.8, label: 'Old Bear' }), it('plant', 4, 94), it('desk', 20, 66, { scale: 0.6 }),
    ],
  },
  {
    id: 'grandparents', name: "Grandparents' house", blurb: 'Lace, tea, a ticking clock and a drawer full of sweets.', icon: '🍵', chapter: 'later-life',
    wallpaper: P('floral-cream'), floor: P('planks-walnut'),
    build: () => [
      it('window', 50, 46, { textureId: 'p:gingham-rose' }), it('clock', 28, 24), it('photo', 18, 40), it('photo', 74, 36), it('door', 90, 59), it('calendar', 82, 30),
      it('rug', 44, 93, { textureId: 'p:plaid-terracotta' }), it('armchair', 26, 86), it('diningtable', 58, 82), it('chair', 70, 82), it('bookshelf', 9, 78),
      it('radio', 58, 66, { z: 1 }), it('vase', 44, 70, { z: 1 }), it('teddy', 20, 78, { z: 1, scale: 0.7, label: 'Grandpa Bear' }), it('desk', 74, 70, { scale: 0.7 }), it('plant', 93, 94),
    ],
  },
  {
    id: 'apartment', name: 'Little apartment', blurb: 'A balcony, a kettle and a city humming below.', icon: '🏙', chapter: 'young-adult',
    wallpaper: P('plain-sky'), floor: P('terrazzo'),
    build: () => [
      it('balcony', 40, 59), it('vines', 50, 21), it('hangingplant', 20, 26), it('fairylights', 66, 13), it('poster', 66, 38), it('door', 90, 59),
      it('rug', 46, 93), it('kitchen', 14, 76), it('fridge', 4, 80, { scale: 0.85 }), it('bed', 70, 86, { textureId: 'p:waves-sky' }), it('desk', 44, 76), it('desklamp', 50, 63, { z: 1, on: true }),
      it('chair', 38, 80), it('radio', 36, 63, { z: 1 }), it('monstera', 90, 92), it('teddy', 78, 75, { z: 1, scale: 0.8, label: 'Dumpling' }), it('photo', 54, 34),
    ],
  },
  {
    id: 'dorm', name: 'University dorm', blurb: 'Posters, fairy lights and instant noodles at 2am.', icon: '🎓', chapter: 'young-adult',
    wallpaper: P('dots-butter'), floor: P('carpet-lilac'),
    build: () => [
      it('window', 50, 44), it('vines', 24, 21), it('poster', 22, 38), it('poster', 32, 44, { color: '#FFAFAE' }), it('pennant', 72, 20), it('fairylights', 50, 12), it('photo', 70, 40), it('door', 90, 59),
      it('rug', 50, 94), it('bunkbed', 16, 90), it('desk', 64, 76), it('desklamp', 68, 63, { z: 1, on: true }), it('chair', 58, 81), it('laundry', 80, 88), it('snacks', 70, 62.5, { z: 1 }),
      it('beanbag', 40, 92), it('radio', 34, 74), it('teddy', 18, 70, { z: 2, scale: 0.75, label: 'Exam Bear' }), it('guitar', 86, 84),
    ],
  },
  {
    id: 'cottage', name: 'Countryside cottage', blurb: 'A crackling fire, muddy boots and a garden of tomatoes.', icon: '🌾', chapter: 'later-life',
    wallpaper: P('leaves-forest'), floor: P('planks-oak'),
    build: () => [
      it('window', 28, 46, { textureId: 'p:plaid-forest' }), it('vines', 30, 21), it('vines', 74, 21), it('lantern', 54, 18, { on: true }), it('wallshelf', 70, 26), it('photo', 74, 42), it('door', 90, 59), it('hangingplant', 10, 26),
      it('rug', 50, 93, { textureId: 'p:plaid-terracotta' }), it('fireplace', 50, 74), it('armchair', 30, 86), it('cushion', 62, 92), it('kitchen', 80, 78), it('vase', 76, 66, { z: 1 }),
      it('radio', 12, 80), it('teddy', 36, 77, { z: 1, scale: 0.8, label: 'Bramble' }), it('plant', 6, 94), it('books', 64, 82),
    ],
  },
  {
    id: 'dream', name: 'Dream home', blurb: 'Everything you ever pinned to a vision board.', icon: '✨', chapter: 'young-adult',
    wallpaper: P('clouds-sky'), floor: P('planks-honey'),
    build: () => [
      it('window', 30, 46), it('window', 62, 46, { textureId: 'p:stripes-rose' }), it('vines', 46, 21), it('fairylights', 46, 12), it('lantern', 82, 16, { on: true }), it('poster', 12, 40), it('door', 92, 59),
      it('rug', 50, 93), it('bed', 26, 85, { textureId: 'p:clouds-sky' }), it('sofa', 64, 88), it('bookshelf', 84, 77), it('monstera', 6, 92), it('floorlamp', 46, 84, { on: true }),
      it('radio', 76, 66, { z: 1 }), it('dresser', 76, 76, { z: -1 }), it('teddy', 34, 73, { z: 1, label: 'Wish' }), it('vase', 54, 93),
    ],
  },
  {
    id: 'empty', name: 'Empty room', blurb: 'A blank page. Build it exactly as you remember.', icon: '📄', chapter: 'young-adult',
    wallpaper: P('plain-cream'), floor: P('planks-oak'),
    build: () => [it('window', 46, 46), it('door', 90, 59), it('radio', 16, 90), it('bed', 30, 84)],
  },
]
export const templateById = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]

export type Neighbour = { id: string; name: string; look: Avatar; lines: string[] }
export const NEIGHBOURS: Neighbour[] = [
  { id: 'mrs-lau', name: 'Mrs. Lau', look: { skin: '#EBC09C', hair: '#CFC7BE', hairStyle: 'curly', outfit: '#6CC6EB', accessory: 'glasses' }, lines: ['Ah, you are back! Your window light was on all week.', 'I am drying persimmons on the balcony. Take one!', 'When you were small you used to wave at my cat.'] },
  { id: 'kai', name: 'Kai', look: { skin: '#D5A07A', hair: '#2F2A26', hairStyle: 'short', outfit: '#FFD35A', accessory: 'cap' }, lines: ['Race you to the end of the street!', 'I found a frog by the puddle. His name is Gary.', 'Did you hear the ice cream truck? I always hear it first.'] },
  { id: 'nora', name: 'Nora', look: { skin: '#F6D9C3', hair: '#F5875F', hairStyle: 'long', outfit: '#8FD18A', accessory: 'scarf' }, lines: ['The fireflies come out by the playground after sunset.', 'I am making a kite. It will definitely fly this time.', 'Want to build a blanket fort later?'] },
]

export const FLAVOURS = [
  { id: 'strawberry', name: 'Strawberry swirl', color: '#FFAFAE' },
  { id: 'matcha', name: 'Matcha', color: '#8FD18A' },
  { id: 'mango', name: 'Mango', color: '#FFD35A' },
  { id: 'taro', name: 'Taro', color: '#D9A8F0' },
  { id: 'chocolate', name: 'Chocolate', color: '#9C6B4E' },
  { id: 'vanilla', name: 'Vanilla bean', color: '#FFF6E3' },
]
