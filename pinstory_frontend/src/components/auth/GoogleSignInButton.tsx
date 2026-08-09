import { Box } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { loadGoogleIdentityScript } from '@/auth/googleIdentity'
import { useLocale, useT } from '../../i18n/LocaleProvider'

type GoogleSignInButtonProps = {
  disabled?: boolean
  prompt?: string
  onCredential: (idToken: string) => void
}

/** Dialog / form kartıyla aynı koyu zemin */
const CARD_SURFACE =
  'linear-gradient(165deg, #060e1c 0%, #030810 45%, #02050c 100%)'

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
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || disabled) return

    let cancelled = false
    setReady(false)

    // Google html[lang] ve locale seçeneğine bakıyor — önce senkronize et
    document.documentElement.lang = locale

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
        locale: locale === 'tr' ? 'tr' : 'en',
        width: 280,
      })

      if (!cancelled) setReady(true)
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

      {/* Görünen yüzey kartla aynı; tıklama üstteki Google iframe’e gider */}
      <Box
        sx={{
          position: 'relative',
          width: 280,
          height: 40,
          borderRadius: '8px',
          overflow: 'hidden',
          border: '1px solid color-mix(in srgb, #2a4060 50%, transparent)',
          background: CARD_SURFACE,
          boxShadow: 'inset 0 0 0 1px color-mix(in srgb, #121e30 40%, transparent)',
          opacity: ready ? 1 : 0,
          transition: 'opacity 120ms ease',
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.25,
            px: 1.5,
            pointerEvents: 'none',
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: '0.92rem',
            color: '#e8eef8',
            letterSpacing: '0.01em',
          }}
        >
          <Box
            component="span"
            sx={{
              width: 18,
              height: 18,
              flexShrink: 0,
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath fill='%23EA4335' d='M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'/%3E%3Cpath fill='%234285F4' d='M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'/%3E%3Cpath fill='%23FBBC05' d='M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'/%3E%3Cpath fill='%2334A853' d='M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z'/%3E%3C/svg%3E")`,
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
            }}
          />
          {t('loginPrompt')}
        </Box>

        <Box
          ref={containerRef}
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: 0.02,
            zIndex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            '& > div': {
              width: '100% !important',
              height: '100% !important',
              display: 'flex !important',
              justifyContent: 'center',
              alignItems: 'center',
            },
            '& iframe': {
              width: '280px !important',
              minWidth: '280px !important',
              height: '40px !important',
            },
          }}
        />
      </Box>
    </Box>
  )
}
