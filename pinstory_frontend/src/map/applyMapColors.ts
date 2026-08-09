import {
  type FilterSpecification,
  type Map as MapLibreMap,
} from 'maplibre-gl'
import { cssVar } from '../utils/cssVar'

export function applyMapColors(map: MapLibreMap) {
  const WATER = cssVar('--water')
  const CITY_BORDER = cssVar('--city-border')
  const COUNTRY_BORDER = cssVar('--country-border')
  const BACKLIGHT = cssVar('--continent-backlight') || '#f2d58a'

  // Okyanus = water; karalar ülke katmanından geliyor
  if (map.getLayer('background')) {
    map.setPaintProperty('background', 'background-color', WATER)
  }

  if (map.getLayer('water')) {
    map.setLayoutProperty('water', 'visibility', 'visible')
    map.setPaintProperty('water', 'fill-color', WATER)
  }

  // Nehir / kanal çizgileri de yakınlaşınca detay gibi görünür
  if (map.getLayer('waterway')) {
    map.setLayoutProperty('waterway', 'visibility', 'none')
  }

  // Yol, demiryolu, bina, park vb. — yakın zoomda siyah çizgi olarak çıkmasın
  const hidePattern =
    /^(highway_|tunnel_|railway|road_|bridge_|path|aeroway|building|park|landuse_|landcover_|waterway)/i

  for (const layer of map.getStyle().layers ?? []) {
    if (layer.id === 'water' || layer.id === 'background') continue
    if (
      hidePattern.test(layer.id) ||
      layer.id === 'building' ||
      layer.id === 'park'
    ) {
      map.setLayoutProperty(layer.id, 'visibility', 'none')
    }
  }

  // Bilinen ek id'ler (stil sürümüne göre isim değişebilir)
  const hideIds = [
    'road_pier',
    'road_area_pier',
    'aeroway-area',
    'highway_path',
    'highway_minor',
    'highway_major_casing',
    'highway_major_inner',
    'highway_major_subtle',
    'highway_motorway_casing',
    'highway_motorway_inner',
    'highway_motorway_subtle',
    'highway_motorway_bridge_casing',
    'highway_motorway_bridge_inner',
    'tunnel_motorway_casing',
    'tunnel_motorway_inner',
    'railway',
    'railway_dashline',
    'railway_transit',
    'railway_transit_dashline',
    'railway_service',
    'railway_service_dashline',
  ]

  for (const id of hideIds) {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'visibility', 'none')
    }
  }

  if (map.getLayer('boundary_3')) {
    const cityFilter: FilterSpecification = [
      'all',
      ['>=', ['get', 'admin_level'], 3],
      ['<=', ['get', 'admin_level'], 8],
      ['!=', ['get', 'maritime'], 1],
      ['!=', ['get', 'disputed'], 1],
      ['!', ['has', 'claimed_by']],
    ]
    map.setFilter('boundary_3', cityFilter)
    // Uzakta da hafif görünsün
    map.setLayerZoomRange('boundary_3', 0, 24)

    const boundary3 = map.getLayer('boundary_3') as {
      source?: string
      'source-layer'?: string
    }

    if (!map.getLayer('boundary_3_glow') && boundary3.source) {
      map.addLayer(
        {
          id: 'boundary_3_glow',
          type: 'line',
          source: boundary3.source,
          ...(boundary3['source-layer']
            ? { 'source-layer': boundary3['source-layer'] }
            : {}),
          filter: cityFilter,
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': CITY_BORDER,
            'line-opacity': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0,
              0.12,
              2,
              0.22,
              4,
              0.4,
            ],
            'line-blur': 3,
            'line-width': [
              'interpolate',
              ['linear'],
              ['zoom'],
              0,
              1.2,
              2,
              1.6,
              5,
              3,
              8,
              4.5,
            ],
          },
        },
        'boundary_3',
      )
      map.setLayerZoomRange('boundary_3_glow', 0, 24)
    } else if (map.getLayer('boundary_3_glow')) {
      map.setLayerZoomRange('boundary_3_glow', 0, 24)
      map.setPaintProperty('boundary_3_glow', 'line-color', CITY_BORDER)
      map.setPaintProperty('boundary_3_glow', 'line-opacity', [
        'interpolate',
        ['linear'],
        ['zoom'],
        0,
        0.12,
        2,
        0.22,
        4,
        0.4,
      ])
      map.setPaintProperty('boundary_3_glow', 'line-blur', 3)
      map.setPaintProperty('boundary_3_glow', 'line-width', [
        'interpolate',
        ['linear'],
        ['zoom'],
        0,
        1.2,
        2,
        1.6,
        5,
        3,
        8,
        4.5,
      ])
    }

    map.setPaintProperty('boundary_3', 'line-color', CITY_BORDER)
    map.setPaintProperty('boundary_3', 'line-opacity', [
      'interpolate',
      ['linear'],
      ['zoom'],
      0,
      0.28,
      2,
      0.45,
      4,
      0.9,
    ])
    map.setPaintProperty('boundary_3', 'line-blur', 0.35)
    map.setPaintProperty('boundary_3', 'line-dasharray', [1, 0])
    map.setPaintProperty('boundary_3', 'line-width', [
      'interpolate',
      ['linear'],
      ['zoom'],
      0,
      0.35,
      2,
      0.5,
      5,
      1.1,
      8,
      1.6,
    ])
  }

  for (const id of [
    'country-backlight-outer',
    'country-backlight-mid',
    'country-backlight-core',
  ]) {
    if (map.getLayer(id)) {
      map.setPaintProperty(id, 'line-color', BACKLIGHT)
    }
  }

  if (map.getLayer('boundary_2')) {
    const boundary2 = map.getLayer('boundary_2') as {
      source?: string
      'source-layer'?: string
    }
    const filter = map.getFilter('boundary_2')

    if (!map.getLayer('boundary_2_glow') && boundary2.source) {
      map.addLayer(
        {
          id: 'boundary_2_glow',
          type: 'line',
          source: boundary2.source,
          ...(boundary2['source-layer']
            ? { 'source-layer': boundary2['source-layer'] }
            : {}),
          ...(filter ? { filter } : {}),
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': COUNTRY_BORDER,
            'line-opacity': 0.45,
            'line-blur': 3.5,
            'line-width': [
              'interpolate',
              ['linear'],
              ['zoom'],
              2,
              2.2,
              5,
              3.5,
              12,
              5.5,
            ],
          },
        },
        'boundary_2',
      )
    } else if (map.getLayer('boundary_2_glow')) {
      map.setPaintProperty('boundary_2_glow', 'line-color', COUNTRY_BORDER)
      map.setPaintProperty('boundary_2_glow', 'line-opacity', 0.45)
      map.setPaintProperty('boundary_2_glow', 'line-blur', 3.5)
      map.setPaintProperty('boundary_2_glow', 'line-width', [
        'interpolate',
        ['linear'],
        ['zoom'],
        2,
        2.2,
        5,
        3.5,
        12,
        5.5,
      ])
    }

    map.setPaintProperty('boundary_2', 'line-color', COUNTRY_BORDER)
    map.setPaintProperty('boundary_2', 'line-opacity', 0.95)
    map.setPaintProperty('boundary_2', 'line-blur', 0.4)
    map.setPaintProperty('boundary_2', 'line-width', [
      'interpolate',
      ['linear'],
      ['zoom'],
      2,
      0.7,
      5,
      1.15,
      12,
      2,
    ])
  }

  if (map.getLayer('boundary_disputed')) {
    map.setPaintProperty('boundary_disputed', 'line-color', COUNTRY_BORDER)
    map.setPaintProperty('boundary_disputed', 'line-opacity', 0.95)
    map.setPaintProperty('boundary_disputed', 'line-blur', 0.4)
    map.setPaintProperty('boundary_disputed', 'line-dasharray', [1, 0])
    map.setPaintProperty('boundary_disputed', 'line-width', [
      'interpolate',
      ['linear'],
      ['zoom'],
      2,
      0.7,
      5,
      1.15,
      12,
      2,
    ])
    map.setLayoutProperty('boundary_disputed', 'line-cap', 'round')
    map.setLayoutProperty('boundary_disputed', 'line-join', 'round')
  }
}
