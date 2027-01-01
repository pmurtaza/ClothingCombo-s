import { useMemo, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { FAMS, SH, type Trouser } from '@/lib/data'
import { BOTTOMS, KINDS, TOPS, bottomName, kindInfo, topFor, type Kind } from '@/lib/bottoms'
import { bottomArt, shoesArt, topArt } from '@/lib/art'
import { code, pad } from '@/lib/outfit'
import { STYLES_FOR, shoeById, shoeRecs, styleOf } from '@/lib/shoes'
import { lookArt, resolve, sentence, type Look } from '@/lib/look'

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const picked = 'border-primary outline outline-1 outline-primary'
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Product picture on the light tile. The picture is decorative; the text beside it says the same. */
export function Pic({ src, className = '', alt = '', eager }: { src: string; className?: string; alt?: string; eager?: boolean }) {
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} className={`block h-full w-full object-contain ${className}`} />
}

/** Numbered flat-lay card, used wherever a combination is shown. */
export function OutfitTile({ look, n, title, sub, onOpen }: { look: Look; n?: number; title?: string; sub?: string; onOpen: (l: Look) => void }) {
  const r = resolve(look)
  const name = title || `${r.s} + ${r.t.name}`
  const line = sub || (r.jacket.hex ? r.jacket.label : cap(kindInfo(r.kind).noun))
  return (
    <button type="button" onClick={() => onOpen(look)} aria-label={`${n ? pad(n) + '. ' : ''}${name}, ${line}. ${cap(sentence(r))}. Open in the builder`} className={`group block w-full self-start text-left ${focus}`}>
      <span className="stage block aspect-[3/4] w-full border border-transparent p-1.5 group-hover:border-primary"><Pic src={lookArt(r)} /></span>
      <span className="mt-2 flex gap-2">
        {n && <span className="font-display flex-none text-[22px] font-bold leading-none text-primary" aria-hidden="true">{pad(n)}</span>}
        <span>
          <span className="block text-[14px] font-semibold leading-tight">{name}</span>
          <span className="block text-[13px] leading-tight text-muted-foreground">{line}</span>
        </span>
      </span>
    </button>
  )
}
export const cardGrid = 'grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-x-4'

/** One bottom, its five tops in a row, and the shoe that finishes it. */
export function GuideRow({ t, kind, onOpen }: { t: Trouser; kind: Kind; onOpen: (l: Look) => void }) {
  const { shoe } = shoeRecs(t, kind, false)[0]
  return (
    <article className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b py-6 md:grid-cols-[190px_minmax(0,1fr)_170px] md:gap-x-6">
      <div>
        <div className="stage aspect-[212/192] p-2"><Pic src={bottomArt(kind, t.hex)} /></div>
        <h2 className="mt-2 text-[15px] font-semibold leading-tight"><span className="font-display mr-1.5 text-[20px] font-bold text-primary">{code(t)}</span>{bottomName(t, kind)}</h2>
      </div>
      <button type="button" onClick={() => onOpen({ t: t.n, s: t.shirts[0], b: 'None', k: kind, f: shoe.id })} aria-label={`${bottomName(t, kind)} with ${shoe.name}. Open in the builder`} className={`group block text-left md:order-3 ${focus}`}>
        <span className="stage block aspect-[212/192] border border-transparent p-2 group-hover:border-primary"><Pic src={shoesArt(shoe)} /></span>
        <span className="mt-2 flex items-center gap-1 text-[15px] leading-tight"><Plus className="h-4 w-4 flex-none text-primary" aria-hidden="true" />{shoe.name}</span>
      </button>
      <div className="col-span-2 grid grid-cols-5 gap-1.5 sm:gap-3 md:order-2 md:col-span-1">
        {t.shirts.map((s) => {
          const top = topFor(t, kind, s)
          return (
            <button key={s} type="button" onClick={() => onOpen({ t: t.n, s, b: 'None', k: kind })} aria-label={`${s} ${TOPS[top].noun} with ${bottomName(t, kind)}. Open in the builder`} className={`group block self-start text-left ${focus}`}>
              <span className="stage block aspect-[212/196] border border-transparent p-0.5 group-hover:border-primary sm:p-1.5"><Pic src={topArt(top, SH[s])} /></span>
              <span className="mt-1.5 block text-[13px] leading-tight">{s}{kind === 'track' && <span className="block text-muted-foreground">{TOPS[top].name}</span>}</span>
            </button>
          )
        })}
      </div>
    </article>
  )
}

/** Type first, then colour. Short ranges show as swatches, the long ones as a list. */
export function BottomPicker({ id, t, kind, onKind, onColor }: { id: string; t: Trouser; kind: Kind; onKind: (k: Kind) => void; onColor: (n: number) => void }) {
  const list = BOTTOMS[kind]
  return (
    <>
      <h2 className="text-sm font-semibold">Bottoms</h2>
      <div className="mt-2 grid grid-cols-4 gap-2" role="group" aria-label="Type of bottoms" id={`${id}Kinds`}>
        {KINDS.map((k) => (
          <button key={k.id} type="button" onClick={() => onKind(k.id)} aria-pressed={k.id === kind} className={`grid content-start gap-1 border p-1 pb-2 text-center text-[13px] leading-tight ${k.id === kind ? picked + ' bg-secondary font-semibold' : 'bg-card'}`}>
            <span className="stage block aspect-[212/192] p-0.5"><Pic src={bottomArt(k.id, k.id === kind ? t.hex : BOTTOMS[k.id][k.id === 'chinos' ? 1 : k.id === 'jeans' ? 1 : 0].hex)} /></span>
            {k.id === 'chinos' ? 'Chinos' : k.name}
          </button>
        ))}
      </div>
      <label htmlFor={id} className={list.length > 10 ? 'mt-4 block text-sm font-semibold' : 'sr-only'}>{kindInfo(kind).name} colour</label>
      {list.length > 10 ? (
        <select id={id} className="mt-2 h-12 w-full max-w-md rounded-sm border border-input bg-card px-3 text-base text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" value={t.n} onChange={(e) => onColor(+e.target.value)}>
          {FAMS.filter((f) => list.some((x) => x.fam === f.id)).map((f) => (
            <optgroup key={f.id} label={f.name}>
              {list.filter((x) => x.fam === f.id).map((x) => <option key={x.n} value={x.n}>{`#${code(x)} ${x.name}`}</option>)}
            </optgroup>
          ))}
        </select>
      ) : (
        <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label={`${kindInfo(kind).name} colour`} id={id}>
          {list.map((x) => (
            <button key={x.n} type="button" onClick={() => onColor(x.n)} aria-pressed={x.n === t.n} className="grid w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
              <span className={`h-11 w-11 border ${x.n === t.n ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: x.hex }} />
              <span className={x.n === t.n ? 'font-semibold' : 'text-muted-foreground'}>{x.name}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/** The three best pairs for the outfit, with every other suitable style one tap away. */
export function ShoePicker({ t, kind, dressy, value, onPick }: { t: Trouser; kind: Kind; dressy: boolean; value: string; onPick: (id: string) => void }) {
  const [more, setMore] = useState(false)
  const recs = useMemo(() => shoeRecs(t, kind, dressy), [t, kind, dressy])
  const cur = shoeById(value)
  const hit = recs.find((r) => r.shoe.id === value)
  const open = more || !hit
  const colors = styleOf(cur.style).colors
  return (
    <div>
      <h2 className="mt-6 text-sm font-semibold">Shoes <span className="font-normal text-muted-foreground">· top 3 for this outfit</span></h2>
      <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Recommended shoes" id="shoeRecs">
        {recs.map(({ shoe }, i) => (
          <button key={shoe.id} type="button" onClick={() => onPick(shoe.id)} aria-pressed={shoe.id === value} className={`grid content-start gap-1 border p-1 pb-2 text-left ${shoe.id === value ? picked + ' bg-secondary' : 'bg-card'}`}>
            <span className="stage block aspect-[258/178] p-1"><Pic src={shoesArt(shoe)} /></span>
            <span className="px-1 text-[13px] font-semibold leading-tight">{i + 1}. {shoe.name}<Check className="ml-1 inline h-3 w-3 text-primary" aria-hidden="true" /></span>
          </button>
        ))}
      </div>
      <p className="mt-2 max-w-xl text-[13px] leading-snug text-muted-foreground" id="shoeReason">{hit ? hit.reason : `${cur.name}: your own pick. The rules suggest ${recs[0].shoe.name.charAt(0).toLowerCase() + recs[0].shoe.name.slice(1)}.`}</p>
      {hit && <button type="button" onClick={() => setMore(!more)} aria-expanded={open} className="mt-1 inline-flex min-h-[44px] items-center text-sm font-semibold underline underline-offset-4">{more ? 'Show fewer shoes' : 'See all shoes'}</button>}
      {open && (
        <div className="mt-2" id="allShoes">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label="All shoe styles">
            {STYLES_FOR[kind].map((sid) => {
              const st = styleOf(sid)
              const on = sid === cur.style
              const id = on ? value : `${sid}-${st.colors[0].key}`
              return (
                <button key={sid} type="button" onClick={() => onPick(id)} aria-pressed={on} className={`grid content-start gap-1 border p-1 pb-2 text-left ${on ? picked + ' bg-secondary' : 'bg-card'}`}>
                  <span className="stage block aspect-[258/178] p-1"><Pic src={shoesArt(shoeById(id))} /></span>
                  <span className="px-1 text-[13px] leading-tight"><span className="block font-semibold">{st.name}</span><span className="text-muted-foreground">{st.note}</span></span>
                </button>
              )
            })}
          </div>
          {colors.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label={`${styleOf(cur.style).name} colour`}>
              {colors.map((c) => {
                const id = `${cur.style}-${c.key}`
                return (
                  <button key={c.key} type="button" onClick={() => onPick(id)} aria-pressed={id === value} className="grid w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
                    <span className={`h-11 w-11 border ${id === value ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: c.hex }} />
                    <span className={id === value ? 'font-semibold' : 'text-muted-foreground'}>{c.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
