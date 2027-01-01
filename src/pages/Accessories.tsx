import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { PageHead, Stage } from '@/components/shared'
import { SH } from '@/lib/data'
import { byN, jackets } from '@/lib/outfit'
import { BOTTOMS, TOPS, TOPS_FOR, jacketOk, tieOk, type Kind, type TopId } from '@/lib/bottoms'
import { SHOE_GUIDE, shoeById } from '@/lib/shoes'
import { bottomArt, shoesArt } from '@/lib/art'
import { resolve, type Look } from '@/lib/look'
import { BottomPicker, Pic, ShoePicker } from '@/components/outfit'
import {
  ACC_COLORS, METALS, PAGE_COLORS, PRESETS, RULES,
  accSvg, beltFor, colorName, describe, isRecommended, metalOf, nounOf, metalRec, pocketRecs, presetMix, recommend, sockRec, tieRecs,
  type Mix, type Overrides, type Rec, type Swatch,
} from '@/lib/accessories'

const uniq = (list: Swatch[]) => list.filter((c, i) => list.findIndex((x) => x.hex === c.hex) === i)

function Reason({ text }: { text: string }) {
  return <p className="mt-2 max-w-xl text-[13px] leading-snug text-muted-foreground">{text}</p>
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <div className="flex border" role="group" aria-label={label}>
      <button type="button" onClick={() => set(true)} aria-pressed={on} className={`min-h-[44px] px-4 text-sm font-medium ${on ? 'bg-foreground text-background' : ''}`}>{label} on</button>
      <button type="button" onClick={() => set(false)} aria-pressed={!on} className={`min-h-[44px] px-4 text-sm font-medium ${!on ? 'bg-foreground text-background' : ''}`}>Off</button>
    </div>
  )
}

function SwatchRow({ options, recs, value, onPick, label }: { options: Swatch[]; recs: Swatch[]; value: string; onPick: (hex: string) => void; label: string }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={label}>
      {options.map((c) => {
        const rec = recs.some((r) => r.hex === c.hex)
        const on = c.hex === value
        return (
          <button key={c.hex} type="button" onClick={() => onPick(c.hex)} aria-pressed={on} className="grid min-h-[44px] w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
            <span className={`h-11 w-11 border ${on ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: c.hex }} />
            <span className={on ? 'font-semibold' : 'text-muted-foreground'}>
              {c.name.replace(/ \((shirt|trousers)\)$/, '')}
              {rec && <span className="sr-only"> (recommended)</span>}
              {rec && <Check className="ml-0.5 inline h-3 w-3 text-primary" aria-hidden="true" />}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default function AccessoriesPage({ look, fresh, toBuilder }: { look: Look; fresh: boolean; toBuilder: (l: Look) => void }) {
  // Carry on with the outfit from the builder; a first-time visitor sees a full jacket-and-tie example.
  const [start] = useState(() => resolve(look))
  const [tn, setTn] = useState(start.t.n)
  const [wantKind, setKind] = useState<Kind>(start.kind)
  const [shirt, setShirt] = useState(start.s)
  const [wantTop, setTop] = useState<TopId>(start.top)
  const [jacketKey, setJacketKey] = useState<string | undefined>(start.jacket.hex ? start.jacket.key : undefined)
  const [wantJacket, setJacket] = useState(fresh || !!start.jacket.hex)
  const [wantTie, setTie] = useState(fresh || !!start.jacket.hex)
  const [over, setOver] = useState<Overrides>(look.f ? { shoe: look.f } : {})

  const mix: Mix = { ...recommend(tn, shirt, wantJacket, wantTie, wantKind, wantTop, jacketKey), ...over }
  const t = byN(tn)
  const { kind, top, jacket, tie } = mix
  const dressy = jacket || tie
  const svg = accSvg(mix)
  const rec = isRecommended(mix)

  const belt = beltFor(mix.shoe, t, kind)
  const mRec = metalRec(t, nounOf(kind))
  const tRecs = tieRecs(t, shirt)
  const pRecs = pocketRecs(t, shirt, tie, mix.tieC, jacketKey)
  const sRec = sockRec(t, kind)
  const tieOpts = uniq([...tRecs, ...ACC_COLORS])
  const pocketOpts = uniq([...pRecs, ...ACC_COLORS])
  const sockOpts = uniq([sRec, ...ACC_COLORS])

  const setBottom = (n: number, k: Kind) => {
    const nt = byN(n)
    setTn(n)
    setKind(k)
    setShirt(nt.shirts.includes(shirt) ? shirt : nt.shirts[0])
    setJacketKey(undefined)
    setOver({})
  }
  const pickKind = (k: Kind) => {
    if (k !== kind) setBottom((BOTTOMS[k].find((x) => x.n === tn) || BOTTOMS[k].find((x) => x.name === t.name) || BOTTOMS[k][0]).n, k)
  }
  const tryGuide = (g: (typeof SHOE_GUIDE)[number], shoe: string) => {
    setBottom(g.t, g.k)
    setJacket(false); setTie(false)
    setOver({ shoe })
    window.scrollTo({ top: 0 })
  }
  const pick = (patch: Overrides) => setOver((o) => ({ ...o, ...patch }))
  const load = (i: number) => {
    const m = presetMix(PRESETS[i])
    setTn(m.t); setKind(m.kind); setShirt(m.s); setTop(m.top); setJacketKey(undefined); setJacket(m.jacket); setTie(m.tie)
    setOver({ shoe: m.shoe, metal: m.metal, tieC: m.tieC, pocket: m.pocket, sock: m.sock })
    window.scrollTo({ top: 0 })
  }

  const why = (list: Rec[], value: string, first: string) => {
    const hit = list.find((r) => r.hex === value)
    return hit ? hit.reason : `Your own pick. The rules suggest ${first}.`
  }
  const metalReason = mix.metal === mRec.key ? mRec.reason : `Your own pick. The rules suggest ${metalOf(mRec.key).name.toLowerCase()}.`
  const line = describe(mix)

  return (
    <>
      <PageHead kicker="Accessories" title="Shoes, belt, watch and the rest" colors={PAGE_COLORS}>
        <p className="mt-3 max-w-xl text-muted-foreground">Pick what you are wearing, then see which shoes, belt, watch and colours finish the look. Every pick comes with a reason, and you can change any of them.</p>
      </PageHead>

      <section className="border-b" aria-label="Accessories mixer">
        <div className="mx-auto grid max-w-[1180px] gap-x-12 px-4 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:py-10">
          <div id="accFigure" className="sticky top-[57px] z-10 -mx-4 bg-background px-4 py-3 sm:-mx-8 sm:px-8 md:top-[76px] md:z-0 md:mx-0 md:self-start md:p-0">
            <div className="relative">
              <Stage svg={svg} label={line} className="h-[36vh] min-h-[220px] w-full p-2 md:h-auto md:aspect-[5/6] md:max-h-[640px] md:p-6" />
              <span className={`absolute bottom-2 left-2 px-2 py-1 text-[13px] font-semibold ${rec ? 'bg-black text-white' : 'bg-white text-black'}`} role="status">
                {rec ? 'Recommended' : 'Your own mix'}
              </span>
            </div>
          </div>

          <div id="accControls" className="pb-10 pt-2 md:pt-0">
            <p className="text-sm font-medium text-primary">Accessory mixer</p>
            <p id="accLine" className="font-display mt-1 text-[22px] font-bold leading-tight sm:text-[28px]">{line}</p>

            <div className="mt-6"><BottomPicker id="accTrousers" t={t} kind={kind} onKind={pickKind} onColor={(n) => setBottom(n, kind)} /></div>

            <h2 className="mt-6 text-sm font-semibold">{TOPS[top].name}</h2>
            {TOPS_FOR[kind].length > 1 && (
              <div className="mt-2 flex w-fit max-w-full flex-wrap border" role="group" aria-label="Type of top">
                {TOPS_FOR[kind].map((g) => (
                  <button key={g} type="button" onClick={() => setTop(g)} aria-pressed={g === top} className={`min-h-[44px] px-3 text-sm font-medium ${g === top ? 'bg-foreground text-background' : ''}`}>{TOPS[g].name}</button>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={`${TOPS[top].name} colour`}>
              {t.shirts.map((nm) => (
                <button key={nm} type="button" onClick={() => { setShirt(nm); setTop(top) }} aria-pressed={nm === shirt} className="grid min-h-[44px] w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
                  <span className={`h-11 w-11 border ${nm === shirt ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: SH[nm] }} />
                  <span className={nm === shirt ? 'font-semibold' : 'text-muted-foreground'}>{nm}</span>
                </button>
              ))}
            </div>

            {jacketOk(kind) ? (
              <div className="mt-6 flex flex-wrap gap-3">
                <Toggle label="Jacket" on={jacket} set={setJacket} />
                {tieOk(kind, top) && <Toggle label="Tie" on={tie} set={setTie} />}
              </div>
            ) : <Reason text="Track pants are worn without a belt, tie, pocket square or blazer, so those are left out." />}

            <ShoePicker t={t} kind={kind} dressy={dressy} value={mix.shoe} onPick={(shoe) => pick({ shoe })} />

            {belt && (
              <>
                <h2 className="mt-6 text-sm font-semibold">Belt</h2>
                <div className="mt-2 flex items-center gap-3 border bg-card p-2" id="accBelt">
                  <span className="h-4 w-20 flex-none border" style={{ background: belt.leather.belt }} aria-hidden="true" />
                  <span className="text-sm font-semibold leading-tight">{belt.leather.name}</span>
                </div>
                <Reason text={belt.reason} />
              </>
            )}

            <h2 className="mt-6 text-sm font-semibold">Watch</h2>
            {!belt && <Reason text="A sports watch with a rubber strap suits track pants better than a dress watch." />}
            {belt && <><div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
              {METALS.map((m) => {
                const on = m.key === mix.metal
                return (
                  <button key={m.key} type="button" onClick={() => pick({ metal: m.key })} aria-pressed={on} className={`flex min-h-[52px] items-center gap-2 border px-2 py-1.5 text-left ${on ? 'border-primary bg-secondary outline outline-1 outline-primary' : 'bg-card'}`}>
                    <span className="h-7 w-7 flex-none border" style={{ background: m.hex }} />
                    <span className="text-sm font-semibold leading-tight">
                      {m.name}
                      {m.key === mRec.key && <span className="sr-only"> (recommended)</span>}
                      {m.key === mRec.key && <Check className="ml-1 inline h-3 w-3 text-primary" aria-hidden="true" />}
                    </span>
                  </button>
                )
              })}
            </div>
            <Reason text={`${metalReason} The strap is ${belt.leather.name.toLowerCase()}, matching the belt.`} /></>}

            {tie && (
              <>
                <h2 className="mt-6 text-sm font-semibold">Tie</h2>
                <SwatchRow label="Tie colour" options={tieOpts} recs={tRecs} value={mix.tieC} onPick={(h) => pick({ tieC: h })} />
                <Reason text={tRecs.length ? why(tRecs, mix.tieC, tRecs[0].name.toLowerCase()) : 'Your own pick.'} />
              </>
            )}

            {jacket && (
              <>
                <h2 className="mt-6 text-sm font-semibold">Pocket square</h2>
                <SwatchRow label="Pocket square colour" options={pocketOpts} recs={pRecs} value={mix.pocket} onPick={(h) => pick({ pocket: h })} />
                <Reason text={why(pRecs, mix.pocket, pRecs[0].name.replace(/ \((shirt|trousers)\)$/, '').toLowerCase())} />
              </>
            )}

            <h2 className="mt-6 text-sm font-semibold">Socks</h2>
            <SwatchRow label="Sock colour" options={sockOpts} recs={[sRec]} value={mix.sock} onPick={(h) => pick({ sock: h })} />
            <Reason text={mix.sock === sRec.hex ? sRec.reason : `Your own pick (${colorName(mix.sock).toLowerCase()}). The rules suggest a shade darker than the trousers.`} />

            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={() => setOver({})} className="min-h-[44px] border px-4 text-sm font-medium">Reset to recommended</button>
              <button type="button" onClick={() => toBuilder({ t: tn, s: shirt, b: jacket ? jacketKey || jackets(t)[1].key : 'None', k: kind, g: top, f: mix.shoe })} className="min-h-[44px] bg-foreground px-4 text-sm font-medium text-background">Open in the builder</button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b" aria-label="Shoe guide">
        <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8 sm:py-10">
          <h2 className="font-display text-[28px] font-bold leading-tight sm:text-[36px]">The right shoes for every bottom</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Three pairs that cover most days for each type. Tap one to try it in the mixer.</p>
          <div id="shoeGuide" className="mt-4">
            {SHOE_GUIDE.map((g) => (
              <article key={g.k} className="grid gap-x-6 gap-y-3 border-t py-5 md:grid-cols-[190px_minmax(0,1fr)] md:items-center">
                <div className="flex items-center gap-4 md:block">
                  <div className="stage aspect-[212/192] w-24 flex-none p-1 md:w-full md:p-2"><Pic src={bottomArt(g.k, byN(g.t).hex)} /></div>
                  <h3 className="font-display text-[24px] font-bold leading-tight md:mt-2">{g.title}</h3>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  {g.shoes.map(([id, note]) => (
                    <button key={id} type="button" onClick={() => tryGuide(g, id)} aria-label={`${shoeById(id).name} with ${g.title.toLowerCase()}. ${note} Try in the mixer`} className="group block self-start text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      <span className="stage block aspect-[258/178] border border-transparent p-1 group-hover:border-primary sm:p-3"><Pic src={shoesArt(shoeById(id))} /></span>
                      <span className="mt-1.5 block text-[14px] font-semibold leading-tight">{shoeById(id).name}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{note}</span>
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b" aria-label="Preset looks">
        <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8 sm:py-10">
          <h2 className="font-display text-[28px] font-bold leading-tight sm:text-[36px]">Preset looks</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Twelve finished accessory sets, from formal to casual. Tap one to load it into the mixer.</p>
          <div id="accPresets" className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-x-3 gap-y-6">
            {PRESETS.map((p, i) => (
              <PresetTile key={p.name} i={i} onOpen={load} />
            ))}
          </div>
        </div>
      </section>

      <ol className="mx-auto max-w-[1180px] px-4 sm:px-8" id="accRules" aria-label="Accessory rules">
        {RULES.map(([h, p], i) => (
          <li key={h} className="grid gap-x-8 border-b py-6 md:grid-cols-[200px_minmax(0,1fr)]">
            <span className="font-display text-[44px] font-bold leading-none md:text-[64px]" aria-hidden="true">{i + 1}</span>
            <div><h2 className="text-xl font-semibold">{h}</h2><p className="mt-1 max-w-2xl text-muted-foreground">{p}</p></div>
          </li>
        ))}
      </ol>
      <p className="mx-auto max-w-[1180px] px-4 py-8 text-sm text-muted-foreground sm:px-8">Screen colours are approximate, so real leather and fabric will vary.</p>
    </>
  )
}

function PresetTile({ i, onOpen }: { i: number; onOpen: (i: number) => void }) {
  const p = PRESETS[i]
  const m = useMemo(() => presetMix(p), [p])
  const svg = useMemo(() => accSvg(m), [m])
  const text = describe(m)
  return (
    <button
      type="button"
      onClick={() => onOpen(i)}
      aria-label={`${p.name}, ${p.tag}. ${text} Load into the mixer`}
      className="group block self-start text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Stage svg={svg} className="aspect-[160/384] w-full border border-transparent p-1 transition-colors group-hover:border-primary" />
      <span className="mt-2 block text-[13px] font-semibold leading-tight">{p.name}</span>
      <span className="block text-[13px] leading-tight text-muted-foreground">{p.tag}</span>
    </button>
  )
}
