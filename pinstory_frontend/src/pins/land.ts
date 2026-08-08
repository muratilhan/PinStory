import type { Map as MapLibreMap } from 'maplibre-gl'

const LAND_LAYER_ID = 'country-fills'

/** Ülke fill katmanında nokta varsa karadır; aksi halde deniz / boş alan */
export function isOnLand(map: MapLibreMap, lng: number, lat: number) {
  if (!map.getLayer(LAND_LAYER_ID)) return false
  const point = map.project([lng, lat])
  const features = map.queryRenderedFeatures(point, {
    layers: [LAND_LAYER_ID],
  })
  return features.length > 0
}
