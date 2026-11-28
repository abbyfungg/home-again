import type { DesignKind, LifeChapter } from '../types'

export type Category = 'bedroom' | 'living' | 'furniture' | 'decor' | 'lighting' | 'personal' | 'plants' | 'textiles' | 'wallart'

export const CATEGORIES: { id: Category; name: string; icon: string }[] = [
  { id: 'bedroom', name: 'Bedroom', icon: '🛏' },
  { id: 'living', name: 'Living room', icon: '🛋' },
  { id: 'furniture', name: 'Furniture', icon: '🪑' },
  { id: 'decor', name: 'Decorations', icon: '🏺' },
  { id: 'lighting', name: 'Lighting', icon: '💡' },
  { id: 'personal', name: 'Personal', icon: '🧸' },
  { id: 'plants', name: 'Plants', icon: '🪴' },
  { id: 'textiles', name: 'Textiles', icon: '🧵' },
  { id: 'wallart', name: 'Wall art', icon: '🖼' },
]

export type Interact =
  | 'bed' | 'desk' | 'radio' | 'window' | 'teddy' | 'photo' | 'bookshelf' | 'lamp' | 'plant'
  | 'wardrobe' | 'door' | 'tv' | 'fireplace' | 'poster' | 'guestbook' | 'balcony' | 'kitchen' | 'generic'

export type Layer = 'wall' | 'rug' | 'floor'

export type FurnitureDef = {
  type: string
  name: string
  categories: Category[]
  layer: Layer
  /** width at scale 1 as % of stage width */
  w: number
  /** viewBox height for a 100-wide drawing */
  h: number
  color: string
  colorable: boolean
  texture?: DesignKind
  defaultTexture?: string
  interact: Interact
  chapters?: LifeChapter[]
  blurb: string
}

const F = (d: FurnitureDef) => d

export const FURNITURE: FurnitureDef[] = [
  F({ type: 'bed', name: 'Cosy bed', categories: ['bedroom', 'furniture', 'textiles'], layer: 'floor', w: 27, h: 62, color: '#E0A86A', colorable: true, texture: 'bedsheet', defaultTexture: 'p:gingham-rose', interact: 'bed', blurb: 'Where every story ends and starts again.' }),
  F({ type: 'bunkbed', name: 'Bunk bed', categories: ['bedroom', 'furniture'], layer: 'floor', w: 22, h: 118, color: '#8FD18A', colorable: true, texture: 'bedsheet', defaultTexture: 'p:stars-sky', interact: 'bed', chapters: ['childhood', 'teenage'], blurb: 'Top bunk is the best bunk. Obviously.' }),
  F({ type: 'nightstand', name: 'Bedside table', categories: ['bedroom', 'furniture'], layer: 'floor', w: 7.5, h: 100, color: '#F2CFA5', colorable: true, interact: 'generic', blurb: 'Holds a glass of water and a hundred secrets.' }),
  F({ type: 'wardrobe', name: 'Wardrobe', categories: ['bedroom', 'furniture'], layer: 'floor', w: 13, h: 160, color: '#FFAFAE', colorable: true, interact: 'wardrobe', blurb: 'Change your outfit. Maybe find Narnia.' }),
  F({ type: 'dresser', name: 'Chest of drawers', categories: ['bedroom', 'furniture'], layer: 'floor', w: 12, h: 78, color: '#6CC6EB', colorable: true, interact: 'generic', blurb: 'Socks, sweaters and old birthday cards.' }),
  F({ type: 'desk', name: 'Study desk', categories: ['bedroom', 'furniture'], layer: 'floor', w: 18, h: 62, color: '#E0A86A', colorable: true, interact: 'desk', blurb: 'Homework, doodles and diary entries.' }),
  F({ type: 'chair', name: 'Wooden chair', categories: ['furniture', 'living'], layer: 'floor', w: 6.5, h: 150, color: '#F5875F', colorable: true, interact: 'generic', blurb: 'Slightly wobbly. Perfect.' }),
  F({ type: 'bookshelf', name: 'Bookshelf', categories: ['furniture', 'living', 'bedroom'], layer: 'floor', w: 11, h: 145, color: '#B47E55', colorable: true, interact: 'bookshelf', blurb: 'Dog-eared favourites and keepsakes.' }),
  F({ type: 'armchair', name: 'Armchair', categories: ['living', 'furniture', 'textiles'], layer: 'floor', w: 13, h: 88, color: '#8FD18A', colorable: true, texture: 'artwork', defaultTexture: 'p:floral-sage', interact: 'generic', blurb: "Grandpa's chair. Still smells like tea." }),
  F({ type: 'sofa', name: 'Sofa', categories: ['living', 'furniture', 'textiles'], layer: 'floor', w: 25, h: 52, color: '#FFAFAE', colorable: true, texture: 'artwork', defaultTexture: 'p:plain-rose', interact: 'generic', blurb: 'Room for the whole family, and the cat.' }),
  F({ type: 'coffeetable', name: 'Coffee table', categories: ['living', 'furniture'], layer: 'floor', w: 13, h: 45, color: '#B47E55', colorable: true, interact: 'generic', blurb: 'Board games every Sunday.' }),
  F({ type: 'diningtable', name: 'Family table', categories: ['living', 'furniture', 'textiles'], layer: 'floor', w: 20, h: 55, color: '#E0A86A', colorable: true, texture: 'artwork', defaultTexture: 'p:gingham-sky', interact: 'generic', blurb: 'Dinner at seven. Everyone, phones away.' }),
  F({ type: 'floorlamp', name: 'Floor lamp', categories: ['lighting', 'living'], layer: 'floor', w: 6, h: 270, color: '#FFD35A', colorable: true, interact: 'lamp', blurb: 'A warm pool of light for reading.' }),
  F({ type: 'desklamp', name: 'Desk lamp', categories: ['lighting', 'bedroom'], layer: 'floor', w: 4.2, h: 110, color: '#6CC6EB', colorable: true, interact: 'lamp', blurb: 'Late-night study buddy.' }),
  F({ type: 'fairylights', name: 'Fairy lights', categories: ['lighting', 'decor', 'wallart'], layer: 'wall', w: 22, h: 24, color: '#FFD35A', colorable: true, interact: 'lamp', blurb: 'Tiny stars you can plug in.' }),
  F({ type: 'lantern', name: 'Paper lantern', categories: ['lighting', 'decor'], layer: 'wall', w: 7, h: 150, color: '#FFF6E3', colorable: true, interact: 'lamp', blurb: 'Glows like a little moon.' }),
  F({ type: 'rug', name: 'Round rug', categories: ['textiles', 'decor', 'living', 'bedroom'], layer: 'rug', w: 28, h: 34, color: '#D9A8F0', colorable: true, texture: 'rug', defaultTexture: 'p:scallop-butter', interact: 'generic', blurb: 'Best spot for lying on the floor and thinking.' }),
  F({ type: 'clock', name: 'Wall clock', categories: ['decor', 'wallart'], layer: 'wall', w: 5.5, h: 100, color: '#FFD35A', colorable: true, interact: 'generic', blurb: 'Tick, tock, five more minutes.' }),
  F({ type: 'vase', name: 'Flower vase', categories: ['decor', 'plants'], layer: 'floor', w: 4.5, h: 150, color: '#6CC6EB', colorable: true, interact: 'plant', blurb: 'Fresh from the garden.' }),
  F({ type: 'teddy', name: 'Teddy bear', categories: ['personal', 'bedroom'], layer: 'floor', w: 6, h: 110, color: '#E0A86A', colorable: true, interact: 'teddy', blurb: 'Your oldest friend.' }),
  F({ type: 'radio', name: 'Cassette radio', categories: ['personal', 'decor'], layer: 'floor', w: 8, h: 75, color: '#F5875F', colorable: true, interact: 'radio', blurb: 'Tune in to memories.' }),
  F({ type: 'photo', name: 'Photo frame', categories: ['personal', 'wallart'], layer: 'wall', w: 6, h: 120, color: '#E0A86A', colorable: true, interact: 'photo', blurb: 'A moment worth keeping.' }),
  F({ type: 'books', name: 'Book stack', categories: ['personal', 'decor'], layer: 'floor', w: 5, h: 70, color: '#F5875F', colorable: false, interact: 'bookshelf', blurb: 'Library books, very overdue.' }),
  F({ type: 'blocks', name: 'Toy blocks', categories: ['personal'], layer: 'floor', w: 6, h: 60, color: '#FFD35A', colorable: false, interact: 'generic', chapters: ['childhood'], blurb: 'A, B, C… and a castle.' }),
  F({ type: 'schoolbag', name: 'School bag', categories: ['personal'], layer: 'floor', w: 5.5, h: 100, color: '#FFAFAE', colorable: true, interact: 'generic', chapters: ['childhood', 'teenage'], blurb: 'Pencil case, lunch, one missing sock.' }),
  F({ type: 'guitar', name: 'Guitar', categories: ['personal'], layer: 'floor', w: 5.5, h: 250, color: '#E0A86A', colorable: true, interact: 'generic', chapters: ['teenage', 'young-adult'], blurb: 'Knows three chords. Plays them with feeling.' }),
  F({ type: 'snacks', name: 'Snack pile', categories: ['personal'], layer: 'floor', w: 6, h: 70, color: '#FFD35A', colorable: false, interact: 'generic', chapters: ['teenage', 'young-adult'], blurb: 'Exam-season fuel.' }),
  F({ type: 'laundry', name: 'Laundry basket', categories: ['personal', 'bedroom'], layer: 'floor', w: 7, h: 80, color: '#F2CFA5', colorable: true, interact: 'generic', chapters: ['young-adult', 'teenage'], blurb: 'It is clean. Probably.' }),
  F({ type: 'plant', name: 'Potted plant', categories: ['plants', 'decor'], layer: 'floor', w: 6, h: 130, color: '#F5875F', colorable: true, interact: 'plant', blurb: 'Talk to it. It helps.' }),
  F({ type: 'monstera', name: 'Monstera', categories: ['plants'], layer: 'floor', w: 9, h: 140, color: '#FFF6E3', colorable: true, interact: 'plant', blurb: 'Grew three new leaves this spring.' }),
  F({ type: 'cactus', name: 'Little cactus', categories: ['plants'], layer: 'floor', w: 3.5, h: 130, color: '#FFAFAE', colorable: true, interact: 'plant', blurb: 'Low maintenance, high personality.' }),
  F({ type: 'hangingplant', name: 'Hanging plant', categories: ['plants', 'wallart'], layer: 'wall', w: 7, h: 130, color: '#F2CFA5', colorable: true, interact: 'plant', blurb: 'Trailing ivy, slowly taking over.' }),
  F({ type: 'beanbag', name: 'Beanbag', categories: ['textiles', 'living', 'bedroom'], layer: 'floor', w: 10, h: 75, color: '#FFD35A', colorable: true, texture: 'artwork', defaultTexture: 'p:dots-butter', interact: 'generic', chapters: ['teenage', 'young-adult', 'childhood'], blurb: 'Sit down. Never get up.' }),
  F({ type: 'poster', name: 'Poster', categories: ['wallart', 'decor'], layer: 'wall', w: 8, h: 135, color: '#FFF6E3', colorable: true, texture: 'poster', interact: 'poster', blurb: 'Draw your own or pick a print.' }),
  F({ type: 'pennant', name: 'Pennant', categories: ['wallart'], layer: 'wall', w: 9, h: 55, color: '#F5875F', colorable: true, interact: 'generic', blurb: 'Go team!' }),
  F({ type: 'wallshelf', name: 'Wall shelf', categories: ['wallart', 'decor'], layer: 'wall', w: 13, h: 50, color: '#B47E55', colorable: true, interact: 'bookshelf', blurb: 'Trinkets, trophies and tiny treasures.' }),
  F({ type: 'calendar', name: 'Calendar', categories: ['wallart', 'decor'], layer: 'wall', w: 5, h: 125, color: '#FFAFAE', colorable: true, interact: 'generic', blurb: 'Summer holidays circled in red.' }),
  F({ type: 'window', name: 'Window', categories: ['decor', 'textiles', 'wallart'], layer: 'wall', w: 17, h: 95, color: '#FFF6E3', colorable: true, texture: 'curtains', defaultTexture: 'p:floral-cream', interact: 'window', blurb: 'Look outside at your neighbourhood.' }),
  F({ type: 'tv', name: 'Old TV', categories: ['living', 'decor'], layer: 'floor', w: 11, h: 95, color: '#F5875F', colorable: true, interact: 'tv', blurb: 'Saturday morning cartoons.' }),
  F({ type: 'fireplace', name: 'Fireplace', categories: ['living'], layer: 'floor', w: 17, h: 88, color: '#F5875F', colorable: true, interact: 'fireplace', blurb: 'Crackles on snowy nights.' }),
  F({ type: 'door', name: 'Front door', categories: ['decor'], layer: 'wall', w: 9.5, h: 205, color: '#4FB36F', colorable: true, interact: 'door', blurb: 'The neighbourhood is waiting.' }),
  F({ type: 'balcony', name: 'Balcony doors', categories: ['decor', 'living'], layer: 'wall', w: 19, h: 125, color: '#FFF6E3', colorable: true, interact: 'balcony', blurb: 'Plants, laundry and the city humming below.' }),
  F({ type: 'kitchen', name: 'Kitchen counter', categories: ['living', 'furniture'], layer: 'floor', w: 20, h: 70, color: '#8FD18A', colorable: true, interact: 'kitchen', blurb: 'Something good is always cooking.' }),
  F({ type: 'fridge', name: 'Fridge', categories: ['living', 'furniture'], layer: 'floor', w: 9, h: 190, color: '#A6E1F5', colorable: true, interact: 'generic', blurb: 'Covered in magnets and drawings.' }),
  F({ type: 'kite', name: 'Kite', categories: ['personal', 'wallart'], layer: 'wall', w: 6, h: 160, color: '#D9A8F0', colorable: true, interact: 'generic', chapters: ['childhood'], blurb: 'Waiting for a windy day.' }),
  F({ type: 'globe', name: 'Desk globe', categories: ['personal', 'decor'], layer: 'floor', w: 4.5, h: 125, color: '#6CC6EB', colorable: true, interact: 'generic', blurb: 'Spin it and point. That is where we will go.' }),
  F({ type: 'guestbook', name: 'Guestbook stand', categories: ['decor'], layer: 'floor', w: 7, h: 120, color: '#B47E55', colorable: true, interact: 'guestbook', blurb: 'Leave a note for whoever lives here.' }),
  F({ type: 'vines', name: 'Hanging vines', categories: ['plants', 'decor', 'wallart'], layer: 'wall', w: 30, h: 34, color: '#FFB8C8', colorable: true, interact: 'plant', blurb: 'Trailing ivy with little pink bell flowers.' }),
  F({ type: 'cushion', name: 'Floor cushion', categories: ['textiles', 'living'], layer: 'floor', w: 7, h: 50, color: '#D9A8F0', colorable: true, texture: 'artwork', defaultTexture: 'p:hearts-rose', interact: 'generic', blurb: 'Plump and perfect for movie night.' }),
]

export const furnitureDef = (type: string): FurnitureDef =>
  FURNITURE.find((f) => f.type === type) ?? FURNITURE[0]

export const WALL_BOTTOM = 59
