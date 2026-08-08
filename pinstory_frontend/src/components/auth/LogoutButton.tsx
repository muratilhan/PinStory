import { Button } from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'

type LogoutButtonProps = {
  onLogout: () => void
}

export function LogoutButton({ onLogout }: LogoutButtonProps) {
  const t = useT()

  const handleClick = () => {
    try {
      window.google?.accounts?.id?.disableAutoSelect?.()
    } catch {
      // Google script yoksa yine de çıkış yapılır
    }
    onLogout()
  }

  return (
    <Button
      type="button"
      onClick={handleClick}
      sx={{
        minWidth: 0,
        px: 1.4,
        py: 0.7,
        fontSize: { xs: '0.72rem', sm: '0.78rem' },
        letterSpacing: '0.04em',
        textTransform: 'none',
        color: 'rgba(244, 241, 234, 0.9)',
        bgcolor: 'rgba(12, 16, 24, 0.45)',
        border: 'none',
        borderRadius: '8px',
        boxShadow: 'none',
        backdropFilter: 'blur(4px)',
        '&:hover': {
          bgcolor: 'rgba(18, 24, 36, 0.65)',
          color: '#fff',
          border: 'none',
          boxShadow: 'none',
        },
      }}
    >
      {t('logout')}
    </Button>
  )
}
