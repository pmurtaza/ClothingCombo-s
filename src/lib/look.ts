import { SH, type Trouser } from './data'
import { BOTTOMS, TOPS, beltOk, bottomName, defaultKind, jacketOk, kindFor, topFor, type Kind, type TopId } from './bottoms'
import { byN, jacketOf, type Jacket } from './outfit'
import { beltLeather, shoeFor, shoeRecs, type Shoe } from './shoes'
import { leatherOf } from './accessories'
import { outfitArt } from './art'
import { figureSvg } from './figure'

/** What a visitor has chosen. k, g and f are only set when they differ from the usual choice, so older saved looks still work. */
export type Look = { t: number; s: string; b: string; k?: Kind; g?: TopId; f?: string }
export type Resolved = { t: Trouser; kind: Kind; s: string; top: TopId; jacket: Jacket; shoe: Shoe; belt: string | null }

/** Fill in every default and drop anything that does not belong together. */
export function resolve(l: Look): Resolved {
  const t = byN(l.t)
  const kind = kindFor(t, l.k)
  const jacket = jacketOf(t, jacketOk(kind) ? l.b : 'None')
  const shoe = shoeFor(t, kind, !!jacket.hex, l.f)
  return { t, kind, s: l.s, top: topFor(t, kind, l.s, l.g), jacket, shoe, belt: beltOk(kind) ? leatherOf(beltLeather(shoe, t)).belt : null }
}
export const keyOf = (l: Look) => [l.t, l.s, l.b, ...(l.k || l.g || l.f ? [l.k || '', l.g || '', l.f || ''] : [])].join('|')

export const lookArt = (r: Resolved) => outfitArt({ top: r.top, topHex: SH[r.s] || '#FFFFFF', kind: r.kind, bottomHex: r.t.hex, jacketHex: r.jacket.hex, beltHex: r.belt, shoe: r.shoe })
export const lookFigure = (r: Resolved) => figureSvg({ kind: r.kind, bottom: r.t.hex, top: r.top, topHex: SH[r.s] || '#FFFFFF', jacket: r.jacket.hex, shoe: r.shoe, belt: r.belt })

/** "White shirt, navy blue formal pants, navy blazer, black Oxfords" */
export const sentence = (r: Resolved) =>
  [`${r.s} ${TOPS[r.top].noun}`, bottomName(r.t, r.kind).toLowerCase(), ...(r.jacket.hex ? [r.jacket.label.toLowerCase()] : []), shoeText(r.shoe)].join(', ')
/** Shoe name for the middle of a sentence; keeps Oxford, Derby and Chelsea capitalised. */
export const shoeText = (s: Shoe) => s.name.charAt(0).toLowerCase() + s.name.slice(1)
/** Drop k, g and f where they only repeat the usual choice, so the same outfit always has the same key. */
export function tidy(l: Look): Look {
  const r = resolve(l)
  const out: Look = { t: r.t.n, s: l.s, b: r.jacket.key }
  if (r.kind !== defaultKind(r.t)) out.k = r.kind
  if (r.top !== topFor(r.t, r.kind, l.s)) out.g = r.top
  if (r.shoe.id !== shoeFor(r.t, r.kind, !!r.jacket.hex).id) out.f = r.shoe.id
  return out
}
/** Ten numbered looks for a type, spread across its colours and its three best shoes. */
export const tenLooks = (kind: Kind): Look[] => {
  const list = BOTTOMS[kind]
  return Array.from({ length: 10 }, (_, i) => {
    const t = list[list.length > 10 ? Math.floor((i * list.length) / 10) : i % list.length]
    return tidy({ t: t.n, s: t.shirts[(i + Math.floor(i / list.length)) % 5], b: 'None', k: kind, f: shoeRecs(t, kind, false)[i % 3].shoe.id })
  })
}
