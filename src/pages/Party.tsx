import { useMemo, useState } from 'react'
import { PageHead, Stage } from '@/components/shared'
import {
  BOTTOM_TYPES, NONE, OCCASIONS, PALETTES, RULES, TOP_TYPES, firstMix, lineOf, partySvg, pick, presetsFor, shoeOf,
  type Mix, type Occasion, type Preset, type Swatch,
} from '@/lib/party'

const sel = 'border-primary bg-secondary outline outline-1 outline-primary'

function figureSvg(occ: Occasion, m: Mix) {
  const P = PALETTES[occ]
  return partySvg({
    top: pick(P.tops, m.top).hex,
    topType: m.topType,
    bottom: pick(P.bottoms, m.bottom).hex,
    bottomType: m.bottomType,
    blazer: occ === 'night' && m.blazer !== NONE ? pick(P.blazers, m.blazer).hex : null,
    shoe: shoeOf(occ, m.shoe),
  })
}

function Swatches({ label, list, value, onPick, none }: { label: string; list: Swatch[]; value: string; onPick: (n: string) => void; none?: boolean }) {
  return (
    <>
      <h2 className="mt-6 text-sm font-semibold">{label}</h2>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={label}>
        {none && (
          <button type="button" onClick={() => onPick(NONE)} aria-pressed={value === NONE} className="grid w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
            <span className={`flex h-11 w-11 items-center justify-center border text-[13px] text-muted-foreground ${value === NONE ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`}>No</span>
            <span className={value === NONE ? 'font-semibold' : 'text-muted-foreground'}>No blazer</span>
          </button>
        )}
        {list.map((s) => (
          <button key={s.name} type="button" onClick={() => onPick(s.name)} aria-pressed={s.name === value} className="grid w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
            <span className={`h-11 w-11 border ${s.name === value ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: s.hex }} />
            <span className={s.name === value ? 'font-semibold' : 'text-muted-foreground'}>{s.name}</span>
          </button>
        ))}
      </div>
    </>
  )
}

function Options<T extends string>({ label, items, value, onPick }: { label: string; items: { id: T; label: string }[]; value: T; onPick: (v: T) => void }) {
  return (
    <>
      <h2 className="mt-6 text-sm font-semibold">{label}</h2>
      <div className="mt-2 flex flex-wrap border w-fit max-w-full" role="group" aria-label={label}>
        {items.map((it) => (
          <button key={it.id} type="button" onClick={() => onPick(it.id)} aria-pressed={it.id === value} className={`min-h-[44px] px-3 text-sm font-medium ${it.id === value ? 'bg-foreground text-background' : ''}`}>{it.label}</button>
        ))}
      </div>
    </>
  )
}

function PresetTile({ p, onOpen }: { p: Preset; onOpen: (p: Preset) => void }) {
  const svg = useMemo(() => figureSvg(p.occ, p.mix), [p])
  return (
    <button type="button" onClick={() => onOpen(p)} aria-label={`${p.name}. Load into the mixer`} className="group block self-start text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      <Stage svg={svg} className="aspect-[160/384] w-full border border-transparent p-1 transition-colors group-hover:border-primary" />
      <span className="mt-2 block text-[13px] font-semibold leading-tight">{p.name}</span>
    </button>
  )
}

export default function PartyPage() {
  const [occ, setOcc] = useState<Occasion>('night')
  const [mixes, setMixes] = useState<Record<Occasion, Mix>>({ night: firstMix('night'), beach: firstMix('beach') })
  const m = mixes[occ]
  const P = PALETTES[occ]
  const set = (patch: Partial<Mix>) => setMixes((x) => ({ ...x, [occ]: { ...x[occ], ...patch } }))
  const svg = useMemo(() => figureSvg(occ, m), [occ, m])
  const line = useMemo(() => lineOf(occ, m), [occ, m])
  const presets = useMemo(() => presetsFor(occ), [occ])
  const open = (p: Preset) => { setMixes((x) => ({ ...x, [p.occ]: p.mix })); window.scrollTo({ top: 0 }) }
  const info = OCCASIONS.find((o) => o.id === occ)!

  return (
    <>
      <PageHead kicker="Party wear" title="Night and beach parties" colors={['#17171A', '#6A1B2E', '#0F6B4E', '#F2735F', '#8EC3E8']}>
        <p className="mt-3 max-w-xl text-muted-foreground">Two very different moods. Pick the occasion, then mix every piece freely, or start from one of the looks below.</p>
      </PageHead>

      <section className="border-b" aria-label="Party outfit mixer">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-3 py-4">
            <div className="flex border" role="group" aria-label="Occasion">
              {OCCASIONS.map((o) => (
                <button key={o.id} type="button" onClick={() => setOcc(o.id)} aria-pressed={o.id === occ} className={`min-h-[44px] px-4 text-sm font-medium ${o.id === occ ? 'bg-foreground text-background' : ''}`}>{o.label}</button>
              ))}
            </div>
            <p className="text-[13px] text-muted-foreground">{info.blurb}</p>
          </div>
        </div>
        <div className="mx-auto grid max-w-[1180px] gap-x-12 px-4 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:pb-10">
          <div id="partyFigure" className="sticky top-[57px] z-10 -mx-4 bg-background px-4 py-3 sm:-mx-8 sm:px-8 md:top-[76px] md:z-0 md:mx-0 md:self-start md:p-0">
            <Stage svg={svg} label={line} className="h-[36vh] min-h-[220px] w-full p-2 md:h-auto md:aspect-[5/6] md:max-h-[640px] md:p-6" />
          </div>
          <div id="partyControls" className="pb-10 pt-2 md:pt-0">
            <p className="text-sm font-medium text-primary">{info.label}</p>
            <p id="partyLine" className="mt-1 text-lg text-foreground">{line}</p>

            <Swatches label="Top colour" list={P.tops} value={m.top} onPick={(n) => set({ top: n })} />
            {TOP_TYPES[occ].length > 1 && <Options label="Top type" items={TOP_TYPES[occ]} value={m.topType} onPick={(v) => set({ topType: v })} />}
            <Swatches label="Bottom colour" list={P.bottoms} value={m.bottom} onPick={(n) => set({ bottom: n })} />
            {BOTTOM_TYPES[occ].length > 1 && <Options label="Bottom type" items={BOTTOM_TYPES[occ]} value={m.bottomType} onPick={(v) => set({ bottomType: v })} />}
            {occ === 'night' && <Swatches label="Blazer" list={P.blazers} value={m.blazer} onPick={(n) => set({ blazer: n })} none />}

            <h2 className="mt-6 text-sm font-semibold">Footwear</h2>
            <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2" role="group" aria-label="Footwear">
              {P.shoes.map((s) => (
                <button key={s.key} type="button" onClick={() => set({ shoe: s.key })} aria-pressed={s.key === m.shoe} className={`flex min-h-[52px] items-center gap-2 border px-2 py-1.5 text-left ${s.key === m.shoe ? sel : 'bg-card'}`}>
                  <span className="h-7 w-7 flex-none border" style={{ background: s.hex }} />
                  <span className="text-sm font-semibold leading-tight">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8" aria-label="Preset looks">
        <h2 className="font-display text-2xl font-bold">{info.label} looks</h2>
        <p className="mt-1 text-muted-foreground">Tap a look to load it into the mixer.</p>
        <div id="partyPresets" className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-x-3 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
          {presets.map((p) => <PresetTile key={p.name} p={p} onOpen={open} />)}
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 sm:px-8" aria-label="Rules">
        <h2 className="font-display border-t pt-8 text-2xl font-bold">{info.label} rules</h2>
        <ol id="partyRules" className="mt-2">
          {RULES[occ].map(([h, p], i) => (
            <li key={h} className="grid gap-x-8 border-b py-6 last:border-b-0 md:grid-cols-[200px_minmax(0,1fr)]">
              <span className="font-display text-[44px] font-bold leading-none md:text-[64px]" aria-hidden="true">{i + 1}</span>
              <div><h3 className="text-xl font-semibold">{h}</h3><p className="mt-1 max-w-2xl text-muted-foreground">{p}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <div className="h-10" />
    </>
  )
}
