import { useMemo, useState } from 'react'
import { PageHead, Stage } from '@/components/shared'
import {
  IZAR_COLORS, KURTA_COLORS, NOTE, PRESETS, RULES, SAYA_COLORS, STYLES, TOPIS,
  lookLine, sameLook, traditionalSvg, type Look, type Swatch, type StyleId,
} from '@/lib/traditional'

function Swatches({ label, list, value, onPick }: { label: string; list: Swatch[]; value: string; onPick: (id: string) => void }) {
  return (
    <>
      <h2 className="mt-6 text-sm font-semibold">{label}</h2>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={label}>
        {list.map((s) => (
          <button key={s.id} type="button" onClick={() => onPick(s.id)} aria-pressed={s.id === value} className="grid w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
            <span className={`h-11 w-11 border ${s.id === value ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: s.hex }} />
            <span className={s.id === value ? 'font-semibold' : 'text-muted-foreground'}>{s.name}</span>
          </button>
        ))}
      </div>
    </>
  )
}

export default function TraditionalPage() {
  const [look, setLook] = useState<Look>(PRESETS[0].look)
  const svg = useMemo(() => traditionalSvg(look), [look])
  const presetSvgs = useMemo(() => PRESETS.map((p) => traditionalSvg(p.look)), [])
  const line = lookLine(look)
  const set = (patch: Partial<Look>) => setLook({ ...look, ...patch })
  const isSaya = look.style === 'kurta-saya'

  return (
    <>
      <PageHead kicker="Traditional" title="Kurta saya and pehran" colors={['#FFFFFF', '#FBF7E4', '#F1E6CB', '#C9A24A', '#D4D4D2']}>
        <p className="mt-3 max-w-xl text-muted-foreground">Two traditional garment styles for men. Mix kurta, saya, izar and topi colours and see the whole look at once.</p>
        <p className="mt-3 max-w-xl text-sm font-medium">{NOTE}</p>
      </PageHead>

      <section className="border-b" aria-label="Traditional wear mixer">
        <div className="mx-auto grid max-w-[1180px] gap-x-12 px-4 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:py-10">
          <div id="tradFigure" className="sticky top-[57px] z-10 -mx-4 bg-background px-4 py-3 sm:-mx-8 sm:px-8 md:top-[76px] md:z-0 md:mx-0 md:self-start md:p-0">
            <Stage svg={svg} label={line} className="h-[36vh] min-h-[220px] w-full p-2 md:h-auto md:aspect-[5/6] md:max-h-[640px] md:p-6" />
          </div>
          <div id="tradControls" className="pb-10 pt-2 md:pt-0">
            <h2 className="text-sm font-semibold">Style</h2>
            <div className="mt-2 grid grid-cols-2 border" role="group" aria-label="Garment style">
              {STYLES.map((s) => (
                <button key={s.id} type="button" onClick={() => set({ style: s.id as StyleId })} aria-pressed={look.style === s.id} className={`min-h-[44px] px-3 text-sm font-medium ${look.style === s.id ? 'bg-foreground text-background' : ''}`}>{s.name}</button>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-muted-foreground">{STYLES.find((s) => s.id === look.style)?.note}</p>
            <p className="mt-3 text-muted-foreground" id="tradLine">{line}</p>

            <Swatches label="Kurta colour" list={KURTA_COLORS} value={look.kurta} onPick={(id) => set({ kurta: id })} />
            {isSaya && <Swatches label="Saya colour" list={SAYA_COLORS} value={look.saya} onPick={(id) => set({ saya: id })} />}
            <Swatches label="Izar colour" list={IZAR_COLORS} value={look.izar} onPick={(id) => set({ izar: id })} />

            <h2 className="mt-6 text-sm font-semibold">Topi</h2>
            <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-2" role="group" aria-label="Topi">
              {TOPIS.map((t) => (
                <button key={t.id} type="button" onClick={() => set({ topi: t.id })} aria-pressed={look.topi === t.id} className={`flex min-h-[52px] items-center gap-2 border px-2 py-1.5 text-left ${look.topi === t.id ? 'border-primary bg-secondary outline outline-1 outline-primary' : 'bg-card'}`}>
                  <span className="h-7 w-7 flex-none border" style={{ background: t.gold ? `linear-gradient(${t.hex} 55%, #C9A24A 55%)` : t.hex }} />
                  <span className="text-sm font-semibold leading-tight">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-8 sm:py-14">
        <h2 className="font-display text-[32px] font-bold leading-none sm:text-[44px]">Preset looks</h2>
        <p className="mt-2 max-w-xl text-muted-foreground">Tap a look to load it into the mixer.</p>
        <div id="tradPresets" className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
          {PRESETS.map((p, i) => (
            <button
              key={p.name}
              type="button"
              aria-pressed={sameLook(look, p.look)}
              onClick={() => { setLook(p.look); window.scrollTo({ top: 0 }) }}
              className="group block self-start text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Stage svg={presetSvgs[i]} className={`aspect-[160/384] w-full border p-1 ${sameLook(look, p.look) ? 'border-primary outline outline-1 outline-primary' : 'border-transparent group-hover:border-primary'}`} />
              <span className="mt-2 block text-[13px] font-semibold leading-tight">{p.name}</span>
              <span className="block text-[13px] leading-tight text-muted-foreground">{STYLES.find((s) => s.id === p.look.style)?.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <h2 className="font-display pt-10 text-[32px] font-bold leading-none sm:text-[44px]">Styling tips</h2>
          <ol id="tradRules" className="mt-4">
            {RULES.map(([h, p], i) => (
              <li key={h} className="grid gap-x-8 border-t py-6 md:grid-cols-[200px_minmax(0,1fr)]">
                <span className="font-display text-[44px] font-bold leading-none md:text-[64px]" aria-hidden="true">{i + 1}</span>
                <div><h3 className="text-xl font-semibold">{h}</h3><p className="mt-1 max-w-2xl text-muted-foreground">{p}</p></div>
              </li>
            ))}
          </ol>
          <p className="border-t py-8 text-sm text-muted-foreground">{NOTE} Screen colours are approximate, so real fabric will vary.</p>
        </div>
      </section>
    </>
  )
}
