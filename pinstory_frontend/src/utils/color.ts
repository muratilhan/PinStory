/** Ülke toprakları — CSS --country-base tonlarından üretilir */
const COUNTRY_TONE_COUNT = 15

export function parseHex(hex: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return null
  const value = Number.parseInt(match[1], 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rr = r / 255
  const gg = g / 255
  const bb = b / 255
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  const lightness = (max + min) / 2
  if (max === min) return [0, 0, lightness]

  const delta = max - min
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)
  let hue = 0
  if (max === rr) hue = ((gg - bb) / delta + (gg < bb ? 6 : 0)) / 6
  else if (max === gg) hue = ((bb - rr) / delta + 2) / 6
  else hue = ((rr - gg) / delta + 4) / 6
  return [hue, saturation, lightness]
}

export function hslToHex(h: number, s: number, l: number) {
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t
    if (tt < 0) tt += 1
    if (tt > 1) tt -= 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const r = Math.round(hue2rgb(p, q, h + 1 / 3) * 255)
  const g = Math.round(hue2rgb(p, q, h) * 255)
  const b = Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`
}

export function tonesFromBase(hex: string, count = COUNTRY_TONE_COUNT) {
  const rgb = parseHex(hex) ?? parseHex('#e8dfd0')!
  const [hue, saturation, lightness] = rgbToHsl(...rgb)
  const span = 0.18
  const start = Math.max(0.06, lightness - span / 2)
  const end = Math.min(0.94, lightness + span / 2)

  return Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0.5 : index / (count - 1)
    const toneLightness = start + (end - start) * t
    const toneSaturation = Math.min(
      1,
      Math.max(0, saturation * (0.88 + t * 0.24)),
    )
    return hslToHex(hue, toneSaturation, toneLightness)
  })
}

export function hashString(value: string) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (Math.imul(31, hash) + value.charCodeAt(i)) | 0
  }
  return Math.abs(hash)
}

export function landColorForCountry(id: string, tones: string[]) {
  return tones[hashString(id) % tones.length]
}
