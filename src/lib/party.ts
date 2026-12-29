import { lum } from './outfit'

export type Occasion = 'night' | 'beach'
export type Swatch = { name: string; hex: string }
export type TopType = 'shirt' | 'knit' | 'camp'
export type BottomType = 'trousers' | 'chinos' | 'shorts'
export type ShoeKind = 'dress' | 'loafer' | 'sandal'
export type Shoe = { key: string; label: string; kind: ShoeKind; hex: string }
export type Mix = { top: string; topType: TopType; bottom: string; bottomType: BottomType; blazer: string; shoe: string }
export type Preset = { name: string; occ: Occasion; mix: Mix }

export const NONE = 'None'

export const OCCASIONS: { id: Occasion; label: string; blurb: string }[] = [
  { id: 'night', label: 'Night party', blurb: 'Deep, rich colour and sharp tailoring.' },
  { id: 'beach', label: 'Beach party', blurb: 'Light, breathable and sunny.' },
]

/* ---------- Palettes (edit freely) ---------- */
export const NIGHT_TOPS: Swatch[] = [
  { name: 'Black', hex: '#17171A' }, { name: 'Charcoal', hex: '#3A3C40' }, { name: 'Midnight navy', hex: '#1B2440' },
  { name: 'Burgundy', hex: '#5C1A2B' }, { name: 'Wine', hex: '#7B2A44' }, { name: 'Emerald', hex: '#0F5D45' },
  { name: 'Plum', hex: '#4A2352' }, { name: 'Chocolate', hex: '#3E2A20' }, { name: 'White', hex: '#F4F2EC' }, { name: 'Cream', hex: '#E8DCC0' },
]
export const NIGHT_BOTTOMS: Swatch[] = [
  { name: 'Black', hex: '#17171A' }, { name: 'Charcoal', hex: '#3A3C40' }, { name: 'Midnight navy', hex: '#1B2440' },
  { name: 'Chocolate', hex: '#3E2A20' }, { name: 'Burgundy', hex: '#5C1A2B' }, { name: 'Plum', hex: '#4A2352' },
]
export const NIGHT_BLAZERS: Swatch[] = [
  { name: 'Burgundy', hex: '#6A1B2E' }, { name: 'Emerald', hex: '#0F6B4E' }, { name: 'Midnight navy', hex: '#1E2A4D' },
  { name: 'Black', hex: '#1A1A1D' }, { name: 'Cream', hex: '#EADFC4' }, { name: 'Plum', hex: '#5A2D63' },
]
export const BEACH_TOPS: Swatch[] = [
  { name: 'White', hex: '#F7F5EE' }, { name: 'Cream', hex: '#EDE3C9' }, { name: 'Sand', hex: '#D8C39A' },
  { name: 'Sky blue', hex: '#8EC3E8' }, { name: 'Aqua', hex: '#5FC7C4' }, { name: 'Mint', hex: '#A8DDBE' },
  { name: 'Coral', hex: '#F2735F' }, { name: 'Peach', hex: '#F7B796' }, { name: 'Soft yellow', hex: '#F5E08A' },
]
export const BEACH_BOTTOMS: Swatch[] = [
  { name: 'White', hex: '#F7F5EE' }, { name: 'Cream', hex: '#EDE3C9' }, { name: 'Sand', hex: '#D8C39A' },
  { name: 'Stone', hex: '#CFC8B8' }, { name: 'Navy', hex: '#1F2F54' }, { name: 'Olive', hex: '#6F7340' },
]
export const NIGHT_SHOES: Shoe[] = [
  { key: 'bdress', label: 'Black dress shoes', kind: 'dress', hex: '#16161A' },
  { key: 'ndress', label: 'Brown dress shoes', kind: 'dress', hex: '#4A2D1C' },
  { key: 'bloaf', label: 'Black loafers', kind: 'loafer', hex: '#16161A' },
  { key: 'rloaf', label: 'Burgundy loafers', kind: 'loafer', hex: '#4A1620' },
]
export const BEACH_SHOES: Shoe[] = [
  { key: 'tsand', label: 'Tan sandals', kind: 'sandal', hex: '#B98B5A' },
  { key: 'bsand', label: 'Brown sandals', kind: 'sandal', hex: '#6B4A30' },
  { key: 'tloaf', label: 'Tan loafers, no socks', kind: 'loafer', hex: '#C29E78' },
  { key: 'wloaf', label: 'White loafers, no socks', kind: 'loafer', hex: '#EEE9DD' },
]

export const TOP_TYPES: Record<Occasion, { id: TopType; label: string }[]> = {
  night: [{ id: 'shirt', label: 'Long-sleeve shirt' }, { id: 'knit', label: 'Fine knit crew neck' }],
  beach: [{ id: 'camp', label: 'Camp-collar shirt' }],
}
export const BOTTOM_TYPES: Record<Occasion, { id: BottomType; label: string }[]> = {
  night: [{ id: 'trousers', label: 'Tailored trousers' }],
  beach: [{ id: 'shorts', label: 'Shorts' }, { id: 'chinos', label: 'Light chinos' }],
}

export const PALETTES = {
  night: { tops: NIGHT_TOPS, bottoms: NIGHT_BOTTOMS, blazers: NIGHT_BLAZERS, shoes: NIGHT_SHOES },
  beach: { tops: BEACH_TOPS, bottoms: BEACH_BOTTOMS, blazers: [] as Swatch[], shoes: BEACH_SHOES },
}

/* ---------- Presets ---------- */
const N = (name: string, top: string, topType: TopType, bottom: string, blazer: string, shoe = 'bdress'): Preset => ({
  name, occ: 'night', mix: { top, topType, bottom, bottomType: 'trousers', blazer, shoe },
})
const B = (name: string, top: string, bottom: string, bottomType: BottomType, shoe = 'tsand'): Preset => ({
  name, occ: 'beach', mix: { top, topType: 'camp', bottom, bottomType, blazer: NONE, shoe },
})
export const PRESETS: Preset[] = [
  N('All black', 'Black', 'shirt', 'Black', NONE),
  N('Black with burgundy blazer', 'Black', 'shirt', 'Black', 'Burgundy', 'bloaf'),
  N('White shirt, emerald blazer', 'White', 'shirt', 'Black', 'Emerald'),
  N('Midnight tonal', 'Midnight navy', 'shirt', 'Midnight navy', 'Midnight navy'),
  N('Charcoal knit, black trousers', 'Charcoal', 'knit', 'Black', NONE, 'bloaf'),
  N('Cream blazer over black', 'Black', 'shirt', 'Black', 'Cream'),
  N('Wine shirt, charcoal trousers', 'Wine', 'shirt', 'Charcoal', NONE),
  N('Plum blazer, black knit', 'Black', 'knit', 'Black', 'Plum', 'bloaf'),
  B('White linen, sand shorts', 'White', 'Sand', 'shorts'),
  B('Sky blue, white chinos', 'Sky blue', 'White', 'chinos', 'tloaf'),
  B('Coral, navy shorts', 'Coral', 'Navy', 'shorts'),
  B('Mint, stone shorts', 'Mint', 'Stone', 'shorts'),
  B('All white', 'White', 'White', 'shorts', 'bsand'),
  B('Peach, olive shorts', 'Peach', 'Olive', 'shorts', 'bsand'),
  B('Soft yellow, navy', 'Soft yellow', 'Navy', 'chinos', 'tloaf'),
  B('Aqua, cream chinos', 'Aqua', 'Cream', 'chinos', 'wloaf'),
]

/* ---------- Rules ---------- */
export const RULES: Record<Occasion, [string, string][]> = {
  night: [
    ['Two colours plus one accent', 'Keep the outfit to two main colours and let a single accent, such as a burgundy or emerald blazer, do the talking.'],
    ['Let texture carry the richness', 'Velvet, fine wool, brushed cotton and a good knit add depth that flat colour cannot.'],
    ['Go dark on the shoes', 'Black or deep brown shoes keep the look sharp. Match the belt to them.'],
    ['Fit matters most', 'At night, tailoring shows. Trousers should sit cleanly on the shoe and the blazer shoulder should end where yours does.'],
    ['Contrast one piece', 'If everything is dark, add one light piece, white or cream, so the outfit does not go flat.'],
  ],
  beach: [
    ['Light, breathable fabrics', 'Linen, cotton and seersucker keep you cool and look better as they relax.'],
    ['One bright colour at a time', 'Pick one sunny colour, such as coral or sky blue, and keep the rest quiet.'],
    ['Light bottoms with bright tops', 'Sand, stone, white and cream bottoms let a bright shirt stand out without clashing.'],
    ['No socks', 'Sandals or loafers worn bare at the ankle. Choose chinos that stop at or above the ankle.'],
    ['Wear the collar open', 'A camp collar sits flat and open at the neck. Leave the top buttons undone and let it hang loose.'],
  ],
}

/* ---------- Helpers ---------- */
export const pick = (list: Swatch[], name: string) => list.find((s) => s.name === name) || list[0]
export const shoeOf = (occ: Occasion, key: string) => PALETTES[occ].shoes.find((s) => s.key === key) || PALETTES[occ].shoes[0]
export const presetsFor = (occ: Occasion) => PRESETS.filter((p) => p.occ === occ)
export const firstMix = (occ: Occasion): Mix => presetsFor(occ)[0].mix

const TOPNOUN: Record<TopType, string> = { shirt: 'long-sleeve shirt', knit: 'fine knit crew neck', camp: 'short-sleeve camp-collar shirt' }
const BOTNOUN: Record<BottomType, string> = { trousers: 'tailored trousers', chinos: 'light chinos', shorts: 'shorts' }
export function lineOf(occ: Occasion, m: Mix) {
  const P = PALETTES[occ]
  const shoe = shoeOf(occ, m.shoe)
  const parts = [
    `${pick(P.tops, m.top).name} ${TOPNOUN[m.topType]}`,
    `${pick(P.bottoms, m.bottom).name.toLowerCase()} ${BOTNOUN[m.bottomType]}`,
  ]
  if (occ === 'night' && m.blazer !== NONE) parts.push(`${pick(P.blazers, m.blazer).name.toLowerCase()} blazer`)
  parts.push(shoe.label.toLowerCase())
  const s = parts.join(', ')
  return s.charAt(0).toUpperCase() + s.slice(1) + '.'
}

/* ---------- Figure ---------- */
const SKIN = '#B97A56'
const SKIN_D = '#A86E4C'
export type FigureOpts = { top: string; topType: TopType; bottom: string; bottomType: BottomType; blazer: string | null; shoe: Shoe }

const ink = (h: string, a = 0.3) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.9})` : `rgba(0,0,0,${a})`)
const shade = (h: string, a = 0.1) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.7})` : `rgba(0,0,0,${a})`)
const st = (h: string) => `stroke="${ink(h)}" stroke-width="1.2" stroke-linejoin="round"`

function shoesSvg(s: Shoe) {
  const L = 'M46 348 L75 348 L76 358 Q76 364 70 364 L40 364 Q35 364 37 358 Q40 351 46 348 Z'
  const R = 'M85 348 L114 348 Q120 351 123 358 Q125 364 120 364 L90 364 Q84 364 84 358 Z'
  const line = `stroke="${ink(s.hex, 0.3)}" stroke-width="1.2"`
  if (s.kind === 'sandal') {
    return `<path d="M44 350 L75 350 L76 358 Q76 362 70 362 L40 362 Q36 362 38 358 Q40 352 44 350 Z" fill="${SKIN}"/><path d="M85 350 L116 350 Q120 352 122 358 Q124 362 120 362 L90 362 Q84 362 84 358 Z" fill="${SKIN_D}"/>
<path d="M38 361 L76 361 L76 365 L36 365 Z M84 361 L122 361 L124 365 L84 365 Z" fill="${s.hex}" ${line}/>
<path d="M50 351 L50 361 M64 351 L64 361 M56 351 L70 360 M96 351 L96 361 M110 351 L110 361 M104 351 L118 360" stroke="${s.hex}" stroke-width="2.4" stroke-linecap="round"/>`
  }
  const extra = s.kind === 'loafer'
    ? `<path d="M52 353 L68 353 M92 353 L108 353" stroke="${ink(s.hex, 0.4)}" stroke-width="1.6" stroke-linecap="round"/><path d="M40 358 L72 358 M90 358 L120 358" stroke="${ink(s.hex, 0.2)}" stroke-width="1"/>`
    : `<path d="M40 359 L70 359 M90 359 L120 359" stroke="rgba(255,255,255,.18)" stroke-width="1.2"/><path d="M50 351 L62 351 M98 351 L110 351" stroke="${ink(s.hex, 0.3)}" stroke-width="1.2"/>`
  return `<path d="${L}" fill="${s.hex}" stroke="${ink(s.hex, 0.3)}" stroke-width="1"/><path d="${R}" fill="${s.hex}" stroke="${ink(s.hex, 0.3)}" stroke-width="1"/>${extra}`
}

function bottomSvg(b: string, kind: BottomType, belt: string) {
  const T = st(b)
  const hem = kind === 'shorts' ? 286 : kind === 'chinos' ? 338 : 352
  const wid = kind === 'trousers' ? 0 : 1
  const legs = kind === 'trousers'
    ? ''
    : `<path d="M52 ${hem - 6} L72 ${hem - 6} Q71 ${(hem + 350) / 2} 72 351 L51 351 Q50 ${(hem + 350) / 2} 52 ${hem - 6} Z" fill="${SKIN}"/>
<path d="M88 ${hem - 6} L108 ${hem - 6} Q109 ${(hem + 350) / 2} 108 351 L89 351 Q88 ${(hem + 350) / 2} 88 ${hem - 6} Z" fill="${SKIN_D}"/>`
  const x1 = kind === 'shorts' ? 48 : 47, x2 = kind === 'shorts' ? 112 : 113
  const body = `<path d="M50 198 L110 198 L${x2} ${hem} L86 ${hem} L80 238 L74 ${hem} L${x1} ${hem} Z" fill="${b}" ${T}/>
<path d="M96 212 L110 208 L${x2} ${hem} L100 ${hem} Z" fill="${shade(b, 0.12)}"/>
<path d="M62 212 L60 ${hem} M98 212 L100 ${hem}" stroke="${ink(b, 0.16)}" stroke-width="1.2" fill="none"/>
<path d="M80 208 L80 236" stroke="${ink(b, 0.22)}" stroke-width="1.2"/>`
  const hemLine = kind === 'shorts' ? `<path d="M48 280 L74 280 M86 280 L112 280" stroke="${ink(b, 0.2)}" stroke-width="1.2"/>` : ''
  const waist = wid === 0
    ? `<path d="M50 198 L110 198 L110 207 L50 207 Z" fill="${belt}" stroke="rgba(255,255,255,.14)" stroke-width=".8"/><path d="M75 198.5 L85 198.5 L85 206.5 L75 206.5 Z" fill="none" stroke="#C9C2B0" stroke-width="1.6"/>`
    : `<path d="M50 198 L110 198 L110 205 L50 205 Z" fill="${shade(b, 0.1)}" stroke="${ink(b, 0.2)}" stroke-width="1"/>`
  return legs + body + hemLine + waist
}

function topSvg(c: string, kind: TopType) {
  const S = st(c)
  const short = kind === 'camp'
  const hemY = short ? 214 : 202
  let body: string
  if (short) {
    body = `<path d="M30.6 130 L28 192 L43 194 L47.4 132 Z" fill="${SKIN}"/><path d="M129.4 130 L132 192 L117 194 L112.6 132 Z" fill="${SKIN_D}"/>
<path d="M29 190 Q26 206 32 213 Q40 216 43 207 L43 192 Z" fill="${SKIN}"/><path d="M131 190 Q134 206 128 213 Q120 216 117 207 L117 192 Z" fill="${SKIN_D}"/>
<path d="M68 68 L40 80 Q33 84 32 96 L30.6 130 L47.4 132 L48 116 L48 ${hemY} L112 ${hemY} L112 116 L112.6 132 L129.4 130 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z" fill="${c}" ${S}/>
<path d="M100 72 L120 80 Q127 84 128 96 L129.4 130 L112.6 132 L112 116 L112 ${hemY} L98 ${hemY} Z" fill="${shade(c)}"/>
<path d="M33 124 L47 126" stroke="${ink(c, 0.2)}" stroke-width="1.2"/><path d="M127 124 L113 126" stroke="${ink(c, 0.2)}" stroke-width="1.2"/>`
  } else {
    body = `<path d="M29 190 Q26 206 32 213 Q40 216 43 207 L43 192 Z" fill="${SKIN}"/><path d="M131 190 Q134 206 128 213 Q120 216 117 207 L117 192 Z" fill="${SKIN_D}"/>
<path d="M68 68 L40 80 Q33 84 32 96 L28 192 L43 194 L48 116 L50 ${hemY} L110 ${hemY} L112 116 L117 194 L132 192 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z" fill="${c}" ${S}/>
<path d="M100 72 L120 80 Q127 84 128 96 L132 192 L117 194 L112 116 L110 ${hemY} L98 ${hemY} Z" fill="${shade(c)}"/>
<path d="M28.6 180 L43.8 182 L43 194 L28 192 Z M131.4 180 L116.2 182 L117 194 L132 192 Z" fill="${shade(c)}"/>
<path d="M48 116 L46 150 M112 116 L114 150" stroke="${ink(c, 0.16)}" stroke-width="1.2"/>`
  }
  if (kind === 'shirt') {
    return body + `<path d="M68 64 Q80 58 92 64 L92 70 Q80 76 68 70 Z" fill="rgba(0,0,0,.25)"/>
<path d="M68 64 L80 80 L72 87 L63 71 Z" fill="${c}" ${S}/><path d="M92 64 L80 80 L88 87 L97 71 Z" fill="${c}" ${S}/>
<path d="M80 80 L80 202" stroke="${ink(c, 0.2)}" stroke-width="1.2"/>
${[100, 124, 148, 172].map((y) => `<circle cx="83" cy="${y}" r="1.4" fill="${ink(c, 0.34)}"/>`).join('')}
<path d="M29 186 L43 188 M131 186 L117 188" stroke="${ink(c, 0.35)}" stroke-width="2"/>`
  }
  if (kind === 'knit') {
    return body + `<path d="M67 66 Q80 84 93 66 L93.5 72 Q80 92 66.5 72 Z" fill="${c}" ${S}/><path d="M69 69 Q80 84 91 69" stroke="${ink(c, 0.22)}" fill="none" stroke-width="1"/>
<path d="M50 193 L110 193" stroke="${ink(c, 0.28)}" stroke-width="1.2"/><path d="M50 ${hemY - 2} L110 ${hemY - 2}" stroke="${ink(c, 0.14)}" stroke-width="1"/>
<path d="M29 184 L43 186 M131 184 L117 186" stroke="${ink(c, 0.3)}" stroke-width="1.6"/>
<path d="M58 110 L58 186 M68 110 L68 186 M92 110 L92 186 M102 110 L102 186" stroke="${ink(c, 0.07)}" stroke-width="1"/>`
  }
  // camp collar worn open
  return body + `<path d="M69 67 Q80 76 91 67 L80 106 Z" fill="${SKIN_D}"/>
<path d="M67 64 L80 100 L70 96 L61 72 Z" fill="${c}" ${S}/><path d="M93 64 L80 100 L90 96 L99 72 Z" fill="${c}" ${S}/>
<path d="M80 100 L80 ${hemY}" stroke="${ink(c, 0.2)}" stroke-width="1.2"/>
${[118, 142, 166, 190].map((y) => `<circle cx="83" cy="${y}" r="1.4" fill="${ink(c, 0.34)}"/>`).join('')}
<path d="M48 ${hemY - 3} L112 ${hemY - 3}" stroke="${ink(c, 0.12)}" stroke-width="1"/>`
}

function blazerSvg(j: string) {
  return `<path d="M80 132 L70 70 L40 80 Q33 84 32 96 L29.2 184 L43.6 186 L48 118 L49 226 L80 226 Z" fill="${j}" ${st(j)}/>
<path d="M80 132 L90 70 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L111 226 L80 226 Z" fill="${j}" ${st(j)}/>
<path d="M102 74 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L111 226 L100 226 Z" fill="${shade(j)}"/>
<path d="M70 70 L80 132 L72 106 L61 96 L67 88 L63 75 Z" fill="${shade(j, 0.17)}" stroke="${ink(j)}" stroke-width="1" stroke-linejoin="round"/>
<path d="M90 70 L80 132 L88 106 L99 96 L93 88 L97 75 Z" fill="${shade(j, 0.22)}" stroke="${ink(j)}" stroke-width="1" stroke-linejoin="round"/>
<circle cx="80" cy="150" r="2.4" fill="${ink(j, 0.42)}"/><circle cx="80" cy="170" r="2.4" fill="${ink(j, 0.42)}"/>
<path d="M54 196 L72 196 M88 196 L106 196 M90 112 L104 112" stroke="${ink(j)}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M30 172 L43.8 174 M130 172 L116.2 174" stroke="${ink(j, 0.18)}" stroke-width="1.2"/>`
}

/** Party-wear figure: same proportions, face and hair as the main man, with sleeve, neck, bottom and shoe variants. */
export function partySvg(o: FigureOpts) {
  return `<svg viewBox="0 0 160 384" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
<ellipse cx="80" cy="368" rx="50" ry="5" fill="rgba(0,0,0,.16)"/>
<path d="M73 48 L87 48 L87 72 L73 72 Z" fill="${SKIN}"/>
<ellipse cx="64.5" cy="36" rx="3" ry="5" fill="#AE7050"/><ellipse cx="95.5" cy="36" rx="3" ry="5" fill="#AE7050"/>
<ellipse cx="80" cy="34" rx="16" ry="20" fill="${SKIN}"/><path d="M86 18 Q96 26 95 40 Q94 50 88 53 Q93 40 86 18 Z" fill="rgba(0,0,0,.1)"/>
<path d="M63 33 Q61 11 80 10 Q99 11 97 33 Q95 22 87 20 Q80 24 71 21 Q65 24 63 33 Z" fill="#1F1A16"/>
${bottomSvg(o.bottom, o.bottomType, o.shoe.hex)}
${shoesSvg(o.shoe)}
${topSvg(o.top, o.topType)}
${o.blazer ? blazerSvg(o.blazer) : ''}
</svg>`
}
