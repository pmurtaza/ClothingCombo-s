import { SH, TR, FAMS, type Trouser } from './data'

export const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const dist = (a: string, b: string) => {
  const x = rgb(a), y = rgb(b)
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
export const pad = (n: number) => String(n).padStart(2, '0')
export const byN = (n: number): Trouser => TR.find((t) => t.n === n) || TR[0]
export const famOf = (id: string) => FAMS.find((f) => f.id === id) || FAMS[0]
export const famTs = (id: string) => TR.filter((t) => t.fam === id)
export const rng = (id: string) => {
  const g = famTs(id)
  return `#${pad(g[0].n)}–${pad(g[g.length - 1].n)}`
}

const BLACK_SHOES = ['Navy Blue', 'White', 'Black', 'Charcoal Gray', 'Dark Gray', 'Medium Gray', 'Steel Gray', 'Midnight Blue', 'Light Gray', 'Stone Gray', 'Burgundy', 'Maroon', 'Wine Red', 'Lavender', 'Plum', 'Oxblood']
export const shoeOf = (t: Trouser) => (BLACK_SHOES.includes(t.name) ? '#1B1B1C' : '#5A3A24')

export type Jacket = { key: string; hex: string | null; label: string; tag: string }
const JH: Record<string, string> = { 'Navy Blue': '#27334F', 'Charcoal Gray': '#45474A', Beige: '#D9C6A6', Tan: '#C29E78', 'Light Gray': '#C5C6C6', 'Pastel Linen': '#D6E2EC' }
const DARK_J = [['Navy Blue', 'Navy blazer', 'Classic contrast'], ['Charcoal Gray', 'Charcoal blazer', 'Classic contrast'], ['Beige', 'Beige sport coat', 'Smart elegance'], ['Tan', 'Tan sport coat', 'Smart elegance'], ['Light Gray', 'Light gray sport coat', 'Smart elegance']]
const LIGHT_J = [['Navy Blue', 'Navy blazer', 'Contrast'], ['Beige', 'Beige jacket', 'Neutral'], ['Light Gray', 'Light gray jacket', 'Neutral'], ['Pastel Linen', 'Pastel linen jacket', 'Pastel']]
/** Jackets the guide recommends for this trouser. */
export const jackets = (t: Trouser): Jacket[] => {
  const list = (lum(t.hex) < 0.3 ? DARK_J : LIGHT_J)
    .map(([c, label, tag]) => ({ key: c, hex: JH[c], label, tag }))
    .filter((x) => dist(x.hex, t.hex) > 32)
  return [{ key: 'None', hex: null, label: 'No jacket', tag: 'Shirt only' }, ...list, { key: 'Tonal', hex: t.hex, label: 'Tonal suit', tag: 'Matching jacket' }]
}
/** Every jacket, for free mixing. */
export const allJackets = (t: Trouser): Jacket[] => {
  const rec = jackets(t)
  const extra = Object.keys(JH)
    .filter((k) => !rec.some((r) => r.key === k))
    .map((k) => ({ key: k, hex: JH[k], label: ({ 'Navy Blue': 'Navy jacket', 'Charcoal Gray': 'Charcoal jacket', Beige: 'Beige jacket', Tan: 'Tan jacket', 'Light Gray': 'Light gray jacket', 'Pastel Linen': 'Pastel linen jacket' } as Record<string, string>)[k], tag: 'Your mix' }))
  return [...rec, ...extra]
}
export const jacketOf = (t: Trouser, key: string) => allJackets(t).find((j) => j.key === key) || allJackets(t)[0]
export const lightShirt = (t: Trouser) => t.shirts.find((s) => lum(SH[s]) > 0.45) || t.shirts[0]

export const ALL_SHIRTS = Object.keys(SH).sort((a, b) => lum(SH[b]) - lum(SH[a]))

/** Shirt colours that look the same on screen are grouped into one finder chip. */
export type ShirtGroup = { names: string[]; hex: string; ts: { t: Trouser; shirt: string }[] }
export const SHIRT_GROUPS: ShirtGroup[] = (() => {
  const groups: ShirtGroup[] = []
  const names = Object.keys(SH).sort()
  for (const nm of names) {
    const g = groups.find((x) => dist(x.hex, SH[nm]) < 9)
    if (g) g.names.push(nm)
    else groups.push({ names: [nm], hex: SH[nm], ts: [] })
  }
  for (const g of groups) for (const t of TR) { const s = t.shirts.find((x) => g.names.includes(x)); if (s) g.ts.push({ t, shirt: s }) }
  return groups.sort((a, b) => b.ts.length - a.ts.length || a.names[0].localeCompare(b.names[0]))
})()

const SKIN = '#B97A56'
/** The illustrated man. Dark garments get light detail lines so they never read as a flat blob. */
export function manSvg(th: string, sh: string, jh: string | null, sk: string) {
  const ink = (h: string, a = 0.3) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.9})` : `rgba(0,0,0,${a})`)
  const shade = (h: string, a = 0.1) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.7})` : `rgba(0,0,0,${a})`)
  const st = (h: string) => `stroke="${ink(h)}" stroke-width="1.2" stroke-linejoin="round"`
  const S = st(sh), T = st(th)
  const VOL = `<defs><linearGradient id="vol" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="132" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient><linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>`
  const jacket = jh
    ? `<path d="M80 132 L70 70 L40 80 Q33 84 32 96 L29.2 184 L43.6 186 L48 118 L49 226 L80 226 Z" fill="${jh}" ${st(jh)}/>
<path d="M80 132 L90 70 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L111 226 L80 226 Z" fill="${jh}" ${st(jh)}/>
<path d="M102 74 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L111 226 L100 226 Z" fill="${shade(jh)}"/>
<path d="M70 70 L80 132 L72 106 L61 96 L67 88 L63 75 Z" fill="${shade(jh, 0.17)}" stroke="${ink(jh)}" stroke-width="1" stroke-linejoin="round"/>
<path d="M90 70 L80 132 L88 106 L99 96 L93 88 L97 75 Z" fill="${shade(jh, 0.22)}" stroke="${ink(jh)}" stroke-width="1" stroke-linejoin="round"/>
<path d="M80 132 L70 70 L40 80 Q33 84 32 96 L29.2 184 L43.6 186 L48 118 L49 226 L111 226 L112 118 L116.4 186 L130.8 184 L128 96 Q127 84 120 80 L90 70 Z" fill="url(#vol)"/>
<circle cx="80" cy="150" r="2.4" fill="${ink(jh, 0.42)}"/><circle cx="80" cy="170" r="2.4" fill="${ink(jh, 0.42)}"/>
<path d="M54 196 L72 196 M88 196 L106 196 M90 112 L104 112" stroke="${ink(jh)}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M30 172 L43.8 174 M130 172 L116.2 174" stroke="${ink(jh, 0.18)}" stroke-width="1.2"/>`
    : ''
  return `<svg viewBox="0 0 160 384" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
${VOL}
<ellipse cx="80" cy="368" rx="50" ry="5" fill="rgba(0,0,0,.16)"/>
<path d="M73 48 L87 48 L87 72 L73 72 Z" fill="${SKIN}"/>
<ellipse cx="64.5" cy="36" rx="3" ry="5" fill="#AE7050"/><ellipse cx="95.5" cy="36" rx="3" ry="5" fill="#AE7050"/>
<ellipse cx="80" cy="34" rx="16" ry="20" fill="${SKIN}"/><path d="M86 18 Q96 26 95 40 Q94 50 88 53 Q93 40 86 18 Z" fill="rgba(0,0,0,.1)"/>
<path d="M71 31 Q74 29.6 77 31 M83 31 Q86 29.6 89 31" stroke="#3A2A20" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M75 45 Q80 47.5 85 45" stroke="rgba(60,30,20,.45)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
<path d="M63 33 Q61 11 80 10 Q99 11 97 33 Q95 22 87 20 Q80 24 71 21 Q65 24 63 33 Z" fill="#1F1A16"/>
<path d="M29 190 Q26 206 32 213 Q40 216 43 207 L43 192 Z" fill="${SKIN}"/><path d="M131 190 Q134 206 128 213 Q120 216 117 207 L117 192 Z" fill="#A86E4C"/>
<path d="M68 68 L40 80 Q33 84 32 96 L28 192 L43 194 L48 116 L50 202 L110 202 L112 116 L117 194 L132 192 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z" fill="${sh}" ${S}/>
<path d="M68 68 L40 80 Q33 84 32 96 L28 192 L43 194 L48 116 L50 202 L110 202 L112 116 L117 194 L132 192 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z" fill="url(#vol)"/>
<path d="M100 72 L120 80 Q127 84 128 96 L132 192 L117 194 L112 116 L110 202 L98 202 Z" fill="${shade(sh)}"/>
<path d="M28.6 180 L43.8 182 L43 194 L28 192 Z M131.4 180 L116.2 182 L117 194 L132 192 Z" fill="${shade(sh)}"/>
<path d="M48 116 L46 150 M112 116 L114 150" stroke="${ink(sh, 0.16)}" stroke-width="1.2"/>
<path d="M68 64 Q80 58 92 64 L92 70 Q80 76 68 70 Z" fill="rgba(0,0,0,.1)"/>
<path d="M68 64 L80 80 L72 87 L63 71 Z" fill="${sh}" ${S}/><path d="M92 64 L80 80 L88 87 L97 71 Z" fill="${sh}" ${S}/>
<path d="M80 80 L80 202" stroke="${ink(sh, 0.2)}" stroke-width="1.2"/>
${[100, 124, 148, 172].map((y) => `<circle cx="83" cy="${y}" r="1.4" fill="${ink(sh, 0.34)}"/>`).join('')}
<path d="M50 198 L110 198 L113 352 L86 352 L80 238 L74 352 L47 352 Z" fill="${th}" ${T}/>
<path d="M50 198 L110 198 L113 352 L86 352 L80 238 L74 352 L47 352 Z" fill="url(#vol)"/><path d="M50 198 L110 198 L113 352 L86 352 L80 238 L74 352 L47 352 Z" fill="url(#fall)"/>
<path d="M96 212 L110 208 L113 352 L100 352 Z" fill="${shade(th, 0.12)}"/>
<path d="M62 212 L60 352 M98 212 L100 352" stroke="${ink(th, 0.16)}" stroke-width="1.2" fill="none"/>
<path d="M80 208 L80 236" stroke="${ink(th, 0.22)}" stroke-width="1.2"/>
<path d="M50 198 L110 198 L110 207 L50 207 Z" fill="${sk}" stroke="rgba(255,255,255,.14)" stroke-width=".8"/><path d="M75 198.5 L85 198.5 L85 206.5 L75 206.5 Z" fill="none" stroke="#C9C2B0" stroke-width="1.6"/>
<path d="M46 348 L75 348 L76 358 Q76 364 70 364 L40 364 Q35 364 37 358 Q40 351 46 348 Z" fill="${sk}"/>
<path d="M85 348 L114 348 Q120 351 123 358 Q125 364 120 364 L90 364 Q84 364 84 358 Z" fill="${sk}"/>
<path d="M40 359 L70 359 M90 359 L120 359" stroke="rgba(255,255,255,.18)" stroke-width="1.2"/>
${jacket}
</svg>`
}
