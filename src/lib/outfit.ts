import { JEANS, SH, TR, type Trouser } from './data'
import { ALL_BOTTOMS, ALL_FAMS } from './bottoms'
import { dist, lum, rgb } from './color'

export { dist, lum, rgb }
export const pad = (n: number) => String(n).padStart(2, '0')
/** Short number shown to visitors: 01-50 for trousers, J1.. for jeans, T1.. for track pants. */
export const code = (t: Trouser) => (t.n > 200 ? `T${t.n - 200}` : t.n > 100 ? `J${t.n - 100}` : pad(t.n))
export const byN = (n: number): Trouser => ALL_BOTTOMS.find((t) => t.n === n) || TR[0]
export const famOf = (id: string) => ALL_FAMS.find((f) => f.id === id) || ALL_FAMS[0]
export const famTs = (id: string) => ALL_BOTTOMS.filter((t) => t.fam === id)
export const rng = (id: string) => {
  const g = famTs(id)
  return `#${code(g[0])}–${code(g[g.length - 1])}`
}

export type Jacket = { key: string; hex: string | null; label: string; tag: string }
const JH: Record<string, string> = { 'Navy Blue': '#27334F', 'Charcoal Gray': '#45474A', Beige: '#D9C6A6', Tan: '#C29E78', 'Light Gray': '#C5C6C6', 'Pastel Linen': '#D6E2EC' }
const DARK_J = [['Navy Blue', 'Navy blazer', 'Classic contrast'], ['Charcoal Gray', 'Charcoal blazer', 'Classic contrast'], ['Beige', 'Beige sport coat', 'Smart elegance'], ['Tan', 'Tan sport coat', 'Smart elegance'], ['Light Gray', 'Light gray sport coat', 'Smart elegance']]
const LIGHT_J = [['Navy Blue', 'Navy blazer', 'Contrast'], ['Beige', 'Beige jacket', 'Neutral'], ['Light Gray', 'Light gray jacket', 'Neutral'], ['Pastel Linen', 'Pastel linen jacket', 'Pastel']]
/** Jackets the guide recommends for this trouser. */
export const jackets = (t: Trouser): Jacket[] => {
  const none = { key: 'None', hex: null, label: 'No jacket', tag: 'Shirt only' }
  if (t.fam === 'track') return [none] // blazers never go with track pants
  const list = (lum(t.hex) < 0.3 ? DARK_J : LIGHT_J)
    .map(([c, label, tag]) => ({ key: c, hex: JH[c], label, tag }))
    .filter((x) => dist(x.hex, t.hex) > 32)
  if (t.fam === 'jeans') return [none, ...list] // no denim suits
  return [none, ...list, { key: 'Tonal', hex: t.hex, label: 'Tonal suit', tag: 'Matching jacket' }]
}
/** Every jacket, for free mixing. */
export const allJackets = (t: Trouser): Jacket[] => {
  const rec = jackets(t)
  if (t.fam === 'track') return rec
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
  for (const g of groups) for (const t of [...TR, ...JEANS]) { const s = t.shirts.find((x) => g.names.includes(x)); if (s) g.ts.push({ t, shirt: s }) }
  return groups.sort((a, b) => b.ts.length - a.ts.length || a.names[0].localeCompare(b.names[0]))
})()
