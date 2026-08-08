import { Marker, type Map as MapLibreMap } from 'maplibre-gl'
import { pinColorById } from '../constants/palette'
import type { PinRecord } from '../types/pin'
import { applyPinScale, pinGapPx, pinScaleForZoom } from './scale'
import { createThumbtackElement } from './thumbtack'

export function addPinMarker(
  map: MapLibreMap,
  markers: Map<string, Marker>,
  pin: PinRecord,
  animate: boolean,
  onOpen?: (pinId: string) => void,
  openMessageLabel?: string,
) {
  if (markers.has(pin.id)) return

  const el = createThumbtackElement(pinColorById(pin.color))
  el.classList.add('thumbtack--placed')
  el.title = pin.name
  el.setAttribute('role', 'button')
  el.setAttribute(
    'aria-label',
    openMessageLabel ?? `${pin.name} — open message`,
  )
  el.dataset.pinName = pin.name
  el.tabIndex = 0
  if (animate) el.classList.add('is-dropping')
  applyPinScale(
    el,
    pinScaleForZoom(map.getZoom(), map.getMinZoom(), map.getMaxZoom()),
  )

  const open = (event: Event) => {
    event.stopPropagation()
    event.preventDefault()
    onOpen?.(pin.id)
  }
  // capture: MapLibre harita click'inden önce yakala
  el.addEventListener('click', open, true)
  el.addEventListener('mousedown', (event) => {
    event.stopPropagation()
  }, true)
  el.addEventListener('mouseup', (event) => {
    event.stopPropagation()
  }, true)
  el.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') open(event)
  })

  const marker = new Marker({
    element: el,
    anchor: 'center',
    offset: [0, 0],
    pitchAlignment: 'viewport',
    rotationAlignment: 'viewport',
  })
    .setLngLat([pin.lng, pin.lat])
    .addTo(map)

  if (animate) {
    el.addEventListener(
      'animationend',
      () => el.classList.remove('is-dropping'),
      { once: true },
    )
  }

  markers.set(pin.id, marker)
}

export function syncMarkerAriaLabels(
  markers: Map<string, Marker>,
  formatLabel: (name: string) => string,
) {
  for (const marker of markers.values()) {
    const el = marker.getElement()
    const name = el.dataset.pinName ?? el.title ?? ''
    el.setAttribute('aria-label', formatLabel(name))
  }
}

export function syncMarkerScales(
  map: MapLibreMap,
  markers: Map<string, Marker>,
  ghostHost?: HTMLElement | null,
) {
  const scale = pinScaleForZoom(
    map.getZoom(),
    map.getMinZoom(),
    map.getMaxZoom(),
  )
  for (const marker of markers.values()) {
    applyPinScale(marker.getElement(), scale)
  }
  const ghost = ghostHost?.querySelector('.thumbtack') as HTMLElement | undefined
  if (ghost) applyPinScale(ghost, scale)
}

export function clearOccupiedMarkers(markers: Map<string, Marker>) {
  for (const marker of markers.values()) {
    marker.getElement().classList.remove('is-occupied')
  }
}

export function highlightNearbyMarkers(
  map: MapLibreMap,
  markers: Map<string, Marker>,
  pins: PinRecord[],
  lng: number,
  lat: number,
) {
  const gap = pinGapPx(map)
  const point = map.project([lng, lat])
  for (const [id, marker] of markers.entries()) {
    const pin = pins.find((p) => p.id === id)
    if (!pin) continue
    const other = map.project([pin.lng, pin.lat])
    const near = Math.hypot(point.x - other.x, point.y - other.y) < gap
    marker.getElement().classList.toggle('is-occupied', near)
  }
}
