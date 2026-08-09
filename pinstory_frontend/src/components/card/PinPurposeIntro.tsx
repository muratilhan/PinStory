import { Typography } from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'

export function PinPurposeIntro() {
  const t = useT()

  return (
    <Typography
      component="p"
      sx={{
        position: 'absolute',
        left: '50%',
        top: { xs: '24%', sm: '15%' },
        zIndex: 11,
        m: 0,
        px: { xs: 2.5, sm: 3 },
        py: { xs: 1.75, sm: 2.1 },
        maxWidth: 'none',
        width: { xs: '90%', sm: '50%' },
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: { xs: '1.05rem', sm: '1.2rem' },
        lineHeight: 1.55,
        whiteSpace: 'pre-line',
        letterSpacing: '0.01em',
        color: 'rgba(244, 241, 234, 0.94)',
        bgcolor: 'rgba(3, 8, 18, 0.78)',
        borderRadius: '12px',
        border: '1px solid color-mix(in srgb, #2a4060 30%, transparent)',
        backdropFilter: 'blur(6px)',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.38)',
        textShadow: '0 1px 12px rgba(0, 0, 0, 0.35)',
        pointerEvents: 'none',
        animation: 'pin-purpose-in 320ms ease both',
        '@keyframes pin-purpose-in': {
          from: {
            opacity: 0,
            transform: 'translate(-50%, calc(-50% + 10px))',
          },
          to: {
            opacity: 1,
            transform: 'translate(-50%, -50%)',
          },
        },
      }}
    >
      {t('purposeIntro')}
    </Typography>
  )
}
