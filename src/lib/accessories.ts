import { SH, type Trouser } from './data'
import { byN, dist, jackets, lum } from './outfit'

/* ---------- Editable data ---------- */

export type LeatherKey = 'black' | 'brown' | 'tan' | 'white'
export type MetalKey = 'silver' | 'gold'
export type Leather = { key: LeatherKey; name: string; belt: string; shoe: string; strap: string; sole: string }
export type Metal = { key: MetalKey; name: string; hex: string; face: string }
export type Swatch = { name: string; hex: string }
export type Rec = Swatch & { reason: string }

/** Belt, shoes and watch strap all follow one leather choice. */
export const LEATHERS: Leather[] = [
  { key: 'black', name: 'Black leather', belt: '#1B1B1C', shoe: '#1B1B1C', strap: '#1B1B1C', sole: '#0E0E0F' },
  { key: 'brown', name: 'Dark brown leather', belt: '#4A2F1E', shoe: '#4A2F1E', strap: '#4A2F1E', sole: '#2A1A10' },
  { key: 'tan', name: 'Tan leather', belt: '#A9744A', shoe: '#A9744A', strap: '#A9744A', sole: '#5A3A24' },
  { key: 'white', name: 'White sneaker', belt: '#BFA27A', shoe: '#F2F2EE', strap: '#BFA27A', sole: '#FFFFFF' },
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

/** Trouser names that take black leather. */
const BLACK_LEATHER = ['Black', 'Charcoal Gray', 'Dark Gray', 'Medium Gray', 'Steel Gray', 'Stone Gray', 'Light Gray', 'Navy Blue', 'Midnight Blue']
const TIE_ORDER_WARM = ['Burgundy', 'Navy', 'Forest green', 'Dark brown', 'Rust', 'Charcoal', 'Plum', 'Teal', 'Olive', 'Black', 'Slate blue', 'Silver', 'Mustard', 'Dusty rose']
const TIE_ORDER_COOL = ['Navy', 'Burgundy', 'Forest green', 'Charcoal', 'Slate blue', 'Plum', 'Teal', 'Dark brown', 'Black', 'Olive', 'Silver', 'Dusty rose', 'Mustard']

export const RULES: [string, string][] = [
  ['Belt and shoes match', 'Wear the same leather on both, in the same shade. Black with black, brown with brown. The watch strap follows the same colour.'],
  ['Black leather for cool, dark neutrals', 'Black, gray, charcoal and navy trousers take black leather. Brown or tan leather suits earth tones, greens, blues other than navy, and light trousers.'],
  ['Metal follows the colour temperature', 'Silver cases and buckles go with cool colours such as blues, grays and greens. Gold goes with warm ones such as khaki, brown, rust and burgundy.'],
  ['Socks match the trousers, not the shoes', 'Choose socks a shade darker than the trousers so the leg looks like one unbroken line down to the shoe.'],
  ['The tie is darker than the shirt', 'A tie that is lighter than, or the same colour as, the shirt disappears. Keep it clearly darker and not a copy of the shirt.'],
  ['The pocket square echoes, never copies', 'Pick a colour that already appears in the outfit, such as the shirt or plain white, but never the exact colour of the tie.'],
]

/* ---------- Mix model ---------- */

export type Mix = {
  t: number
  s: string
  jacket: boolean
  tie: boolean
  leather: LeatherKey
  metal: MetalKey
  tieC: string
  pocket: string
  sock: string
}
/** Optional manual picks laid over the recommendations. */
export type Overrides = Partial<Pick<Mix, 'leather' | 'metal' | 'tieC' | 'pocket' | 'sock'>>

export const leatherOf = (k: LeatherKey) => LEATHERS.find((l) => l.key === k) || LEATHERS[0]
export const metalOf = (k: MetalKey) => METALS.find((m) => m.key === k) || METALS[0]

const hx = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
const mulHex = (h: string, f: number) => '#' + [1, 3, 5].map((i) => hx(parseInt(h.slice(i, i + 2), 16) * f)).join('')
const paletteHex = (name: string) => (ACC_COLORS.find((c) => c.name === name) || ACC_COLORS[0]).hex
const shirtHex = (s: string) => SH[s] || '#FFFFFF'
const lc = (s: string) => s.toLowerCase()

/** Jacket colour shown when the jacket is on: the guide's first recommendation for this trouser. */
export const jacketHex = (t: Trouser) => jackets(t)[1]?.hex || t.hex
export const isWarm = (t: Trouser) => {
  const [r, , b] = [1, 3, 5].map((i) => parseInt(t.hex.slice(i, i + 2), 16))
  return r - b >= 18
}

/* ---------- Recommendation rules (small pure functions) ---------- */

/** Leather picks in order of preference. The first is the recommendation. */
export function leatherRecs(t: Trouser, jacket: boolean): { key: LeatherKey; reason: string }[] {
  const L = lum(t.hex)
  const nm = lc(t.name)
  const out: { key: LeatherKey; reason: string }[] = []
  if (BLACK_LEATHER.includes(t.name)) out.push({ key: 'black', reason: `Black leather is the classic partner for ${nm} trousers.` })
  else if (L > 0.55) {
    out.push({ key: 'tan', reason: `Tan leather keeps ${nm} trousers light and warm.` })
    out.push({ key: 'brown', reason: `Dark brown gives light ${nm} trousers a stronger contrast.` })
  } else {
    out.push({ key: 'brown', reason: `Dark brown leather suits ${nm} trousers, as earth tones, greens and most blues pair with brown.` })
    out.push({ key: 'tan', reason: `Tan leather is a lighter, more casual choice with ${nm} trousers.` })
  }
  if (!jacket && L > 0.4) out.push({ key: 'white', reason: `White sneakers make ${nm} trousers casual and fresh.` })
  return out
}

/** Watch case and buckle: silver for cool trousers, gold for warm. */
export function metalRec(t: Trouser): { key: MetalKey; reason: string } {
  return isWarm(t)
    ? { key: 'gold', reason: `Gold suits the warm tone of ${lc(t.name)} trousers.` }
    : { key: 'silver', reason: `Silver suits the cool tone of ${lc(t.name)} trousers.` }
}

/** Socks: the trouser colour, slightly darker. */
export function sockRec(t: Trouser): Rec {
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
export function pocketRecs(t: Trouser, shirt: string, tie: boolean, tieHex: string): Rec[] {
  const sh = shirtHex(shirt)
  const jh = jacketHex(t)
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

/** Full recommended mix for the chosen trousers, shirt and toggles. */
export function recommend(tn: number, s: string, jacket: boolean, tie: boolean): Mix {
  const t = byN(tn)
  const tieP = tieRecs(t, s)[0] || ACC_COLORS[6]
  return {
    t: tn,
    s,
    jacket,
    tie,
    leather: leatherRecs(t, jacket)[0].key,
    metal: metalRec(t).key,
    tieC: tieP.hex,
    pocket: pocketRecs(t, s, tie, tieP.hex)[0].hex,
    sock: sockRec(t).hex,
  }
}

/** True when every accessory in `m` equals what the rules recommend. */
export function isRecommended(m: Mix): boolean {
  const t = byN(m.t)
  const r = recommend(m.t, m.s, m.jacket, m.tie)
  const tieOk = !m.tie || tieRecs(t, m.s).some((p) => p.hex === m.tieC)
  const pocketOk = !m.jacket || pocketRecs(t, m.s, m.tie, m.tieC).some((p) => p.hex === m.pocket)
  return leatherRecs(t, m.jacket).some((l) => l.key === m.leather) && m.metal === r.metal && m.sock === r.sock && tieOk && pocketOk
}

/** Colour name for a hex, from the palette or the given extras. */
export const colorName = (hex: string, extras: Swatch[] = []) => [...extras, ...ACC_COLORS].find((c) => c.hex === hex)?.name || 'Custom'

/** One plain sentence for the current mix. */
export function describe(m: Mix): string {
  const t = byN(m.t)
  const lt = leatherOf(m.leather)
  const mt = metalOf(m.metal)
  const leather = m.leather === 'white' ? 'white sneakers' : `${lc(lt.name)} belt and shoes`
  const strap = m.leather === 'white' ? 'tan canvas' : lc(lt.name.replace(' leather', ''))
  const parts = [
    `${m.s} shirt`,
    `${lc(t.name)} trousers`,
    ...(m.jacket ? ['a jacket'] : []),
    leather,
    `${lc(mt.name.replace(' case', ''))} watch on a ${strap} strap`,
    ...(m.tie ? [`${lc(colorName(m.tieC))} tie`] : []),
    ...(m.jacket ? [`${lc(colorName(m.pocket, [{ name: `${m.s} (shirt)`, hex: shirtHex(m.s) }, { name: `${t.name} (trousers)`, hex: t.hex }]).replace(/ \((shirt|trousers)\)$/, ''))} pocket square`] : []),
    `${m.sock === sockRec(t).hex ? lc(t.name) + '-toned' : lc(colorName(m.sock))} socks`,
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
  leather: LeatherKey
  metal: MetalKey
  tieC: string
  pocket: string
  /** Palette name, or 'auto' for the darker-than-trousers match. */
  sock: string
}
export const PRESETS: Preset[] = [
  { name: 'Boardroom navy', tag: 'Formal', t: 1, s: 'White', jacket: true, tie: true, leather: 'black', metal: 'silver', tieC: 'Burgundy', pocket: 'White', sock: 'auto' },
  { name: 'Charcoal and blue', tag: 'Formal', t: 7, s: 'Powder Blue', jacket: true, tie: true, leather: 'black', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'auto' },
  { name: 'Black tie evening', tag: 'Formal', t: 6, s: 'White', jacket: true, tie: true, leather: 'black', metal: 'silver', tieC: 'Black', pocket: 'White', sock: 'Black' },
  { name: 'Burgundy statement', tag: 'Formal', t: 31, s: 'White', jacket: true, tie: true, leather: 'brown', metal: 'gold', tieC: 'Charcoal', pocket: 'White', sock: 'auto' },
  { name: 'Khaki and navy', tag: 'Smart casual', t: 11, s: 'Navy Blue', jacket: true, tie: false, leather: 'brown', metal: 'gold', tieC: 'Navy', pocket: 'Cream', sock: 'auto' },
  { name: 'Camel and cream', tag: 'Smart casual', t: 13, s: 'Ivory', jacket: true, tie: false, leather: 'tan', metal: 'gold', tieC: 'Burgundy', pocket: 'Burgundy', sock: 'auto' },
  { name: 'Forest and white', tag: 'Smart casual', t: 26, s: 'White', jacket: false, tie: true, leather: 'brown', metal: 'gold', tieC: 'Dark brown', pocket: 'White', sock: 'auto' },
  { name: 'Olive weekend', tag: 'Casual', t: 4, s: 'Beige', jacket: false, tie: false, leather: 'tan', metal: 'gold', tieC: 'Navy', pocket: 'White', sock: 'auto' },
  { name: 'Denim and sneakers', tag: 'Casual', t: 25, s: 'White', jacket: false, tie: false, leather: 'white', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'Gray' },
  { name: 'White summer', tag: 'Casual', t: 5, s: 'Light Blue', jacket: false, tie: false, leather: 'white', metal: 'silver', tieC: 'Navy', pocket: 'White', sock: 'White' },
]
export const presetMix = (p: Preset): Mix => ({
  t: p.t,
  s: p.s,
  jacket: p.jacket,
  tie: p.tie,
  leather: p.leather,
  metal: p.metal,
  tieC: paletteHex(p.tieC),
  pocket: paletteHex(p.pocket),
  sock: p.sock === 'auto' ? sockRec(byN(p.t)).hex : paletteHex(p.sock),
})

/* ---------- Figure ---------- */

const SKIN = '#B97A56'
/** The illustrated man with accessories. viewBox 0 0 160 384. Dark items get light detail lines. */
export function accSvg(m: Mix): string {
  const t = byN(m.t)
  const th = t.hex
  const sh = shirtHex(m.s)
  const jh = m.jacket ? jacketHex(t) : null
  const lt = leatherOf(m.leather)
  const mt = metalOf(m.metal)
  const sneaker = m.leather === 'white'
  const ink = (h: string, a = 0.3) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.9})` : `rgba(0,0,0,${a})`)
  const shade = (h: string, a = 0.1) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.7})` : `rgba(0,0,0,${a})`)
  const st = (h: string) => `stroke="${ink(h)}" stroke-width="1.2" stroke-linejoin="round"`
  const S = st(sh), T = st(th)

  const jacket = jh
    ? `<path d="M80 132 L70 70 L40 80 Q33 84 32 96 L29.2 184 L43.6 186 L48 118 L49 226 L69 226 L70 150 Z" fill="${jh}" ${st(jh)}/>
<path d="M80 132 L90 70 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L111 226 L91 226 L90 150 Z" fill="${jh}" ${st(jh)}/>
<path d="M102 74 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L111 226 L100 226 Z" fill="${shade(jh)}"/>
<path d="M70 70 L80 132 L72 106 L61 96 L67 88 L63 75 Z" fill="${shade(jh, 0.17)}" stroke="${ink(jh)}" stroke-width="1" stroke-linejoin="round"/>
<path d="M90 70 L80 132 L88 106 L99 96 L93 88 L97 75 Z" fill="${shade(jh, 0.22)}" stroke="${ink(jh)}" stroke-width="1" stroke-linejoin="round"/>
<path d="M52 196 L66 196 M94 196 L108 196 M90 112 L104 112" stroke="${ink(jh)}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M30 172 L43.8 174 M130 172 L116.2 174" stroke="${ink(jh, 0.18)}" stroke-width="1.2"/>`
    : ''

  const tie = m.tie
    ? `<path d="M77 90 L83 90 L88 168 L80 192 L72 168 Z" fill="${m.tieC}" ${st(m.tieC)}/>
<path d="M80 90 L83 90 L88 168 L80 192 Z" fill="${shade(m.tieC, 0.14)}"/>
<path d="M80 92 L80 186" stroke="${ink(m.tieC, 0.14)}" stroke-width="1"/>
<path d="M75 79 L85 79 L83.5 91 L76.5 91 Z" fill="${m.tieC}" ${st(m.tieC)}/>
<path d="M80 79 L85 79 L83.5 91 L80 91 Z" fill="${shade(m.tieC, 0.14)}"/>
<path d="M68 64 L80 80 L72 87 L63 71 Z" fill="${sh}" ${S}/><path d="M92 64 L80 80 L88 87 L97 71 Z" fill="${sh}" ${S}/>`
    : ''

  const sockPath = (x: number) => `<path d="M${x} 330 L${x + 18} 330 L${x + 18} 352 L${x} 352 Z" fill="${m.sock}" ${st(m.sock)}/><path d="M${x} 344 L${x + 18} 344 M${x} 347.5 L${x + 18} 347.5" stroke="${ink(m.sock, 0.2)}" stroke-width="1"/>`
  const socks = `${sockPath(52)}${sockPath(90)}<path d="M99 330 L108 330 L108 352 L99 352 Z" fill="${shade(m.sock, 0.12)}"/><path d="M61 330 L70 330 L70 352 L61 352 Z" fill="${shade(m.sock, 0.12)}"/>`

  const sh1 = lt.shoe
  const shoes = `<path d="M46 348 L75 348 L76 358 Q76 364 70 364 L40 364 Q35 364 37 358 Q40 351 46 348 Z" fill="${sh1}" ${st(sh1)}/>
<path d="M85 348 L114 348 Q120 351 123 358 Q125 364 120 364 L90 364 Q84 364 84 358 Z" fill="${sh1}" ${st(sh1)}/>
<path d="M100 348 L114 348 Q120 351 123 358 Q125 364 120 364 L100 364 Z" fill="${shade(sh1, 0.12)}"/>
<path d="M76 361 L36 361 Q35 362.5 36 364 Q37 366 40 366 L70 366 Q76 366 76 363 Z" fill="${lt.sole}" ${st(lt.sole)}/>
<path d="M84 361 L124 361 Q125 362.5 124 364 Q123 366 120 366 L90 366 Q84 366 84 363 Z" fill="${lt.sole}" ${st(lt.sole)}/>
<path d="M56 350 L68 350 M54.5 353 L68 353 M92 350 L104 350 M92 353 L105.5 353" stroke="${ink(sh1, sneaker ? 0.35 : 0.3)}" stroke-width="1.1"/>
<path d="M42 357 Q48 353 54 357 M118 357 Q112 353 106 357" stroke="${ink(sh1, 0.22)}" stroke-width="1" fill="none"/>`

  const beltY = 198
  const belt = `<path d="M50 ${beltY} L110 ${beltY} L110 207 L50 207 Z" fill="${lt.belt}" stroke="${ink(lt.belt, 0.35)}" stroke-width=".9"/>
<path d="M85 ${beltY} L110 ${beltY} L110 207 L85 207 Z" fill="${shade(lt.belt, 0.12)}"/>
<circle cx="92" cy="202.5" r=".9" fill="${ink(lt.belt, 0.45)}"/><circle cx="96" cy="202.5" r=".9" fill="${ink(lt.belt, 0.45)}"/><circle cx="100" cy="202.5" r=".9" fill="${ink(lt.belt, 0.45)}"/>
<rect x="74.5" y="${beltY - 0.5}" width="11" height="10" fill="none" stroke="${mt.hex}" stroke-width="1.9"/><path d="M80 ${beltY + 1} L80 205" stroke="${mt.hex}" stroke-width="1.2"/>`

  const pocket = m.jacket
    ? `<path d="M92.5 112 L93.5 104.5 L96.5 107.5 L99 103 L101.5 107.5 L103.5 105 L104 112 Z" fill="${m.pocket}" stroke="${ink(m.pocket, 0.35)}" stroke-width=".9" stroke-linejoin="round"/>`
    : ''

  const watch = `<rect x="29.5" y="194" width="13.5" height="9" fill="${lt.strap}" stroke="${ink(lt.strap, 0.35)}" stroke-width=".9"/>
<path d="M32 198.5 L34 198.5 M39 198.5 L41 198.5" stroke="${ink(lt.strap, 0.4)}" stroke-width=".8"/>
<circle cx="36" cy="198.5" r="5.6" fill="${mt.hex}" stroke="rgba(0,0,0,.35)" stroke-width=".9"/>
<circle cx="36" cy="198.5" r="4" fill="${mt.face}"/>
<path d="M36 198.5 L36 195.8 M36 198.5 L38 199.6" stroke="${lum(mt.face) < 0.2 ? '#F2F2EE' : '#222'}" stroke-width=".8" stroke-linecap="round"/>`

  return `<svg viewBox="0 0 160 384" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
<ellipse cx="80" cy="368" rx="50" ry="5" fill="rgba(0,0,0,.16)"/>
<path d="M73 48 L87 48 L87 72 L73 72 Z" fill="${SKIN}"/>
<ellipse cx="64.5" cy="36" rx="3" ry="5" fill="#AE7050"/><ellipse cx="95.5" cy="36" rx="3" ry="5" fill="#AE7050"/>
<ellipse cx="80" cy="34" rx="16" ry="20" fill="${SKIN}"/><path d="M86 18 Q96 26 95 40 Q94 50 88 53 Q93 40 86 18 Z" fill="rgba(0,0,0,.1)"/>
<path d="M63 33 Q61 11 80 10 Q99 11 97 33 Q95 22 87 20 Q80 24 71 21 Q65 24 63 33 Z" fill="#1F1A16"/>
<path d="M29 190 Q26 206 32 213 Q40 216 43 207 L43 192 Z" fill="${SKIN}"/><path d="M131 190 Q134 206 128 213 Q120 216 117 207 L117 192 Z" fill="#A86E4C"/>
<path d="M68 68 L40 80 Q33 84 32 96 L28 192 L43 194 L48 116 L50 202 L110 202 L112 116 L117 194 L132 192 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z" fill="${sh}" ${S}/>
<path d="M100 72 L120 80 Q127 84 128 96 L132 192 L117 194 L112 116 L110 202 L98 202 Z" fill="${shade(sh)}"/>
<path d="M28.6 180 L43.8 182 L43 194 L28 192 Z M131.4 180 L116.2 182 L117 194 L132 192 Z" fill="${shade(sh)}"/>
<path d="M48 116 L46 150 M112 116 L114 150" stroke="${ink(sh, 0.16)}" stroke-width="1.2"/>
<path d="M68 64 Q80 58 92 64 L92 70 Q80 76 68 70 Z" fill="rgba(0,0,0,.25)"/>
<path d="M68 64 L80 80 L72 87 L63 71 Z" fill="${sh}" ${S}/><path d="M92 64 L80 80 L88 87 L97 71 Z" fill="${sh}" ${S}/>
<path d="M80 80 L80 202" stroke="${ink(sh, 0.2)}" stroke-width="1.2"/>
${[100, 124, 148, 172].map((y) => `<circle cx="83" cy="${y}" r="1.4" fill="${ink(sh, 0.34)}"/>`).join('')}
${tie}
${socks}
<path d="M50 198 L110 198 L112.7 340 L86 340 L80 238 L74 340 L47.3 340 Z" fill="${th}" ${T}/>
<path d="M96 212 L110 208 L112.7 340 L100 340 Z" fill="${shade(th, 0.12)}"/>
<path d="M62 212 L60.2 340 M98 212 L99.8 340" stroke="${ink(th, 0.16)}" stroke-width="1.2" fill="none"/>
<path d="M80 208 L80 236" stroke="${ink(th, 0.22)}" stroke-width="1.2"/>
<path d="M47.3 338 L74 338 M86 338 L112.7 338" stroke="${ink(th, 0.22)}" stroke-width="1"/>
${belt}
${shoes}
${jacket}
${pocket}
${watch}
</svg>`
}
