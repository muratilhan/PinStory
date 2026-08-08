import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'
import { GoogleSignInButton } from './GoogleSignInButton'

type LoginDialogProps = {
  loading?: boolean
  error?: string | null
  onCancel: () => void
  onGoogleCredential: (idToken: string) => void | Promise<void>
}

export function LoginDialog({
  loading = false,
  error = null,
  onCancel,
  onGoogleCredential,
}: LoginDialogProps) {
  const t = useT()

  return (
    <Dialog
      open
      onClose={loading ? undefined : onCancel}
      slotProps={{
        backdrop: {
          sx: {
            bgcolor: 'rgba(2, 6, 14, 0.55)',
            backdropFilter: 'blur(3px)',
          },
        },
        paper: {
          sx: {
            width: 'min(90vw, 340px)',
            m: 2,
            background:
              'linear-gradient(165deg, #060e1c 0%, #030810 45%, #02050c 100%)',
            color: '#e8eef8',
            border: '1px solid color-mix(in srgb, #2a4060 50%, transparent)',
            borderRadius: '10px',
            boxShadow:
              '0 0 0 1px color-mix(in srgb, #121e30 55%, transparent), 0 0 24px color-mix(in srgb, #0e2240 30%, transparent), 0 18px 40px rgba(0, 0, 0, 0.55)',
            fontFamily: 'Georgia, "Times New Roman", serif',
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 0.5,
          color: '#f0f4fa',
          fontSize: '1.25rem',
          fontWeight: 600,
        }}
      >
        {t('loginTitle')}
      </DialogTitle>
      <DialogContent sx={{ pt: '0.75rem !important' }}>
        <Typography
          sx={{
            mb: error ? 1.5 : 0,
            fontSize: '0.95rem',
            lineHeight: 1.45,
            color: 'color-mix(in srgb, #a8b8d0 85%, transparent)',
          }}
        >
          {t('loginDescription')}
        </Typography>

        {error && (
          <Typography
            sx={{
              m: 0,
              fontSize: '0.82rem',
              lineHeight: 1.4,
              color: '#ff8a80',
            }}
          >
            {error}
          </Typography>
        )}

        <GoogleSignInButton
          disabled={loading}
          prompt={t('loginPrompt')}
          onCredential={(idToken) => {
            void onGoogleCredential(idToken)
          }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          type="button"
          onClick={onCancel}
          disabled={loading}
          sx={{
            color: '#9aacc4',
            '&:hover': {
              bgcolor: 'color-mix(in srgb, #1a3048 70%, transparent)',
              color: '#e8eef8',
            },
          }}
        >
          {t('cancel')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
