// Checks every bottom, colour, top, jacket and shoe against the dressing rules. Run with: pnpm test
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
let n = 0
const ok = (cond, msg) => { n++; assert.ok(cond, msg) }
try {
  const [{ SH, TR }, B, S, L, A, O, Occ] = await Promise.all(['data', 'bottoms', 'shoes', 'look', 'accessories', 'outfit', 'occasions'].map((f) => vite.ssrLoadModule(`/src/lib/${f}.ts`)))
  const SPORT = ['trainer', 'sneaker', 'casual']

  for (const t of TR) ok(B.BOTTOMS.formal.includes(t) || B.BOTTOMS.chinos.includes(t), `${t.name} has no type`)
  for (const { id: kind } of B.KINDS) {
    const looks = L.tenLooks(kind)
    ok(new Set(looks.map((l) => `${l.t}|${l.s}`)).size === 10, `${kind}: ten looks repeat`)
    for (const t of B.BOTTOMS[kind]) {
      const where = `${t.name} ${kind}`
      ok(t.shirts.length === 5 && t.shirts.every((s) => SH[s]), `${where}: bad tops`)
      for (const dressy of [true, false]) {
        const recs = S.shoeRecs(t, kind, dressy)
        ok(new Set(recs.map((r) => r.shoe.id)).size === 3, `${where}: needs three different shoes`)
        for (const r of recs) {
          ok(S.isShoe(r.shoe.id) && S.STYLES_FOR[kind].includes(r.shoe.style) && r.reason, `${where}: ${r.shoe.id} not allowed`)
          if (kind === 'formal') ok(!SPORT.includes(r.shoe.style), `${where}: sneakers recommended`)
        }
      }
      for (const s of t.shirts) for (const j of O.allJackets(t)) for (const want of ['shirt', 'tee', undefined]) for (const f of [undefined, 'oxford-black', 'trainer-white']) {
        const r = L.resolve({ t: t.n, s, b: j.key, k: kind, g: want, f })
        ok(r.kind === kind && B.TOPS_FOR[kind].includes(r.top), `${where}: top ${r.top}`)
        const same = L.resolve(L.tidy({ t: t.n, s, b: j.key, k: kind, g: want, f }))
        ok(same.kind === r.kind && same.top === r.top && same.shoe.id === r.shoe.id && same.jacket.key === r.jacket.key, `${where}: tidy changed the outfit`)
        if (kind === 'track') ok(!r.jacket.hex && !r.belt && r.top !== 'shirt' && SPORT.includes(r.shoe.style), `${where}: ${r.shoe.id}, ${r.top}`)
        else ok(r.belt, `${where}: no belt`)
        if (r.shoe.leather) ok(r.belt === A.leatherOf(r.shoe.leather).belt, `${where}: belt does not follow the shoes`)
      }
      for (const s of t.shirts) for (const jacket of [true, false]) for (const tie of [true, false]) {
        const m = A.recommend(t.n, s, jacket, tie, kind)
        ok(A.isRecommended(m), `${where} + ${s}: own recommendation not accepted`)
        if (kind === 'track') ok(!m.tie && !m.jacket && !A.beltFor(m.shoe, t, kind) && !/tie|belt|pocket|jacket/.test(A.describe(m)), `${where}: ${A.describe(m)}`)
        if (kind === 'jeans') ok(!m.tie, `${where}: tie with jeans`)
        ok(!/undefined|NaN/.test(A.accSvg(m) + A.describe(m)), `${where}: broken drawing`)
      }
    }
  }
  for (const p of A.PRESETS) ok(A.isRecommended(A.presetMix(p)) || S.STYLES_FOR[A.presetMix(p).kind].includes(S.shoeById(p.shoe).style), p.name)
  for (const g of S.SHOE_GUIDE) for (const [id] of g.shoes) ok(S.isShoe(id) && S.STYLES_FOR[g.k].includes(S.shoeById(id).style), `guide ${id}`)
  ok(Object.values(Occ.BY_OCCASION).flat().every((l) => l.t.fam !== 'track'), 'track pants at the office')
  // Looks saved before bottom types existed keep their key and still open.
  ok(L.keyOf(L.tidy({ t: 1, s: 'White', b: 'None' })) === '1|White|None', 'old saved key changed')
  console.log(`${n} checks passed`)
} finally {
  await vite.close()
}
