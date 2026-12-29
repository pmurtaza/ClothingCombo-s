import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Download, Heart, Menu, Shuffle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { FAMS, SH, TR, type Trouser } from '@/lib/data'
import { BY_OCCASION, OCCASIONS, type OccId } from '@/lib/occasions'
import { leatherOf, leatherRecs, metalOf, metalRec, tieRecs } from '@/lib/accessories'
import AccessoriesPage from '@/pages/Accessories'
import TraditionalPage from '@/pages/Traditional'
import PartyPage from '@/pages/Party'
import { ALL_SHIRTS, SHIRT_GROUPS, allJackets, byN, famOf, famTs, jacketOf, jackets, lightShirt, manSvg, pad, rng, shoeOf } from '@/lib/outfit'

type Look = { t: number; s: string; b: string }
type Saved = Look & { k: string }
const keyOf = (l: Look) => `${l.t}|${l.s}|${l.b}`
const KEY = 'ccf-saved-v2'
const loadSaved = (): Saved[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v.filter((x) => x && typeof x.t === 'number' && SH[x.s]) : []
  } catch {
    return []
  }
}
const PAGES: Record<string, string> = { office: 'Office wear', ...Object.fromEntries(OCCASIONS.map((o) => ['office-' + o.id, o.name])), accessories: 'Accessories', traditional: 'Traditional wear', party: 'Party wear', home: 'Build an outfit', shirts: 'Shirt finder', suits: 'Suits & jackets', saved: 'Saved looks', guide: 'Guide' }
const SHADES = FAMS.filter((f) => f.id !== 'main')
const STYLES: { id: string; name: string; note: string; colors: string[] }[] = [
  { id: 'accessories', name: 'Accessories', note: 'Belt, shoes, watch, tie', colors: ['#1B1B1C', '#5A3A24', '#B98A5A', '#C9A24A', '#C5C6C6'] },
  { id: 'traditional', name: 'Traditional wear', note: 'Kurta saya and pehran', colors: ['#FFFFFF', '#F4EFE1', '#EFE4CC', '#C9A24A', '#D9DADB'] },
  { id: 'party', name: 'Party wear', note: 'Night party and beach party', colors: ['#151515', '#6D1F2F', '#1F6B4F', '#F08A6E', '#9CC7E8'] },
]

function Man({ t, s, b, className = '' }: { t: Trouser; s: string; b?: string; className?: string }) {
  const j = b ? jacketOf(t, b) : null
  const html = useMemo(() => manSvg(t.hex, SH[s] || '#FFFFFF', j ? j.hex : null, shoeOf(t)), [t, s, j])
  return <div className={`stage ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}

function Stripes({ id, className = '' }: { id: string; className?: string }) {
  return (
    <div className={`flex ${className}`} aria-hidden="true">
      {famTs(id).map((t) => (
        <span key={t.n} className="flex-1" style={{ background: t.hex }} />
      ))}
    </div>
  )
}

function Tile({ t, s, b, title, sub, onOpen }: { t: Trouser; s: string; b?: string; title: string; sub?: string; onOpen: (l: Look) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen({ t: t.n, s, b: b || 'None' })}
      aria-label={`${title}${sub ? ', ' + sub : ''}. Open in the builder`}
      className="group block self-start text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Man t={t} s={s} b={b} className="aspect-[160/384] w-full border border-transparent p-1 transition-colors group-hover:border-primary" />
      <span className="mt-2 block text-[13px] font-semibold leading-tight">{title}</span>
      {sub && <span className="block text-[13px] leading-tight text-muted-foreground">{sub}</span>}
      <span className="mt-1.5 flex gap-1" aria-hidden="true">
        {[SH[s], t.hex, b && b !== 'None' ? jacketOf(t, b).hex : null].filter(Boolean).map((c, i) => (
          <span key={i} className="h-2.5 w-2.5 border" style={{ background: c as string }} />
        ))}
      </span>
    </button>
  )
}

function PageHead({ kicker, title, children, stripes }: { kicker: string; title: string; children?: ReactNode; stripes?: string }) {
  return (
    <header className="border-b">
      {stripes && <Stripes id={stripes} className="h-3" />}
      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8 sm:py-12">
        <p className="text-sm font-medium text-primary">{kicker}</p>
        <h1 className="font-display mt-2 text-[40px] font-bold leading-[1.02] sm:text-[60px]">{title}</h1>
        {children}
      </div>
    </header>
  )
}

const selectCls = 'h-12 w-full max-w-md rounded-sm border border-input bg-card px-3 text-base text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
function TrouserSelect({ id, value, onChange }: { id: string; value: number; onChange: (n: number) => void }) {
  return (
    <select id={id} className={selectCls} value={value} onChange={(e) => onChange(+e.target.value)}>
      {FAMS.map((f) => (
        <optgroup key={f.id} label={f.name}>
          {famTs(f.id).map((t) => (
            <option key={t.n} value={t.n}>{`#${pad(t.n)} ${t.name}`}</option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}

/* ---------- Builder (home) ---------- */
function Builder({ look, setLook, saved, toggleSave }: { look: Look; setLook: (l: Look) => void; saved: Saved[]; toggleSave: () => void }) {
  const [all, setAll] = useState(false)
  const t = byN(look.t)
  const rec = t.shirts.includes(look.s)
  const jk = jacketOf(t, look.b)
  const recJ = jackets(t).some((j) => j.key === look.b)
  const shirtList = all || !rec ? ALL_SHIRTS : t.shirts
  const jacketList = all || !recJ ? allJackets(t) : jackets(t)
  const isSaved = saved.some((x) => x.k === keyOf(look))
  const step = (d: number) => {
    const i = TR.findIndex((x) => x.n === t.n)
    const n = TR[(i + d + TR.length) % TR.length]
    setLook({ t: n.n, s: all && SH[look.s] ? look.s : n.shirts[0], b: all ? look.b : 'None' })
  }
  const pickT = (n: number) => {
    const nt = byN(n)
    setLook({ t: n, s: all ? look.s : nt.shirts.includes(look.s) ? look.s : nt.shirts[0], b: all || jackets(nt).some((j) => j.key === look.b) ? look.b : 'None' })
  }
  const surprise = () => {
    const nt = TR[Math.floor(Math.random() * TR.length)]
    const js = jackets(nt)
    setLook({ t: nt.n, s: nt.shirts[Math.floor(Math.random() * 5)], b: js[Math.floor(Math.random() * js.length)].key })
  }
  const sentence = `${look.s} shirt, ${t.name.toLowerCase()} trousers${jk.hex ? ', ' + jk.label.toLowerCase() : ''}`
  return (
    <section className="border-b" aria-label="Outfit builder" id="builder">
      <Stripes id={t.fam} className="h-3" />
      <div className="mx-auto grid max-w-[1180px] gap-x-12 px-4 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:py-10">
        <div className="sticky top-[57px] z-10 -mx-4 bg-background px-4 py-3 sm:-mx-8 sm:px-8 md:top-[76px] md:z-0 md:mx-0 md:self-start md:p-0">
          <div className="relative">
            <Man t={t} s={look.s} b={look.b} className="h-[36vh] min-h-[220px] w-full p-2 md:h-auto md:aspect-[5/6] md:max-h-[640px] md:p-6" />
            <span className="font-display absolute left-3 top-2 text-[40px] font-bold leading-none text-black/80 md:left-5 md:top-4 md:text-[72px]" aria-hidden="true">{pad(t.n)}</span>
            <span className={`absolute bottom-2 right-2 px-2 py-1 text-[13px] font-semibold ${rec && recJ ? 'bg-black text-white' : 'bg-white text-black'}`} role="status">
              {rec && recJ ? 'Recommended match' : 'Your own mix'}
            </span>
          </div>
        </div>
        <div className="pb-10 pt-2 md:pt-0">
          <p className="text-sm font-medium text-primary">{famOf(t.fam).name}</p>
          <h2 className="font-display mt-1 text-[36px] font-bold leading-[1.02] sm:text-[52px]">{t.name} trousers</h2>
          <p className="mt-2 text-muted-foreground" id="lookline">{sentence.charAt(0).toUpperCase() + sentence.slice(1)}.</p>

          <label htmlFor="tsel" className="mt-6 block text-sm font-semibold">Trousers</label>
          <div className="mt-2"><TrouserSelect id="tsel" value={t.n} onChange={pickT} /></div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Shirt</h2>
            <div className="flex border" role="group" aria-label="Which shirts to show">
              <button type="button" onClick={() => setAll(false)} aria-pressed={!all} className={`min-h-[44px] px-3 text-sm font-medium ${!all ? 'bg-foreground text-background' : ''}`}>Recommended</button>
              <button type="button" onClick={() => setAll(true)} aria-pressed={all} className={`min-h-[44px] px-3 text-sm font-medium ${all ? 'bg-foreground text-background' : ''}`}>Mix any colour</button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1" id="shirtRow">
            {shirtList.map((nm) => (
              <button key={nm} type="button" onClick={() => setLook({ ...look, s: nm })} aria-pressed={nm === look.s} className="grid w-[70px] justify-items-center gap-1 px-0.5 py-1 text-center text-[13px] leading-tight">
                <span className={`h-11 w-11 border ${nm === look.s ? 'outline outline-2 outline-offset-2 outline-primary' : ''}`} style={{ background: SH[nm] }} />
                <span className={nm === look.s ? 'font-semibold' : 'text-muted-foreground'}>
                  {nm}
                  {all && t.shirts.includes(nm) && <span className="sr-only"> (recommended)</span>}
                  {all && t.shirts.includes(nm) && <Check className="ml-0.5 inline h-3 w-3 text-primary" aria-hidden="true" />}
                </span>
              </button>
            ))}
          </div>

          <h2 className="mt-6 text-sm font-semibold">Jacket</h2>
          <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2" id="jacketRow">
            {jacketList.map((j) => (
              <button key={j.key} type="button" onClick={() => setLook({ ...look, b: j.key })} aria-pressed={j.key === look.b} className={`flex min-h-[52px] items-center gap-2 border px-2 py-1.5 text-left ${j.key === look.b ? 'border-primary bg-secondary outline outline-1 outline-primary' : 'bg-card'}`}>
                <span className="h-7 w-7 flex-none border" style={j.hex ? { background: j.hex } : undefined} />
                <span><span className="block text-sm font-semibold leading-tight">{j.label}</span><span className="block text-[13px] leading-tight text-muted-foreground">{j.tag}</span></span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="outline" className="h-11" onClick={() => step(-1)} aria-label="Previous trouser colour"><ArrowLeft className="h-4 w-4" /> Prev</Button>
            <Button variant="outline" className="h-11" onClick={() => step(1)} aria-label="Next trouser colour">Next <ArrowRight className="h-4 w-4" /></Button>
            <Button variant="outline" className="h-11" onClick={surprise}><Shuffle className="h-4 w-4" /> Surprise me</Button>
            <Button className="h-11" id="saveBtn" onClick={toggleSave} aria-pressed={isSaved}><Heart className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save look'}</Button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Home(p: { look: Look; setLook: (l: Look) => void; saved: Saved[]; toggleSave: () => void; open: (l: Look) => void }) {
  return (
    <>
      <section className="border-b bg-secondary" id="hero">
        <div className="mx-auto grid max-w-[1180px] items-end gap-x-10 px-4 pt-10 sm:px-8 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:pt-16">
          <div className="pb-8 md:pb-16">
            <p className="text-sm font-medium text-primary">The colour guide for a man's wardrobe</p>
            <h1 className="font-display mt-3 text-[46px] font-bold leading-[0.96] sm:text-[72px]">Know what goes with what.</h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">50 trousers and 250 shirt pairings, sorted by occasion, with the jacket, tie, belt, shoes and watch to finish each look.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button className="h-12 px-7 text-base" onClick={() => document.getElementById('builder')?.scrollIntoView({ block: 'start' })}>Build an outfit</Button>
              <Button asChild variant="outline" className="h-12 bg-transparent px-7 text-base"><a href="#office-daily">Browse by occasion</a></Button>
            </div>
          </div>
          <div className="grid grid-cols-3 items-end gap-2 sm:gap-3" aria-hidden="true">
            <Man t={byN(1)} s="White" b="Beige" className="aspect-[160/384] w-full !bg-transparent" />
            <Man t={byN(4)} s="White" className="aspect-[160/384] w-full !bg-transparent" />
            <Man t={byN(7)} s="Pale Pink" b="Navy Blue" className="aspect-[160/384] w-full !bg-transparent" />
          </div>
        </div>
      </section>
      <section className="border-b">
        <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-8 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-[32px] font-bold leading-none sm:text-[44px]">Dress for the occasion</h2>
            <span className="text-sm text-muted-foreground">All 250 combinations, sorted</span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" id="occCards">
            {OCCASIONS.map((x) => {
              const l = BY_OCCASION[x.id][Math.min(3, BY_OCCASION[x.id].length - 1)]
              return (
                <a key={x.id} href={`#office-${x.id}`} className="group block">
                  <Man t={l.t} s={l.s} b={l.b} className="aspect-[4/5] w-full p-2 transition-transform group-hover:-translate-y-1" />
                  <span className="font-display mt-2 block text-[20px] font-bold leading-tight group-hover:text-primary">{x.name}</span>
                  <span className="text-[13px] text-muted-foreground">{BY_OCCASION[x.id].length} looks</span>
                </a>
              )
            })}
          </div>
        </div>
      </section>
      <Builder look={p.look} setLook={p.setLook} saved={p.saved} toggleSave={p.toggleSave} />
      <section className="mx-auto max-w-[1180px] px-4 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-[32px] font-bold leading-none sm:text-[44px]">Main colours</h2>
          <a href="#main" className="text-sm font-semibold underline underline-offset-4">See all 25 looks</a>
        </div>
        <p className="mt-2 max-w-xl text-muted-foreground">The five trousers to own first.</p>
        <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5" id="mainTiles">
          {famTs('main').map((t) => (
            <Tile key={t.n} t={t} s={t.shirts[0]} title={`#${pad(t.n)} ${t.name}`} sub={`${t.shirts[0]} shirt`} onOpen={p.open} />
          ))}
        </div>
      </section>
      <section className="border-t">
        <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-8 sm:py-14">
          <h2 className="font-display text-[32px] font-bold leading-none sm:text-[44px]">Styles</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Finish the outfit, or dress for the occasion.</p>
          <div className="mt-6 grid gap-x-8 sm:grid-cols-3" id="styleCards">
            {STYLES.map((x) => (
              <a key={x.id} href={`#${x.id}`} className="group block border-t py-4">
                <span className="flex h-16 transition-[height] group-hover:h-20" aria-hidden="true">{x.colors.map((c) => <span key={c} className="flex-1 border-y first:border-l last:border-r" style={{ background: c }} />)}</span>
                <span className="font-display mt-3 block text-[22px] font-bold leading-tight group-hover:text-primary">{x.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{x.note}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="border-t">
        <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-8 sm:py-14">
          <h2 className="font-display text-[32px] font-bold leading-none sm:text-[44px]">Shades</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">Nine families, 45 more trousers, five shirts each.</p>
          <div className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3" id="famCards">
            {SHADES.map((f) => (
              <a key={f.id} href={`#${f.id}`} className="group block border-t py-4">
                <Stripes id={f.id} className="h-16 transition-[height] group-hover:h-20" />
                <span className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="font-display text-[22px] font-bold leading-tight group-hover:text-primary">{f.name}</span>
                  <span className="flex-none text-sm text-muted-foreground">{rng(f.id)}</span>
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{famTs(f.id).map((t) => t.name).join(', ')}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function Family({ id, open }: { id: string; open: (l: Look) => void }) {
  const f = famOf(id)
  const i = FAMS.indexOf(f)
  const prev = FAMS[(i - 1 + FAMS.length) % FAMS.length]
  const next = FAMS[(i + 1) % FAMS.length]
  return (
    <>
      <PageHead kicker={`${id === 'main' ? 'Main colours' : 'Shades'} · ${rng(id)}`} title={f.name} stripes={id}>
        <p className="mt-3 max-w-xl text-muted-foreground">{f.desc} Tap any look to open it in the builder and mix it further.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild variant="outline" className="h-11"><a href={`#${prev.id}`}><ArrowLeft className="h-4 w-4" /> {prev.name}</a></Button>
          <Button asChild variant="outline" className="h-11"><a href={`#${next.id}`}>{next.name} <ArrowRight className="h-4 w-4" /></a></Button>
        </div>
      </PageHead>
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8" id="famRows">
        {famTs(id).map((t) => (
          <article key={t.n} className="grid gap-x-8 gap-y-3 border-b py-6 md:grid-cols-[200px_minmax(0,1fr)]">
            <div className="flex items-center gap-4 md:block">
              <span className="font-display text-[44px] font-bold leading-none md:text-[64px]">{pad(t.n)}</span>
              <div className="md:mt-2">
                <h2 className="text-lg font-semibold leading-tight">{t.name} trousers</h2>
                <span className="mt-2 block h-3 w-24 border" style={{ background: t.hex }} />
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {t.shirts.map((s) => (
                <Tile key={s} t={t} s={s} title={s} onOpen={open} />
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

function Office({ cat, open }: { cat: OccId; open: (l: Look) => void }) {
  const o = OCCASIONS.find((x) => x.id === cat)!
  const [fam, setFam] = useState('all')
  const all = BY_OCCASION[cat]
  const looks = fam === 'all' ? all : all.filter((l) => l.t.fam === fam)
  const total = OCCASIONS.reduce((n, x) => n + BY_OCCASION[x.id].length, 0)
  return (
    <>
      <PageHead kicker={`Office wear · ${all.length} of ${total} combinations`} title={o.name} stripes="grays">
        <p className="mt-3 max-w-xl text-muted-foreground">{o.desc} {o.why}</p>
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Office occasions" id="occTabs">
          {OCCASIONS.map((x) => (
            <a key={x.id} href={`#office-${x.id}`} aria-current={x.id === cat ? 'page' : undefined} className={`inline-flex min-h-[44px] items-center gap-2 border px-3 text-sm font-medium ${x.id === cat ? 'border-foreground bg-foreground text-background' : 'bg-card hover:border-primary'}`}>
              {x.name}<span className={x.id === cat ? 'opacity-70' : 'text-muted-foreground'}>{BY_OCCASION[x.id].length}</span>
            </a>
          ))}
        </nav>
      </PageHead>
      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8">
        <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by trouser family" id="occFilter">
          {[{ id: 'all', name: 'All' }, ...FAMS.filter((f) => all.some((l) => l.t.fam === f.id))].map((f) => (
            <button key={f.id} type="button" onClick={() => setFam(f.id)} aria-pressed={fam === f.id} className={`min-h-[44px] border px-3 text-sm ${fam === f.id ? 'border-primary bg-secondary font-semibold' : 'bg-card'}`}>{f.id === 'all' ? `All (${all.length})` : f.name}</button>
          ))}
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(98px,1fr))] gap-x-3 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]" id="occGrid">
          {looks.map(({ t, s, b }) => (
            <Tile key={t.n + s} t={t} s={s} b={b} title={`#${pad(t.n)} ${t.name}`} sub={`${s} shirt`} onOpen={open} />
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-sm text-muted-foreground">Each combination appears under one occasion only. The sorting is a styling suggestion based on how formal the trouser and shirt colours are, so follow your own office's dress code.</p>
      </div>
    </>
  )
}

/** Share of the matching trousers that call for each option, biggest first. */
function tally<T extends { name: string; hex: string }>(items: T[]) {
  const m = new Map<string, { name: string; hex: string; n: number }>()
  for (const i of items) m.set(i.name, { name: i.name, hex: i.hex, n: (m.get(i.name)?.n || 0) + 1 })
  return [...m.values()].sort((a, b) => b.n - a.n).map((x) => ({ ...x, pct: Math.round((x.n / items.length) * 100) }))
}
function Bars({ title, note, rows }: { title: string; note: string; rows: { name: string; hex: string; pct: number }[] }) {
  return (
    <div className="border-t pt-4">
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-[13px] text-muted-foreground">{note}</p>
      <ul className="mt-3 grid gap-2">
        {rows.slice(0, 5).map((r) => (
          <li key={r.name} className="grid grid-cols-[28px_minmax(0,1fr)_44px] items-center gap-3">
            <span className="h-7 w-7 border" style={{ background: r.hex }} />
            <span>
              <span className="block text-sm leading-tight">{r.name}</span>
              <span className="mt-1 block h-1.5 bg-secondary"><span className="block h-full bg-primary transition-[width] duration-500" style={{ width: r.pct + '%' }} /></span>
            </span>
            <span className="text-right text-sm font-semibold tabular-nums">{r.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
function ShirtPlan({ g, open }: { g: (typeof SHIRT_GROUPS)[number]; open: (l: Look) => void }) {
  const ranked = useMemo(() => g.ts.map(({ t, shirt }) => ({ t, shirt, score: 100 - t.shirts.indexOf(shirt) * 10 })).sort((a, b) => b.score - a.score || a.t.n - b.t.n), [g])
  const ties = tally(g.ts.map(({ t, shirt }) => tieRecs(t, shirt)[0]))
  const suits = tally(g.ts.map(({ t }) => { const j = jackets(t)[1]; return { name: j.label, hex: j.hex || t.hex } }))
  const leathers = tally(g.ts.map(({ t }) => { const l = leatherOf(leatherRecs(t, true)[0].key); return { name: `${l.name} belt and shoes`, hex: l.shoe } }))
  const watches = tally(g.ts.map(({ t }) => { const m = metalOf(metalRec(t).key), l = leatherOf(leatherRecs(t, true)[0].key); return { name: `${m.name} watch, ${l.name.toLowerCase()} strap`, hex: m.hex } }))
  const name = g.names.join(' / ')
  return (
    <div className="mt-6 border-2 border-primary p-4 sm:p-6" id="matchBox">
      <h2 className="font-display text-[28px] font-bold leading-tight">What to wear with a {name.toLowerCase()} shirt</h2>
      <p className="mt-1 text-sm text-muted-foreground">It pairs with {g.ts.length} of the 50 trousers. Percentages show how often each choice comes up across those {g.ts.length} outfits.</p>
      <h3 className="mt-5 text-base font-semibold">Trousers, strongest match first</h3>
      <p className="text-[13px] text-muted-foreground">The score is higher when this shirt is listed earlier for that trouser. Tap one to open it in the builder.</p>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-3" id="planTrousers">
        {ranked.map(({ t, shirt, score }) => (
          <Tile key={t.n} t={t} s={shirt} title={`#${pad(t.n)} ${t.name}`} sub={`${score}% match`} onOpen={open} />
        ))}
      </div>
      <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2" id="planBars">
        <Bars title="Suit or jacket" note="The first jacket the guide gives for each matching trouser." rows={suits} />
        <Bars title="Tie" note="Darker than the shirt, never the same colour." rows={ties} />
        <Bars title="Belt and shoes" note="Belt and shoes always match each other." rows={leathers} />
        <Bars title="Watch" note="Strap follows the leather. Silver with cool colours, gold with warm." rows={watches} />
      </div>
      <p className="mt-5 text-sm"><a className="font-semibold underline underline-offset-4" href="#accessories">Fine-tune tie, pocket square and socks in Accessories</a></p>
    </div>
  )
}

function Shirts({ open }: { open: (l: Look) => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string | null>(null)
  const list = SHIRT_GROUPS.filter((g) => g.names.some((n) => n.toLowerCase().includes(q.trim().toLowerCase())))
  const g = SHIRT_GROUPS.find((x) => x.names[0] === sel) || (q.trim() && list.length === 1 ? list[0] : undefined)
  return (
    <>
      <PageHead kicker="Shirt finder" title="Start from a shirt">
        <p className="mt-3 max-w-xl text-muted-foreground">Search or pick the shirt colour you own. You get the trousers it pairs with, ranked, plus the suit, tie, belt, shoes and watch that most often go with it.</p>
      </PageHead>
      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8">
        <label htmlFor="q" className="block text-sm font-semibold">Search shirt colours</label>
        <Input id="q" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. pink, olive, white" className="mt-2 h-12 max-w-md bg-card text-base" />
        {g && <ShirtPlan g={g} open={open} />}
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2" id="shirtChips">
          {list.map((x) => (
            <button key={x.names[0]} type="button" onClick={() => setSel(sel === x.names[0] ? null : x.names[0])} aria-pressed={g === x} className={`flex min-h-[56px] items-center gap-3 border bg-card p-2 text-left ${g === x ? 'border-primary outline outline-1 outline-primary' : ''}`}>
              <span className="h-10 w-10 flex-none border" style={{ background: x.hex }} />
              <span><span className="block text-sm font-semibold leading-tight">{x.names.join(' / ')}</span><span className="block text-[13px] text-muted-foreground">{x.ts.length} trouser{x.ts.length > 1 ? 's' : ''}</span></span>
            </button>
          ))}
          {!list.length && <p className="text-muted-foreground">No shirt colour matches that search.</p>}
        </div>
      </div>
    </>
  )
}

function Suits({ open }: { open: (l: Look) => void }) {
  const [n, setN] = useState(1)
  const t = byN(n)
  const [shirt, setShirt] = useState<string | null>(null)
  const s = shirt && t.shirts.includes(shirt) ? shirt : lightShirt(t)
  return (
    <>
      <PageHead kicker="Suits & jackets" title="Layer a jacket" stripes={t.fam}>
        <p className="mt-3 max-w-2xl text-muted-foreground">Navy or charcoal blazers over light shirts for contrast. Beige, tan or light gray sport coats over dark trousers. Pastel linen over light trousers. Or a matching tonal suit.</p>
      </PageHead>
      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8">
        <label htmlFor="suitSel" className="block text-sm font-semibold">Trousers</label>
        <div className="mt-2"><TrouserSelect id="suitSel" value={n} onChange={setN} /></div>
        <h2 className="mt-5 text-sm font-semibold">Shirt underneath</h2>
        <div className="mt-2 flex flex-wrap gap-2" id="suitShirts">
          {t.shirts.map((nm) => (
            <button key={nm} type="button" onClick={() => setShirt(nm)} aria-pressed={nm === s} className={`flex min-h-[44px] items-center gap-2 border px-3 text-sm ${nm === s ? 'border-primary bg-secondary font-semibold' : 'bg-card'}`}>
              <span className="h-5 w-5 border" style={{ background: SH[nm] }} />{nm}
            </button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3" id="suitTiles">
          {jackets(t).slice(1).map((j) => (
            <Tile key={j.key} t={t} s={s} b={j.key} title={j.label} sub={j.tag} onOpen={open} />
          ))}
        </div>
      </div>
    </>
  )
}

function SavedPage({ saved, open, remove, undo, canUndo }: { saved: Saved[]; open: (l: Look) => void; remove: (k: string) => void; undo: () => void; canUndo: boolean }) {
  return (
    <>
      <PageHead kicker="Saved looks" title="Your saved outfits">
        <p className="mt-3 max-w-xl text-muted-foreground">Looks you save stay in this browser on this device.</p>
      </PageHead>
      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8">
        {canUndo && (
          <p className="mb-4 flex items-center gap-3 border bg-card p-3 text-sm" role="status">Look removed. <Button variant="outline" className="h-11" onClick={undo}>Undo</Button></p>
        )}
        {!saved.length && <p className="text-muted-foreground">No saved looks yet. Build an outfit on the <a className="underline underline-offset-4" href="#home">home page</a> and tap Save look.</p>}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-4" id="savedGrid">
          {saved.map((x) => {
            const t = byN(x.t)
            const j = jacketOf(t, x.b)
            return (
              <div key={x.k}>
                <Tile t={t} s={x.s} b={x.b} title={`${t.name} trousers`} sub={`${x.s} shirt${j.hex ? ' · ' + j.label : ''}`} onOpen={open} />
                <Button variant="ghost" className="mt-1 h-11 px-2 text-muted-foreground" onClick={() => remove(x.k)}><Trash2 className="h-4 w-4" /> Remove</Button>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

const STEPS = [
  ['Anchor with the trousers', 'Build on versatile dark and neutral trousers: navy, charcoal, black, olive and brown, with light gray and beige as bridges. The trouser sets the formality and contrast of the whole outfit.'],
  ['Match the shirt', 'Pick one of the five shirts listed for that trouser. Light shirts give sharp contrast with dark trousers, while deeper shirts ground light trousers.'],
  ['Layer a blazer or sport coat', 'Navy or charcoal blazers with light shirts for classic contrast. Beige, tan or light gray sport coats over dark trousers for smart elegance. Or matching tonal suiting.'],
  ['Expand into light and pastel trousers', 'Beige, white, cream, powder blue, sage and mint trousers suit clean, airy daytime looks with crisp or deeper shirts.'],
  ['Finish light looks with a jacket', "Navy, beige, light gray or pastel linen jackets, or a tonal suit in the trouser's own colour."],
]
function Guide() {
  return (
    <>
      <PageHead kicker="Guide" title="How the combinations work">
        <p className="mt-3 max-w-xl text-muted-foreground">Start with the main colours, then branch into the shade families. Each trouser lists the five shirts that suit it best.</p>
      </PageHead>
      <ol className="mx-auto max-w-[1180px] px-4 sm:px-8" id="guideSteps">
        {STEPS.map(([h, p], i) => (
          <li key={h} className="grid gap-x-8 border-b py-6 md:grid-cols-[200px_minmax(0,1fr)]">
            <span className="font-display text-[44px] font-bold leading-none md:text-[64px]" aria-hidden="true">{i + 1}</span>
            <div><h2 className="text-xl font-semibold">{h}</h2><p className="mt-1 max-w-2xl text-muted-foreground">{p}</p></div>
          </li>
        ))}
      </ol>
      <p className="mx-auto max-w-[1180px] px-4 py-8 text-sm text-muted-foreground sm:px-8">Colours are matched to the reference images. Screen colours are approximate, so real fabric will vary. In the builder, "Mix any colour" lets you try pairings outside the guide.</p>
    </>
  )
}

/* ---------- Shell ---------- */
type BIP = Event & { prompt: () => Promise<void> }
export default function App() {
  const [hash, setHash] = useState(() => location.hash.slice(1) || 'home')
  const [look, setLook] = useState<Look>({ t: 1, s: TR[0].shirts[0], b: 'None' })
  const [saved, setSaved] = useState<Saved[]>(loadSaved)
  const [removed, setRemoved] = useState<{ x: Saved; i: number } | null>(null)
  const [menu, setMenu] = useState(false)
  const [install, setInstall] = useState<BIP | null>(null)

  useEffect(() => {
    const f = () => { setHash(location.hash.slice(1) || 'home'); setMenu(false); window.scrollTo(0, 0) }
    const bip = (e: Event) => { e.preventDefault(); setInstall(e as BIP) }
    const exp = (e: Event) => (e as CustomEvent).detail?.setRows?.('#root', TR.map((t) => ({ '#': pad(t.n), Trousers: t.name, Family: famOf(t.fam).name, Shirts: t.shirts.join(', '), Jackets: jackets(t).slice(1).map((j) => j.label).join(', ') })))
    addEventListener('hashchange', f)
    addEventListener('beforeinstallprompt', bip)
    addEventListener('claude:export', exp)
    return () => { removeEventListener('hashchange', f); removeEventListener('beforeinstallprompt', bip); removeEventListener('claude:export', exp) }
  }, [])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* storage unavailable */ } }, [saved])

  const isFam = FAMS.some((f) => f.id === hash)
  const occ = (hash === 'office' ? 'daily' : hash.startsWith('office-') ? hash.slice(7) : '') as OccId | ''
  const isOcc = OCCASIONS.some((o) => o.id === occ)
  const page = isFam || PAGES[hash] ? hash : 'home'
  useEffect(() => { document.title = (page === 'home' ? '' : (isFam ? famOf(page).name : PAGES[page]) + ' · ') + 'Clothing combinations' }, [page, isFam])

  const open = (l: Look) => { setLook(l); if (page !== 'home') location.hash = '#home'; else window.scrollTo({ top: 0 }) }
  const toggleSave = () => setSaved((s) => (s.some((x) => x.k === keyOf(look)) ? s.filter((x) => x.k !== keyOf(look)) : [{ ...look, k: keyOf(look) }, ...s]))
  const remove = (k: string) => { const i = saved.findIndex((x) => x.k === k); if (i < 0) return; setRemoved({ x: saved[i], i }); setSaved(saved.filter((x) => x.k !== k)) }
  const undo = () => { if (removed) { setSaved((s) => { const c = [...s]; c.splice(removed.i, 0, removed.x); return c }); setRemoved(null) } }

  const link = (id: string, label: ReactNode) => (
    <a href={`#${id}`} aria-current={page === id ? 'page' : undefined} className={`inline-flex min-h-[44px] items-center whitespace-nowrap border-b-2 px-3 text-[15px] font-medium ${page === id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{label}</a>
  )
  const savedLabel = <>Saved{saved.length ? <span className="ml-1 text-primary">({saved.length})</span> : null}</>
  const mlink = (id: string, label: ReactNode, right?: string) => (
    <a href={`#${id}`} onClick={() => setMenu(false)} aria-current={page === id ? 'page' : undefined} className={`flex min-h-[48px] items-center justify-between gap-3 border-b text-base ${page === id ? 'font-semibold text-primary' : ''}`}>
      <span>{label}</span>{right && <span className="text-sm text-muted-foreground">{right}</span>}
    </a>
  )
  const doInstall = async () => { if (install) { await install.prompt(); setInstall(null) } }

  return (
    <div className="min-h-screen">
      <p className="bg-foreground px-4 py-2 text-center text-[13px] text-background">50 trousers · 250 combinations · free to use, works offline once installed</p>
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex min-h-[56px] max-w-[1180px] items-center gap-4 px-4 sm:px-8">
          <a href="#home" className="font-display mr-auto whitespace-nowrap text-[22px] font-bold leading-none" aria-label="Clothing combinations, home">Clothing <span className="italic font-medium">combinations</span></a>
          <nav className="hidden items-center min-[1280px]:flex" aria-label="Main">
            {link('home', 'Home')}
            {link('main', 'Main colours')}
            <DropdownMenu>
              <DropdownMenuTrigger id="shadesBtn" className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap border-b-2 px-3 text-[15px] font-medium ${isFam && page !== 'main' ? 'border-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>Shades <ChevronDown className="h-4 w-4" /></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[320px]">
                {SHADES.map((f) => (
                  <DropdownMenuItem key={f.id} asChild>
                    <a href={`#${f.id}`} className="flex min-h-[44px] cursor-pointer items-center gap-3">
                      <Stripes id={f.id} className="h-5 w-16 flex-none border" />
                      <span className="flex-1 text-[15px]">{f.name}</span>
                      <span className="text-[13px] text-muted-foreground">{rng(f.id)}</span>
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger id="officeBtn" className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap border-b-2 px-3 text-[15px] font-medium ${page.startsWith('office') ? 'border-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>Office <ChevronDown className="h-4 w-4" /></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[300px]">
                {OCCASIONS.map((x) => (
                  <DropdownMenuItem key={x.id} asChild>
                    <a href={`#office-${x.id}`} className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3">
                      <span className="text-[15px]">{x.group ? <span className="text-muted-foreground">Meetings · </span> : null}{x.name.replace(' meetings', '')}</span>
                      <span className="text-[13px] text-muted-foreground">{BY_OCCASION[x.id].length}</span>
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger id="stylesBtn" className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap border-b-2 px-3 text-[15px] font-medium ${STYLES.some((x) => x.id === page) ? 'border-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>Styles <ChevronDown className="h-4 w-4" /></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[320px]">
                {STYLES.map((x) => (
                  <DropdownMenuItem key={x.id} asChild>
                    <a href={`#${x.id}`} className="flex min-h-[48px] cursor-pointer items-center gap-3">
                      <span className="flex h-5 w-16 flex-none border" aria-hidden="true">{x.colors.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</span>
                      <span className="flex-1"><span className="block text-[15px] leading-tight">{x.name}</span><span className="block text-[13px] leading-tight text-muted-foreground">{x.note}</span></span>
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {link('shirts', 'Shirt finder')}
            {link('suits', 'Suits')}
            {link('guide', 'Guide')}
          </nav>
          <a href="#saved" id="savedIcon" aria-label={`Saved looks${saved.length ? ', ' + saved.length : ''}`} aria-current={page === 'saved' ? 'page' : undefined} className="relative inline-flex h-11 w-11 items-center justify-center border hover:border-primary">
            <Heart className="h-5 w-5" fill={saved.length ? 'currentColor' : 'none'} />
            {saved.length > 0 && <span className="absolute -right-1.5 -top-1.5 min-w-[20px] bg-primary px-1 text-center text-[13px] font-semibold leading-5 text-primary-foreground">{saved.length}</span>}
          </a>
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-11 w-11 min-[1280px]:hidden" id="menuBtn" aria-label="Open menu"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(360px,92vw)] overflow-y-auto" aria-describedby={undefined}>
              <SheetTitle className="font-display text-2xl">Menu</SheetTitle>
              <nav className="mt-4" aria-label="Menu" id="mnav">
                {mlink('home', 'Home')}
                {mlink('main', 'Main colours', rng('main'))}
                <p className="mt-5 text-[13px] font-semibold text-muted-foreground">Shades</p>
                {SHADES.map((f) => mlink(f.id, f.name, rng(f.id)))}
                <p className="mt-5 text-[13px] font-semibold text-muted-foreground">Office wear</p>
                {OCCASIONS.map((x) => mlink('office-' + x.id, x.name, String(BY_OCCASION[x.id].length)))}
                <p className="mt-5 text-[13px] font-semibold text-muted-foreground">Styles</p>
                {STYLES.map((x) => mlink(x.id, x.name))}
                <p className="mt-5 text-[13px] font-semibold text-muted-foreground">More</p>
                {mlink('shirts', 'Shirt finder')}
                {mlink('suits', 'Suits & jackets')}
                {mlink('saved', savedLabel)}
                {mlink('guide', 'Guide')}
                {install && <Button className="mt-5 h-11 w-full" onClick={doInstall}><Download className="h-4 w-4" /> Install app</Button>}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main key={page} className="page-in">
        {page === 'home' && <Home look={look} setLook={setLook} saved={saved} toggleSave={toggleSave} open={open} />}
        {isFam && <Family id={page} open={open} />}
        {page === 'shirts' && <Shirts open={open} />}
        {page === 'suits' && <Suits open={open} />}
        {page === 'saved' && <SavedPage saved={saved} open={open} remove={remove} undo={undo} canUndo={!!removed} />}
        {page === 'guide' && <Guide />}
        {isOcc && occ && PAGES[page] && <Office cat={occ} open={open} />}
        {page === 'accessories' && <AccessoriesPage />}
        {page === 'traditional' && <TraditionalPage />}
        {page === 'party' && <PartyPage />}
      </main>

      <footer className="mt-10 border-t bg-secondary">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <div>
            <p className="font-display text-[24px] font-bold leading-none">Clothing <span className="font-medium italic">combinations</span></p>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">A free colour guide: what shirt, jacket and accessories go with each trouser.</p>
            {install && <Button variant="outline" className="mt-4 h-11 bg-transparent" onClick={doInstall}><Download className="h-4 w-4" /> Install app</Button>}
          </div>
          {[
            ['Colours', [['main', 'Main colours'], ...SHADES.slice(0, 4).map((f) => [f.id, f.name])]],
            ['Office wear', OCCASIONS.map((o) => ['office-' + o.id, o.name])],
            ['More', [...STYLES.map((x) => [x.id, x.name]), ['shirts', 'Shirt finder'], ['suits', 'Suits & jackets'], ['guide', 'Guide']]],
          ].map(([title, links]) => (
            <nav key={title as string} aria-label={title as string}>
              <p className="text-sm font-semibold">{title as string}</p>
              <ul className="mt-3 grid gap-1">
                {(links as string[][]).map(([id, name]) => (
                  <li key={id}><a href={`#${id}`} className="inline-flex min-h-[32px] items-center text-sm text-muted-foreground hover:text-primary">{name}</a></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </footer>
    </div>
  )
}
