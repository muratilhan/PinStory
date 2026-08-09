import type { Map as MapLibreMap } from 'maplibre-gl'

/** Fill / backlight üstünde sınır katmanlarını tut */
export function raiseBoundaryLayers(map: MapLibreMap) {
  for (const id of [
    'boundary_3_glow',
    'boundary_3',
    'boundary_2_glow',
    'boundary_2',
    'boundary_disputed',
  ]) {
    if (map.getLayer(id)) {
      map.moveLayer(id)
    }
  }
}
