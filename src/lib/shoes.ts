import type { Trouser } from './data'
import { bottomName, type Kind } from './bottoms'
import { dist, lum } from './color'

/* ---------- Editable data ---------- */

export type StyleId = 'oxford' | 'derby' | 'loafer' | 'monk' | 'chelsea' | 'desert' | 'sneaker' | 'casual' | 'trainer'
export type LeatherKey = 'black' | 'brown' | 'tan' | 'burgundy'
export type ShoeColor = { key: string; name: string; hex: string; sole: string; suede?: boolean; leather?: LeatherKey }
export type ShoeStyle = { id: StyleId; name: string; noun: string; note: string; colors: ShoeColor[] }
/** One pair: a style in a colour. `id` is "style-colour", e.g. "oxford-black". */
export type Shoe = { id: string; style: StyleId; name: string; hex: string; sole: string; suede: boolean; leather?: LeatherKey }

const BLACK: ShoeColor = { key: 'black', name: 'Black', hex: '#1D1D1F', sole: '#111112', leather: 'black' }
const BROWN: ShoeColor = { key: 'brown', name: 'Dark brown', hex: '#54331F', sole: '#24170F', leather: 'brown' }
const TAN: ShoeColor = { key: 'tan', name: 'Tan', hex: '#A9693A', sole: '#3A2416', leather: 'tan' }
const BURGUNDY: ShoeColor = { key: 'burgundy', name: 'Burgundy', hex: '#5A1F27', sole: '#1E1012', leather: 'burgundy' }

export const SHOE_STYLES: ShoeStyle[] = [
  { id: 'oxford', name: 'Oxford', noun: 'Oxfords', note: 'Closed lacing, most formal', colors: [BLACK, BROWN, TAN, BURGUNDY] },
  { id: 'derby', name: 'Derby', noun: 'Derby shoes', note: 'Open lacing, formal to smart', colors: [BLACK, BROWN, TAN, BURGUNDY] },
  { id: 'loafer', name: 'Loafer', noun: 'loafers', note: 'Slip-on, smart casual', colors: [BLACK, BROWN, TAN, BURGUNDY, { key: 'beige', name: 'Beige suede', hex: '#C2A27C', sole: '#5A4028', suede: true, leather: 'tan' }] },
  { id: 'monk', name: 'Monk strap', noun: 'monk straps', note: 'Buckled, dressy', colors: [BLACK, BROWN, TAN] },
  { id: 'chelsea', name: 'Chelsea boot', noun: 'Chelsea boots', note: 'Ankle boot, elastic side', colors: [BLACK, BROWN, { key: 'suede', name: 'Brown suede', hex: '#8A6240', sole: '#2A1D14', suede: true, leather: 'brown' }, { key: 'gray', name: 'Gray suede', hex: '#77757A', sole: '#1D1D1F', suede: true, leather: 'black' }] },
  { id: 'desert', name: 'Desert boot', noun: 'desert boots', note: 'Soft suede, casual', colors: [{ key: 'sand', name: 'Sand suede', hex: '#BE9A6C', sole: '#D9BE93', suede: true, leather: 'tan' }, { key: 'brown', name: 'Brown suede', hex: '#6B4629', sole: '#D2B488', suede: true, leather: 'brown' }, { key: 'navy', name: 'Navy suede', hex: '#2A3654', sole: '#D2B488', suede: true, leather: 'brown' }] },
  { id: 'sneaker', name: 'White sneaker', noun: 'sneakers', note: 'Clean, goes with most', colors: [{ key: 'white', name: 'White', hex: '#F4F3EF', sole: '#FBFAF7' }] },
  { id: 'casual', name: 'Coloured sneaker', noun: 'sneakers', note: 'Relaxed, adds colour', colors: [{ key: 'navy', name: 'Navy', hex: '#26345A', sole: '#F5F3EC' }, { key: 'black', name: 'Black', hex: '#232325', sole: '#F5F3EC' }, { key: 'gray', name: 'Gray', hex: '#8E9094', sole: '#F5F3EC' }, { key: 'olive', name: 'Olive', hex: '#5D6040', sole: '#F1ECDD' }, { key: 'tan', name: 'Tan', hex: '#B58455', sole: '#F1ECDD' }, { key: 'burgundy', name: 'Burgundy', hex: '#6A2531', sole: '#F1ECDD' }] },
  { id: 'trainer', name: 'Running shoe', noun: 'running shoes', note: 'Cushioned, for sport', colors: [{ key: 'black', name: 'Black', hex: '#26272A', sole: '#F2F2F0' }, { key: 'white', name: 'White', hex: '#EFEFEC', sole: '#FAFAF8' }, { key: 'gray', name: 'Gray', hex: '#9A9DA2', sole: '#F4F4F2' }, { key: 'navy', name: 'Navy', hex: '#24345C', sole: '#F4F4F2' }] },
]
export const styleOf = (id: StyleId) => SHOE_STYLES.find((s) => s.id === id) || SHOE_STYLES[0]
const SHOES: Shoe[] = SHOE_STYLES.flatMap((s) => s.colors.map((c) => ({ id: `${s.id}-${c.key}`, style: s.id, name: `${c.name} ${s.noun}`, hex: c.hex, sole: c.sole, suede: !!c.suede, leather: c.leather })))
export const isShoe = (id: unknown): id is string => SHOES.some((s) => s.id === id)
export const shoeById = (id: string): Shoe => SHOES.find((s) => s.id === id) || SHOES[0]

/** Styles a type can be worn with at all. Track pants only ever take sports shoes. */
export const STYLES_FOR: Record<Kind, StyleId[]> = {
  formal: ['oxford', 'derby', 'loafer', 'monk', 'chelsea', 'sneaker'],
  chinos: ['loafer', 'desert', 'derby', 'sneaker', 'chelsea', 'casual', 'monk', 'oxford'],
  jeans: ['sneaker', 'derby', 'chelsea', 'desert', 'casual', 'loafer', 'monk', 'trainer'],
  track: ['trainer', 'sneaker', 'casual'],
}

/* ---------- Recommendations ---------- */

const COOL_DARK = ['Black', 'Charcoal Gray', 'Dark Gray', 'Medium Gray', 'Steel Gray', 'Stone Gray', 'Light Gray', 'Navy Blue', 'Midnight Blue', 'Gray']
/** The leather that suits a bottom: black for cool neutrals, tan for light colours, dark brown for the rest. */
export const leatherTone = (t: Trouser): LeatherKey => (COOL_DARK.includes(t.name) ? 'black' : lum(t.hex) > 0.45 ? 'tan' : 'brown')

/** Shoes in order of preference before colour clashes are removed. `dressy` means a jacket or tie is worn. */
function wishList(t: Trouser, k: Kind, dressy: boolean): string[] {
  const tone = leatherTone(t)
  const navy = /Navy|Midnight/.test(t.name)
  if (k === 'track') {
    if (lum(t.hex) > 0.3) return ['trainer-white', 'trainer-navy', 'sneaker-white', 'trainer-black']
    return ['trainer-white', t.name === 'Navy' ? 'trainer-gray' : 'trainer-black', 'sneaker-white', 'trainer-gray']
  }
  if (k === 'jeans') {
    if (t.name === 'Black') return dressy ? ['chelsea-black', 'derby-black', 'sneaker-white'] : ['sneaker-white', 'chelsea-black', 'derby-black']
    if (t.name === 'Gray') return dressy ? ['chelsea-black', 'derby-black', 'sneaker-white'] : ['sneaker-white', 'chelsea-black', 'casual-navy']
    if (t.name === 'White') return dressy ? ['loafer-tan', 'desert-sand', 'sneaker-white'] : ['sneaker-white', 'loafer-tan', 'desert-sand']
    return dressy ? ['derby-brown', 'chelsea-suede', 'sneaker-white', 'derby-tan'] : ['sneaker-white', 'derby-brown', 'chelsea-suede', 'desert-brown']
  }
  if (k === 'chinos') {
    if (t.name === 'Black') return dressy ? ['loafer-black', 'derby-black', 'chelsea-black'] : ['loafer-black', 'sneaker-white', 'chelsea-black']
    if (tone === 'black' && !navy) return dressy ? ['loafer-black', 'derby-black', 'desert-navy'] : ['sneaker-white', 'loafer-black', 'desert-navy']
    if (tone === 'tan') return dressy ? ['loafer-tan', 'derby-brown', 'desert-brown', 'loafer-brown'] : ['loafer-tan', 'sneaker-white', 'desert-brown', 'desert-sand']
    return dressy ? ['loafer-brown', 'derby-brown', 'desert-sand', 'loafer-tan', 'derby-tan', 'loafer-burgundy'] : ['loafer-brown', 'desert-sand', 'sneaker-white', 'loafer-tan', 'desert-navy']
  }
  if (t.name === 'Black') return dressy ? ['oxford-black', 'loafer-black', 'derby-black'] : ['derby-black', 'loafer-black', 'oxford-black']
  if (navy) return dressy ? ['oxford-black', 'oxford-brown', 'monk-brown'] : ['derby-black', 'loafer-brown', 'monk-brown']
  if (tone === 'black') return dressy ? ['oxford-black', 'monk-black', 'loafer-burgundy'] : ['derby-black', 'loafer-black', 'loafer-burgundy']
  if (tone === 'tan') return dressy ? ['oxford-tan', 'derby-brown', 'monk-brown'] : ['loafer-tan', 'derby-brown', 'monk-brown']
  return dressy ? ['oxford-brown', 'monk-brown', 'derby-tan', 'oxford-tan', 'loafer-tan', 'oxford-black'] : ['derby-brown', 'loafer-brown', 'monk-tan', 'derby-tan', 'loafer-tan', 'derby-black']
}

/** One line on why a shoe suits a bottom. */
function reasonFor(s: Shoe, t: Trouser, k: Kind, dressy: boolean): string {
  const b = bottomName(t, k).toLowerCase()
  const c = s.name
  switch (s.style) {
    case 'oxford': return `${c} have closed lacing, the dressiest finish for ${b}${dressy ? ' with a jacket or tie' : ''}.`
    case 'derby': return k === 'jeans' ? `${c} smarten up ${b} without looking stiff.` : `${c} are neat but a touch more relaxed than Oxfords, right for ${b}.`
    case 'loafer': return k === 'formal' ? `${c} keep ${b} polished with no laces to fuss over.` : `${c} are the easy smart-casual match for ${b}.`
    case 'monk': return `${c} bring a buckle instead of laces, a dressy change with ${b}.`
    case 'chelsea': return `${c} have a slim ankle that sits cleanly under ${b}.`
    case 'desert': return `${c} add soft texture that suits cotton and denim, a good casual match for ${b}.`
    case 'sneaker': return k === 'track' ? `Plain white sneakers make ${b} neat enough for errands and travel.` : `Clean white sneakers keep ${b} fresh and casual.`
    case 'casual': return `${c} add quiet colour and stand apart from ${b}.`
    case 'trainer': return k === 'track' ? `${c} are made for movement, the natural partner for ${b}.` : `${c} are sporty, best kept for relaxed days with ${b}.`
  }
}

export type ShoeRec = { shoe: Shoe; reason: string }
/** The top three pairs for an outfit, best first. */
export function shoeRecs(t: Trouser, k: Kind, dressy: boolean): ShoeRec[] {
  const list = wishList(t, k, dressy).map(shoeById)
  // Brown shoes that nearly copy the trouser colour look like a mistake; black and white never do.
  const clear = list.filter((s) => lum(s.hex) < 0.02 || lum(s.hex) > 0.8 || dist(s.hex, t.hex) > 42)
  return [...clear, ...list.filter((s) => !clear.includes(s))].slice(0, 3).map((shoe) => ({ shoe, reason: reasonFor(shoe, t, k, dressy) }))
}
/** `want` if the type allows that style, otherwise the first recommendation. */
export const shoeFor = (t: Trouser, k: Kind, dressy: boolean, want?: string): Shoe =>
  want && isShoe(want) && STYLES_FOR[k].includes(shoeById(want).style) ? shoeById(want) : shoeRecs(t, k, dressy)[0].shoe

/** Belt leather: the shoe's own leather, or for sneakers the leather that suits the trousers. */
export const beltLeather = (s: Shoe, t: Trouser): LeatherKey => s.leather || leatherTone(t)

/** "The right shoes for every bottom": three all-round pairs per type. */
export const SHOE_GUIDE: { title: string; k: Kind; t: number; shoes: [string, string][] }[] = [
  { title: 'Formal pants', k: 'formal', t: 7, shoes: [['oxford-black', 'The safest pair for suits, interviews and events.'], ['derby-brown', 'For navy, beige and brown on ordinary office days.'], ['loafer-black', 'Polished without laces when no tie is worn.']] },
  { title: 'Trousers / chinos', k: 'chinos', t: 11, shoes: [['loafer-tan', 'Smart casual with almost every chino colour.'], ['desert-brown', 'Soft suede that matches the feel of cotton.'], ['sneaker-white', 'Weekend chinos, kept clean and simple.']] },
  { title: 'Jeans', k: 'jeans', t: 102, shoes: [['sneaker-white', 'Works with every denim colour.'], ['derby-brown', 'Lifts dark or mid blue jeans for dinner.'], ['chelsea-suede', 'A slim boot for cooler days.']] },
  { title: 'Track pants', k: 'track', t: 201, shoes: [['trainer-white', 'Cushioned and sporty, as intended.'], ['trainer-black', 'Hides dirt and suits dark track pants.'], ['sneaker-white', 'For travel and errands rather than sport.']] },
]
