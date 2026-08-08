import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material'
import { useT } from '../../i18n/LocaleProvider'
import { GoogleSignInButton } from '../auth/GoogleSignInButton'

type PinFormDialogProps = {
  isAuthenticated: boolean
  authUserName?: string | null
  hasExistingNeedle?: boolean
  submitting?: boolean
  authLoading?: boolean
  error?: string | null
  onCancel: () => void
  onSubmit: (data: { name: string; message: string }) => void | Promise<void>
  onGoogleCredential: (idToken: string) => void | Promise<void>
}

const fieldSx = {
  mb: 1.5,
  '& .MuiOutlinedInput-root': {
    bgcolor: 'color-mix(in srgb, #020814 78%, #0a1a30 22%)',
    color: '#e8eef8',
    fontFamily: 'Georgia, "Times New Roman", serif',
    '& fieldset': {
      borderColor: 'color-mix(in srgb, #3a5a8a 45%, transparent)',
    },
    '&:hover fieldset': {
      borderColor: 'color-mix(in srgb, #5a8ac8 55%, transparent)',
    },
    '&.Mui-focused fieldset': {
      borderColor: 'color-mix(in srgb, #5a8ac8 70%, #fff 10%)',
      boxShadow: '0 0 0 2px color-mix(in srgb, #2a5080 45%, transparent)',
    },
  },
  '& .MuiInputLabel-root': {
    color: 'color-mix(in srgb, #7a92b0 90%, transparent)',
    fontSize: '0.78rem',
    letterSpacing: '0.06em',
    textTransform: 'uppercase' as const,
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: 'color-mix(in srgb, #9ab4d0 90%, transparent)',
  },
}

export function PinFormDialog({
  isAuthenticated,
  authUserName: _authUserName = null,
  hasExistingNeedle = false,
  submitting = false,
  authLoading = false,
  error = null,
  onCancel,
  onSubmit,
  onGoogleCredential,
}: PinFormDialogProps) {
  const t = useT()
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  const trimmedName = name.trim()
  const trimmedMessage = message.trim()
  const busy = submitting || authLoading
  const canSubmit =
    isAuthenticated &&
    trimmedName.length > 0 &&
    trimmedMessage.length > 0 &&
    !busy

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    void onSubmit({ name: trimmedName, message: trimmedMessage })
  }

  return (
    <Dialog
      open
      onClose={busy ? undefined : onCancel}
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
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle
          sx={{
            pb: 0.5,
            color: '#f0f4fa',
            fontSize: '1.25rem',
            fontWeight: 600,
          }}
        >
          {t('leavePinTitle')}
        </DialogTitle>
        <DialogContent sx={{ pt: '0.75rem !important' }}>
          <Typography
            sx={{
              mb: 2,
              fontSize: '0.95rem',
              lineHeight: 1.45,
              color: 'color-mix(in srgb, #a8b8d0 85%, transparent)',
            }}
          >
            {t('leavePinDescription')}
          </Typography>

          {isAuthenticated && hasExistingNeedle && (
            <Typography
              sx={{
                mb: 2,
                px: 1.25,
                py: 1,
                fontSize: '0.82rem',
                lineHeight: 1.45,
                color: 'color-mix(in srgb, #f0d9a0 90%, transparent)',
                bgcolor: 'color-mix(in srgb, #3a2e14 55%, transparent)',
                border: '1px solid color-mix(in srgb, #c4a35a 35%, transparent)',
                borderRadius: '8px',
              }}
            >
              {t('existingNeedleWarning')}
            </Typography>
          )}
          <TextField
            label={t('name')}
            name="name"
            autoComplete="nickname"
            autoFocus
            required
            fullWidth
            disabled={busy}
            slotProps={{ htmlInput: { maxLength: 15 } }}
            value={name}
            onChange={(event) => setName(event.target.value)}
            sx={fieldSx}
          />

          <TextField
            label={t('message')}
            name="message"
            required
            fullWidth
            multiline
            minRows={4}
            disabled={busy}
            slotProps={{ htmlInput: { maxLength: 280 } }}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            sx={{ ...fieldSx, mb: error || !isAuthenticated ? 1.5 : 0 }}
          />

          {error && (
            <Typography
              sx={{
                m: 0,
                mb: !isAuthenticated ? 0 : 0,
                fontSize: '0.82rem',
                lineHeight: 1.4,
                color: '#ff8a80',
              }}
            >
              {error}
            </Typography>
          )}

          {!isAuthenticated && (
            <GoogleSignInButton
              disabled={busy}
              prompt={t('signInToSavePin')}
              onCredential={(idToken) => {
                void onGoogleCredential(idToken)
              }}
            />
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, gap: 0.5 }}>
          <Button
            type="button"
            onClick={onCancel}
            disabled={busy}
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
          <Button
            type="submit"
            disabled={!canSubmit}
            sx={{
              background: 'linear-gradient(180deg, #2a5080 0%, #1a3460 100%)',
              color: '#f0f4fa',
              border: '1px solid color-mix(in srgb, #5a8ac8 40%, transparent)',
              '&:hover': {
                background: 'linear-gradient(180deg, #356090 0%, #224070 100%)',
              },
              '&.Mui-disabled': {
                opacity: 0.4,
                color: '#f0f4fa',
              },
            }}
          >
            {authLoading
              ? t('signingIn')
              : submitting
                ? t('saving')
                : t('leave')}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
