import { Box } from '@mui/material'
import { Compass } from './components/map/Compass'
import { ExploreButton } from './components/map/ExploreButton'
import { HungMap } from './components/map/HungMap'
import { LoginButton } from './components/auth/LoginButton'
import { LoginDialog } from './components/auth/LoginDialog'
import { LogoutButton } from './components/auth/LogoutButton'
import { PinFormDialog } from './components/card/PinFormDialog'
import { PinHint } from './components/needle/PinHint'
import { PinMessageDialog } from './components/card/PinMessageDialog'
import { PinPurposeIntro } from './components/card/PinPurposeIntro'
import { PinTool } from './components/needle/PinTool'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { clearSession, getStoredUser, isLoggedIn } from './api/session'
import { useMap } from './hooks/useMap'
import { usePinPlacement } from './hooks/usePinPlacement'
import { useT } from './i18n/LocaleProvider'
import { useGoogleLoginService } from './services/auth/useGoogleLoginService'
import { needleToPinRecord } from './services/needle/mapNeedle'
import { useCreateNeedleService } from './services/needle/useCreateNeedleService'
import { useGetNeedlesService } from './services/needle/useGetNeedlesService'
import { useLikeNeedleService } from './services/needle/useLikeNeedleService'
import { useTranslateNeedleService } from './services/needle/useTranslateNeedleService'
import { useUpdateNeedleService } from './services/needle/useUpdateNeedleService'
import type { User } from './services/types'
import { useEffect, useRef, useState } from 'react'
import type { PinColor, PinRecord } from './types/pin'
import './styles/index.css'

const wallNoise =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")"

function App() {
  const t = useT()
  const hungMapRef = useRef<HTMLDivElement>(null)
  const syncPinScalesRef = useRef<() => void>(() => {})
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [seedPins, setSeedPins] = useState<PinRecord[]>([])
  const [seedLikedIds, setSeedLikedIds] = useState<string[]>([])
  const [authUser, setAuthUser] = useState<User | null>(() => getStoredUser())
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [loginOpen, setLoginOpen] = useState(false)

  const authenticated = isLoggedIn() && authUser !== null

  const { createNeedle } = useCreateNeedleService()
  const { getNeedles } = useGetNeedlesService()
  const { likeNeedle } = useLikeNeedleService()
  const { updateNeedle } = useUpdateNeedleService()
  const { translateNeedle } = useTranslateNeedleService()
  const { googleLogin } = useGoogleLoginService()

  const { mapContainerRef, mapRef, isReady } = useMap({
    onResize: () => syncPinScalesRef.current(),
  })

  const {
    cursorRef,
    placing,
    pending,
    cursor,
    draftColor,
    pins,
    activePin,
    likedIds,
    submitting,
    submitError,
    syncPinScales,
    togglePlacing,
    selectColor,
    cancelPending,
    submitPin,
    closeActivePin,
    toggleLike,
    updatePin,
    exploreRandom,
  } = usePinPlacement({
    mapRef,
    hungMapRef,
    isMapReady: isReady,
    seedPins,
    seedLikedIds,
    createNeedle,
    likeNeedle,
    updateNeedle,
  })

  syncPinScalesRef.current = syncPinScales

  const applyNeedles = (
    needles: Awaited<ReturnType<typeof getNeedles>>,
    options: { withLikes?: boolean } = {},
  ) => {
    if (!needles.success || !needles.data) return
    setSeedPins(needles.data.map(needleToPinRecord))
    if (options.withLikes) {
      setSeedLikedIds(
        needles.data.filter((needle) => needle.liked).map((needle) => needle.id),
      )
    }
  }

  useEffect(() => {
    let cancelled = false
    const withLikes = isLoggedIn()

    void getNeedles().then((result) => {
      if (cancelled) return
      applyNeedles(result, { withLikes })
    })

    return () => {
      cancelled = true
    }
    // Mount'ta bir kez yükle; getNeedles her render'da yeni referans.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!placing) setPaletteOpen(false)
  }, [placing])

  useEffect(() => {
    if (!pending) setAuthError(null)
  }, [pending])

  const handleToggleTool = () => {
    if (placing) {
      togglePlacing()
      setPaletteOpen(false)
      return
    }
    setPaletteOpen((open) => !open)
  }

  const handleSelectColor = (color: PinColor) => {
    selectColor(color)
    if (!placing) togglePlacing()
    setPaletteOpen(true)
  }

  const handleGoogleCredential = async (idToken: string) => {
    setAuthLoading(true)
    setAuthError(null)

    const result = await googleLogin({ idToken })

    if (!result.success || !result.data) {
      setAuthError(result.error ?? t('googleLoginFailed'))
      setAuthLoading(false)
      return
    }

    setAuthUser(result.data.user)
    setAuthLoading(false)
    setLoginOpen(false)

    void getNeedles().then((result) => applyNeedles(result, { withLikes: true }))
  }

  const handleLogout = () => {
    clearSession()
    setAuthUser(null)
    setAuthError(null)
    setAuthLoading(false)
    setLoginOpen(false)
    setSeedLikedIds([])
  }

  const openLogin = () => {
    setAuthError(null)
    setLoginOpen(true)
  }

  const handleToggleLike = (pinId: string) => {
    if (!authenticated) {
      openLogin()
      return
    }
    void toggleLike(pinId)
  }

  const handleTranslate = async (targetLang: 'tr' | 'en') => {
    if (!activePin) return null
    const result = await translateNeedle(activePin.id, targetLang)
    if (!result.success || !result.data) return null
    return {
      text: result.data.translatedText,
      sameLanguage: Boolean(result.data.sameLanguage),
    }
  }

  const formError = authError ?? submitError

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        bgcolor: 'var(--wall)',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          bgcolor: 'var(--wall)',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            opacity: 0.18,
            backgroundImage: wallNoise,
            backgroundSize: '180px 180px',
            mixBlendMode: 'soft-light',
            pointerEvents: 'none',
          },
        }}
      />

      <HungMap
        hungMapRef={hungMapRef}
        mapContainerRef={mapContainerRef}
        cursorRef={cursorRef}
        placing={placing}
        pending={pending !== null}
        cursor={cursor}
        isReady={isReady}
      />

      <Compass />

      {isReady && (
        <Box
          sx={{
            position: 'absolute',
            top: { xs: '0.4rem', sm: '0.55rem' },
            right: { xs: '0.35rem', sm: '0.5rem' },
            zIndex: 5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 0.75,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <LanguageSwitcher />
            {authenticated ? (
              <LogoutButton onLogout={handleLogout} />
            ) : (
              <LoginButton onClick={openLogin} />
            )}
          </Box>
          <ExploreButton
            disabled={pins.length === 0}
            onClick={() => {
              exploreRandom()
            }}
          />
        </Box>
      )}

      {isReady && (
        <Box
          sx={{
            position: 'absolute',
            bottom: { xs: '0.75rem', sm: 'max(1rem, 2.5vw)' },
            right: { xs: '0.55rem', sm: 'max(0.9rem, 2vw)' },
            zIndex: 5,
          }}
        >
          <PinTool
            placing={placing}
            paletteOpen={paletteOpen}
            selected={draftColor}
            onToggle={handleToggleTool}
            onSelect={handleSelectColor}
          />
        </Box>
      )}

      {(!isReady || (paletteOpen && !placing)) && <PinPurposeIntro />}

      {isReady && placing && !pending && (
        <PinHint blocked={Boolean(cursor?.blocked)} reason={cursor?.reason} />
      )}

      {isReady && pending && (
        <PinFormDialog
          isAuthenticated={authenticated}
          authUserName={authUser?.name ?? authUser?.email ?? null}
          hasExistingNeedle={
            Boolean(authUser?.id) &&
            pins.some((pin) => pin.userId === authUser?.id)
          }
          submitting={submitting}
          authLoading={authLoading}
          error={formError}
          onCancel={cancelPending}
          onSubmit={submitPin}
          onGoogleCredential={handleGoogleCredential}
        />
      )}

      {isReady && loginOpen && !pending && (
        <LoginDialog
          loading={authLoading}
          error={authError}
          onCancel={() => {
            setLoginOpen(false)
            setAuthError(null)
          }}
          onGoogleCredential={handleGoogleCredential}
        />
      )}

      {isReady && activePin && mapRef.current && hungMapRef.current && (
        <PinMessageDialog
          pin={activePin}
          liked={likedIds.has(activePin.id)}
          canEdit={
            authenticated &&
            Boolean(authUser?.id) &&
            activePin.userId === authUser?.id
          }
          map={mapRef.current}
          container={hungMapRef.current}
          onClose={closeActivePin}
          onToggleLike={() => {
            handleToggleLike(activePin.id)
          }}
          onTranslate={handleTranslate}
          onUpdate={updatePin}
        />
      )}
    </Box>
  )
}

export default App
