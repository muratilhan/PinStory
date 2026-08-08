import type { LngLatBoundsLike, PaddingOptions } from 'maplibre-gl'

/**
 * Kaydırma sınırı.
 * Güney: Antarktika daha görünür (~-78). Daha güney Mercator bozar.
 */
export const MAP_BOUNDS: LngLatBoundsLike = [
  [-179.9, -78],
  [179.9, 84],
]

/**
 * İlk açılış fit — güneyde daha fazla kıyı / kutup payı.
 */
export const OVERVIEW_FIT_BOUNDS: LngLatBoundsLike = [
  [-179.9, -66],
  [179.9, 84],
]

/**
 * İlk açılış overview yatay merkezi.
 * Türkiye ≈ 35°E — değiştirmek için lng yeterli.
 */
export const OVERVIEW_CENTER = {
  name: 'Türkiye',
  iso: 'TUR',
  lng: 35.2,
} as const

/** Desktop: fit sonrası uzaklaşma */
export const OVERVIEW_ZOOM_OUT = 0.45

/** Desktop fitBounds kenar payı (px) */
export const OVERVIEW_PADDING = {
  top: 12,
  bottom: 28,
  left: 8,
  right: 8,
} satisfies PaddingOptions

/** Mobil breakpoint (CSS ile aynı) */
export const MOBILE_BREAKPOINT_PX = 720

/** Mobil overview */
export const MOBILE_OVERVIEW = {
  zoomOut: 0.2,
  padding: {
    top: 28,
    bottom: 28,
    left: 16,
    right: 16,
  } satisfies PaddingOptions,
} as const

export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'
export const MAP_MAX_ZOOM = 5.5

export function isMobileViewport() {
  return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX}px)`).matches
}
