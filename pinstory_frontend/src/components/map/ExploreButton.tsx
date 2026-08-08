import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import { Button } from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'

type ExploreButtonProps = {
  disabled?: boolean
  onClick: () => void
}

export function ExploreButton({ disabled = false, onClick }: ExploreButtonProps) {
  const t = useT()

  return (
    <Button
      type="button"
      disabled={disabled}
      onClick={onClick}
      endIcon={<TravelExploreIcon sx={{ fontSize: '1rem !important' }} />}
      sx={{
        minWidth: 0,
        px: 1.2,
        py: 0.55,
        fontSize: { xs: '0.72rem', sm: '0.78rem' },
        fontWeight: 400,
        letterSpacing: '0.04em',
        textTransform: 'none',
        color: 'rgba(244, 241, 234, 0.9)',
        bgcolor: 'rgba(12, 16, 24, 0.45)',
        border: 'none',
        borderRadius: '8px',
        boxShadow: 'none',
        backdropFilter: 'blur(4px)',
        '& .MuiButton-endIcon': {
          ml: 0.45,
        },
        '&:hover': {
          bgcolor: 'rgba(18, 24, 36, 0.65)',
          color: '#fff',
          border: 'none',
          boxShadow: 'none',
        },
        '&.Mui-disabled': {
          color: 'rgba(244, 241, 234, 0.35)',
          bgcolor: 'rgba(12, 16, 24, 0.3)',
        },
      }}
    >
      {t('explore')}
    </Button>
  )
}
