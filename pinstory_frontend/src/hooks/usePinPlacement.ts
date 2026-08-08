import {
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { Marker, type Map as MapLibreMap, type MapMouseEvent } from 'maplibre-gl'
import type { ExecutionResult } from '@/api/types'
import type { CreateNeedlePayload, Needle, ToggleLikeResult, UpdateNeedlePayload } from '@/services/types'
import { needleToPinRecord } from '@/services/needle/mapNeedle'
import { PIN_PALETTE } from '../constants/palette'
import { isTooCloseToPin } from '../pins/collision'
import { isOnLand } from '../pins/land'
import {
  addPinMarker,
  clearOccupiedMarkers,
  highlightNearbyMarkers,
  syncMarkerAriaLabels,
  syncMarkerScales,
} from '../pins/markers'
import { applyPinScale, pinScaleForZoom } from '../pins/scale'
import { createThumbtackElement } from '../pins/thumbtack'
import { useLocale, useT } from '../i18n/LocaleProvider'
import type {
  PendingPin,
  PinColor,
  PinCursorState,
  PinRecord,
} from '../types/pin'

type UsePinPlacementOptions = {
  mapRef: RefObject<MapLibreMap | null>
  hungMapRef: RefObject<HTMLDivElement | null>
  isMapReady: boolean
  seedPins?: PinRecord[]
  seedLikedIds?: string[]
  createNeedle: (
    payload: CreateNeedlePayload,
  ) => Promise<ExecutionResult<Needle>>
  likeNeedle: (id: string) => Promise<ExecutionResult<ToggleLikeResult>>
  updateNeedle: (
    id: string,
    payload: UpdateNeedlePayload,
  ) => Promise<ExecutionResult<Needle>>
}

export function usePinPlacement({
  mapRef,
  hungMapRef,
  isMapReady,
  seedPins = [],
  seedLikedIds = [],
  createNeedle,
  likeNeedle,
  updateNeedle,
}: UsePinPlacementOptions) {
  const t = useT()
  const { locale } = useLocale()
  const openPinLabel = (name: string) => t('openPinMessage', { name })

  const cursorRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<Map<string, Marker>>(new Map())
  const pinsRef = useRef<PinRecord[]>([])
  const placingRef = useRef(false)
  const panAnchorRef = useRef<{ lng: number; lat: number } | null>(null)
  const pointerDownRef = useRef(false)
  const draftColorRef = useRef<PinColor>(PIN_PALETTE[0])
  const openPinRef = useRef<(pinId: string) => void>(() => {})
  const createNeedleRef = useRef(createNeedle)
  const likeNeedleRef = useRef(likeNeedle)
  const updateNeedleRef = useRef(updateNeedle)
  const seedAppliedRef = useRef(false)

  const [placing, setPlacing] = useState(false)
  const [pins, setPins] = useState<PinRecord[]>([])
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set())
  const [draftColor, setDraftColor] = useState<PinColor>(() => PIN_PALETTE[0])
  const [pending, setPending] = useState<PendingPin | null>(null)
  const [cursor, setCursor] = useState<PinCursorState | null>(null)
  const [activePinId, setActivePinId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    pinsRef.current = pins
  }, [pins])

  useEffect(() => {
    draftColorRef.current = draftColor
  }, [draftColor])

  createNeedleRef.current = createNeedle
  likeNeedleRef.current = likeNeedle
  updateNeedleRef.current = updateNeedle

  useEffect(() => {
    if (seedAppliedRef.current || seedPins.length === 0) return
    seedAppliedRef.current = true
    setPins(seedPins)
  }, [seedPins])

  useEffect(() => {
    setLikedIds(new Set(seedLikedIds))
  }, [seedLikedIds])

  useEffect(() => {
    syncMarkerAriaLabels(markersRef.current, openPinLabel)
  }, [locale])

  const openPin = (pinId: string) => {
    setPending(null)
    setActivePinId(pinId)
  }

  openPinRef.current = openPin

  const focusPin = (pinId: string) => {
    const map = mapRef.current
    const pin = pinsRef.current.find((item) => item.id === pinId)
    if (!pin) return false

    openPin(pinId)

    if (map) {
      const zoom = Math.min(map.getMaxZoom(), Math.max(map.getZoom(), 4))
      map.flyTo({
        center: [pin.lng, pin.lat],
        zoom,
        duration: 1200,
        essential: true,
      })
    }
    return true
  }

  const exploreRandom = () => {
    const list = pinsRef.current
    if (list.length === 0) return false

    setPlacing(false)
    setPending(null)

    const others = activePinId
      ? list.filter((pin) => pin.id !== activePinId)
      : list
    const pool = others.length > 0 ? others : list
    const pick = pool[Math.floor(Math.random() * pool.length)]
    return focusPin(pick.id)
  }

  const syncPinScales = () => {
    const map = mapRef.current
    if (!map) return
    syncMarkerScales(map, markersRef.current, cursorRef.current)
  }

  useEffect(() => {
    placingRef.current = placing
    const canvas = mapRef.current?.getCanvas()
    if (canvas) {
      canvas.style.cursor = placing ? 'none' : ''
    }
    if (!placing) {
      panAnchorRef.current = null
      pointerDownRef.current = false
      clearOccupiedMarkers(markersRef.current)
      setCursor(null)
    }
  }, [placing, mapRef])

  useEffect(() => {
    const host = cursorRef.current
    if (!host) return

    if (!placing || pending) {
      host.replaceChildren()
      return
    }

    const map = mapRef.current
    const el = createThumbtackElement(draftColor)
    el.classList.add('thumbtack--ghost')
    if (cursor?.blocked) el.classList.add('is-blocked')
    if (map) {
      applyPinScale(
        el,
        pinScaleForZoom(map.getZoom(), map.getMinZoom(), map.getMaxZoom()),
      )
    }
    host.replaceChildren(el)
  }, [placing, pending, draftColor, cursor?.blocked, mapRef])

  useEffect(() => {
    if (!isMapReady) return
    const map = mapRef.current
    if (!map) return

    for (const pin of pins) {
      if (markersRef.current.has(pin.id)) continue
      addPinMarker(
        map,
        markersRef.current,
        pin,
        false,
        (id) => openPinRef.current(id),
        openPinLabel(pin.name),
      )
    }
  }, [isMapReady, mapRef, pins, locale])

  useEffect(() => {
    if (!isMapReady) return
    const map = mapRef.current
    if (!map) return

    for (const pin of pinsRef.current) {
      if (markersRef.current.has(pin.id)) continue
      addPinMarker(
        map,
        markersRef.current,
        pin,
        false,
        (id) => openPinRef.current(id),
        openPinLabel(pin.name),
      )
    }

    const placeCursorAtLngLat = (lng: number, lat: number) => {
      const frame = hungMapRef.current?.getBoundingClientRect()
      if (!frame) return
      const point = map.project([lng, lat])
      const canvasRect = map.getCanvasContainer().getBoundingClientRect()
      const onLand = isOnLand(map, lng, lat)
      const occupied = isTooCloseToPin(map, lng, lat, pinsRef.current)
      const blocked = !onLand || occupied
      const reason = !onLand ? 'water' : occupied ? 'occupied' : undefined
      if (onLand) {
        highlightNearbyMarkers(map, markersRef.current, pinsRef.current, lng, lat)
      } else {
        clearOccupiedMarkers(markersRef.current)
      }
      setCursor({
        x: canvasRect.left - frame.left + point.x,
        y: canvasRect.top - frame.top + point.y,
        blocked,
        reason,
      })
    }

    const onMapClick = (event: MapMouseEvent) => {
      if (!placingRef.current) return
      if (event.originalEvent.defaultPrevented) return
      const { lng, lat } = event.lngLat
      if (!isOnLand(map, lng, lat)) return
      if (isTooCloseToPin(map, lng, lat, pinsRef.current)) return
      panAnchorRef.current = null
      pointerDownRef.current = false
      setActivePinId(null)
      setPending({ lng, lat })
    }

    const onMapMouseDown = (event: MapMouseEvent) => {
      if (!placingRef.current) return
      pointerDownRef.current = true
      panAnchorRef.current = {
        lng: event.lngLat.lng,
        lat: event.lngLat.lat,
      }
      placeCursorAtLngLat(event.lngLat.lng, event.lngLat.lat)
    }

    const onMapMouseMove = (event: MapMouseEvent) => {
      if (!placingRef.current) return
      if (panAnchorRef.current) {
        placeCursorAtLngLat(panAnchorRef.current.lng, panAnchorRef.current.lat)
        return
      }
      placeCursorAtLngLat(event.lngLat.lng, event.lngLat.lat)
    }

    const onMapMouseUp = (event: MapMouseEvent) => {
      pointerDownRef.current = false
      panAnchorRef.current = null
      if (!placingRef.current) return
      placeCursorAtLngLat(event.lngLat.lng, event.lngLat.lat)
    }

    const onMapMouseLeave = () => {
      if (panAnchorRef.current || pointerDownRef.current) return
      clearOccupiedMarkers(markersRef.current)
      setCursor(null)
    }

    const onMapMove = () => {
      if (!placingRef.current || !panAnchorRef.current) return
      placeCursorAtLngLat(panAnchorRef.current.lng, panAnchorRef.current.lat)
    }

    const onZoom = () => {
      syncMarkerScales(map, markersRef.current, cursorRef.current)
    }

    map.on('click', onMapClick)
    map.on('mousedown', onMapMouseDown)
    map.on('mouseup', onMapMouseUp)
    map.on('mousemove', onMapMouseMove)
    map.on('mouseout', onMapMouseLeave)
    map.on('move', onMapMove)
    map.on('zoom', onZoom)
    map.on('zoomend', onZoom)

    return () => {
      map.off('click', onMapClick)
      map.off('mousedown', onMapMouseDown)
      map.off('mouseup', onMapMouseUp)
      map.off('mousemove', onMapMouseMove)
      map.off('mouseout', onMapMouseLeave)
      map.off('move', onMapMove)
      map.off('zoom', onZoom)
      map.off('zoomend', onZoom)
      for (const marker of markersRef.current.values()) {
        marker.remove()
      }
      markersRef.current.clear()
    }
    // Event wiring only needs the map instance; handlers use refs for live state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMapReady])

  const togglePlacing = () => {
    setPending(null)
    setActivePinId(null)
    setSubmitError(null)
    setPlacing((value) => !value)
  }

  const selectColor = (color: PinColor) => {
    setDraftColor(color)
    draftColorRef.current = color
  }

  const cancelPending = () => {
    if (submitting) return
    setPending(null)
    setSubmitError(null)
  }

  const closeActivePin = () => {
    setActivePinId(null)
  }

  const submitPin = async (data: { name: string; message: string }) => {
    if (!pending || submitting) return

    const map = mapRef.current
    if (
      map &&
      (!isOnLand(map, pending.lng, pending.lat) ||
        isTooCloseToPin(map, pending.lng, pending.lat, pinsRef.current))
    ) {
      setPending(null)
      return
    }

    const color = draftColorRef.current
    const payload: CreateNeedlePayload = {
      latitude: pending.lat,
      longitude: pending.lng,
      color: color.id,
      name: data.name,
      message: data.message,
    }

    setSubmitting(true)
    setSubmitError(null)

    const result = await createNeedleRef.current(payload)

    if (!result.success || !result.data) {
      setSubmitError(result.error ?? t('pinSaveFailed'))
      setSubmitting(false)
      return
    }

    const pin = needleToPinRecord(result.data)
    const replacedId = result.data.replacedId

    if (replacedId) {
      const oldMarker = markersRef.current.get(replacedId)
      oldMarker?.remove()
      markersRef.current.delete(replacedId)
      setLikedIds((prev) => {
        if (!prev.has(replacedId)) return prev
        const next = new Set(prev)
        next.delete(replacedId)
        return next
      })
      setActivePinId((id) => (id === replacedId ? null : id))
    }

    if (map) {
      addPinMarker(
        map,
        markersRef.current,
        pin,
        true,
        (id) => openPinRef.current(id),
        openPinLabel(pin.name),
      )
    }
    setPins((list) =>
      replacedId
        ? [...list.filter((item) => item.id !== replacedId), pin]
        : [...list, pin],
    )
    setPending(null)
    setPlacing(false)
    setSubmitting(false)
  }

  const activePin = activePinId
    ? (pins.find((pin) => pin.id === activePinId) ?? null)
    : null

  const toggleLike = async (pinId: string) => {
    const result = await likeNeedleRef.current(pinId)
    if (!result.success || !result.data) return

    const { likes, liked } = result.data
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (liked) next.add(pinId)
      else next.delete(pinId)
      return next
    })
    setPins((list) =>
      list.map((pin) => (pin.id === pinId ? { ...pin, likes } : pin)),
    )
  }

  const updatePin = async (data: {
    name: string
    message: string
  }): Promise<boolean> => {
    if (!activePinId) return false

    const result = await updateNeedleRef.current(activePinId, {
      name: data.name,
      message: data.message,
    })

    if (!result.success || !result.data) return false

    const updated = needleToPinRecord(result.data)
    setPins((list) =>
      list.map((pin) => (pin.id === updated.id ? { ...pin, ...updated } : pin)),
    )
    return true
  }

  return {
    cursorRef,
    placing,
    pending,
    cursor,
    draftColor,
    pins,
    activePin,
    likedIds,
    submitting,
    submitError,
    syncPinScales,
    togglePlacing,
    selectColor,
    cancelPending,
    submitPin,
    closeActivePin,
    toggleLike,
    updatePin,
    exploreRandom,
  }
}
