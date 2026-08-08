import type { Map as MapLibreMap } from 'maplibre-gl'
import {
  MAP_BOUNDS,
  MOBILE_OVERVIEW,
  OVERVIEW_CENTER,
  OVERVIEW_FIT_BOUNDS,
  OVERVIEW_PADDING,
  OVERVIEW_ZOOM_OUT,
  isMobileViewport,
} from '../constants/map'

export type OverviewCenter = { lng: number; lat: number }

export function createOverviewController(map: MapLibreMap) {
  let overviewCenter: OverviewCenter = { lng: OVERVIEW_CENTER.lng, lat: 14 }

  const applyOverviewLimits = () => {
    const mobile = isMobileViewport()
    map.setMaxBounds(null)
    map.resize()

    map.fitBounds(OVERVIEW_FIT_BOUNDS, {
      animate: false,
      padding: mobile ? MOBILE_OVERVIEW.padding : OVERVIEW_PADDING,
    })

    const fittedLat = map.getCenter().lat
    const fittedZoom = map.getZoom()
    const zoomOut = mobile ? MOBILE_OVERVIEW.zoomOut : OVERVIEW_ZOOM_OUT
    const minZoom = fittedZoom - zoomOut

    map.jumpTo({
      center: [OVERVIEW_CENTER.lng, fittedLat],
      zoom: minZoom,
    })

    overviewCenter = {
      lng: map.getCenter().lng,
      lat: map.getCenter().lat,
    }
    map.setMinZoom(minZoom)

    // Güney kutbuna kadar kaydırılabilsin (masaüstü kilit yok)
    map.setMaxBounds(MAP_BOUNDS)
    map.dragPan.enable()
    map.keyboard.enable()

    return minZoom
  }

  const lockOverviewPan = () => {
    // Overview'da da pan açık — güney/kuzey kaydırma serbest
    map.dragPan.enable()
    map.keyboard.enable()
  }

  const syncViewport = () => {
    map.resize()
    map.setMaxBounds(null)
    const minZoom = applyOverviewLimits()
    map.jumpTo({ center: overviewCenter, zoom: minZoom })
    lockOverviewPan()
  }

  const handleResize = (onAfter?: () => void) => {
    const mobile = isMobileViewport()
    const prevCenter = map.getCenter()
    const prevZoom = map.getZoom()
    const wasOverview = prevZoom <= map.getMinZoom() + 0.02

    map.resize()
    map.setMaxBounds(null)
    const minZoom = applyOverviewLimits()

    if (mobile) {
      map.jumpTo({
        center: [prevCenter.lng, prevCenter.lat],
        zoom: Math.max(prevZoom, minZoom),
      })
    } else if (wasOverview) {
      map.jumpTo({ center: overviewCenter, zoom: minZoom })
    } else {
      map.jumpTo({
        center: [prevCenter.lng, prevCenter.lat],
        zoom: Math.max(prevZoom, minZoom),
      })
    }
    lockOverviewPan()
    onAfter?.()
  }

  return {
    applyOverviewLimits,
    lockOverviewPan,
    syncViewport,
    handleResize,
    getOverviewCenter: () => overviewCenter,
  }
}
