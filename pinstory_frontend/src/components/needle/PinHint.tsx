import { Typography } from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'
import type { PinBlockReason } from '../../types/pin'

type PinHintProps = {
  blocked: boolean
  reason?: PinBlockReason
}

export function PinHint({ blocked, reason }: PinHintProps) {
  const t = useT()

  let message = t('clickMap')
  if (blocked) {
    message =
      reason === 'water' ? t('cannotPinWater') : t('cannotPinOccupied')
  }

  return (
    <Typography
      component="p"
      sx={{
        position: 'absolute',
        left: '50%',
        bottom: { xs: '1rem', sm: '1.35rem' },
        zIndex: 5,
        m: 0,
        px: 1.5,
        py: 0.7,
        maxWidth: '90vw',
        transform: 'translateX(-50%)',
        textAlign: 'center',
        fontSize: { xs: '0.78rem', sm: '0.85rem' },
        lineHeight: 1.35,
        letterSpacing: '0.02em',
        color: 'rgba(244, 241, 234, 0.92)',
        bgcolor: 'rgba(12, 16, 24, 0.55)',
        borderRadius: '999px',
        pointerEvents: 'none',
        backdropFilter: 'blur(4px)',
      }}
    >
      {message}
    </Typography>
  )
}
