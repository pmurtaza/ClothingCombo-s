import { JEANS, TR, type Trouser } from './data'
import { jackets } from './outfit'

/** Edit these lists to move a colour between groups. Every trouser and jeans combination lands in exactly one occasion. Track pants are not office wear. */
const FORMAL_T = ['Navy Blue', 'Black', 'Charcoal Gray', 'Dark Gray', 'Medium Gray', 'Steel Gray', 'Midnight Blue', 'Light Gray', 'Stone Gray', 'Slate Blue']
const LIGHT_T = ['White', 'Ivory', 'Cream', 'Off-White', 'Ecru', 'Sky Blue', 'Sage Green', 'Dusty Pink', 'Lavender', 'Mint Green', 'Peach', 'Powder Blue', 'Rust Orange', 'Terracotta', 'Mustard Yellow', 'Sand']
const BOLD_T = ['Burgundy', 'Maroon', 'Wine Red', 'Oxblood', 'Plum', 'Teal', 'Emerald Green', 'Royal Blue']
const CRISP_S = ['Light Blue', 'Sky Blue', 'Pale Blue', 'Powder Blue', 'Pastel Blue']
const RICH_S = ['Black', 'Navy Blue', 'Charcoal Gray', 'Burgundy', 'Maroon', 'Slate Blue']
const EARTHY_S = ['Olive Green', 'Forest Green', 'Brown', 'Chocolate Brown', 'Dark Brown', 'Tan', 'Teal', 'Rust', 'Mustard Yellow', 'Sage Green']

export type OccId = 'daily' | 'presentation' | 'external' | 'internal' | 'party' | 'picnic'
export const OCCASIONS: { id: OccId; name: string; group?: string; desc: string; why: string; jacket: boolean }[] = [
  { id: 'daily', name: 'Daily office wear', desc: 'Easy, repeatable outfits for ordinary working days.', why: 'Smart trousers with soft or crisp shirts, light trousers kept sharp with white or blue, and dark jeans where the dress code allows.', jacket: false },
  { id: 'presentation', name: 'Presentation meetings', group: 'Office meetings', desc: 'The sharpest looks, for when you are the one standing up.', why: 'Formal trousers with a white shirt, or the darkest trousers with crisp blue, shown with a jacket.', jacket: true },
  { id: 'external', name: 'External meetings', group: 'Office meetings', desc: 'Polished and safe for clients and visitors.', why: 'Formal trousers with a crisp blue shirt, or smart trousers with white, shown with a jacket.', jacket: true },
  { id: 'internal', name: 'Internal meetings', group: 'Office meetings', desc: 'Neat but relaxed, for meetings with your own team.', why: 'Formal trousers with a softer or navy shirt, or smart trousers with crisp blue. No jacket needed.', jacket: false },
  { id: 'party', name: 'Office party', desc: 'Richer, darker and bolder, still office-appropriate.', why: 'Black, burgundy or maroon shirts, and bold-coloured trousers.', jacket: false },
  { id: 'picnic', name: 'Office picnic', desc: 'Light, casual and comfortable outdoors.', why: 'Light and pastel trousers with relaxed shirts, smart trousers with earthy shirts, and jeans.', jacket: false },
]

export function occasionOf(t: Trouser, shirt: string): OccId {
  // Dark, plain jeans with a light shirt pass for a relaxed working day; the rest are for the picnic.
  if (t.fam === 'jeans') return ['Dark Blue', 'Black'].includes(t.name) && (shirt === 'White' || CRISP_S.includes(shirt)) ? 'daily' : 'picnic'
  const formal = FORMAL_T.includes(t.name), light = LIGHT_T.includes(t.name), bold = BOLD_T.includes(t.name)
  const white = shirt === 'White', crisp = CRISP_S.includes(shirt), rich = RICH_S.includes(shirt), earthy = EARTHY_S.includes(shirt)
  const dressy = ['Black', 'Burgundy', 'Maroon'].includes(shirt) // the party shirts; navy, charcoal and slate stay workday colours
  const darkest = ['Navy Blue', 'Black', 'Charcoal Gray', 'Dark Gray', 'Midnight Blue'].includes(t.name)
  if (rich && dressy) return 'party'
  if (rich) return formal ? 'internal' : light ? 'picnic' : 'daily'
  if (bold) return white ? 'external' : crisp ? 'internal' : 'party'
  if (formal) return white || (crisp && darkest) ? 'presentation' : crisp ? 'external' : earthy ? 'daily' : 'internal'
  if (light) return white || crisp ? 'daily' : 'picnic'
  return white ? 'external' : crisp ? 'internal' : earthy ? 'picnic' : 'daily'
}

export type OccLook = { t: Trouser; s: string; b: string }
export const BY_OCCASION: Record<OccId, OccLook[]> = (() => {
  const out = { daily: [], presentation: [], external: [], internal: [], party: [], picnic: [] } as Record<OccId, OccLook[]>
  for (const t of [...TR, ...JEANS]) for (const s of t.shirts) {
    const id = occasionOf(t, s)
    const wears = OCCASIONS.find((o) => o.id === id)!.jacket
    out[id].push({ t, s, b: wears ? jackets(t)[1].key : 'None' })
  }
  return out
})()
