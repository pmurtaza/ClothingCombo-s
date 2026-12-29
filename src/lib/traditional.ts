import { lum } from './outfit'

/* ---------- Editable data ---------- */
export type StyleId = 'kurta-saya' | 'pehran'
export type Swatch = { id: string; name: string; hex: string }

export const STYLES: { id: StyleId; name: string; note: string }[] = [
  { id: 'kurta-saya', name: 'Kurta saya', note: 'Knee-length kurta, long open saya over it, izar and topi.' },
  { id: 'pehran', name: 'Pehran', note: 'Long shirt-style kurta without the saya, with izar and topi. More relaxed.' },
]

const WHITES: Swatch[] = [
  { id: 'white', name: 'White', hex: '#FFFFFF' },
  { id: 'offwhite', name: 'Off-white', hex: '#F4F2EC' },
  { id: 'ivory', name: 'Ivory', hex: '#FBF7E4' },
  { id: 'cream', name: 'Cream', hex: '#F1E6CB' },
]
const SOFT: Swatch[] = [
  { id: 'gray', name: 'Light gray', hex: '#D4D4D2' },
  { id: 'beige', name: 'Beige', hex: '#DDCDB0' },
  { id: 'sky', name: 'Sky blue', hex: '#BFDDEE' },
  { id: 'mint', name: 'Mint', hex: '#C5E8D5' },
  { id: 'pink', name: 'Light pink', hex: '#F2D0D6' },
  { id: 'lavender', name: 'Lavender', hex: '#D9D0EC' },
  { id: 'sage', name: 'Sage', hex: '#BCCBAE' },
]
export const KURTA_COLORS: Swatch[] = [...WHITES, ...SOFT]
export const SAYA_COLORS: Swatch[] = [...WHITES, ...SOFT]
export const IZAR_COLORS: Swatch[] = [WHITES[0], WHITES[1], WHITES[3], SOFT[0]]

export type Topi = { id: string; name: string; hex: string; gold: boolean }
export const TOPIS: Topi[] = [
  { id: 'white-gold', name: 'White with gold band', hex: '#FFFFFF', gold: true },
  { id: 'white', name: 'Plain white', hex: '#FFFFFF', gold: false },
  { id: 'cream-gold', name: 'Cream with gold band', hex: '#F1E6CB', gold: true },
]

export type Look = { style: StyleId; kurta: string; saya: string; izar: string; topi: string }
export type Preset = { name: string; look: Look }
const L = (style: StyleId, kurta: string, saya: string, izar: string, topi: string): Look => ({ style, kurta, saya, izar, topi })

export const PRESETS: Preset[] = [
  { name: 'Classic white', look: L('kurta-saya', 'white', 'white', 'white', 'white-gold') },
  { name: 'Tonal whites', look: L('kurta-saya', 'offwhite', 'white', 'offwhite', 'white-gold') },
  { name: 'Ivory and cream', look: L('kurta-saya', 'ivory', 'cream', 'cream', 'cream-gold') },
  { name: 'Plain topi white', look: L('kurta-saya', 'white', 'white', 'offwhite', 'white') },
  { name: 'Sky kurta, white saya', look: L('kurta-saya', 'sky', 'white', 'white', 'white-gold') },
  { name: 'Mint kurta, ivory saya', look: L('kurta-saya', 'mint', 'ivory', 'offwhite', 'white-gold') },
  { name: 'Pehran white', look: L('pehran', 'white', 'white', 'white', 'white-gold') },
  { name: 'Pehran off-white', look: L('pehran', 'offwhite', 'white', 'offwhite', 'white') },
  { name: 'Pehran cream', look: L('pehran', 'cream', 'white', 'cream', 'cream-gold') },
  { name: 'Pehran light gray', look: L('pehran', 'gray', 'white', 'white', 'white') },
  { name: 'Pehran sky blue', look: L('pehran', 'sky', 'white', 'offwhite', 'white-gold') },
  { name: 'Pehran mint', look: L('pehran', 'mint', 'white', 'white', 'white') },
  { name: 'Pehran lavender', look: L('pehran', 'lavender', 'white', 'cream', 'white-gold') },
  { name: 'Pehran sage', look: L('pehran', 'sage', 'white', 'offwhite', 'cream-gold') },
]

/** Neutral styling tips only. These are suggestions, not statements of community rules. */
export const RULES: [string, string][] = [
  ['Keep whites in one tone', 'Pure white, off-white and cream can clash side by side. Pick one family for kurta, saya and izar.'],
  ['Match the topi trim to the occasion', 'A gold band reads dressier and a plain topi reads quieter. Choose by how formal the day is.'],
  ['Press the saya', 'A long coat shows creases first. Pressing it makes a plain look feel finished.'],
  ['Keep the izar plain', 'A simple, straight izar in white, off-white or cream lets the kurta and saya lead.'],
  ['Soft colours for relaxed occasions', 'Pastel kurtas suit casual days best. Pair them with a white or ivory saya and a plain izar.'],
]

export const NOTE = "Colour suggestions are a starting point. Follow your community's guidance for occasions."

/* ---------- Helpers ---------- */
const find = (l: Swatch[], id: string) => l.find((s) => s.id === id) || l[0]
export const topiOf = (id: string) => TOPIS.find((t) => t.id === id) || TOPIS[0]
export const sameLook = (a: Look, b: Look) =>
  a.style === b.style && a.kurta === b.kurta && a.izar === b.izar && a.topi === b.topi && (a.style === 'pehran' || a.saya === b.saya)

export function lookLine(l: Look) {
  const k = find(KURTA_COLORS, l.kurta).name.toLowerCase()
  const i = find(IZAR_COLORS, l.izar).name.toLowerCase()
  const t = topiOf(l.topi).name.toLowerCase()
  if (l.style === 'pehran') return `Pehran in ${k} with ${i} izar and a ${t} topi.`
  return `${k.charAt(0).toUpperCase() + k.slice(1)} kurta under a ${find(SAYA_COLORS, l.saya).name.toLowerCase()} saya, ${i} izar and a ${t} topi.`
}

/* ---------- Figure ---------- */
const SKIN = '#B97A56'
export function traditionalSvg(l: Look) {
  const kh = find(KURTA_COLORS, l.kurta).hex
  const sh = find(SAYA_COLORS, l.saya).hex
  const ih = find(IZAR_COLORS, l.izar).hex
  const tp = topiOf(l.topi)
  const ink = (h: string, a = 0.3) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.9})` : `rgba(0,0,0,${a})`)
  const shade = (h: string, a = 0.1) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.7})` : `rgba(0,0,0,${a})`)
  const st = (h: string) => `stroke="${ink(h, 0.38)}" stroke-width="1.2" stroke-linejoin="round"`
  const pehran = l.style === 'pehran'
  const hem = pehran ? 292 : 268
  const slit = pehran ? 252 : 232
  const wide = pehran ? 3 : 0
  const K = st(kh), I = st(ih), S = st(sh)
  const topiFill = tp.hex
  const band = tp.gold
    ? `<path d="M62.4 17 Q80 21 97.6 17 L97.9 24 Q80 28.5 62.1 24 Z" fill="#C9A24A" stroke="rgba(0,0,0,.28)" stroke-width=".8" stroke-linejoin="round"/>
<path d="M65 20.6 Q80 24.4 95 20.6" stroke="rgba(255,243,200,.85)" stroke-width="1" stroke-dasharray="2 2.2" fill="none"/>`
    : ''
  const kurta = `<path d="M68 68 L40 80 Q33 84 32 96 L28 192 L43 194 L48 116 L${46 - wide} ${hem} L${114 + wide} ${hem} L112 116 L117 194 L132 192 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z" fill="${kh}" ${K}/>
<path d="M100 72 L120 80 Q127 84 128 96 L132 192 L117 194 L112 116 L${114 + wide} ${hem} L98 ${hem} Z" fill="${shade(kh, 0.1)}"/>
<path d="M28.6 180 L43.8 182 L43 194 L28 192 Z M131.4 180 L116.2 182 L117 194 L132 192 Z" fill="${shade(kh)}"/>
<path d="M48 116 L46 150 M112 116 L114 150" stroke="${ink(kh, 0.16)}" stroke-width="1.2"/>
<path d="M68 64 Q80 58 92 64 L92 70 Q80 76 68 70 Z" fill="rgba(0,0,0,.18)"/>
<path d="M72 66 L80 76 L88 66" fill="none" stroke="${ink(kh, 0.34)}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M77 72 L77 ${slit - 40} L83 ${slit - 40} L83 72" fill="${shade(kh, 0.05)}" stroke="${ink(kh, 0.3)}" stroke-width="1.1" stroke-linejoin="round"/>
${[88, 106, 124].map((y) => `<circle cx="80" cy="${y}" r="1.5" fill="${ink(kh, 0.4)}"/>`).join('')}
<path d="M${47 - wide / 2} ${slit} L${46 - wide} ${hem} M${113 + wide / 2} ${slit} L${114 + wide} ${hem}" stroke="${ink(kh, 0.45)}" stroke-width="1.3" stroke-linecap="round"/>
<path d="M58 ${hem - 3} L${100} ${hem - 3}" stroke="${ink(kh, 0.14)}" stroke-width="1"/>`
  const saya = pehran
    ? ''
    : `<path d="M68 66 L40 78 Q31 83 30 98 L26 194 L45 196 L49 120 L50 308 L74 308 L72 92 Q70 78 68 66 Z" fill="${sh}" ${S}/>
<path d="M92 66 L120 78 Q129 83 130 98 L134 194 L115 196 L111 120 L110 308 L86 308 L88 92 Q90 78 92 66 Z" fill="${sh}" ${S}/>
<path d="M104 74 L120 78 Q129 83 130 98 L134 194 L115 196 L111 120 L110 308 L98 308 Z" fill="${shade(sh, 0.11)}"/>
<path d="M68 66 L72 92 L74 308 M92 66 L88 92 L86 308" stroke="${ink(sh, 0.4)}" stroke-width="1.4" fill="none" stroke-linejoin="round"/>
<path d="M27 184 L45.5 186 M133 184 L114.5 186" stroke="${ink(sh, 0.3)}" stroke-width="1.2"/>
<path d="M49 120 L49 160 M111 120 L111 160 M62 220 L62 304 M98 220 L98 304" stroke="${ink(sh, 0.13)}" stroke-width="1.1" fill="none"/>
<path d="M50 300 L74 300 M86 300 L110 300" stroke="${ink(sh, 0.18)}" stroke-width="1"/>`
  return `<svg viewBox="0 0 160 384" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
<ellipse cx="80" cy="368" rx="50" ry="5" fill="rgba(0,0,0,.16)"/>
<path d="M73 48 L87 48 L87 72 L73 72 Z" fill="${SKIN}"/>
<ellipse cx="64.5" cy="36" rx="3" ry="5" fill="#AE7050"/><ellipse cx="95.5" cy="36" rx="3" ry="5" fill="#AE7050"/>
<ellipse cx="80" cy="34" rx="16" ry="20" fill="${SKIN}"/><path d="M86 18 Q96 26 95 40 Q94 50 88 53 Q93 40 86 18 Z" fill="rgba(0,0,0,.1)"/>
<path d="M63 33 Q61 11 80 10 Q99 11 97 33 Q95 22 87 20 Q80 24 71 21 Q65 24 63 33 Z" fill="#1F1A16"/>
<path d="M65 38 Q66 56 80 56 Q94 56 95 38 Q91 45 86 44 Q80 47 74 44 Q69 45 65 38 Z" fill="#2A2420"/>
<path d="M76 49.5 Q80 51.5 84 49.5" stroke="rgba(255,255,255,.35)" stroke-width="1" fill="none" stroke-linecap="round"/>
<path d="M61.5 24 Q60 5 80 5 Q100 5 98.5 24 Q80 29 61.5 24 Z" fill="${topiFill}" stroke="rgba(0,0,0,.32)" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M88 7 Q99 9 98.4 23 Q93 25.5 90 26.2 Q95 16 88 7 Z" fill="rgba(0,0,0,.09)"/>
${band}
<path d="M29 190 Q26 206 32 213 Q40 216 43 207 L43 192 Z" fill="${SKIN}"/><path d="M131 190 Q134 206 128 213 Q120 216 117 207 L117 192 Z" fill="#A86E4C"/>
<path d="M52 246 L108 246 L111 352 L84 352 L80 292 L76 352 L49 352 Z" fill="${ih}" ${I}/>
<path d="M96 250 L108 246 L111 352 L100 352 Z" fill="${shade(ih, 0.11)}"/>
<path d="M64 260 L61 350 M96 260 L99 350" stroke="${ink(ih, 0.15)}" stroke-width="1.1" fill="none"/>
<path d="M50 344 L75 344 M85 344 L110 344" stroke="${ink(ih, 0.16)}" stroke-width="1"/>
<path d="M47 349 L75 349 L76 358 Q76 364 70 364 L40 364 Q35 364 37 358 Q40 351 47 349 Z" fill="#4A3526" stroke="rgba(0,0,0,.3)" stroke-width=".8"/>
<path d="M85 349 L113 349 Q120 351 123 358 Q125 364 120 364 L90 364 Q84 364 84 358 Z" fill="#4A3526" stroke="rgba(0,0,0,.3)" stroke-width=".8"/>
<path d="M41 359 L70 359 M90 359 L119 359" stroke="rgba(255,255,255,.2)" stroke-width="1.2"/>
${kurta}
${saya}
</svg>`
}
