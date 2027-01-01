import type { Kind, TopId } from './bottoms'
import { dark, light, lum, mix } from './color'
import type { Shoe } from './shoes'

/* Product-style artwork: folded tops, bottoms and shoes, all drawn from the outfit's own hex values.
   Each picture is a self-contained SVG handed to an <img>, so filters are painted once and never slow scrolling. */

const uri = (svg: string) => 'data:image/svg+xml,' + svg.replace(/\s*\n\s*/g, ' ').replace(/"/g, "'").replace(/[%#<>]/g, (c) => encodeURIComponent(c))
const cache = new Map<string, string>()
const memo = (key: string, make: () => string) => {
  let v = cache.get(key)
  if (!v) cache.set(key, (v = make()))
  return v
}

/** Seam colour: darker than the cloth, or lighter when the cloth is almost black. */
const seam = (h: string, f = 0.34) => (lum(h) < 0.035 ? light(h, f * 0.62) : dark(h, f))
/** Highlight and shadow strengths, tuned so white stays white and black keeps its folds. */
const hi = (h: string) => (lum(h) < 0.035 ? 0.15 : lum(h) > 0.7 ? 0.75 : 0.26)
const lo = (h: string) => (lum(h) < 0.035 ? 0.5 : lum(h) > 0.7 ? 0.17 : 0.34)
/** White cloth is drawn a touch grey so its folds have somewhere to go. */
const cloth = (h: string) => (lum(h) > 0.9 ? mix(h, '#DCDCDA', 0.12) : h)

const FILTERS = `<filter id="b1" filterUnits="userSpaceOnUse" x="-20" y="-20" width="260" height="230"><feGaussianBlur stdDeviation="1.1"/></filter>
<filter id="b3" filterUnits="userSpaceOnUse" x="-20" y="-20" width="260" height="230"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="b6" filterUnits="userSpaceOnUse" x="-20" y="-20" width="260" height="230"><feGaussianBlur stdDeviation="6"/></filter>
<pattern id="twill" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0H2" stroke="#fff" stroke-width=".6" stroke-opacity=".12"/><path d="M0 1H2" stroke="#000" stroke-width=".6" stroke-opacity=".1"/></pattern>
<pattern id="rib" width="3.2" height="6" patternUnits="userSpaceOnUse"><path d="M.8 0V6" stroke="#000" stroke-width="1" stroke-opacity=".2"/><path d="M2.2 0V6" stroke="#fff" stroke-width=".8" stroke-opacity=".12"/></pattern>
<pattern id="nap" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 1l1 .6M4 2.4l1.1-.4M2.4 5l.9.7M5.6 5.6l.8-.6" stroke="#fff" stroke-width=".6" stroke-opacity=".2"/><path d="M3 .8l.8.7M.6 3.4l1 .2M4.4 4.2l.8.6M6 .9l.6.5" stroke="#000" stroke-width=".6" stroke-opacity=".17"/></pattern>
<pattern id="mesh" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.2" cy="1.2" r=".62" fill="#000" fill-opacity=".2"/></pattern>`

/** Neighbouring blurred strokes share one filter pass, which keeps a page of cards quick to paint. */
const group = (body: string) =>
  body.replace(/(?:<path (?:(?!\/>|filter=).)*filter="url\(#(b\d)\)"\/>\s*)(?:<path (?:(?!\/>|filter=).)*filter="url\(#\1\)"\/>\s*)+/gs, (m, f) => `<g filter="url(#${f})">${m.replace(/ filter="url\(#b\d\)"/g, '')}</g>`)

const doc = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}"><defs>${FILTERS}</defs>${group(body)}</svg>`
const at = (x: number, y: number, s: number, body: string) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`

/** Colour gradient plus texture over one outline, with its clip path for the folds drawn inside. */
function base(id: string, d: string, c: string, tex: string) {
  const L = lum(c)
  return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="${light(c, L < 0.035 ? 0.13 : 0.1)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, L > 0.7 ? 0.09 : 0.2)}"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath></defs>
<path d="${d}" fill="url(#${id}g)"/>${tex && `<path d="${d}" fill="url(#${tex})"/>`}`
}
const drop = (d: string, dy = 5) => `<path d="${d}" transform="translate(1.5 ${dy})" fill="#2A2118" fill-opacity=".36" filter="url(#b3)"/>`
const soft = (d: string, w: number, col: string, op: number, f = 'b3') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" filter="url(#${f})"/>`
const line = (d: string, col: string, w = 1, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
const stitch = (d: string, col: string, w = 0.8, op = 0.75) => line(d, col, w, `stroke-dasharray="2.6 1.7" stroke-opacity="${op}"`)

/* ---------- Tops, 200 x 184 ---------- */

const button = (x: number, y: number, r = 2.9) => `<circle cx="${x + 0.4}" cy="${y + 0.9}" r="${r}" fill="#000" fill-opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="#F4F0E6"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="none" stroke="#B9B2A2" stroke-width=".5"/><path d="M${x - 0.8} ${y - 0.8}h.01M${x + 0.8} ${y - 0.8}h.01M${x - 0.8} ${y + 0.8}h.01M${x + 0.8} ${y + 0.8}h.01" stroke="#6E6656" stroke-width=".8" stroke-linecap="round"/>`

const BODY = 'M66 21 L25 33 Q12 37 10 51 L6 164 Q6 175 17 175.5 Q100 178.5 183 175.5 Q194 175 194 164 L190 51 Q188 37 175 33 L134 21 Q100 36 66 21 Z'

function folded(c0: string, tex: string, id = 't') {
  const c = cloth(c0), H = hi(c), D = lo(c)
  return {
    c,
    svg: `${drop(BODY, 6)}<path d="M8 160 L6 170 Q6 180.5 17 181 Q100 184 183 181 Q194 180.5 194 170 L192 160 Z" fill="${dark(c, lum(c) > 0.7 ? 0.17 : 0.34)}"/>
<path d="M7 163 L6 167 Q6 178 17 178.5 Q100 181.5 183 178.5 Q194 178 194 167 L193 163 Z" fill="${dark(c, 0.07)}"/>
${base(id, BODY, c, tex)}
<g clip-path="url(#${id}c)">
${soft('M14 48 Q9 110 12 178', 13, '#000', D * 0.62)}${soft('M187 46 Q194 110 189 178', 15, '#000', D * 0.85)}
${soft('M27 50 Q21 110 25 168', 7, '#fff', H * 0.6)}
${soft('M40 178 Q100 171 170 178', 7, '#000', D * 0.6)}
${soft('M48 66 Q58 104 50 150', 9, '#fff', H * 0.45, 'b6')}${soft('M150 60 Q140 112 152 160', 10, '#000', D * 0.42, 'b6')}
${soft('M66 74 Q74 104 68 128', 3, '#000', D * 0.3)}${soft('M132 82 Q126 112 133 146', 3, '#fff', H * 0.4)}
${soft('M34 40 Q58 50 74 74', 3, '#000', D * 0.35)}${soft('M166 40 Q142 50 126 74', 3, '#000', D * 0.35)}
</g>
${line(BODY, seam(c, 0.3), 0.8, 'stroke-opacity=".6"')}`,
  }
}

/** Turned-down collar with its stand, shared by the shirt and the polo. */
function collar(c: string, open: boolean, knit = false) {
  const S = seam(c), D = lo(c)
  const left = open ? 'M67 18 Q59 25 57 37 L73 67 Q85 56 95 51 Q78 38 71 19 Z' : 'M67 18 Q59 25 57 37 L75 66 Q88 54 99.5 45 Q80 37 71 19 Z'
  const right = open ? 'M133 18 Q141 25 143 37 L127 67 Q115 56 105 51 Q122 38 129 19 Z' : 'M133 18 Q141 25 143 37 L125 66 Q112 54 100.5 45 Q120 37 129 19 Z'
  const leaf = (d: string, g: string) => `<path d="${d}" transform="translate(0 2.6)" fill="#000" fill-opacity="${D * 0.9}" filter="url(#b1)"/><path d="${d}" fill="url(#${g})"/>${knit ? `<path d="${d}" fill="url(#rib)" opacity=".5"/>` : ''}<path d="${d}" fill="none" stroke="${S}" stroke-width=".8" stroke-opacity=".7"/>`
  return `<defs><linearGradient id="cl" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${light(c, 0.2)}"/><stop offset="1" stop-color="${c}"/></linearGradient><linearGradient id="cr" x1="1" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${light(c, 0.08)}"/><stop offset="1" stop-color="${dark(c, 0.08)}"/></linearGradient></defs>
<path d="M68 20 Q100 2 132 20 L127 34 Q114 ${open ? 50 : 45} 100 ${open ? 56 : 46} Q86 ${open ? 50 : 45} 73 34 Z" fill="${dark(c, lum(c) > 0.7 ? 0.2 : 0.42)}"/>
<path d="M70 21 Q100 5 130 21 L128 28 Q100 13 72 28 Z" fill="${dark(c, 0.1)}"/>
<path d="M72 28 Q100 13 128 28" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.6" filter="url(#b1)"/>
<rect x="91" y="24.5" width="18" height="7" rx=".8" fill="#EFEAE0"/><path d="M94.5 28h11" stroke="#8F8778" stroke-width=".8"/>
<path d="M67 18 Q100 -1 133 18 Q134 20 131 21.5 Q100 5 69 21.5 Q66 20 67 18 Z" fill="${light(c, 0.12)}" stroke="${S}" stroke-width=".7" stroke-opacity=".6"/>
${leaf(left, 'cl')}${leaf(right, 'cr')}
${knit ? '' : stitch(open ? 'M60 37 L74 63 Q84 54 92 50.4' : 'M60 37 L76 62.4 Q87 52.5 96 45.6', S, 0.7, 0.6) + stitch(open ? 'M140 37 L126 63 Q116 54 108 50.4' : 'M140 37 L124 62.4 Q113 52.5 104 45.6', S, 0.7, 0.6)}`
}

function shirt(c0: string) {
  const { c, svg } = folded(c0, '')
  const S = seam(c), D = lo(c)
  return `${svg}
<g clip-path="url(#tc)"><path d="M91.5 44H108.5V180H91.5Z" fill="#fff" fill-opacity=".06"/>${soft('M110.5 48V180', 3, '#000', D * 0.75, 'b1')}
${line('M91.5 46V180M108.5 46V180', S, 0.7, 'stroke-opacity=".65"')}${stitch('M94 50V180M106 50V180', S, 0.6, 0.5)}
${line('M30 52 Q52 42 62 46M170 52 Q148 42 138 46', S, 0.8, 'stroke-opacity=".55"')}</g>
${soft('M129 124L148 132L167 124V92', 2.4, '#000', D * 0.5, 'b1')}<path d="M128 90H168V122L148 130L128 122Z" fill="#fff" fill-opacity=".05" stroke="${S}" stroke-width=".8" stroke-opacity=".7"/><path d="M128 90H168" stroke="#000" stroke-opacity="${D * 0.6}" stroke-width="1.6"/>${stitch('M128 97H168M130.4 98V120.6L148 127.4L165.6 120.6V98', S, 0.6, 0.55)}
${collar(c, false)}${[54, 84, 114, 144].map((y) => button(100, y)).join('')}`
}

function polo(c0: string) {
  const { c, svg } = folded(c0, '')
  const S = seam(c), D = lo(c)
  return `${svg}
<path d="M91 48H109V106H91Z" fill="#fff" fill-opacity=".06" stroke="${S}" stroke-width=".8" stroke-opacity=".7"/>${soft('M111 52V106', 2.6, '#000', D * 0.7, 'b1')}${stitch('M93.5 54V103.5H106.5V54', S, 0.6, 0.55)}
${line('M34 40 Q40 82 30 116M166 40 Q160 82 170 116', S, 0.9, 'stroke-opacity=".5"')}
${collar(c, true, true)}${button(100, 70)}${button(100, 92)}`
}

/** Round neck with a ribbed band: t-shirt and sweatshirt. */
function crew(c: string, band: number) {
  const o = 'M66 20 Q70 58 100 59 Q130 58 134 20'
  const w = band
  return `<path d="M68 20 Q100 6 132 20 Q128 ${54 - w} 100 ${55 - w} Q72 ${54 - w} 68 20 Z" fill="${dark(c, lum(c) > 0.7 ? 0.17 : 0.4)}"/>
<path d="M68 21 Q100 7 132 21 L130.6 27 Q100 14 69.4 27 Z" fill="${dark(c, 0.06)}"/><path d="M68 21 Q100 7 132 21 L130.6 27 Q100 14 69.4 27 Z" fill="url(#rib)"/>
<rect x="91" y="22.5" width="18" height="7" rx=".8" fill="#EFEAE0"/><path d="M94.5 26h11" stroke="#8F8778" stroke-width=".8"/>
<path d="${o}" fill="none" stroke="#000" stroke-opacity="${lo(c) * 0.8}" stroke-width="${w + 2}" transform="translate(0 1.6)" filter="url(#b1)"/>
<path d="${o}" fill="none" stroke="${light(c, 0.07)}" stroke-width="${w}"/><path d="M${66 + w / 2} 21 Q${72 + w / 2} 55 100 59 Q${128 - w / 2} 55 ${134 - w / 2} 21" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="${w * 0.8}" stroke-dasharray=".9 1.7"/>
${line('M62.5 22 Q66 62.5 100 63.5 Q134 62.5 137.5 22', seam(c), 0.8, 'stroke-opacity=".55"')}`
}
function tee(c0: string) {
  const { c, svg } = folded(c0, '')
  const S = seam(c)
  return `${svg}${line('M36 38 Q44 78 31 112 L10 108M164 38 Q156 78 169 112 L190 108', S, 0.9, 'stroke-opacity=".55"')}${stitch('M30 107.5 L10.5 104M170 107.5 L189.5 104', S, 0.7, 0.6)}${crew(c, 5.5)}`
}
function hem(c: string) {
  return `<path d="M7 157 Q100 162 193 157 L194 165 Q194 175 183 175.5 Q100 178.5 17 175.5 Q6 175 6 165 Z" fill="${dark(c, 0.05)}"/><path d="M7 157 Q100 162 193 157 L194 165 Q194 175 183 175.5 Q100 178.5 17 175.5 Q6 175 6 165 Z" fill="url(#rib)"/>${line('M7 157 Q100 162 193 157', seam(c), 1, 'stroke-opacity=".6"')}`
}
function sweat(c0: string) {
  const { c, svg } = folded(c0, 'nap')
  const S = seam(c)
  return `${svg}${line('M64 24 Q54 70 9 96M136 24 Q146 70 191 96', S, 0.9, 'stroke-opacity=".55"')}${stitch('M67.5 27 Q57 73 11 99.5M132.5 27 Q143 73 189 99.5', S, 0.7, 0.5)}${hem(c)}${crew(c, 8)}<path d="M94 63 L100 74 L106 63" fill="none" stroke="${S}" stroke-width=".9" stroke-opacity=".7"/>`
}
function hoodie(c0: string) {
  const { c, svg } = folded(c0, 'nap')
  const S = seam(c), D = lo(c), H = hi(c)
  const hood = 'M54 34 Q50 8 100 3 Q150 8 146 34 Q140 58 100 74 Q60 58 54 34 Z'
  const cord = lum(c) > 0.55 ? '#8C8A86' : '#EDEAE2'
  return `${svg}${hem(c)}
<path d="M58 112 H142 L158 146 V158.5 Q100 161.5 42 158.5 V146 Z" fill="#fff" fill-opacity=".05" stroke="${S}" stroke-width=".9" stroke-opacity=".7"/>${stitch('M59.6 115 H140.4M61 115.5 L45.5 147M139 115.5 L154.5 147', S, 0.7, 0.6)}${soft('M58 113 L42 146', 4, '#000', D * 0.6, 'b1')}${soft('M142 113 L158 146', 4, '#000', D * 0.6, 'b1')}
<path d="${hood}" transform="translate(0 4)" fill="#000" fill-opacity="${D}" filter="url(#b3)"/>
<defs><linearGradient id="hd" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="${light(c, 0.15)}"/><stop offset="1" stop-color="${dark(c, 0.12)}"/></linearGradient></defs>
<path d="${hood}" fill="url(#hd)" stroke="${S}" stroke-width=".8" stroke-opacity=".6"/><path d="${hood}" fill="url(#nap)"/>
<path d="M70 30 Q70 15 100 13 Q130 15 130 30 Q126 48 100 62 Q74 48 70 30 Z" fill="${dark(c, lum(c) > 0.7 ? 0.22 : 0.46)}"/><path d="M76 24 Q100 12 124 24 Q124 34 100 36 Q76 34 76 24 Z" fill="${dark(c, 0.12)}"/><rect x="92" y="25" width="16" height="6.4" rx=".8" fill="#EFEAE0"/>
${soft('M60 32 Q62 14 98 8', 4, '#fff', H * 0.8)}${soft('M141 34 Q134 52 104 68', 5, '#000', D * 0.7)}
${stitch('M66.5 31 Q66.5 12 100 9.6 Q133.5 12 133.5 31 Q129 51 100 66 Q71 51 66.5 31 Z', S, 0.7, 0.6)}
${[[88, 58, 84], [112, 58, 116]].map(([x, y, e]) => `<circle cx="${x}" cy="${y}" r="2" fill="#B9BBBD" stroke="#6D6F72" stroke-width=".6"/>${line(`M${x} ${y} Q${x + (e - x) * 0.2} ${y + 22} ${e} ${y + 40}`, '#000', 2.8, 'stroke-opacity=".25" transform="translate(1 1.4)"')}${line(`M${x} ${y} Q${x + (e - x) * 0.2} ${y + 22} ${e} ${y + 40}`, cord, 2.3)}${line(`M${e} ${y + 40}v5`, '#9FA1A4', 2.6)}`).join('')}`
}
const TOP_ART: Record<TopId, (c: string) => string> = { shirt, polo, tee, sweat, hoodie }

/** Blazer worn open over the folded top, 200 x 184. */
function blazer(c0: string) {
  const c = cloth(c0), S = seam(c), D = lo(c), H = hi(c)
  const L = 'M62 17 L22 30 Q5 36 3 52 L-2 170 Q-2 183 12 183.5 Q60 186 99 185 L99 136 Q74 92 66 44 Z'
  const R = 'M138 17 L178 30 Q195 36 197 52 L202 170 Q202 183 188 183.5 Q140 186 97 185 L97 136 Q126 92 134 44 Z'
  const lapL = 'M62 16 Q54 24 52 34 L38 48 L54 57 L44 68 Q66 106 99 138 Q76 92 68 40 Z'
  const lapR = 'M138 16 Q146 24 148 34 L162 48 L146 57 L156 68 Q134 106 98 138 Q124 92 132 40 Z'
  const lap = (d: string, g: string) => `<path d="${d}" transform="translate(0 3)" fill="#000" fill-opacity="${D}" filter="url(#b1)"/><path d="${d}" fill="url(#${g})" stroke="${S}" stroke-width=".8" stroke-opacity=".75"/>`
  return `${drop(L, 6)}${drop(R, 6)}
${base('jl', L, c, '')}<g clip-path="url(#jlc)">${soft('M6 50 Q0 120 4 186', 12, '#000', D * 0.6)}${soft('M22 60 Q14 120 20 180', 8, '#fff', H * 0.5)}${soft('M52 110 Q58 150 50 184', 8, '#000', D * 0.4, 'b6')}</g>${line(L, S, 0.8, 'stroke-opacity=".6"')}
${base('jr', R, c, '')}<g clip-path="url(#jrc)">${soft('M194 50 Q200 120 196 186', 14, '#000', D * 0.85)}${soft('M150 112 Q144 150 152 184', 8, '#fff', H * 0.4, 'b6')}</g>${line(R, S, 0.8, 'stroke-opacity=".6"')}
<defs><linearGradient id="la" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light(c, 0.17)}"/><stop offset="1" stop-color="${dark(c, 0.05)}"/></linearGradient><linearGradient id="lb" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c, 0.08)}"/><stop offset="1" stop-color="${dark(c, 0.14)}"/></linearGradient></defs>
${soft('M99 138V184', 4, '#000', D, 'b1')}
${lap(lapL, 'la')}${lap(lapR, 'lb')}${line('M38 48 L54 57M162 48 L146 57', S, 1)}
<path d="M152 92 L182 88 L183 95 L153 99Z" fill="${dark(c, 0.08)}" stroke="${S}" stroke-width=".8"/>
<path d="M16 150 H66 V157 H16ZM134 150 H184 V157 H134Z" fill="${dark(c, 0.09)}" stroke="${S}" stroke-width=".8"/>
${[150, 170].map((y) => `<circle cx="104" cy="${y + 1}" r="4" fill="#000" fill-opacity=".35"/><circle cx="104" cy="${y}" r="3.8" fill="${lum(c) > 0.4 ? '#6B4A30' : '#2B2522'}"/><circle cx="104" cy="${y}" r="2.5" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".6"/>`).join('')}`
}

/* ---------- Bottoms, 200 x 176 ---------- */

const PANT = 'M33 10 Q100 15 167 10 L172 30 Q181 62 179 104 L175 163 Q174.4 171 166 171.4 Q100 173.6 34 171.4 Q25.6 171 25 163 L21 104 Q19 62 28 30 Z'
/** Lower legs folded up behind the front, hems showing on the left. */
function tail(c: string, tex: string, thread: string, cuffed: boolean, stripe = '') {
  const S = seam(c), D = lo(c)
  const leg = 'M22 168 L-12 62 L34 47 L70 172 L30 173 Q24 173 22 168 Z'
  const end = cuffed ? 'M-12 62 L34 47 L30 28 L-9 41 Z' : ''
  const one = (id: string, tone: string) => `${cuffed ? `<path d="${end}" fill="${dark(tone, 0.08)}"/><path d="${end}" fill="url(#rib)"/>${line(end, S, 0.8, 'stroke-opacity=".6"')}` : ''}${base(id, leg, tone, tex)}<g clip-path="url(#${id}c)">${stripe ? `<path d="M-9 61 L-1 58.4 L34 172 L24 172Z" fill="${stripe}"/>` : ''}${soft('M20 60 L52 172', 12, '#000', D * 0.9)}${soft('M-6 70 L24 164', 5, '#fff', hi(c) * 0.5)}${cuffed ? soft('M-10 65 L34 51', 4, '#000', D * 0.7, 'b1') : stitch('M-10 68.4 L36 53.4', thread, 0.9, 0.9)}</g>${line(leg, S, 0.8, 'stroke-opacity=".6"')}`
  return `${drop(leg, 5)}<g transform="translate(7 -6)">${one('ta', dark(c, lum(c) > 0.7 ? 0.1 : 0.2))}</g>${one('tb', dark(c, 0.06))}`
}
const WAIST = 'M33 10 Q100 15 167 10 L170.6 25 Q100 30.5 29.4 25 Z'

function belt(hex: string, metal: string) {
  const c = hex
  const d = 'M31.8 12.4 Q100 17.6 168.2 12.4 L170.2 23.4 Q100 28.8 29.8 23.4 Z'
  return `<path d="${d}" transform="translate(0 1.6)" fill="#000" fill-opacity=".35" filter="url(#b1)"/>
<defs><linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c, 0.26)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, 0.35)}"/></linearGradient></defs>
<path d="${d}" fill="url(#bl)"/>${stitch('M32 14.2 Q100 19.3 168 14.2M31 21.8 Q100 27 169 21.8', light(c, 0.35), 0.5, 0.7)}
<path d="M112 20.7h.01M118 20.6h.01M124 20.4h.01" stroke="#000" stroke-opacity=".6" stroke-width="1.7" stroke-linecap="round"/>
<rect x="89.5" y="13.4" width="17" height="14.6" rx="2" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2.6" transform="translate(.6 1)"/><rect x="89.5" y="13.4" width="17" height="14.6" rx="2" fill="none" stroke="${metal}" stroke-width="2.5"/><path d="M90 12.9h16" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/><path d="M98 20.8h9" stroke="${metal}" stroke-width="1.9" stroke-linecap="round"/>`
}
const loops = (c: string, xs: number[]) => xs.map((x) => `<path d="M${x - 2.6} 9.5h5.2v18.6h-5.2z" fill="${light(c, 0.06)}" stroke="${seam(c)}" stroke-width=".7"/><path d="M${x + 3} 11v17" stroke="#000" stroke-opacity=".2" stroke-width="1"/>`).join('')

function bottom(kind: Kind, c0: string, beltHex: string | null, metal = '#CDD0D3') {
  const c = cloth(c0), S = seam(c), D = lo(c), H = hi(c)
  if (kind === 'track') return trackPants(c)
  const denim = kind === 'jeans'
  const thread = !denim ? S : lum(c) > 0.42 ? (lum(c) > 0.75 ? '#C9BFA8' : '#B98743') : lum(c) < 0.022 ? '#6B6B6E' : '#C98F45'
  const folds = `${soft('M24 40 Q17 110 25 172', 11, '#000', D * 0.7)}${soft('M176 40 Q184 110 176 172', 13, '#000', D * 0.9)}
${soft('M99 92 L98 170', 6, '#000', D * 0.85)}${soft('M106 96 L107 168', 5, '#fff', H * 0.4)}
${soft('M24 170 H178', 8, '#000', D * 0.75)}
${soft('M98 92 Q84 96 72 88', 4, '#000', D * 0.5)}${soft('M102 92 Q118 96 130 87', 4, '#000', D * 0.5)}`
  const back = tail(c, denim ? 'twill' : '', thread, false)
  let detail: string
  if (kind === 'formal') {
    const crease = 'M57 34 Q52 100 55 171M143 34 Q148 100 145 171'
    detail = `<g clip-path="url(#pc)">${folds}
${soft('M54 36 Q49 100 52 171M140 36 Q145 100 142 171', 3.4, '#fff', H * 0.7, 'b1')}${soft('M61 36 Q56 100 59 171M147 36 Q152 100 149 171', 4.4, '#000', D * 0.62, 'b1')}${line(crease, lum(c) < 0.035 ? light(c, 0.3) : dark(c, 0.2), 0.9, 'stroke-opacity=".85"')}</g>
${line('M40 28 L30 74M160 28 L170 74', S, 1.1)}${soft('M42.5 30 L33 72M157.5 30 L167 72', 3, '#000', D * 0.6, 'b1')}
${line('M103 28 V74 Q102 88 98.6 93', S, 0.9, 'stroke-opacity=".7"')}${line('M98.8 92 Q100 130 99.4 172', S, 0.9, 'stroke-opacity=".6"')}`
  } else if (kind === 'chinos') {
    detail = `<g clip-path="url(#pc)">${folds}${soft('M58 62 Q50 110 60 160', 10, '#fff', H * 0.55, 'b6')}${soft('M146 60 Q154 110 142 160', 10, '#fff', H * 0.3, 'b6')}
${soft('M40 128 Q58 134 78 126', 4, '#000', D * 0.32)}${soft('M122 134 Q144 140 164 130', 4, '#000', D * 0.32)}${soft('M66 40 Q74 60 90 72', 3, '#000', D * 0.35)}</g>
${line('M46 27.5 L28 66M154 27.5 L172 66', S, 1.1)}${stitch('M49.4 28 L31 68.4M150.6 28 L169 68.4', S, 0.8, 0.8)}
${line('M103 28 V72 Q102 88 98.6 93', S, 0.9, 'stroke-opacity=".7"')}${stitch('M112 28 V66 Q110 80 101 88', S, 0.8, 0.8)}${line('M98.8 92 Q100 130 99.4 172', S, 0.9, 'stroke-opacity=".6"')}
`
  } else {
    const rivet = (x: number, y: number) => `<circle cx="${x}" cy="${y + 0.5}" r="1.7" fill="#000" fill-opacity=".4"/><circle cx="${x}" cy="${y}" r="1.6" fill="#C08A4E"/><circle cx="${x - 0.4}" cy="${y - 0.4}" r=".6" fill="#F3D9AE"/>`
    const fade = lum(c) < 0.022 || lum(c) > 0.6 ? 0.1 : 0.4
    detail = `<g clip-path="url(#pc)">${soft('M56 58 Q46 106 56 156', 22, '#fff', fade, 'b6')}${soft('M144 58 Q154 106 144 156', 22, '#fff', fade * 0.85, 'b6')}${folds}
${soft('M70 84 Q56 80 40 84M74 94 Q58 91 38 97M130 84 Q144 80 160 84M126 94 Q142 91 162 97', 2.2, '#fff', fade * 0.8, 'b1')}${soft('M70 88 Q56 84 40 89M130 88 Q144 84 160 89', 2, '#000', D * 0.35, 'b1')}
<path d="${PANT}" fill="url(#twill)"/></g>
<path d="M36 27 Q40 53 74 55 L80 27.6 Q58 29 36 27Z" fill="#000" fill-opacity=".07"/><path d="M164 27 Q160 53 126 55 L120 27.6 Q142 29 164 27Z" fill="#000" fill-opacity=".07"/>${soft('M39 30 Q43 50 73 52M161 30 Q157 50 127 52', 3, '#000', D * 0.9, 'b1')}
<path d="M128 35 L148 33.4 L146 50 Q138 53.4 128.6 54.4Z" fill="#fff" fill-opacity=".07" stroke="${S}" stroke-width=".7"/><path d="M128 35 L148 33.4 L146 50 Q138 53.4 128.6 54.4Z" fill="url(#twill)"/>${stitch('M128.4 37 L147.6 35.4', thread, 0.8, 0.95)}
${line('M36 27 Q40 53 74 55 L80 27.6M164 27 Q160 53 126 55 L120 27.6', S, 1)}${stitch('M33.4 28 Q37 56 76.4 57.8 L82.8 28M166.6 28 Q163 56 123.6 57.8 L117.2 28', thread, 0.9, 1)}${stitch('M31.4 34 Q36 59.4 76.8 60.4M168.6 34 Q164 59.4 123.2 60.4', thread, 0.8, 0.9)}
${line('M103 28 V72 Q102 88 98.6 93', S, 1, 'stroke-opacity=".8"')}${stitch('M112 28 V64 Q110 79 101 87M114.6 28 V65 Q112.4 82 101 90', thread, 0.9, 1)}
${line('M98.8 92 Q100 130 99.4 172', S, 1, 'stroke-opacity=".7"')}${stitch('M96.2 94 Q97.2 130 96.6 170M172.8 60 Q175 110 171 168', thread, 0.8, 0.8)}
${rivet(38, 30.5)}${rivet(77.6, 55)}${rivet(162, 30.5)}${rivet(122.4, 55)}${rivet(147.4, 35)}`
  }
  const band = `<path d="${WAIST}" fill="${light(c, 0.05)}"/>${denim ? `<path d="${WAIST}" fill="url(#twill)"/>` : ''}${soft('M30 27.6 Q100 33 170 27.6', 3, '#000', D * 0.6, 'b1')}${line(WAIST, S, 0.9)}${denim ? stitch('M33 12.6 Q100 17.6 167 12.6M30 23.2 Q100 28.6 170 23.2', thread, 0.8, 1) : ''}`
  const close = denim
    ? `<circle cx="100" cy="21" r="4.6" fill="#000" fill-opacity=".35"/><circle cx="100" cy="20" r="4.4" fill="#B9853F"/><circle cx="100" cy="20" r="2.8" fill="none" stroke="#7A5424" stroke-width=".8"/><path d="M97 17.6 Q99 15.8 102 16.6" stroke="#FBE6BF" stroke-width=".9" fill="none"/>`
    : kind === 'chinos' ? button(100, 20, 3) : `${line('M112 14.4V28', S, 0.9)}<rect x="104" y="18.6" width="5.4" height="3" rx=".6" fill="#C9CBCD"/>`
  return `<g transform="translate(16 0)">${back}${drop(PANT, 6)}${base('p', PANT, c, denim ? 'twill' : '')}${detail}${line(PANT, S, 0.8, 'stroke-opacity=".6"')}${band}
${beltHex ? belt(beltHex, metal) : close}${loops(c, denim ? [44, 70, 130, 156] : [48, 74, 126, 152])}</g>`
}

function trackPants(c: string) {
  const S = seam(c), D = lo(c), H = hi(c)
  const leg = PANT
  const stripe = lum(c) > 0.45 ? '#2A2C30' : '#F4F3EF'
  const cord = lum(c) > 0.6 ? '#4A4B4E' : '#F1EFE8'
  const cords = (d: string) => `${line(d, '#000', 3, 'stroke-opacity=".3" transform="translate(1 1.6)"')}${line(d, cord, 2.4)}`
  return `<g transform="translate(16 0)">${tail(c, 'nap', S, true, stripe)}${drop(leg, 6)}${base('p', leg, c, 'nap')}
<g clip-path="url(#pc)">
<path d="M165 26 Q174 62 172 104 L168 173 L176 173 L180 104 Q182 62 173 26Z M35 26 Q26 62 28 104 L32 173 L24 173 L20 104 Q18 62 27 26Z" fill="${stripe}"/>
${line('M169 26 Q178 62 176 104 L172 173M31 26 Q22 62 24 104 L28 173', c, 1.3)}
${soft('M24 40 Q17 110 25 172', 9, '#000', D * 0.6)}${soft('M176 40 Q184 110 176 172', 11, '#000', D * 0.85)}${soft('M99 90 L98 170', 7, '#000', D * 0.8)}${soft('M107 96 L108 168', 5, '#fff', H * 0.4)}${soft('M24 170 H178', 8, '#000', D * 0.75)}${soft('M96 92 Q80 98 64 90M104 92 Q120 98 136 90', 4, '#000', D * 0.5)}
${soft('M60 60 Q52 110 60 160', 12, '#fff', H * 0.55, 'b6')}${soft('M142 60 Q150 110 142 160', 12, '#fff', H * 0.35, 'b6')}
${soft('M44 34 L46 48M66 35 L64 52M134 35 L136 52M156 34 L154 48', 3, '#000', D * 0.45, 'b1')}
</g>${line(leg, S, 0.8, 'stroke-opacity=".6"')}
${line('M100 32 V88 Q100 130 99.4 172', S, 0.9, 'stroke-opacity=".6"')}
${line('M49 40 L41 82M151 40 L159 82', '#000', 2.6, 'stroke-opacity=".35"')}${line('M49 40 L41 82M151 40 L159 82', '#A9ABAE', 1.3, 'stroke-dasharray="1.1 .9"')}<path d="M48.6 41v5M151.4 41v5" stroke="#D5D7D9" stroke-width="2.4" stroke-linecap="round"/>
<path d="M33 9 Q100 14 167 9 L171.6 29 Q100 35 28.4 29Z" fill="${dark(c, 0.04)}"/><path d="M33 9 Q100 14 167 9 L171.6 29 Q100 35 28.4 29Z" fill="url(#rib)"/>${soft('M31 19 Q100 25 169 19', 3, '#fff', H * 0.5, 'b1')}${line('M33 9 Q100 14 167 9 L171.6 29 Q100 35 28.4 29Z', S, 0.9)}${stitch('M31 19 Q100 24.6 169 19', S, 0.8, 0.8)}
<circle cx="90" cy="22" r="2.2" fill="#A6A8AB" stroke="#5E6063" stroke-width=".6"/><circle cx="110" cy="22" r="2.2" fill="#A6A8AB" stroke="#5E6063" stroke-width=".6"/>
${cords('M90 22 Q94 26 99 27 Q84 36 86 29 Q92 23 100 28 Q92 44 88 66')}${cords('M110 22 Q106 26 101 27 Q116 36 114 29 Q108 23 100 28 Q107 44 113 62')}${line('M88 66v4.6M113 62v4.6', '#97999C', 3)}</g>`
}

/* ---------- Shoes, 220 x 150, side view, toe to the right ---------- */

const LOW = 'M17 128 C11 114 15 98 21 80 Q23 75 28 77 C36 89 54 93 70 85 C80 80 89 70 98 66 C109 74 122 84 138 92 C158 101 186 100 201 112 Q209 119 207 130 L17 130 Z'
const CHELSEA = 'M18 128 C12 112 20 96 21 74 C22 54 18 38 19 22 Q50 17 82 22 C82 42 86 58 98 72 C112 86 136 93 158 98 C182 103 201 110 206 120 Q208 125 207 130 L18 130 Z'
const CHUKKA = 'M18 128 C12 112 19 96 21 78 C22 66 20 56 20 48 Q50 45 84 47 C90 60 100 72 114 82 C130 92 150 95 170 100 C190 105 203 112 207 121 Q209 126 207 130 L18 130 Z'
const SNEAK = 'M16 124 C11 108 15 94 20 76 Q23 68 31 72 C38 84 54 87 68 78 Q80 66 92 55 Q98 51 104 57 C116 70 132 82 150 89 C172 95 196 100 205 113 Q208 119 207 126 L16 126 Z'
const RUN = 'M14 116 C8 100 13 88 18 70 Q19 62 27 63 C34 78 52 82 68 73 Q80 62 91 52 Q98 48 104 54 C116 68 132 80 152 86 C176 91 200 97 209 110 Q212 116 209 120 L14 118 Z'

function shoeArt(s: Shoe, id: string) {
  const c = cloth(s.hex), S = seam(c, 0.42), D = lo(c), H = hi(c)
  const outline = { oxford: LOW, derby: LOW, loafer: LOW, monk: LOW, chelsea: CHELSEA, desert: CHUKKA, sneaker: SNEAK, casual: SNEAK, trainer: RUN }[s.style]
  const sporty = s.style === 'sneaker' || s.style === 'casual' || s.style === 'trainer'
  const leather = !s.suede && !sporty
  const cid = `url(#${id}c)`
  const lining = sporty ? (lum(c) > 0.6 ? '#D9D7D0' : dark(c, 0.3)) : lum(c) < 0.03 ? '#4A3A2E' : '#B98F63'
  const ground = `<ellipse cx="112" cy="143" rx="102" ry="5" fill="#2A2118" fill-opacity=".42" filter="url(#b3)"/><path d="M20 142 H204" stroke="#1a140e" stroke-opacity=".45" stroke-width="3" filter="url(#b1)"/>`
  // Inside of the far side, seen above the near top line
  const inside = s.style === 'chelsea'
    ? `<ellipse cx="50.5" cy="21.5" rx="31.5" ry="5" fill="${lining}"/><ellipse cx="50.5" cy="22.6" rx="28" ry="3.4" fill="#000" fill-opacity=".45"/>`
    : s.style === 'desert' ? `<ellipse cx="52" cy="47" rx="32" ry="5" fill="${lining}"/><ellipse cx="52" cy="48" rx="28" ry="3.4" fill="#000" fill-opacity=".4"/>`
      : s.style === 'trainer' ? `<path d="M20 67 Q50 52 94 52 Q80 78 52 80 Q30 80 20 67Z" fill="${lining}"/><path d="M26 69 Q54 60 86 57 Q70 76 50 77Z" fill="#000" fill-opacity=".35"/>`
        : sporty ? `<path d="M22 74 Q54 58 98 54 Q80 82 52 84 Q32 84 22 74Z" fill="${lining}"/><path d="M28 76 Q56 66 88 60 Q70 80 50 82Z" fill="#000" fill-opacity=".3"/>`
          : `<path d="M22 79 Q56 66 99 66 Q76 90 52 91 Q32 90 22 79Z" fill="${lining}"/><path d="M28 81 Q58 73 90 70 Q70 88 50 89Z" fill="#000" fill-opacity=".38"/>`
  const shine = leather
    ? `${soft('M128 95 Q160 104 190 109', 6, '#fff', lum(c) < 0.03 ? 0.42 : 0.42)}${soft('M150 101 Q172 105 186 108', 2.4, '#fff', 0.5, 'b1')}${soft('M26 92 Q21 106 24 120', 5, '#fff', lum(c) < 0.03 ? 0.3 : 0.3)}${soft('M44 104 Q68 108 90 98', 5, '#fff', lum(c) < 0.03 ? 0.16 : 0.18)}`
    : `${soft('M126 92 Q160 104 192 108', 8, '#fff', H * 0.6)}${soft('M26 94 Q21 106 24 118', 6, '#fff', H * 0.5)}`
  const shade = `${soft('M14 130 H208', 11, '#000', D * 0.95)}${soft('M74 118 Q100 128 126 120', 9, '#000', D * 0.5, 'b6')}${soft('M206 112 Q204 124 200 130', 6, '#000', D * 0.6)}`
  const upper = `${base(id, outline, c, s.suede ? 'nap' : '')}`
  const laces = (pts: [number, number, number, number][], col: string, w: number) => pts.map(([a, b, x, y]) => `${line(`M${a} ${b} L${x} ${y}`, '#000', w + 0.6, 'stroke-opacity=".4" transform="translate(.5 1.3)"')}${line(`M${a} ${b} L${x} ${y}`, col, w)}`).join('')
  const laceCol = lum(c) < 0.03 ? '#38383B' : dark(c, 0.42)
  const cap = `${line('M160 100 Q153 114 157 131', S, 1.1)}${stitch('M163.4 101 Q156.6 114 160.4 131', S, 0.8, 0.8)}`
  const heelSeam = `${line('M40 88 Q36 108 42 131', S, 0.9, 'stroke-opacity=".6"')}`
  const top = line('M21 80 Q23 75 28 77 C36 89 54 93 70 85 C80 80 89 70 98 66', S, 1.1)
  let d = ''
  switch (s.style) {
    case 'oxford':
      d = `${top}${heelSeam}${cap}${line('M133 90 Q126 101 114 105 Q92 112 84 131', S, 1.1)}${stitch('M130 89 Q123 99 112.4 102.4 Q89 109 80.6 131', S, 0.8, 0.8)}
${line('M99 68 L132 90', '#000', 2, 'stroke-opacity=".5"')}${laces([[95, 74, 106, 70.6], [101.6, 79, 113, 75.8], [108.6, 84, 120, 81], [116, 88.6, 127, 86]], laceCol, 2.3)}`
      break
    case 'derby':
      d = `${top}${heelSeam}<path d="M98 66 C109 74 119 82 128 87.4 L118 97 L92 76Z" fill="${dark(c, 0.16)}"/>
<path d="M70 85 C80 80 86 74 92 70 L122 93 Q127 99 120 104 Q98 110 90 131 L42 131 Q36 108 40 88 C52 92 62 89 70 85Z" transform="translate(1.6 2.4)" fill="#000" fill-opacity="${D}" filter="url(#b1)"/>
<path d="M70 85 C80 80 86 74 92 70 L122 93 Q127 99 120 104 Q98 110 90 131 L42 131 Q36 108 40 88 C52 92 62 89 70 85Z" fill="${light(c, 0.05)}" stroke="${S}" stroke-width="1"/>${stitch('M91 73.4 L119.4 95 Q122 99 117.4 101.4 Q95 107 86.4 130', S, 0.8, 0.85)}${soft('M48 100 Q70 106 94 96', 5, '#fff', lum(c) < 0.03 ? 0.2 : 0.22)}
${laces([[90.6, 77.4, 105, 71], [97.6, 82.6, 112, 76.4], [104.6, 88, 119, 81.6], [112, 93.4, 126, 86.4]], laceCol, 2.5)}`
      break
    case 'loafer':
      d = `${top}${heelSeam}<path d="M98 66 C109 74 122 84 138 92 C158 101 180 101 190 107 Q170 112 148 108 Q116 100 90 74Z" fill="${light(c, 0.07)}"/>
${line('M90 74 Q116 100 148 108.4 Q172 112.6 192 107.4', '#000', 2.6, 'stroke-opacity=".35" filter="url(#b1)"')}${line('M90 74 Q116 100 148 108.4 Q172 112.6 192 107.4', S, 1.2)}<path d="M92 77.6 Q117 103 148 111.4 Q172 115.4 193 110" fill="none" stroke="${light(c, 0.32)}" stroke-width="1.3" stroke-dasharray="1.2 2.6" stroke-linecap="round"/>
<path d="M112 72.6 Q124 81 136 87.6 Q128 104 114 131 L88 131 Q104 100 112 72.6Z" transform="translate(1.4 2)" fill="#000" fill-opacity="${D}" filter="url(#b1)"/><path d="M112 72.6 Q124 81 137 88.6 Q128 104 115 131 L89 131 Q105 100 112 72.6Z" fill="${light(c, 0.06)}" stroke="${S}" stroke-width="1"/>
<path d="M117.6 88 Q122 91.6 126.4 93.6 L123 99.6 Q118 97.4 114.6 94.2Z" fill="#000" fill-opacity=".55"/>${soft('M112 90 L102 124', 4, '#fff', lum(c) < 0.03 ? 0.2 : 0.2)}`
      break
    case 'monk': {
      const strap = (y: number, bx: number) => `<path d="M60 ${88 + y} Q88 ${84 + y} 124 ${84 + y} Q129 ${86.4 + y} 127 ${91.6 + y} Q90 ${93 + y} 58 ${98 + y}Z" transform="translate(.6 2.2)" fill="#000" fill-opacity="${D + 0.1}" filter="url(#b1)"/><path d="M60 ${88 + y} Q88 ${84 + y} 124 ${84 + y} Q129 ${86.4 + y} 127 ${91.6 + y} Q90 ${93 + y} 58 ${98 + y}Z" fill="${light(c, 0.09)}" stroke="${S}" stroke-width=".9"/><rect x="${bx}" y="${83.4 + y}" width="10" height="10" rx="1.8" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="2.4" transform="translate(.6 1)"/><rect x="${bx}" y="${83.4 + y}" width="10" height="10" rx="1.8" fill="none" stroke="#CBA556" stroke-width="1.9"/><path d="M${bx + 1} ${88.4 + y}h7" stroke="#EBD08E" stroke-width="1.3"/>`
      d = `${top}${heelSeam}${cap}${line('M136 91 Q130 108 110 131', S, 1.1)}${stitch('M132.6 90 Q126 106 106 131', S, 0.8, 0.8)}<g transform="rotate(12 95 92)">${strap(-8, 108)}${strap(8.5, 100)}</g>`
      break
    }
    case 'chelsea':
      d = `<path d="M43 23 H67 Q69 54 79 78 Q62 90 45 79 Q48 50 43 23Z" fill="${lum(c) < 0.03 ? '#101012' : '#262424'}"/><path d="M43 23 H67 Q69 54 79 78 Q62 90 45 79 Q48 50 43 23Z" fill="url(#rib)"/>${line('M43 23 Q48 50 45 79 Q62 90 79 78 Q69 54 67 23', S, 1.1)}${stitch('M40.4 24 Q45 50 42.4 81.4 Q62 94 82 79.6', S, 0.8, 0.7)}
${line('M19 22 Q50 17 82 22', S, 1.2)}${line('M62 87 Q74 108 78 131', S, 0.9, 'stroke-opacity=".6"')}${soft('M84 40 Q90 66 112 84', 6, '#fff', leather ? 0.3 : H * 0.6)}${soft('M92 66 Q104 76 112 74', 3, '#000', D * 0.5, 'b1')}`
      break
    case 'desert':
      d = `${line('M20 48 Q50 45 84 47', S, 1.2)}<path d="M84 47 C90 60 100 72 114 82 L104 92 L74 58 L72 47Z" fill="${dark(c, 0.14)}"/>
<path d="M72 46.4 L74 58 L108 92 Q110 98 104 101 Q92 108 88 131 L42 131 Q36 100 38 48 Q56 45.6 72 46.4Z" transform="translate(1.4 2.2)" fill="#000" fill-opacity="${D}" filter="url(#b1)"/><path d="M72 46.4 L74 58 L108 92 Q110 98 104 101 Q92 108 88 131 L42 131 Q36 100 38 48 Q56 45.6 72 46.4Z" fill="${light(c, 0.05)}" stroke="${S}" stroke-width="1"/><path d="M72 46.4 L74 58 L108 92 Q110 98 104 101 Q92 108 88 131 L42 131 Q36 100 38 48 Q56 45.6 72 46.4Z" fill="url(#nap)"/>${stitch('M69.4 48.6 L71.4 59 L104.4 93 Q106 97 101.6 99 Q89 106 84.6 130', S, 0.8, 0.8)}
${laces([[75, 62.6, 91, 58.4], [86, 74.4, 101, 69.4]], laceCol, 2.6)}${line('M91 58.4 Q104 52 108 60 Q104 68 92 60 M91 58.4 Q98 70 108 76', laceCol, 2)}`
      break
    case 'sneaker':
    case 'casual': {
      const lc = lum(c) > 0.6 ? '#FFFFFF' : '#F3F1EA'
      const panel = s.style === 'sneaker' ? light(c, 0.3) : light(c, 0.05)
      const tab = s.style === 'sneaker' ? '#C9CDC9' : lum(c) > 0.2 ? dark(c, 0.35) : light(c, 0.4)
      d = `<path d="M92 55 Q98 51 104 57 C114 69 126 78.4 138 84.4 L126 94 L82 66Z" fill="${dark(c, 0.1)}"/>
<path d="M68 78 Q78 69 85 62 L128 95 Q130 101 122 104 Q100 110 94 128 L40 128 Q34 104 40 81 Q55 85 68 78Z" transform="translate(1.4 2)" fill="#000" fill-opacity="${D * 0.9}" filter="url(#b1)"/><path d="M68 78 Q78 69 85 62 L128 95 Q130 101 122 104 Q100 110 94 128 L40 128 Q34 104 40 81 Q55 85 68 78Z" fill="${panel}" stroke="${S}" stroke-width=".9" stroke-opacity=".8"/>${stitch('M84.6 65.6 L124.6 96.6 Q126 100 119.6 101.8 Q97 107.6 90.6 127', S, 0.8, 0.7)}
<path d="M20 76 Q23 68 31 72 Q36 80 40 81 Q35 94 37 108 L14 108 Q14 94 20 76Z" fill="${tab}" stroke="${S}" stroke-width=".8" stroke-opacity=".7"/>
${line('M20 76 Q23 68 31 72 C38 84 54 87 68 78 Q80 66 92 55', S, 1.1)}${line('M156 91 Q146 106 150 127', S, 0.9, 'stroke-opacity=".6"')}${stitch('M159 92 Q149.4 106 153.4 127', S, 0.7, 0.6)}<path d="M166 101h.01M172 103h.01M178 104.6h.01M169 107h.01M175 109h.01" stroke="${S}" stroke-width="1.7" stroke-linecap="round"/>
${laces([[84, 68.6, 99, 59.4], [91.4, 74.4, 107, 65.6], [99, 80.4, 115, 72], [107, 86.6, 123, 78], [115, 92.6, 131, 84]], lc, 3.1)}`
      break
    }
    case 'trainer': {
      const acc = lum(c) > 0.5 ? '#2F5D9B' : '#E9E9E6'
      d = `<path d="${RUN}" fill="url(#mesh)"/>
<path d="M18 70 Q19 62 27 63 C34 78 44 80 56 79 Q64 98 60 119 L14 118 C8 100 13 88 18 70Z" fill="${light(c, 0.1)}" stroke="${S}" stroke-width=".9" stroke-opacity=".7"/>
<path d="M209 110 Q212 116 209 120 L164 119 Q170 104 186 96 Q203 100 209 110Z" fill="${light(c, 0.09)}" stroke="${S}" stroke-width=".9" stroke-opacity=".7"/>
${[[64, 88, 75], [84, 98, 84], [104, 111, 93]].map(([x, y, z]) => `<path d="M${x} 118 Q${x + 6} ${z + 22} ${y} ${z}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="5" transform="translate(.8 1.4)"/><path d="M${x} 118 Q${x + 6} ${z + 22} ${y} ${z}" fill="none" stroke="${light(c, 0.2)}" stroke-width="4.4"/>`).join('')}<path d="M16 96 Q34 100 60 96 L60.6 101 Q34 105 14.6 101Z" fill="${acc}"/>
<path d="M91 52 Q98 48 104 54 C114 67 126 76 138 81 L128 90 L84 62Z" fill="${dark(c, 0.14)}"/>${line('M18 70 Q19 62 27 63 C34 78 52 82 68 73 Q80 62 91 52', S, 1.2)}<path d="M17 72 Q8 66 13 58 Q20 56 24 63" fill="none" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>
${laces([[84, 65, 98, 56], [92, 71, 107, 62.6], [100.6, 77, 115, 69], [109, 83, 124, 75.4], [118, 88.4, 132, 81]], acc === '#2F5D9B' ? '#FFFFFF' : '#F3F1EA', 2.9)}`
      break
    }
  }
  // Soles
  let sole: string
  const so = s.sole
  if (s.style === 'trainer') {
    const m = 'M12 116 Q60 122 110 117 Q170 116 210 117 Q216 124 208 133 Q196 141 170 141 L36 142 Q12 142 7 132 Q5 122 12 116Z'
    sole = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="${so}"/><stop offset="1" stop-color="${dark(so, 0.16)}"/></linearGradient></defs><path d="${m}" fill="url(#${id}s)" stroke="#9B9992" stroke-width=".7"/>${line('M10 128 Q52 136 104 128 Q150 121 212 126', lum(c) > 0.5 ? '#2F5D9B' : dark(so, 0.25), 1.5)}<path d="M8 134 Q18 143 40 142.6 L168 141.6 Q196 141 207 134 Q196 146 168 146 L38 146.6 Q14 146 8 134Z" fill="#2A2B2E"/><path d="M34 132 q8 5 17 1M58 131 q8 4 16 -1" fill="none" stroke="${dark(so, 0.2)}" stroke-width="1.4" stroke-linecap="round"/>`
  } else if (sporty) {
    const m = 'M13 122 Q110 126 208 121 Q213 128 208 138 Q206 143 196 143.4 L26 144 Q13 144 11 134 Q10 127 13 122Z'
    sole = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="${so}"/><stop offset="1" stop-color="${dark(so, 0.17)}"/></linearGradient></defs><path d="${m}" fill="url(#${id}s)" stroke="#A3A098" stroke-width=".7"/>${stitch('M15 127.4 Q110 131 208.6 126.4', '#8E8B83', 0.9, 0.9)}${line('M12 137.6 Q110 141 208 137', dark(so, 0.16), 0.9)}`
  } else if (s.style === 'desert') {
    const m = 'M14 127 H208 Q213 131 209 138 Q206 143 196 143 L24 143.6 Q13 143 12 135Z'
    sole = `<path d="${m}" fill="${so}" stroke="${dark(so, 0.35)}" stroke-width=".7"/><path d="${m}" fill="url(#nap)"/>${soft('M14 142 H206', 4, '#000', 0.35, 'b1')}${stitch('M16 129.6 H208', dark(so, 0.45), 1, 0.9)}`
  } else {
    const w = lum(s.hex) < 0.03 ? '#2B2B2E' : light(so, 0.16)
    sole = `<path d="M15 131 H66 L64 143.4 Q40 145 17 143.4Z" fill="${so}"/><path d="M15 135.4h50.4M15.4 139.4h49.6" stroke="#fff" stroke-opacity=".12" stroke-width=".8"/><path d="M60 131 H208 Q212 134 206 138 Q190 143.4 160 143.4 Q124 143.4 104 139 Q84 135.6 62 136.4Z" fill="${dark(so, 0.15)}"/><path d="M14 127.4 H207 Q213 129.6 209 133.6 Q206 135 200 135 L15 134.4 Q12 131 14 127.4Z" fill="${w}"/>${line('M16 128.6 H207', '#fff', 0.7, 'stroke-opacity=".28"')}${s.suede || lum(c) > 0.05 ? stitch('M17 130.8 H207', light(so, 0.5), 0.7, 0.6) : ''}`
  }
  const pull = s.style === 'chelsea' ? `<path d="M22 24 Q12 14 18 6 Q28 4 29 20" fill="none" stroke="${dark(c, 0.15)}" stroke-width="4.4"/><path d="M22 24 Q12 14 18 6 Q28 4 29 20" fill="none" stroke="${light(c, 0.12)}" stroke-width="1"/>` : ''
  return `${ground}${pull}${inside}${upper}<g clip-path="${cid}">${d}${shade}${shine}</g>${line(outline, S, 0.8, 'stroke-opacity=".55"')}${sole}`
}
/** Two shoes, the far one behind and slightly ahead. 250 x 168. */
const pair = (s: Shoe) => `${at(28, 0, 0.97, shoeArt(s, 'fa'))}<g opacity=".999">${at(0, 16, 1, shoeArt(s, 'fb'))}</g>`

/* ---------- Public pictures (data URIs for <img src>) ---------- */

export const topArt = (top: TopId, hex: string) => memo(`t${top}${hex}`, () => uri(doc(212, 196, at(6, 4, 1, TOP_ART[top](hex)))))
export const bottomArt = (k: Kind, hex: string) => memo(`b${k}${hex}`, () => uri(doc(212, 192, at(4, 2, 1, bottom(k, hex, null)))))
export const shoesArt = (s: Shoe) => memo(`s${s.id}`, () => uri(doc(258, 178, at(6, 2, 1, pair(s)))))

export type CardOpts = { top: TopId; topHex: string; kind: Kind; bottomHex: string; jacketHex: string | null; beltHex: string | null; metal?: string; shoe: Shoe }
/** The flat-lay outfit card: folded top, bottoms with the belt threaded, and the shoes in front. 3:4. */
export const outfitArt = (o: CardOpts) =>
  memo(JSON.stringify([o.top, o.topHex, o.kind, o.bottomHex, o.jacketHex, o.beltHex, o.metal, o.shoe.id]), () =>
    uri(doc(300, 400, `${at(34, 193, 1.06, bottom(o.kind, o.bottomHex, o.beltHex, o.metal))}${at(43, 8, 1.07, TOP_ART[o.top](o.topHex))}${o.jacketHex ? at(43, 6, 1.07, blazer(o.jacketHex)) : ''}${at(112, 283, 0.68, pair(o.shoe))}`)))
