import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { PageHead, Stage } from '@/components/shared'
import { FAMS, SH, TR } from '@/lib/data'
import { byN, famTs, pad } from '@/lib/outfit'
import {
  ACC_COLORS, LEATHERS, METALS, PAGE_COLORS, PRESETS, RULES,
  accSvg, colorName, describe, isRecommended, leatherOf, leatherRecs, metalOf, metalRec, pocketRecs, presetMix, recommend, sockRec, tieRecs,
  type Mix, type Overrides, type Rec, type Swatch,
} from '@/lib/accessories'

const selectCls = 'h-12 w-full max-w-md rounded-sm border border-input bg-card px-3 text-base text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'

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

export default function AccessoriesPage() {
  const [tn, setTn] = useState(1)
  const [shirt, setShirt] = useState(TR[0].shirts[0])
  const [jacket, setJacket] = useState(true)
  const [tie, setTie] = useState(true)
  const [over, setOver] = useState<Overrides>({})

  const t = byN(tn)
  const mix: Mix = useMemo(() => ({ ...recommend(tn, shirt, jacket, tie), ...over }), [tn, shirt, jacket, tie, over])
  const svg = useMemo(() => accSvg(mix), [mix])
  const rec = isRecommended(mix)

  const lRecs = leatherRecs(t, jacket)
  const mRec = metalRec(t)
  const tRecs = useMemo(() => tieRecs(t, shirt), [t, shirt])
  const pRecs = useMemo(() => pocketRecs(t, shirt, tie, mix.tieC), [t, shirt, tie, mix.tieC])
  const sRec = sockRec(t)
  const tieOpts = uniq([...tRecs, ...ACC_COLORS])
  const pocketOpts = uniq([...pRecs, ...ACC_COLORS])
  const sockOpts = uniq([sRec, ...ACC_COLORS])

  const setT = (n: number) => {
    const nt = byN(n)
    setTn(n)
    setShirt(nt.shirts.includes(shirt) ? shirt : nt.shirts[0])
    setOver({})
  }
  const pick = (patch: Overrides) => setOver((o) => ({ ...o, ...patch }))
  const load = (i: number) => {
    const m = presetMix(PRESETS[i])
    setTn(m.t); setShirt(m.s); setJacket(m.jacket); setTie(m.tie)
    setOver({ leather: m.leather, metal: m.metal, tieC: m.tieC, pocket: m.pocket, sock: m.sock })
    window.scrollTo({ top: 0 })
  }

  const why = (list: Rec[], value: string, first: string) => {
    const hit = list.find((r) => r.hex === value)
    return hit ? hit.reason : `Your own pick. The rules suggest ${first}.`
  }
  const leatherReason = lRecs.find((l) => l.key === mix.leather)?.reason || `Your own pick. The rules suggest ${lRecs[0].key === 'white' ? 'white sneakers' : leatherOf(lRecs[0].key).name.toLowerCase()}.`
  const metalReason = mix.metal === mRec.key ? mRec.reason : `Your own pick. The rules suggest ${metalOf(mRec.key).name.toLowerCase()}.`
  const lt = leatherOf(mix.leather)
  const line = describe(mix)

  return (
    <>
      <PageHead kicker="Accessories" title="Belt, shoes, watch and the rest" colors={PAGE_COLORS}>
        <p className="mt-3 max-w-xl text-muted-foreground">Pick trousers and a shirt, then see which leather, metal and colours finish the look. Every pick comes with a reason, and you can change any of them.</p>
      </PageHead>

      <section className="border-b" aria-label="Accessories mixer">
        <div className="mx-auto grid max-w-[1180px] gap-x-12 px-4 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:py-10">
          <div id="accFigure" className="sticky top-[57px] z-10 -mx-4 bg-background px-4 py-3 sm:-mx-8 sm:px-8 md:top-[76px] md:z-0 md:mx-0 md:self-start md:p-0">
            <div className="relative">
              <Stage svg={svg} label={line} className="h-[36vh] min-h-[220px] w-full p-2 md:h-auto md:aspect-[5/6] md:max-h-[640px] md:p-6" />
              <span className={`absolute bottom-2 right-2 px-2 py-1 text-[13px] font-semibold ${rec ? 'bg-black text-white' : 'bg-white text-black'}`} role="status">
                {rec ? 'Recommended match' : 'Your own mix'}
              </span>
            </div>
          </div>

          <div id="accControls" className="pb-10 pt-2 md:pt-0">
            <p className="text-sm font-medium text-primary">Accessory mixer</p>
            <p id="accLine" className="font-display mt-1 text-[22px] font-bold leading-tight sm:text-[28px]">{line}</p>

            <label htmlFor="accTrousers" className="mt-6 block text-sm font-semibold">Trousers</label>
            <div className="mt-2">
              <select id="accTrousers" className={selectCls} value={tn} onChange={(e) => setT(+e.target.value)}>
                {FAMS.map((f) => (
                  <optgroup key={f.id} label={f.name}>
                    {famTs(f.id).map((x) => (
                      <option key={x.n} value={x.n}>{`#${pad(x.n)} ${x.name}`}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <h2 className="mt-6 text-sm font-semibold">Shirt</h2>
            <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Shirt">
              {t.shirts.map((nm) => (
                <button key={nm} type="button" onClick={() => setShirt(nm)} aria-pressed={nm === shirt} className="grid min-h-[44px] w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
                  <span className={`h-11 w-11 border ${nm === shirt ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: SH[nm] }} />
                  <span className={nm === shirt ? 'font-semibold' : 'text-muted-foreground'}>{nm}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Toggle label="Jacket" on={jacket} set={setJacket} />
              <Toggle label="Tie" on={tie} set={setTie} />
            </div>

            <h2 className="mt-8 text-sm font-semibold">Belt and shoes</h2>
            <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
              {LEATHERS.map((l) => {
                const r = lRecs.some((x) => x.key === l.key)
                const on = l.key === mix.leather
                return (
                  <button key={l.key} type="button" onClick={() => pick({ leather: l.key })} aria-pressed={on} className={`flex min-h-[52px] items-center gap-2 border px-2 py-1.5 text-left ${on ? 'border-primary bg-secondary outline outline-1 outline-primary' : 'bg-card'}`}>
                    <span className="h-7 w-7 flex-none border" style={{ background: l.shoe }} />
                    <span className="text-sm font-semibold leading-tight">
                      {l.name}
                      {r && <span className="sr-only"> (recommended)</span>}
                      {r && <Check className="ml-1 inline h-3 w-3 text-primary" aria-hidden="true" />}
                    </span>
                  </button>
                )
              })}
            </div>
            <Reason text={leatherReason} />

            <h2 className="mt-6 text-sm font-semibold">Watch</h2>
            <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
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
            <Reason text={`${metalReason} The strap is ${mix.leather === 'white' ? 'tan canvas' : lt.name.toLowerCase()}, matching the belt.`} />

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

            <button type="button" onClick={() => setOver({})} className="mt-6 min-h-[44px] border px-4 text-sm font-medium">Reset to recommended</button>
          </div>
        </div>
      </section>

      <section className="border-b" aria-label="Preset looks">
        <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8 sm:py-10">
          <h2 className="font-display text-[28px] font-bold leading-tight sm:text-[36px]">Preset looks</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Ten finished accessory sets, from formal to casual. Tap one to load it into the mixer.</p>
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
