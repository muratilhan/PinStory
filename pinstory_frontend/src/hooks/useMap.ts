import { useEffect, useRef, useState } from 'react'
import {
  Map as MapLibreMap,
  setWorkerUrl,
} from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MAP_MAX_ZOOM, MAP_STYLE_URL, OVERVIEW_CENTER } from '../constants/map'
import { useLocale } from '../i18n/LocaleProvider'
import type { Locale } from '../i18n/types'
import { applyMapColors } from '../map/applyMapColors'
import {
  applyPlaceLabels,
  setCountryLabelLocale,
} from '../map/applyPlaceLabels'
import { ensureCountryFills, prefetchCountryLite } from '../map/countryFills'
import { createOverviewController } from '../map/overview'

setWorkerUrl(workerUrl)

type UseMapOptions = {
  onZoom?: () => void
  onResize?: () => void
}

export function useMap(options: UseMapOptions = {}) {
  const { locale } = useLocale()
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const optionsRef = useRef(options)
  const localeRef = useRef<Locale>(locale)
  const [isReady, setIsReady] = useState(false)

  optionsRef.current = options
  localeRef.current = locale

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    let cancelled = false

    // Harita stili gelirken ülke silüetini paralel çek (ışıltı ilk karede olsun)
    void prefetchCountryLite()

    // Overview’a yakın başla — zoom 10’dan dünya fit’ine atlamak boş tile yükletiyordu
    const map = new MapLibreMap({
      container: mapContainerRef.current,
      style: MAP_STYLE_URL,
      center: [OVERVIEW_CENTER.lng, 14],
      zoom: 1.35,
      fadeDuration: 0,
      renderWorldCopies: false,
      maxZoom: MAP_MAX_ZOOM,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      attributionControl: false,
    })

    // Mobilde pinch-zoom açık, döndürme kapalı
    map.touchZoomRotate.enable()
    map.touchZoomRotate.disableRotation()
    map.dragPan.enable()

    const overview = createOverviewController(map)

    const onZoom = () => {
      overview.lockOverviewPan()
      optionsRef.current.onZoom?.()
    }

    map.on('load', () => {
      void (async () => {
        try {
          applyMapColors(map)
          overview.syncViewport()

          await ensureCountryFills(map)
          if (cancelled) return
          overview.syncViewport()

          applyPlaceLabels(map, localeRef.current)

          await new Promise<void>((resolve) => {
            map.once('idle', () => resolve())
          })
          if (cancelled) return

          setIsReady(true)
          requestAnimationFrame(() => {
            if (!cancelled && mapRef.current) overview.syncViewport()
          })
        } catch (error) {
          console.error('Harita hazırlanamadı:', error)
          if (!cancelled) setIsReady(true)
        }
      })()
    })

    map.on('zoom', onZoom)
    map.on('zoomend', onZoom)
    map.on('moveend', overview.lockOverviewPan)

    const onResize = () => {
      overview.handleResize(() => optionsRef.current.onResize?.())
    }
    window.addEventListener('resize', onResize)

    mapRef.current = map

    return () => {
      cancelled = true
      window.removeEventListener('resize', onResize)
      map.remove()
      mapRef.current = null
      setIsReady(false)
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !isReady) return
    setCountryLabelLocale(map, locale)
  }, [locale, isReady])

  return { mapContainerRef, mapRef, isReady }
}
