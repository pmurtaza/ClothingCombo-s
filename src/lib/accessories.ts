import { SH, type Trouser } from './data'
import { TOPS, beltOk, bottomName, jacketOk, kindFor, kindInfo, tieOk, topFor, type Kind, type TopId } from './bottoms'
import { figureSvg } from './figure'
import { byN, dist, jacketOf, jackets, lum } from './outfit'
import { beltLeather, shoeById, shoeFor, shoeRecs, type LeatherKey } from './shoes'

/* ---------- Editable data ---------- */

export type MetalKey = 'silver' | 'gold'
export type Leather = { key: LeatherKey; name: string; belt: string }
export type Metal = { key: MetalKey; name: string; hex: string; face: string }
export type Swatch = { name: string; hex: string }
export type Rec = Swatch & { reason: string }

/** Belt and watch strap leathers. The one in use follows the shoes (see beltLeather in shoes.ts). */
export const LEATHERS: Leather[] = [
  { key: 'black', name: 'Black leather', belt: '#1B1B1C' },
  { key: 'brown', name: 'Dark brown leather', belt: '#4A2F1E' },
  { key: 'tan', name: 'Tan leather', belt: '#A9693A' },
  { key: 'burgundy', name: 'Burgundy leather', belt: '#5A1F27' },
]
export const METALS: Metal[] = [
  { key: 'silver', name: 'Silver case', hex: '#C9CDD1', face: '#1F2A3A' },
  { key: 'gold', name: 'Gold case', hex: '#D2A93C', face: '#F3EAD0' },
]
/** Shared colour palette for tie, pocket square and socks. */
export const ACC_COLORS: Swatch[] = [
  { name: 'Black', hex: '#1A1A1A' },
  { name: 'Charcoal', hex: '#3E4043' },
  { name: 'Gray', hex: '#8A8C8E' },
  { name: 'Silver', hex: '#BDC0C2' },
  { name: 'White', hex: '#F2EFE8' },
  { name: 'Cream', hex: '#E8DCC0' },
  { name: 'Navy', hex: '#1F2A4A' },
  { name: 'Slate blue', hex: '#5C6B85' },
  { name: 'Light blue', hex: '#A9BFDC' },
  { name: 'Teal', hex: '#2F5560' },
  { name: 'Forest green', hex: '#1F4630' },
  { name: 'Olive', hex: '#5D5B3A' },
  { name: 'Burgundy', hex: '#6B2230' },
  { name: 'Plum', hex: '#4D2C45' },
  { name: 'Dusty rose', hex: '#C99A98' },
  { name: 'Rust', hex: '#A05A33' },
  { name: 'Mustard', hex: '#C9993A' },
  { name: 'Dark brown', hex: '#4A3426' },
  { name: 'Tan', hex: '#B08A5E' },
]
export const PAGE_COLORS = ['#1B1B1C', '#4A2F1E', '#A9744A', '#C9CDD1', '#D2A93C']

const TIE_ORDER_WARM = ['Burgundy', 'Navy', 'Forest green', 'Dark brown', 'Rust', 'Charcoal', 'Plum', 'Teal', 'Olive', 'Black', 'Slate blue', 'Silver', 'Mustard', 'Dusty rose']
const TIE_ORDER_COOL = ['Navy', 'Burgundy', 'Forest green', 'Charcoal', 'Slate blue', 'Plum', 'Teal', 'Dark brown', 'Black', 'Olive', 'Silver', 'Dusty rose', 'Mustard']

export const RULES: [string, string][] = [
  ['Belt and shoes match', 'Wear the same leather on both, in the same shade. Black with black, brown with brown. The watch strap follows the same colour. With sneakers, choose the belt to suit the trousers instead.'],
  ['Black leather for dark formal pants', 'Black, gray, charcoal and navy formal pants look sharpest with black leather. Brown or tan suits earth tones, greens, light colours, and most chinos and jeans.'],
  ['Track pants take sports shoes only', 'Running shoes or clean sneakers. Leave out the belt, tie, pocket square and blazer, and wear a t-shirt, polo, hoodie or sweatshirt.'],
  ['Metal follows the colour temperature', 'Silver cases and buckles go with cool colours such as blues, grays and greens. Gold goes with warm ones such as khaki, brown, rust and burgundy.'],
  ['Socks match the trousers, not the shoes', 'Choose socks a shade darker than the trousers so the leg looks like one unbroken line down to the shoe.'],
  ['The tie is darker than the shirt', 'A tie that is lighter than, or the same colour as, the shirt disappears. Keep it clearly darker and not a copy of the shirt.'],
  ['The pocket square echoes, never copies', 'Pick a colour that already appears in the outfit, such as the shirt or plain white, but never the exact colour of the tie.'],
]

/* ---------- Mix model ---------- */

export type Mix = {
  t: number
  kind: Kind
  s: string
  top: TopId
  jacket: boolean
  /** Which jacket, when it came from the builder. Otherwise the guide's first pick for the trousers. */
  jacketKey?: string
  tie: boolean
  shoe: string
  metal: MetalKey
  tieC: string
  pocket: string
  sock: string
}
/** Optional manual picks laid over the recommendations. */
export type Overrides = Partial<Pick<Mix, 'shoe' | 'metal' | 'tieC' | 'pocket' | 'sock'>>

export const leatherOf = (k: LeatherKey) => LEATHERS.find((l) => l.key === k) || LEATHERS[0]
export const metalOf = (k: MetalKey) => METALS.find((m) => m.key === k) || METALS[0]

const hx = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
const mulHex = (h: string, f: number) => '#' + [1, 3, 5].map((i) => hx(parseInt(h.slice(i, i + 2), 16) * f)).join('')
const paletteHex = (name: string) => (ACC_COLORS.find((c) => c.name === name) || ACC_COLORS[0]).hex
const shirtHex = (s: string) => SH[s] || '#FFFFFF'
const lc = (s: string) => s.toLowerCase()

/** Jacket colour shown when the jacket is on: the chosen one, or the guide's first recommendation for this trouser. */
export const jacketHex = (t: Trouser, key?: string) => (key && jacketOf(t, key).hex) || jackets(t)[1]?.hex || t.hex
export const isWarm = (t: Trouser) => {
  const [r, , b] = [1, 3, 5].map((i) => parseInt(t.hex.slice(i, i + 2), 16))
  return r - b >= 18
}

/* ---------- Recommendation rules (small pure functions) ---------- */

/** The belt that goes with a pair, or null when none is worn. */
export function beltFor(shoe: string, t: Trouser, k: Kind): { leather: Leather; reason: string } | null {
  if (!beltOk(k)) return null
  const s = shoeById(shoe)
  const leather = leatherOf(beltLeather(s, t))
  const b = lc(bottomName(t, k))
  if (!s.leather) return { leather, reason: `Sneakers do not need a matching belt, so ${lc(leather.name)} is chosen to suit ${b}.` }
  return { leather, reason: s.suede ? `${leather.name} is the closest match to ${lc(s.name)}.` : `The belt matches the shoes: ${lc(leather.name)} with ${s.name.charAt(0).toLowerCase() + s.name.slice(1)}.` }
}

/** Watch case and buckle: silver for cool trousers, gold for warm. */
export function metalRec(t: Trouser, noun = 'trousers'): { key: MetalKey; reason: string } {
  return isWarm(t)
    ? { key: 'gold', reason: `Gold suits the warm tone of ${lc(t.name)} ${noun}.` }
    : { key: 'silver', reason: `Silver suits the cool tone of ${lc(t.name)} ${noun}.` }
}

/** Socks: the trouser colour, slightly darker. */
export function sockRec(t: Trouser, k?: Kind): Rec {
  if (k === 'track') return { name: 'White', hex: ACC_COLORS.find((c) => c.name === 'White')!.hex, reason: 'Plain white sports socks are the natural choice with track pants and trainers.' }
  const f = lum(t.hex) > 0.7 ? 0.85 : 0.78
  return { name: 'Trouser match', hex: mulHex(t.hex, f), reason: `Socks match the trousers, one shade darker, not the shoes.` }
}

/** Tie colours that are clearly darker than the shirt and not the same colour as it. Best first. */
export function tieRecs(t: Trouser, shirt: string): Rec[] {
  const sh = shirtHex(shirt)
  const order = isWarm(t) ? TIE_ORDER_WARM : TIE_ORDER_COOL
  const ranked = order.map((n) => ACC_COLORS.find((c) => c.name === n)!).filter(Boolean)
  const dark = ranked.filter((c) => lum(c.hex) < lum(sh) - 0.03 && dist(c.hex, sh) > 60 && dist(c.hex, t.hex) > 28)
  if (dark.length) return dark.slice(0, 4).map((c) => ({ ...c, reason: `${c.name} is darker than the ${lc(shirt)} shirt and stands apart from the trousers.` }))
  // Dark shirt: nothing can be darker, so go for clear contrast instead.
  const alt = ranked.filter((c) => dist(c.hex, sh) > 90 && dist(c.hex, t.hex) > 28)
  return alt.slice(0, 3).map((c) => ({ ...c, reason: `On a ${lc(shirt)} shirt a darker tie is lost, so ${lc(c.name)} gives clear contrast.` }))
}

/** Pocket squares that echo the outfit but never equal the tie. */
export function pocketRecs(t: Trouser, shirt: string, tie: boolean, tieHex: string, jacketKey?: string): Rec[] {
  const sh = shirtHex(shirt)
  const jh = jacketHex(t, jacketKey)
  const white = ACC_COLORS.find((c) => c.name === 'White')!
  const cands: Rec[] = [
    { name: `${shirt} (shirt)`, hex: sh, reason: `Echoes the ${lc(shirt)} shirt.` },
    { ...white, reason: 'Plain white is the safe classic and echoes the shirt collar.' },
    { name: `${t.name} (trousers)`, hex: t.hex, reason: `Echoes the ${lc(t.name)} trousers.` },
  ]
  const ok: Rec[] = []
  for (const c of cands) {
    if (dist(c.hex, jh) < 38) continue
    if (tie && dist(c.hex, tieHex) < 45) continue
    if (ok.some((o) => dist(o.hex, c.hex) < 14)) continue
    ok.push(c)
  }
  return ok.length ? ok : [{ ...white, reason: 'Plain white works with almost any jacket.' }]
}

/** Full recommended mix. Anything that does not suit the type (tie with track pants, say) is switched off here. */
export function recommend(tn: number, s: string, wantJacket: boolean, wantTie: boolean, wantKind?: Kind, wantTop?: TopId, jacketKey?: string): Mix {
  const t = byN(tn)
  const kind = kindFor(t, wantKind)
  const top = topFor(t, kind, s, wantTop)
  const jacket = wantJacket && jacketOk(kind)
  const tie = wantTie && tieOk(kind, top)
  const tieP = tieRecs(t, s)[0] || ACC_COLORS[6]
  return {
    t: tn,
    kind,
    s,
    top,
    jacket,
    jacketKey,
    tie,
    shoe: shoeFor(t, kind, jacket || tie).id,
    metal: metalRec(t).key,
    tieC: tieP.hex,
    pocket: pocketRecs(t, s, tie, tieP.hex, jacketKey)[0].hex,
    sock: sockRec(t, kind).hex,
  }
}

/** True when every accessory in `m` equals what the rules recommend. */
export function isRecommended(m: Mix): boolean {
  const t = byN(m.t)
  const r = recommend(m.t, m.s, m.jacket, m.tie, m.kind, m.top, m.jacketKey)
  const tieGood = !m.tie || tieRecs(t, m.s).some((p) => p.hex === m.tieC)
  const pocketGood = !m.jacket || pocketRecs(t, m.s, m.tie, m.tieC, m.jacketKey).some((p) => p.hex === m.pocket)
  return shoeRecs(t, m.kind, m.jacket || m.tie).some((x) => x.shoe.id === m.shoe) && m.metal === r.metal && m.sock === r.sock && tieGood && pocketGood
}

/** Colour name for a hex, from the palette or the given extras. */
export const colorName = (hex: string, extras: Swatch[] = []) => [...extras, ...ACC_COLORS].find((c) => c.hex === hex)?.name || 'Custom'

/** One plain sentence for the current mix. */
export function describe(m: Mix): string {
  const t = byN(m.t)
  const mt = metalOf(m.metal)
  const shoe = shoeById(m.shoe)
  const belt = beltFor(m.shoe, t, m.kind)
  const parts = [
    `${m.s} ${TOPS[m.top].noun}`,
    lc(bottomName(t, m.kind)),
    ...(m.jacket ? ['a jacket'] : []),
    shoe.name.charAt(0).toLowerCase() + shoe.name.slice(1),
    ...(belt ? [`${lc(belt.leather.name)} belt`, `${lc(mt.name.replace(' case', ''))} watch`] : ['a sports watch']),
    ...(m.tie ? [`${lc(colorName(m.tieC))} tie`] : []),
    ...(m.jacket ? [`${lc(colorName(m.pocket, [{ name: `${m.s} (shirt)`, hex: shirtHex(m.s) }, { name: `${t.name} (trousers)`, hex: t.hex }]).replace(/ \((shirt|trousers)\)$/, ''))} pocket square`] : []),
    `${m.kind !== 'track' && m.sock === sockRec(t).hex ? lc(t.name) + '-toned' : lc(colorName(m.sock))} socks`,
  ]
  const s = parts.join(', ')
  return s.charAt(0).toUpperCase() + s.slice(1) + '.'
}

/* ---------- Presets ---------- */

export type Preset = {
  name: string
  tag: 'Formal' | 'Smart casual' | 'Casual'
  t: number
  s: string
  jacket: boolean
  tie: boolean
  shoe: string
  metal: MetalKey
  tieC: string
  pocket: string
  /** Palette name, or 'auto' for the darker-than-trousers match. */
  sock: string
}
export const PRESETS: Preset[] = [
  { name: 'Boardroom navy', tag: 'Formal', t: 1, s: 'White', jacket: true, tie: true, shoe: 'oxford-black', metal: 'silver', tieC: 'Burgundy', pocket: 'White', sock: 'auto' },
  { name: 'Charcoal and blue', tag: 'Formal', t: 7, s: 'Powder Blue', jacket: true, tie: true, shoe: 'oxford-black', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'auto' },
  { name: 'Black tie evening', tag: 'Formal', t: 6, s: 'White', jacket: true, tie: true, shoe: 'oxford-black', metal: 'silver', tieC: 'Black', pocket: 'White', sock: 'Black' },
  { name: 'Burgundy statement', tag: 'Formal', t: 31, s: 'White', jacket: true, tie: true, shoe: 'oxford-brown', metal: 'gold', tieC: 'Charcoal', pocket: 'White', sock: 'auto' },
  { name: 'Khaki and navy', tag: 'Smart casual', t: 11, s: 'Navy Blue', jacket: true, tie: false, shoe: 'derby-brown', metal: 'gold', tieC: 'Navy', pocket: 'Cream', sock: 'auto' },
  { name: 'Camel and cream', tag: 'Smart casual', t: 13, s: 'Ivory', jacket: true, tie: false, shoe: 'loafer-tan', metal: 'gold', tieC: 'Burgundy', pocket: 'Burgundy', sock: 'auto' },
  { name: 'Forest and white', tag: 'Smart casual', t: 26, s: 'White', jacket: false, tie: true, shoe: 'derby-brown', metal: 'gold', tieC: 'Dark brown', pocket: 'White', sock: 'auto' },
  { name: 'Olive weekend', tag: 'Casual', t: 4, s: 'Beige', jacket: false, tie: false, shoe: 'desert-sand', metal: 'gold', tieC: 'Navy', pocket: 'White', sock: 'auto' },
  { name: 'Denim and sneakers', tag: 'Casual', t: 102, s: 'White', jacket: false, tie: false, shoe: 'sneaker-white', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'Gray' },
  { name: 'White summer', tag: 'Casual', t: 5, s: 'Light Blue', jacket: false, tie: false, shoe: 'sneaker-white', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'White' },
  { name: 'Track day', tag: 'Casual', t: 201, s: 'Gray', jacket: false, tie: false, shoe: 'trainer-white', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'White' },
  { name: 'Jeans and blazer', tag: 'Smart casual', t: 103, s: 'White', jacket: true, tie: false, shoe: 'derby-tan', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'auto' },
]
export const presetMix = (p: Preset): Mix => ({
  ...recommend(p.t, p.s, p.jacket, p.tie),
  shoe: p.shoe,
  metal: p.metal,
  tieC: paletteHex(p.tieC),
  pocket: paletteHex(p.pocket),
  sock: p.sock === 'auto' ? sockRec(byN(p.t)).hex : paletteHex(p.sock),
})

/* ---------- Figure ---------- */

/** Strap and case for the watch: leather to match the belt, or a rubber sports watch with track pants. */
const SPORT = { strap: '#232427', metal: '#4A4C50', face: '#DDE3E6' }
/** The illustrated man with accessories. */
export function accSvg(m: Mix): string {
  const t = byN(m.t)
  const belt = beltFor(m.shoe, t, m.kind)
  const mt = metalOf(m.metal)
  return figureSvg({
    kind: m.kind,
    bottom: t.hex,
    top: m.top,
    topHex: shirtHex(m.s),
    jacket: m.jacket ? jacketHex(t, m.jacketKey) : null,
    shoe: shoeById(m.shoe),
    belt: belt && belt.leather.belt,
    metal: mt.hex,
    extras: { tie: m.tie ? m.tieC : null, pocket: m.jacket ? m.pocket : null, sock: m.sock, ...(belt ? { strap: belt.leather.belt, metal: mt.hex, face: mt.face } : SPORT) },
  })
}
/** "chinos", "jeans" and so on, for use in a sentence. */
export const nounOf = (k: Kind) => kindInfo(k).noun
