/** Name rules for player and home names: required, sensible length, no bad language. */
const BLOCKED = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'asshole', 'bastard', 'slut', 'whore', 'nigger', 'nigga', 'fag', 'retard', 'rape', 'nazi', 'hitler', 'porn', 'sex', 'penis', 'vagina', 'boob', 'tits', 'damn', 'crap', 'piss', 'wank', 'twat', 'kys']
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i', '|': 'i' }
const squash = (s: string) => s.toLowerCase().split('').map((c) => LEET[c] ?? c).join('').replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1')

export const LIMITS = { player: { min: 2, max: 16 }, home: { min: 2, max: 30 } }

export function checkName(raw: string, kind: 'player' | 'home'): string | null {
  const v = raw.trim()
  const { min, max } = LIMITS[kind]
  const what = kind === 'player' ? 'your name' : 'a name for your home'
  if (!v) return `Please add ${what}.`
  if (v.length < min) return `That's a bit short. Use at least ${min} letters.`
  if (v.length > max) return `That's too long. Keep it to ${max} characters.`
  if (!/^[\p{L}\p{N} '’.\-!&,]+$/u.test(v)) return 'Use letters, numbers, spaces and simple punctuation only.'
  if (!/\p{L}/u.test(v)) return 'Include at least one letter.'
  const flat = squash(v)
  if (BLOCKED.some((w) => flat.includes(squash(w)))) return "Let's keep it friendly. Please pick another name."
  return null
}
