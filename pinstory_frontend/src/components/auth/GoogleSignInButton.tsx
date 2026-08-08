import { Box } from '@mui/material'
import { useEffect, useRef } from 'react'
import { loadGoogleIdentityScript } from '@/auth/googleIdentity'
import { useLocale, useT } from '../../i18n/LocaleProvider'

type GoogleSignInButtonProps = {
  disabled?: boolean
  prompt?: string
  onCredential: (idToken: string) => void
}

export function GoogleSignInButton({
  disabled = false,
  prompt,
  onCredential,
}: GoogleSignInButtonProps) {
  const t = useT()
  const { locale } = useLocale()
  const containerRef = useRef<HTMLDivElement>(null)
  const onCredentialRef = useRef(onCredential)
  onCredentialRef.current = onCredential
  const resolvedPrompt = prompt ?? t('signInToSavePin')

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || disabled) return

    let cancelled = false

    const setup = async () => {
      try {
        await loadGoogleIdentityScript()
      } catch {
        return
      }

      if (cancelled || !containerRef.current || !window.google?.accounts?.id) {
        return
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) {
            onCredentialRef.current(response.credential)
          }
        },
        cancel_on_tap_outside: true,
      })

      containerRef.current.replaceChildren()
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'rectangular',
        text: 'signin_with',
        locale,
        width: 280,
      })
    }

    void setup()

    return () => {
      cancelled = true
    }
  }, [disabled, locale])

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return (
      <Box
        sx={{
          mt: 1.5,
          fontSize: '0.78rem',
          color: '#ff8a80',
          textAlign: 'center',
        }}
      >
        {t('missingGoogleClientId')}
      </Box>
    )
  }

  return (
    <Box
      sx={{
        mt: 1.75,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '1px',
          bgcolor: 'color-mix(in srgb, #3a5a8a 45%, transparent)',
        }}
      />
      <Box
        component="p"
        sx={{
          m: 0,
          fontSize: '0.78rem',
          color: 'color-mix(in srgb, #a8b8d0 85%, transparent)',
          textAlign: 'center',
        }}
      >
        {resolvedPrompt}
      </Box>
      <Box
        ref={containerRef}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          minHeight: 40,
          '& > div': { display: 'flex !important', justifyContent: 'center' },
        }}
      />
    </Box>
  )
}
