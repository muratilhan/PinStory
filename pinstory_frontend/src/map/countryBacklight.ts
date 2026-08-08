import type {
  DataDrivenPropertyValueSpecification,
  Map as MapLibreMap,
} from 'maplibre-gl'
import { cssVar } from '../utils/cssVar'

/**
 * Kıtaların arkasından duvara sızan sıcak ışık.
 * Geniş bulanık çizgiler fill'in ALTINDA; toprak silüeti üstte opak kalır.
 */
export function ensureCountryBacklight(map: MapLibreMap) {
  if (!map.getSource('countries')) return

  const light = cssVar('--continent-backlight') || '#f2d58a'

  const beforeId = map.getLayer('country-fills')
    ? 'country-fills'
    : map.getLayer('boundary_2_glow')
      ? 'boundary_2_glow'
      : map.getLayer('boundary_2')
        ? 'boundary_2'
        : map.getLayer('boundary_3_glow')
          ? 'boundary_3_glow'
          : map.getLayer('boundary_3')
            ? 'boundary_3'
            : undefined

  const layers: Array<{
    id: string
    opacity: number
    blur: number
    width: number[]
  }> = [
    {
      id: 'country-backlight-outer',
      opacity: 0.12,
      blur: 16,
      width: [0, 12, 3, 18, 6, 26],
    },
    {
      id: 'country-backlight-mid',
      opacity: 0.16,
      blur: 9,
      width: [0, 6, 3, 10, 6, 14],
    },
    {
      id: 'country-backlight-core',
      opacity: 0.2,
      blur: 3.5,
      width: [0, 2, 3, 3.5, 6, 5],
    },
  ]

  for (const layer of layers) {
    const lineWidth = [
      'interpolate',
      ['linear'],
      ['zoom'],
      ...layer.width,
    ] as DataDrivenPropertyValueSpecification<number>

    if (!map.getLayer(layer.id)) {
      map.addLayer(
        {
          id: layer.id,
          type: 'line',
          source: 'countries',
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': light,
            'line-opacity': layer.opacity,
            'line-blur': layer.blur,
            'line-width': lineWidth,
          },
        },
        beforeId,
      )
    } else {
      map.setPaintProperty(layer.id, 'line-color', light)
      map.setPaintProperty(layer.id, 'line-opacity', layer.opacity)
      map.setPaintProperty(layer.id, 'line-blur', layer.blur)
      map.setPaintProperty(layer.id, 'line-width', lineWidth)
    }
  }
}
