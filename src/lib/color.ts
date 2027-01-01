/** Small colour helpers shared by the rules and the drawings. */
export const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const dist = (a: string, b: string) => {
  const x = rgb(a), y = rgb(b)
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
export const mix = (a: string, b: string, f: number) => {
  const x = rgb(a), y = rgb(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, '0')).join('')
}
export const light = (h: string, f: number) => mix(h, '#FFFFFF', f)
export const dark = (h: string, f: number) => mix(h, '#000000', f)
