import {
  type GeoJSONSource,
  type Map as MapLibreMap,
} from 'maplibre-gl'
import { landColorForCountry, tonesFromBase } from '../utils/color'
import { cssVar } from '../utils/cssVar'
import { ensureCountryBacklight } from './countryBacklight'
import { raiseBoundaryLayers } from './raiseBoundaries'

type CountryFeature = {
  type: 'Feature'
  properties: { name?: string; iso?: string; landColor?: string }
  geometry: object
}

type CountryCollection = {
  type: 'FeatureCollection'
  features: CountryFeature[]
}

let detailUpgradeStarted = false
let litePrefetch: Promise<CountryCollection> | null = null

function withLandColors(raw: CountryCollection): CountryCollection {
  const tones = tonesFromBase(cssVar('--country-base') || '#e8dfd0')
  return {
    type: 'FeatureCollection',
    features: raw.features.map((feature) => {
      const iso = String(feature.properties?.iso || feature.properties?.name || '')
      return {
        ...feature,
        properties: {
          ...feature.properties,
          landColor: landColorForCountry(iso, tones),
        },
      }
    }),
  }
}

async function fetchCountries(path: string) {
  const response = await fetch(`${import.meta.env.BASE_URL}${path}`)
  return withLandColors((await response.json()) as CountryCollection)
}

/** Stil yüklenirken paralel çek — ilk boyamada ışıltı gecikmesin */
export function prefetchCountryLite() {
  if (!litePrefetch) {
    litePrefetch = fetchCountries('countries-lite.geojson').catch((error) => {
      litePrefetch = null
      throw error
    })
  }
  return litePrefetch
}

function addCountryLayers(map: MapLibreMap, data: CountryCollection) {
  map.addSource('countries', {
    type: 'geojson',
    data,
    // Uzakta otomatik sadeleştir — GPU / bellek dostu
    tolerance: 0.4,
  })

  const beforeId = map.getLayer('boundary_2_glow')
    ? 'boundary_2_glow'
    : map.getLayer('boundary_2')
      ? 'boundary_2'
      : map.getLayer('boundary_3_glow')
        ? 'boundary_3_glow'
        : map.getLayer('boundary_3')
          ? 'boundary_3'
          : undefined

  map.addLayer(
    {
      id: 'country-fills',
      type: 'fill',
      source: 'countries',
      paint: {
        'fill-color': ['get', 'landColor'],
        'fill-opacity': 1,
      },
    },
    beforeId,
  )

  ensureCountryBacklight(map)
  raiseBoundaryLayers(map)
}

/**
 * Detayı sadece yakınlaşınca yükle.
 * Idle'da yüklemek ışıltının 1–2 sn sonra "patlamasına" yol açıyordu.
 */
function scheduleDetailUpgrade(map: MapLibreMap) {
  if (detailUpgradeStarted) return
  detailUpgradeStarted = true

  const upgrade = () => {
    void fetchCountries('countries.geojson')
      .then((detail) => {
        if (!map.getSource('countries')) return
        const source = map.getSource('countries') as GeoJSONSource
        source.setData(detail)
      })
      .catch(() => {
        detailUpgradeStarted = false
      })
  }

  const onZoom = () => {
    if (map.getZoom() >= 3) {
      map.off('zoom', onZoom)
      upgrade()
    }
  }
  map.on('zoom', onZoom)
}

export async function ensureCountryFills(map: MapLibreMap) {
  if (map.getSource('countries')) {
    ensureCountryBacklight(map)
    raiseBoundaryLayers(map)
    return
  }

  // 1) Prefetch varsa onu kullan — fill + backlight aynı anda
  const lite = await prefetchCountryLite()
  addCountryLayers(map, lite)

  // 2) Daha ince kıyı — yalnızca zoom ≥ 3
  scheduleDetailUpgrade(map)
}
