export type Motif =
  | 'plain' | 'stripes' | 'gingham' | 'dots' | 'stars' | 'floral' | 'hearts'
  | 'clouds' | 'plaid' | 'waves' | 'leaves' | 'checker' | 'planks' | 'tatami' | 'terrazzo' | 'scallop'

export type PatternPreset = { id: string; name: string; motif: Motif; base: string; ink: string }

export const PALETTE = {
  cream: '#FFF6E3',
  oat: '#F2CFA5',
  sage: '#8FD18A',
  rose: '#FFAFAE',
  sky: '#6CC6EB',
  butter: '#FFD35A',
  terracotta: '#F5875F',
  lilac: '#D9A8F0',
  forest: '#4FB36F',
  walnut: '#6B4F3A',
}

export const SWATCHES = [
  '#FFF6E3', '#F2CFA5', '#8FD18A', '#FFAFAE', '#6CC6EB', '#FFD35A', '#F5875F', '#D9A8F0', '#4FB36F', '#6B4F3A',
  '#FFFFFF', '#FFE3A8', '#A6E1F5', '#C9B3D9', '#9C6B4E', '#2F2A26',
]

/** Fabrics, wallpapers & floors share one preset library. */
export const PATTERNS: PatternPreset[] = [
  { id: 'plain-cream', name: 'Cream', motif: 'plain', base: '#FFF6E3', ink: '#E6D7C3' },
  { id: 'gingham-rose', name: 'Rose gingham', motif: 'gingham', base: '#FFE3E0', ink: '#FFAFAE' },
  { id: 'gingham-sky', name: 'Sky gingham', motif: 'gingham', base: '#E3F6FC', ink: '#6CC6EB' },
  { id: 'stars-sky', name: 'Starry night', motif: 'stars', base: '#6CC6EB', ink: '#FFF6E3' },
  { id: 'stars-lilac', name: 'Lilac stars', motif: 'stars', base: '#F3DDFA', ink: '#FFD35A' },
  { id: 'floral-cream', name: 'Grandma floral', motif: 'floral', base: '#FFF6E3', ink: '#FFAFAE' },
  { id: 'floral-sage', name: 'Garden floral', motif: 'floral', base: '#C8EBC0', ink: '#FFF6E3' },
  { id: 'dots-butter', name: 'Butter dots', motif: 'dots', base: '#F3DE9E', ink: '#FFF6E3' },
  { id: 'stripes-sage', name: 'Sage stripe', motif: 'stripes', base: '#DDF3D5', ink: '#8FD18A' },
  { id: 'stripes-rose', name: 'Candy stripe', motif: 'stripes', base: '#FFE3E0', ink: '#FFAFAE' },
  { id: 'hearts-rose', name: 'Hearts', motif: 'hearts', base: '#FFD9D6', ink: '#F5875F' },
  { id: 'clouds-sky', name: 'Daydream clouds', motif: 'clouds', base: '#A6E1F5', ink: '#FFF6E3' },
  { id: 'plaid-terracotta', name: 'Cabin plaid', motif: 'plaid', base: '#FFA889', ink: '#9C5A47' },
  { id: 'plaid-forest', name: 'Forest plaid', motif: 'plaid', base: '#6FCB7A', ink: '#5E6F58' },
  { id: 'waves-sky', name: 'Harbour waves', motif: 'waves', base: '#CDEFFB', ink: '#6CC6EB' },
  { id: 'leaves-forest', name: 'Leafy', motif: 'leaves', base: '#E2F5DA', ink: '#4FB36F' },
  { id: 'scallop-butter', name: 'Scallops', motif: 'scallop', base: '#FFF0BF', ink: '#FFD35A' },
  { id: 'plain-sage', name: 'Sage', motif: 'plain', base: '#C2EBB8', ink: '#B5C3AA' },
  { id: 'plain-rose', name: 'Dusty rose', motif: 'plain', base: '#FFCFC9', ink: '#E2B6AB' },
  { id: 'plain-sky', name: 'Pale sky', motif: 'plain', base: '#BDE8F8', ink: '#B2CAD5' },
  // floors
  { id: 'planks-oak', name: 'Oak planks', motif: 'planks', base: '#F0C48E', ink: '#B98E64' },
  { id: 'planks-walnut', name: 'Walnut planks', motif: 'planks', base: '#B47E55', ink: '#7A5640' },
  { id: 'planks-honey', name: 'Honey planks', motif: 'planks', base: '#F7D39A', ink: '#E0A86A' },
  { id: 'tatami', name: 'Tatami', motif: 'tatami', base: '#E9E0A0', ink: '#B4AA72' },
  { id: 'checker-sky', name: 'Kitchen tiles', motif: 'checker', base: '#FFF6E3', ink: '#A6E1F5' },
  { id: 'checker-rose', name: 'Rose tiles', motif: 'checker', base: '#FFF6E3', ink: '#FFAFAE' },
  { id: 'terrazzo', name: 'Terrazzo', motif: 'terrazzo', base: '#EFE4D6', ink: '#F5875F' },
  { id: 'carpet-lilac', name: 'Lilac carpet', motif: 'plain', base: '#E8CBF5', ink: '#CDAEC0' },
]

export const FABRIC_PRESETS = PATTERNS.filter((p) => !['planks', 'tatami', 'checker', 'terrazzo'].includes(p.motif))
export const WALL_PRESETS = PATTERNS.filter((p) => !['planks', 'tatami', 'terrazzo'].includes(p.motif))
export const FLOOR_PRESETS = PATTERNS.filter((p) => ['planks', 'tatami', 'checker', 'terrazzo', 'plain', 'gingham'].includes(p.motif))

export const patternById = (id: string) => PATTERNS.find((p) => p.id === id)
