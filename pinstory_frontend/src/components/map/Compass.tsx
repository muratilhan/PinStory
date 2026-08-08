import { Box } from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'

/** Sabit dekoratif pusula — harita döndürülmediği için N her zaman yukarı */
export function Compass() {
  const t = useT()
  const backlight = 'var(--continent-backlight)'

  return (
    <Box
      aria-label={t('compassNorth')}
      role="img"
      sx={{
        position: 'absolute',
        left: { xs: '0.75rem', sm: 'max(1rem, 2.5vw)' },
        bottom: { xs: '0.75rem', sm: 'max(1rem, 2.5vw)' },
        zIndex: 5,
        width: { xs: '6.75rem', sm: '8.5rem' },
        height: { xs: '6.75rem', sm: '8.5rem' },
        pointerEvents: 'none',
        userSelect: 'none',
        '& svg': {
          width: '100%',
          height: '100%',
          display: 'block',
          filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.45))',
        },
      }}
    >
      <svg viewBox="0 0 100 100" aria-hidden>
        <polygon
          points="50,8 54,50 50,46 46,50"
          fill={`color-mix(in srgb, ${backlight} 70%, #fff 30%)`}
        />
        <polygon
          points="50,92 54,50 50,54 46,50"
          fill={`color-mix(in srgb, ${backlight} 45%, #1a1408 55%)`}
          opacity={0.9}
        />
        <polygon
          points="92,50 50,54 54,50 50,46"
          fill={`color-mix(in srgb, ${backlight} 45%, #1a1408 55%)`}
          opacity={0.9}
        />
        <polygon
          points="8,50 50,54 46,50 50,46"
          fill={`color-mix(in srgb, ${backlight} 45%, #1a1408 55%)`}
          opacity={0.9}
        />
        {[45, 135, 225, 315].map((deg) => (
          <polygon
            key={deg}
            points="50,22 52.2,50 50,48 47.8,50"
            transform={`rotate(${deg} 50 50)`}
            fill={`color-mix(in srgb, ${backlight} 35%, #0a0804 65%)`}
            opacity={0.7}
          />
        ))}
        <circle
          cx="50"
          cy="50"
          r="4.5"
          fill={`color-mix(in srgb, ${backlight} 55%, #2a1e0a 45%)`}
          stroke={`color-mix(in srgb, ${backlight} 80%, #fff 20%)`}
          strokeWidth="0.8"
        />
        <circle cx="50" cy="50" r="1.6" fill="#f4e4b0" />
      </svg>
    </Box>
  )
}
