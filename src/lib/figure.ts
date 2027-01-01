import type { Kind, TopId } from './bottoms'
import { light, lum } from './color'
import type { Shoe } from './shoes'

/* The illustrated man, shared by the builder and the Accessories page. viewBox 0 0 160 384.
   Dark garments get light detail lines so they never read as a flat blob. */

const SKIN = '#B97A56'
const SKIN_D = '#A86E4C'
const ink = (h: string, a = 0.3) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.9})` : `rgba(0,0,0,${a})`)
const shade = (h: string, a = 0.1) => (lum(h) < 0.06 ? `rgba(255,255,255,${a * 0.7})` : `rgba(0,0,0,${a})`)
const st = (h: string) => `stroke="${ink(h)}" stroke-width="1.2" stroke-linejoin="round"`

export type Extras = { tie: string | null; pocket: string | null; sock: string; strap: string; metal: string; face: string }
export type FigureOpts = {
  kind: Kind
  bottom: string
  top: TopId
  topHex: string
  jacket: string | null
  shoe: Shoe
  belt: string | null
  metal?: string
  /** Set on the Accessories page: shows socks, watch, tie and pocket square, with the jacket worn open. */
  extras?: Extras
}

const VOL = `<defs><linearGradient id="vol" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="132" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient><linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>`

const HEAD = `<path d="M73 48 L87 48 L87 72 L73 72 Z" fill="${SKIN}"/>
<ellipse cx="64.5" cy="36" rx="3" ry="5" fill="#AE7050"/><ellipse cx="95.5" cy="36" rx="3" ry="5" fill="#AE7050"/>
<ellipse cx="80" cy="34" rx="16" ry="20" fill="${SKIN}"/><path d="M86 18 Q96 26 95 40 Q94 50 88 53 Q93 40 86 18 Z" fill="rgba(0,0,0,.1)"/>
<path d="M71 31 Q74 29.6 77 31 M83 31 Q86 29.6 89 31" stroke="#3A2A20" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M75 45 Q80 47.5 85 45" stroke="rgba(60,30,20,.45)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
<path d="M63 33 Q61 11 80 10 Q99 11 97 33 Q95 22 87 20 Q80 24 71 21 Q65 24 63 33 Z" fill="#1F1A16"/>`
const HANDS = `<path d="M29 190 Q26 206 32 213 Q40 216 43 207 L43 192 Z" fill="${SKIN}"/><path d="M131 190 Q134 206 128 213 Q120 216 117 207 L117 192 Z" fill="${SKIN_D}"/>`

function topSvg(c: string, kind: TopId) {
  const S = st(c)
  const short = kind === 'tee' || kind === 'polo'
  const loose = kind !== 'shirt'
  const y = loose ? 212 : 202
  const long = `M68 68 L40 80 Q33 84 32 96 L28 192 L43 194 L48 116 L49.4 ${y} L110.6 ${y} L112 116 L117 194 L132 192 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z`
  const cut = `M68 68 L40 80 Q33 84 32 96 L30.6 130 L47.4 132 L48 116 L48.6 ${y} L111.4 ${y} L112 116 L112.6 132 L129.4 130 L128 96 Q127 84 120 80 L92 68 Q80 76 68 68 Z`
  const d = short ? cut : long
  const arms = short ? `<path d="M30.8 128 L28 194 L43 196 L47.4 130 Z" fill="${SKIN}"/><path d="M129.2 128 L132 194 L117 196 L112.6 130 Z" fill="${SKIN_D}"/>` : ''
  const right = short ? `M100 72 L120 80 Q127 84 128 96 L129.4 130 L112.6 132 L112 116 L111.4 ${y} L98 ${y} Z` : `M100 72 L120 80 Q127 84 128 96 L132 192 L117 194 L112 116 L110.6 ${y} L98 ${y} Z`
  const body = `${HANDS}${arms}<path d="${d}" fill="${c}" ${S}/><path d="${d}" fill="url(#vol)"/><path d="${right}" fill="${shade(c)}"/>
${short ? `<path d="M31 125.4 L47.4 127.4 M129 125.4 L112.6 127.4" stroke="${ink(c, 0.25)}" stroke-width="1.1"/>` : `<path d="M28.6 180 L43.8 182 L43 194 L28 192 Z M131.4 180 L116.2 182 L117 194 L132 192 Z" fill="${shade(c)}"/>`}
<path d="M48 116 L46 150 M112 116 L114 150" stroke="${ink(c, 0.16)}" stroke-width="1.2"/>`
  const points = `<path d="M68 64 Q80 58 92 64 L92 70 Q80 76 68 70 Z" fill="rgba(0,0,0,.14)"/><path d="M68 64 L80 80 L72 87 L63 71 Z" fill="${c}" ${S}/><path d="M92 64 L80 80 L88 87 L97 71 Z" fill="${c}" ${S}/>`
  const buttons = (ys: number[]) => ys.map((v) => `<circle cx="83" cy="${v}" r="1.4" fill="${ink(c, 0.34)}"/>`).join('')
  if (kind === 'shirt') return `${body}${points}<path d="M80 80 L80 202" stroke="${ink(c, 0.2)}" stroke-width="1.2"/>${buttons([100, 124, 148, 172])}`
  if (kind === 'polo') return `${body}${points}<path d="M76.6 82 L76.6 118 L86.4 118 L86.4 84" fill="none" stroke="${ink(c, 0.28)}" stroke-width="1.1"/>${buttons([94, 108]).replace(/cx="83"/g, 'cx="81.5"')}`
  const neck = `<path d="M67 66 Q80 84 93 66 L93.5 72 Q80 91 66.5 72 Z" fill="${c}" ${S}/><path d="M69 69 Q80 84 91 69" stroke="${ink(c, 0.22)}" fill="none" stroke-width="1"/>`
  if (kind === 'tee') return `${body}${neck}`
  const rib = `<path d="M49.2 204 L110.8 204 M28.6 184 L43.6 186 M131.4 184 L116.4 186" stroke="${ink(c, 0.32)}" stroke-width="1.3"/><path d="M54 205v6M60 205v6M66 205v6M72 205v6M78 205v6M84 205v6M90 205v6M96 205v6M102 205v6M107 205v6" stroke="${ink(c, 0.2)}" stroke-width="1"/>`
  if (kind === 'sweat') return `${body}${neck}${rib}<path d="M77 88 L80 94 L83 88" fill="none" stroke="${ink(c, 0.3)}" stroke-width="1"/>`
  return `${body}${rib}<path d="M58 158 L102 158 L109 180 L109 199 L51 199 L51 180 Z" fill="${shade(c, 0.06)}" stroke="${ink(c, 0.28)}" stroke-width="1.1"/>
<path d="M62 60 Q56 72 60 80 Q70 94 80 98 Q90 94 100 80 Q104 72 98 60 Q92 78 80 82 Q68 78 62 60 Z" fill="${c}" ${S}/><path d="M80 82 Q92 78 98 60 Q104 72 100 80 Q90 94 80 98 Z" fill="${shade(c, 0.14)}"/>
<path d="M74 93 L73 118 M86 93 L87 116" stroke="${lum(c) > 0.55 ? '#7C7A76' : '#EFECE4'}" stroke-width="1.6" stroke-linecap="round"/>`
}

function bottomSvg(o: FigureOpts, hem: number) {
  const c = o.bottom, k = o.kind
  const d = `M50 198 L110 198 L113 ${hem} L86 ${hem} L80 238 L74 ${hem} L47 ${hem} Z`
  const track = `M50 198 L110 198 Q114 270 109 ${hem - 9} L88 ${hem - 9} L80 238 L72 ${hem - 9} L51 ${hem - 9} Q46 270 50 198 Z`
  const body = k === 'track' ? track : d
  const cloth = `<path d="${body}" fill="${c}" ${st(c)}/><path d="${body}" fill="url(#vol)"/><path d="${body}" fill="url(#fall)"/>`
  if (k === 'track') {
    const stripe = lum(c) > 0.45 ? '#2A2C30' : '#F4F3EF'
    const cuff = (x: number) => `<path d="M${x} ${hem - 10} h20 l-1.4 10 h-17.2 Z" fill="${c}" ${st(c)}/><path d="M${x + 4} ${hem - 9}v8M${x + 7} ${hem - 9}v8M${x + 10} ${hem - 9}v8M${x + 13} ${hem - 9}v8M${x + 16} ${hem - 9}v8" stroke="${ink(c, 0.25)}" stroke-width="1"/>`
    return `${cuff(51.5)}${cuff(88.5)}${cloth}<path d="M51.6 208 Q48.4 270 53 ${hem - 9.6} M108.4 208 Q111.6 270 107 ${hem - 9.6}" stroke="${stripe}" stroke-width="2.6" fill="none"/>
<path d="M80 208 L80 238" stroke="${ink(c, 0.25)}" stroke-width="1.2"/><path d="M58 214 L56 234 M102 214 L104 234" stroke="${ink(c, 0.35)}" stroke-width="1.2"/>
<path d="M50 198 L110 198 L110.4 207 L49.6 207 Z" fill="${c}" ${st(c)}/><path d="M54 199v7M58 199v7M62 199v7M66 199v7M70 199v7M90 199v7M94 199v7M98 199v7M102 199v7M106 199v7" stroke="${ink(c, 0.25)}" stroke-width="1"/>`
  }
  const thread = lum(c) > 0.42 ? '#B98743' : lum(c) < 0.022 ? '#7A7A7E' : '#D19A50'
  const detail = k === 'formal'
    ? `<path d="M62 210 L60 ${hem} M98 210 L100 ${hem}" stroke="${lum(c) < 0.06 ? 'rgba(255,255,255,.34)' : 'rgba(0,0,0,.3)'}" stroke-width="1.3" fill="none"/><path d="M60.4 212 L58.4 ${hem} M96.4 212 L98.4 ${hem}" stroke="rgba(255,255,255,.16)" stroke-width="1.6" fill="none"/>`
    : k === 'chinos'
      ? `<path d="M57 208 L51 226 M103 208 L109 226" stroke="${ink(c, 0.32)}" stroke-width="1.2"/><path d="M47.4 ${hem - 6} L74 ${hem - 6} M86 ${hem - 6} L112.7 ${hem - 6}" stroke="${ink(c, 0.22)}" stroke-width="1"/>`
      : `<path d="M54 222 Q50 280 55 330 L69 330 Q70 280 68 236 Z M92 236 Q90 280 91 330 L105 330 Q110 280 106 222 Z" fill="rgba(255,255,255,${lum(c) < 0.022 || lum(c) > 0.6 ? 0.04 : 0.14})"/>
<path d="M53 208 Q55 219 67 219 L69 208 M107 208 Q105 219 93 219 L91 208" stroke="${thread}" stroke-width="1.1" stroke-dasharray="2 1.1" fill="none"/><path d="M84 208 V226 Q83 232 80 236" stroke="${thread}" stroke-width="1" stroke-dasharray="2 1.1" fill="none"/>
<path d="M51.4 214 L49.6 ${hem - 6} M108.6 214 L110.4 ${hem - 6} M47.6 ${hem - 6} L74 ${hem - 6} M86 ${hem - 6} L112.6 ${hem - 6}" stroke="${thread}" stroke-width=".9" stroke-dasharray="2 1.2" fill="none"/>
<circle cx="53" cy="209.6" r="1" fill="#C08A4E"/><circle cx="67" cy="218.6" r="1" fill="#C08A4E"/><circle cx="107" cy="209.6" r="1" fill="#C08A4E"/><circle cx="93" cy="218.6" r="1" fill="#C08A4E"/>`
  return `${cloth}<path d="M96 212 L110 208 L113 ${hem} L100 ${hem} Z" fill="${shade(c, 0.1)}"/><path d="M80 208 L80 238" stroke="${ink(c, 0.22)}" stroke-width="1.2"/>${detail}`
}

function shoesSvg(s: Shoe) {
  const c = s.hex
  const sporty = s.style === 'sneaker' || s.style === 'casual' || s.style === 'trainer'
  const boot = s.style === 'chelsea' || s.style === 'desert'
  const sole = sporty || s.style === 'desert' ? s.sole : lum(c) < 0.03 ? '#0E0E0F' : s.sole
  const h = s.style === 'trainer' ? 6 : sporty ? 5 : 3.4
  const shaft = boot ? `<path d="M51 334 L71 334 L74 350 L48 350 Z" fill="${c}" ${st(c)}/><path d="M89 334 L109 334 L112 350 L86 350 Z" fill="${c}" ${st(c)}/>` : ''
  const lace = sporty ? (lum(c) > 0.6 ? 'rgba(0,0,0,.35)' : '#F3F1EA') : ink(c, 0.45)
  const front: Record<Shoe['style'], string> = {
    oxford: `<path d="M56 350 L68 350 M54.5 353 L68 353 M92 350 L104 350 M92 353 L105.5 353" stroke="${lace}" stroke-width="1.1"/><path d="M40.5 356 Q46 352.6 51 358.6 M119.5 356 Q114 352.6 109 358.6" stroke="${ink(c, 0.35)}" stroke-width="1" fill="none"/>`,
    derby: `<path d="M55 350 L69 350 M53.5 353.4 L69 353.4 M91 350 L105 350 M91 353.4 L106.5 353.4" stroke="${lace}" stroke-width="1.5"/>`,
    loafer: `<path d="M50 353.6 L71 353.6 M89 353.6 L110 353.6" stroke="${ink(c, 0.42)}" stroke-width="2.2"/><path d="M41 358 Q50 354.6 58 359 M119 358 Q110 354.6 102 359" stroke="${ink(c, 0.28)}" stroke-width="1" fill="none"/>`,
    monk: `<path d="M50 352.6 L74 352.6 M86 352.6 L110 352.6" stroke="${ink(c, 0.4)}" stroke-width="2.6"/><rect x="50" y="350.4" width="4.4" height="4.4" fill="none" stroke="#CBA556" stroke-width="1.2"/><rect x="105.6" y="350.4" width="4.4" height="4.4" fill="none" stroke="#CBA556" stroke-width="1.2"/>`,
    chelsea: `<path d="M50 337 L54 337 L53 349 L49 349 Z M110 337 L106 337 L107 349 L111 349 Z" fill="#161618" fill-opacity=".8"/>`,
    desert: `<path d="M56 341 L68 341 M55 346 L68.6 346 M92 341 L104 341 M91.4 346 L105 346" stroke="${lace}" stroke-width="1.5"/>`,
    sneaker: '',
    casual: '',
    trainer: `<path d="M70 349 L73 360 M90 349 L87 360 M64 349 L66 360 M96 349 L94 360" stroke="${light(c, 0.3)}" stroke-width="1.6"/>`,
  }
  const laces = sporty ? `<path d="M55 349.6 L67 349.6 M53 352.6 L66 352.6 M51 355.6 L64 355.6 M93 349.6 L105 349.6 M94 352.6 L107 352.6 M96 355.6 L109 355.6" stroke="${lace}" stroke-width="1.5" stroke-linecap="round"/>` : ''
  const L = 'M46 348 L75 348 L76 358 Q76 364 70 364 L40 364 Q35 364 37 358 Q40 351 46 348 Z'
  const R = 'M85 348 L114 348 Q120 351 123 358 Q125 364 120 364 L90 364 Q84 364 84 358 Z'
  return `${shaft}<path d="${L}" fill="${c}" ${st(c)}/><path d="${R}" fill="${c}" ${st(c)}/><path d="M100 348 L114 348 Q120 351 123 358 Q125 364 120 364 L100 364 Z" fill="${shade(c, 0.12)}"/>
<path d="M76.4 ${365.6 - h} L36.4 ${365.6 - h} Q34.6 ${366 - h / 2} 37 366 L72 366.4 Q76.6 366 76.4 ${365.6 - h} Z" fill="${sole}" ${st(sole)}/><path d="M83.6 ${365.6 - h} L123.6 ${365.6 - h} Q125.4 ${366 - h / 2} 123 366 L88 366.4 Q83.4 366 83.6 ${365.6 - h} Z" fill="${sole}" ${st(sole)}/>
${!sporty && !s.suede ? '<path d="M41 357.4 Q46 354 52 354 M108 354 Q114 354 119 357.4" stroke="rgba(255,255,255,.28)" stroke-width="1.4" fill="none" stroke-linecap="round"/>' : ''}${laces}${front[s.style]}`
}

function jacketSvg(j: string, open: boolean) {
  const J = st(j)
  const l = open ? '49 226 L69 226 L70 150' : '49 226 L80 226', r = open ? '111 226 L91 226 L90 150' : '111 226 L80 226'
  const L = `M80 132 L70 70 L40 80 Q33 84 32 96 L29.2 184 L43.6 186 L48 118 L${l} Z`, R = `M80 132 L90 70 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L${r} Z`
  return `<path d="${L}" fill="${j}" ${J}/><path d="${R}" fill="${j}" ${J}/>
<path d="M102 74 L120 80 Q127 84 128 96 L130.8 184 L116.4 186 L112 118 L111 226 L100 226 Z" fill="${shade(j)}"/>
<path d="M70 70 L80 132 L72 106 L61 96 L67 88 L63 75 Z" fill="${shade(j, 0.17)}" stroke="${ink(j)}" stroke-width="1" stroke-linejoin="round"/>
<path d="M90 70 L80 132 L88 106 L99 96 L93 88 L97 75 Z" fill="${shade(j, 0.22)}" stroke="${ink(j)}" stroke-width="1" stroke-linejoin="round"/>
<path d="${L}" fill="url(#vol)"/><path d="${R}" fill="url(#vol)"/>
${open ? '' : `<circle cx="80" cy="150" r="2.4" fill="${ink(j, 0.42)}"/><circle cx="80" cy="170" r="2.4" fill="${ink(j, 0.42)}"/>`}
<path d="M${open ? '52 196 L66 196 M94 196 L108' : '54 196 L72 196 M88 196 L106'} 196 M90 112 L104 112" stroke="${ink(j)}" stroke-width="1.6" stroke-linecap="round"/>
<path d="M30 172 L43.8 174 M130 172 L116.2 174" stroke="${ink(j, 0.18)}" stroke-width="1.2"/>`
}

export function figureSvg(o: FigureOpts): string {
  const x = o.extras
  const metal = o.metal || '#C9C2B0'
  const sh = o.topHex
  const tie = x?.tie
    ? `<path d="M77 90 L83 90 L88 168 L80 192 L72 168 Z" fill="${x.tie}" ${st(x.tie)}/><path d="M80 90 L83 90 L88 168 L80 192 Z" fill="${shade(x.tie, 0.14)}"/>
<path d="M75 79 L85 79 L83.5 91 L76.5 91 Z" fill="${x.tie}" ${st(x.tie)}/><path d="M80 79 L85 79 L83.5 91 L80 91 Z" fill="${shade(x.tie, 0.14)}"/>
<path d="M68 64 L80 80 L72 87 L63 71 Z" fill="${sh}" ${st(sh)}/><path d="M92 64 L80 80 L88 87 L97 71 Z" fill="${sh}" ${st(sh)}/>`
    : ''
  const sock = (v: number, c: string) => `<path d="M${v} 330 L${v + 18} 330 L${v + 18} 352 L${v} 352 Z" fill="${c}" ${st(c)}/><path d="M${v} 344 L${v + 18} 344 M${v} 347.5 L${v + 18} 347.5" stroke="${ink(c, 0.2)}" stroke-width="1"/>`
  const pocket = x?.pocket ? `<path d="M92.5 112 L93.5 104.5 L96.5 107.5 L99 103 L101.5 107.5 L103.5 105 L104 112 Z" fill="${x.pocket}" stroke="${ink(x.pocket, 0.35)}" stroke-width=".9" stroke-linejoin="round"/>` : ''
  const watch = x
    ? `<rect x="29.5" y="194" width="13.5" height="9" fill="${x.strap}" stroke="${ink(x.strap, 0.35)}" stroke-width=".9"/><circle cx="36" cy="198.5" r="5.6" fill="${x.metal}" stroke="rgba(0,0,0,.35)" stroke-width=".9"/><circle cx="36" cy="198.5" r="4" fill="${x.face}"/><path d="M36 198.5 L36 195.8 M36 198.5 L38 199.6" stroke="${lum(x.face) < 0.2 ? '#F2F2EE' : '#222'}" stroke-width=".8" stroke-linecap="round"/>`
    : ''
  const belt = o.belt
    ? `<path d="M50 198 L110 198 L110 207 L50 207 Z" fill="${o.belt}" stroke="${ink(o.belt, 0.3)}" stroke-width=".8"/><path d="M92 202.5h.01M96 202.5h.01M100 202.5h.01" stroke="${ink(o.belt, 0.5)}" stroke-width="1.6" stroke-linecap="round"/><rect x="74.6" y="197.6" width="10.8" height="9.8" fill="none" stroke="${metal}" stroke-width="1.8"/><path d="M80 202.5 h5" stroke="${metal}" stroke-width="1.2"/>`
    : ''
  const top = topSvg(sh, o.top)
  const lower = `${x ? sock(52, x.sock) + sock(90, x.sock) : ''}${bottomSvg(o, x ? 340 : 350)}${belt}`
  // A dress shirt is tucked in; every other top hangs over the waistband.
  return `<svg viewBox="0 0 160 384" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${VOL}
<ellipse cx="80" cy="368" rx="50" ry="5" fill="rgba(0,0,0,.16)"/>${HEAD}
${o.top === 'shirt' ? top + tie + lower : lower + top}
${shoesSvg(o.shoe)}${o.jacket ? jacketSvg(o.jacket, !!x) : ''}${pocket}${watch}
</svg>`
}
