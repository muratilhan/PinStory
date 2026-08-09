import type { ExpressionSpecification, Map as MapLibreMap } from 'maplibre-gl'
import type { Locale } from '../i18n/types'
import { cssVar } from '../utils/cssVar'

const COUNTRY_LABEL_IDS = [
  'label_country_1',
  'label_country_2',
  'label_country_3',
] as const

/** OpenMapTiles dil alanı + tek satır fallback */
export function countryNameField(locale: Locale): ExpressionSpecification {
  if (locale === 'tr') {
    return [
      'coalesce',
      ['get', 'name:tr'],
      ['get', 'name'],
      ['get', 'name:latin'],
      ['get', 'name_en'],
    ]
  }

  return [
    'coalesce',
    ['get', 'name:en'],
    ['get', 'name_en'],
    ['get', 'name:latin'],
    ['get', 'name'],
  ]
}

function styleCountryLabel(
  map: MapLibreMap,
  id: string,
  color: string,
  locale: Locale,
) {
  if (!map.getLayer(id)) return

  map.setLayoutProperty(id, 'visibility', 'visible')
  map.setLayerZoomRange(id, 0, 24)
  map.setLayoutProperty(id, 'text-field', countryNameField(locale))
  // Stilde Bold; harita fontlarında Georgia yok — Regular daha ince
  map.setLayoutProperty(id, 'text-font', ['Noto Sans Regular'])
  map.setLayoutProperty(id, 'text-size', [
    'interpolate',
    ['linear'],
    ['zoom'],
    1,
    10,
    4,
    14,
  ])
  map.setPaintProperty(id, 'text-color', color)
  map.setPaintProperty(id, 'text-opacity', 0.92)
  map.setPaintProperty(id, 'text-halo-width', 0)
  map.setPaintProperty(id, 'text-halo-blur', 0)
  map.setPaintProperty(id, 'text-halo-color', 'rgba(0,0,0,0)')
}

/** Dil değişince sadece text-field güncelle */
export function setCountryLabelLocale(map: MapLibreMap, locale: Locale) {
  const field = countryNameField(locale)
  for (const id of COUNTRY_LABEL_IDS) {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'text-field', field)
    }
  }
}

/**
 * Sadece ülke isimleri; yazı rengi = --city-border.
 * İsimler seçilen dile göre (tr/en).
 */
export function applyPlaceLabels(map: MapLibreMap, locale: Locale) {
  const color = cssVar('--city-border') || '#000916'

  if (map.getLayer('major-city-labels')) {
    map.removeLayer('major-city-labels')
  }
  if (map.getSource('major-cities')) {
    map.removeSource('major-cities')
  }

  for (const layer of map.getStyle().layers ?? []) {
    if (layer.type === 'symbol') {
      map.setLayoutProperty(layer.id, 'visibility', 'none')
    }
  }

  for (const id of COUNTRY_LABEL_IDS) {
    styleCountryLabel(map, id, color, locale)
  }

  for (const id of COUNTRY_LABEL_IDS) {
    if (map.getLayer(id)) {
      map.moveLayer(id)
    }
  }
}
