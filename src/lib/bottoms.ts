import { FAMS, JEANS, JEANS_FAM, TR, TRACKS, TRACK_FAM, type Fam, type Trouser } from './data'

export type Kind = 'formal' | 'chinos' | 'jeans' | 'track'
export type TopId = 'shirt' | 'polo' | 'tee' | 'hoodie' | 'sweat'

export const KINDS: { id: Kind; name: string; noun: string; note: string; desc: string }[] = [
  { id: 'formal', name: 'Formal pants', noun: 'formal pants', note: 'Creased, for office and events', desc: 'Pressed trousers with a sharp front crease, for the office, meetings and events.' },
  { id: 'chinos', name: 'Trousers / chinos', noun: 'chinos', note: 'Plain cotton, smart casual', desc: 'Plain cotton trousers without a crease, the easy middle ground between formal and casual.' },
  { id: 'jeans', name: 'Jeans', noun: 'jeans', note: 'Denim, everyday casual', desc: JEANS_FAM.desc },
  { id: 'track', name: 'Track pants', noun: 'track pants', note: 'Sporty, with cuffs', desc: TRACK_FAM.desc },
]
export const kindInfo = (k: Kind) => KINDS.find((x) => x.id === k) || KINDS[0]

/* ---------- Which of the 50 trouser colours are sold as what (edit freely) ---------- */
/** Colours that work as pressed formal pants. */
const FORMAL_N = [1, 2, 3, 6, 7, 8, 9, 10, 15, 16, 17, 21, 23, 24, 31, 39, 50]
/** Formal colours that work just as well in cotton, so they appear under both. */
const BOTH_N = [1, 2, 3, 6, 7, 9, 15, 16, 39]
/** Of those, the ones that are chinos first. */
const CHINOS_FIRST = [2, 15]

export const BOTTOMS: Record<Kind, Trouser[]> = {
  formal: TR.filter((t) => FORMAL_N.includes(t.n)),
  chinos: TR.filter((t) => !FORMAL_N.includes(t.n) || BOTH_N.includes(t.n)),
  jeans: JEANS,
  track: TRACKS,
}
export const ALL_BOTTOMS = [...TR, ...JEANS, ...TRACKS]
export const ALL_FAMS: Fam[] = [...FAMS, JEANS_FAM, TRACK_FAM]

/** The type a colour is shown as when nothing else is chosen. */
export const defaultKind = (t: Trouser): Kind =>
  t.fam === 'jeans' ? 'jeans' : t.fam === 'track' ? 'track' : FORMAL_N.includes(t.n) && !CHINOS_FIRST.includes(t.n) ? 'formal' : 'chinos'
/** `want` if this colour comes in that type, otherwise its default. */
export const kindFor = (t: Trouser, want?: Kind): Kind => (want && BOTTOMS[want]?.some((x) => x.n === t.n) ? want : defaultKind(t))
/** "Navy Blue formal pants", "Light Blue jeans" */
export const bottomName = (t: Trouser, k: Kind = defaultKind(t)) => `${t.name} ${kindInfo(k).noun}`

/* ---------- Tops ---------- */
export const TOPS: Record<TopId, { name: string; noun: string }> = {
  shirt: { name: 'Shirt', noun: 'shirt' },
  polo: { name: 'Polo', noun: 'polo' },
  tee: { name: 'T-shirt', noun: 't-shirt' },
  hoodie: { name: 'Hoodie', noun: 'hoodie' },
  sweat: { name: 'Sweatshirt', noun: 'sweatshirt' },
}
export const TOPS_FOR: Record<Kind, TopId[]> = {
  formal: ['shirt'],
  chinos: ['shirt', 'polo'],
  jeans: ['shirt', 'polo', 'tee'],
  track: ['tee', 'polo', 'hoodie', 'sweat'],
}
/** Track pants vary the top so a row of five shows the range. */
const TRACK_TOPS: TopId[] = ['tee', 'hoodie', 'polo', 'sweat', 'tee']
/** `want` if it suits the type, otherwise the usual top for that colour. */
export const topFor = (t: Trouser, k: Kind, color: string, want?: TopId): TopId =>
  want && TOPS_FOR[k].includes(want) ? want : k === 'track' ? TRACK_TOPS[Math.max(0, t.shirts.indexOf(color)) % 5] : 'shirt'

/* ---------- What each type can be worn with ---------- */
export const jacketOk = (k: Kind) => k !== 'track'
export const tieOk = (k: Kind, top: TopId) => (k === 'formal' || k === 'chinos') && top === 'shirt'
export const beltOk = (k: Kind) => k !== 'track'
