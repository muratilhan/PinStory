import type { Map as MapLibreMap } from 'maplibre-gl'
import type { PinRecord } from '../types/pin'
import { pinGapPx } from './scale'

export function isTooCloseToPin(
  map: MapLibreMap,
  lng: number,
  lat: number,
  pins: PinRecord[],
) {
  const gap = pinGapPx(map)
  const point = map.project([lng, lat])
  for (const pin of pins) {
    const other = map.project([pin.lng, pin.lat])
    if (Math.hypot(point.x - other.x, point.y - other.y) < gap) {
      return true
    }
  }
  return false
}
