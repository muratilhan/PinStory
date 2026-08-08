import type { Map as MapLibreMap } from 'maplibre-gl'

/** Tam zoomda uçlar arası min mesafe; uzaklaşınca pinScale ile küçülür */
const MIN_PIN_GAP_PX = 11

/** Uzakta küçük, yakında net görünsün */
export function pinScaleForZoom(zoom: number, minZoom: number, maxZoom: number) {
  if (maxZoom <= minZoom) return 0.72
  const t = Math.min(1, Math.max(0, (zoom - minZoom) / (maxZoom - minZoom)))
  // min ≈ 0.2, max ≈ 0.72
  return 0.2 + t * 0.52
}

export function applyPinScale(el: HTMLElement, scale: number) {
  el.style.setProperty('--pin-scale', String(scale))
}

export function pinGapPx(map: MapLibreMap) {
  return (
    MIN_PIN_GAP_PX *
    pinScaleForZoom(map.getZoom(), map.getMinZoom(), map.getMaxZoom())
  )
}
