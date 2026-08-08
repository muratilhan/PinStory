import type { Ref } from 'react'
import { Box, Typography } from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'
import type { PinCursorState } from '../../types/pin'
import { PinCursor } from '../needle/PinCursor'

type HungMapProps = {
  hungMapRef: Ref<HTMLDivElement>
  mapContainerRef: Ref<HTMLDivElement>
  cursorRef: Ref<HTMLDivElement>
  placing: boolean
  pending: boolean
  cursor: PinCursorState | null
  isReady: boolean
}

export function HungMap({
  hungMapRef,
  mapContainerRef,
  cursorRef,
  placing,
  pending,
  cursor,
  isReady,
}: HungMapProps) {
  const t = useT()

  return (
    <Box
      ref={hungMapRef}
      sx={{
        position: 'relative',
        zIndex: 1,
        width: '100%',
        height: '100%',
        p: 0,
        bgcolor: 'transparent',
        boxShadow: 'none',
        ...(isReady && {
          animation: 'hang-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both',
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none',
          },
        }),
        ...(!isReady && {
          '& .map': { pointerEvents: 'none' },
        }),
      }}
    >
      {!isReady && (
        <Box
          role="status"
          aria-live="polite"
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 10,
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'var(--wall)',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.95rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color:
                'color-mix(in srgb, var(--continent-backlight) 72%, #fff 28%)',
              animation: 'loading-pulse 1.4s ease-in-out infinite',
              '@media (prefers-reduced-motion: reduce)': {
                animation: 'none',
              },
            }}
          >
            {t('mapLoading')}
          </Typography>
        </Box>
      )}
      <Box
        ref={mapContainerRef}
        className={`map${placing ? ' is-placing' : ''}`}
        aria-hidden={!isReady}
      />
      {placing && !pending && cursor && (
        <PinCursor cursorRef={cursorRef} cursor={cursor} />
      )}
    </Box>
  )
}
