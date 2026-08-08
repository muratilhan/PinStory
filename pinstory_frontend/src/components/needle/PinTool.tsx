import { Box, IconButton } from '@mui/material'
import { PIN_PALETTE } from '../../constants/palette'
import { useT } from '../../i18n/LocaleProvider'
import type { PinColor } from '../../types/pin'
import { ThumbtackIcon } from './ThumbtackIcon'

/** Sağ alt tetikleyici: seçim yokken saydam beyaz görünüm */
export const IDLE_PIN_COLOR: PinColor = {
  id: 'idle',
  mid: 'rgba(255, 255, 255, 0.55)',
  light: 'rgba(255, 255, 255, 0.9)',
  deep: 'rgba(255, 255, 255, 0.28)',
  shadow: 'rgba(200, 200, 210, 0.35)',
}

type PinToolProps = {
  placing: boolean
  paletteOpen: boolean
  selected: PinColor
  onToggle: () => void
  onSelect: (color: PinColor) => void
}

export function PinTool({
  placing,
  paletteOpen,
  selected,
  onToggle,
  onSelect,
}: PinToolProps) {
  const t = useT()

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {paletteOpen && (
        <Box
          role="group"
          aria-label={t('pinColor')}
          sx={{
            position: 'absolute',
            bottom: '100%',
            mb: 0.6,
            display: 'flex',
            flexDirection: 'column-reverse',
            alignItems: 'center',
            gap: 1.1,
            py: 0.4,
            overflow: 'visible',
          }}
        >
          {PIN_PALETTE.map((color, index) => {
            const selectedSwatch = placing && selected.id === color.id
            return (
              <IconButton
                key={color.id}
                type="button"
                aria-label={color.id}
                aria-pressed={selectedSwatch}
                onClick={() => onSelect(color)}
                sx={{
                  width: { xs: 44, sm: 48 },
                  height: { xs: 44, sm: 48 },
                  p: 0,
                  borderRadius: '50%',
                  bgcolor: 'transparent',
                  opacity: selectedSwatch ? 1 : 0.88,
                  transform: selectedSwatch ? 'scale(1.12)' : 'scale(1)',
                  transition:
                    'transform 160ms ease, opacity 160ms ease, filter 160ms ease',
                  animation: 'pin-swatch-up 280ms ease both',
                  animationDelay: `${index * 32}ms`,
                  filter: selectedSwatch
                    ? 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.4))'
                    : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.28))',
                  '&:hover': {
                    bgcolor: 'transparent',
                    opacity: 1,
                    transform: 'scale(1.14)',
                  },
                  '@keyframes pin-swatch-up': {
                    from: {
                      opacity: 0,
                      transform: 'translateY(14px) scale(0.85)',
                    },
                    to: {
                      opacity: selectedSwatch ? 1 : 0.88,
                      transform: selectedSwatch ? 'scale(1.12)' : 'scale(1)',
                    },
                  },
                }}
              >
                <ThumbtackIcon color={color} size={40} />
              </IconButton>
            )
          })}
        </Box>
      )}

      <IconButton
        type="button"
        aria-label={placing ? t('cancelPlacing') : t('selectPinColor')}
        aria-expanded={paletteOpen}
        aria-pressed={placing}
        onClick={onToggle}
        sx={{
          width: { xs: 52, sm: 58 },
          height: { xs: 52, sm: 58 },
          p: 0,
          borderRadius: '50%',
          bgcolor: 'transparent',
          transition: 'transform 160ms ease, filter 160ms ease',
          filter: 'drop-shadow(0 2px 6px rgba(255, 255, 255, 0.35))',
          '&:hover': {
            bgcolor: 'transparent',
            transform: 'scale(1.08)',
          },
        }}
      >
        <ThumbtackIcon color={IDLE_PIN_COLOR} size={48} ghost />
      </IconButton>
    </Box>
  )
}
