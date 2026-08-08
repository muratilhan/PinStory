import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import GTranslateIcon from '@mui/icons-material/GTranslate'
import {
  Box,
  Button,
  IconButton,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { pinColorById } from '../../constants/palette'
import { useLocale, useT } from '../../i18n/LocaleProvider'
import type { PinRecord } from '../../types/pin'

type PinMessageDialogProps = {
  pin: PinRecord
  liked: boolean
  canEdit?: boolean
  map: MapLibreMap
  container: HTMLElement
  onClose: () => void
  onToggleLike: () => void
  onTranslate: (
    targetLang: 'tr' | 'en',
  ) => Promise<{ text: string; sameLanguage: boolean } | null>
  onUpdate?: (data: {
    name: string
    message: string
  }) => Promise<boolean>
}

type Anchor = { left: number; top: number }

function computeAnchor(
  map: MapLibreMap,
  container: HTMLElement,
  pin: PinRecord,
  popover: HTMLElement | null,
): Anchor {
  const point = map.project([pin.lng, pin.lat])
  const canvasRect = map.getCanvasContainer().getBoundingClientRect()
  const frame = container.getBoundingClientRect()
  const x = canvasRect.left - frame.left + point.x
  const y = canvasRect.top - frame.top + point.y

  const gapX = 16
  const width = popover?.offsetWidth || 240
  const height = popover?.offsetHeight || 120
  const placeLeft = x + gapX + width > frame.width - 8
  let left = placeLeft ? x - gapX - width : x + gapX
  let top = y - height / 1.5

  left = Math.min(Math.max(8, left), Math.max(8, frame.width - width - 8))
  top = Math.min(Math.max(8, top), Math.max(8, frame.height - height - 8))

  return { left, top }
}

export function PinMessageDialog({
  pin,
  liked,
  canEdit = false,
  map,
  container,
  onClose,
  onToggleLike,
  onTranslate,
  onUpdate,
}: PinMessageDialogProps) {
  const t = useT()
  const { locale } = useLocale()
  const popoverRef = useRef<HTMLDivElement>(null)
  const [anchor, setAnchor] = useState<Anchor>({
    left: 0,
    top: 0,
  })
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(pin.name)
  const [message, setMessage] = useState(pin.message)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [translatedText, setTranslatedText] = useState<string | null>(null)
  const [showingTranslation, setShowingTranslation] = useState(false)
  const [translating, setTranslating] = useState(false)
  const [translateError, setTranslateError] = useState<string | null>(null)

  useEffect(() => {
    setName(pin.name)
    setMessage(pin.message)
    setEditing(false)
    setError(null)
    setTranslatedText(null)
    setShowingTranslation(false)
    setTranslateError(null)
  }, [pin.id, pin.name, pin.message])

  const syncPosition = () => {
    setAnchor(computeAnchor(map, container, pin, popoverRef.current))
  }

  useLayoutEffect(() => {
    syncPosition()
  }, [pin.id, pin.lng, pin.lat, map, container, editing, showingTranslation, translatedText])

  const handleTranslateToggle = async () => {
    if (showingTranslation) {
      setShowingTranslation(false)
      return
    }

    if (translatedText) {
      setShowingTranslation(true)
      return
    }

    setTranslating(true)
    setTranslateError(null)
    const result = await onTranslate(locale)
    setTranslating(false)

    if (!result) {
      setTranslateError(t('translateFailed'))
      return
    }

    // Aynı dil olsa bile başarılı say: metni göster, buton "Orijinali göster" olur
    setTranslatedText(result.text)
    setShowingTranslation(true)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (editing) {
          setEditing(false)
          setName(pin.name)
          setMessage(pin.message)
          setError(null)
          return
        }
        onClose()
      }
    }
    const onMove = () => syncPosition()

    window.addEventListener('keydown', onKey)
    map.on('move', onMove)
    map.on('zoom', onMove)
    map.on('resize', onMove)
    window.addEventListener('resize', onMove)

    return () => {
      window.removeEventListener('keydown', onKey)
      map.off('move', onMove)
      map.off('zoom', onMove)
      map.off('resize', onMove)
      window.removeEventListener('resize', onMove)
    }
  }, [map, pin, container, onClose, editing])

  const color = pinColorById(pin.color)
  const textColor = 'color-mix(in srgb, #fffaf2 82%, transparent)'
  const cardFont =  
    'Garamond, "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif'
  const trimmedName = name.trim()
  const trimmedMessage = message.trim()
  const canSave =
    trimmedName.length > 0 &&
    trimmedMessage.length > 0 &&
    (trimmedName !== pin.name || trimmedMessage !== pin.message) &&
    !saving

  const handleSave = async (event: FormEvent) => {
    event.preventDefault()
    if (!canSave || !onUpdate) return

    setSaving(true)
    setError(null)
    const ok = await onUpdate({
      name: trimmedName,
      message: trimmedMessage,
    })
    setSaving(false)

    if (!ok) {
      setError(t('saveFailed'))
      return
    }
    setEditing(false)
  }

  const fieldSx = {
    mb: 1,
    '& .MuiOutlinedInput-root': {
      bgcolor: 'color-mix(in srgb, #020814 55%, transparent)',
      color: '#fffaf2',
      fontFamily: cardFont,
      fontWeight: 400,
      fontSize: '0.95rem',
      '& fieldset': {
        borderColor: `color-mix(in srgb, ${color.light} 28%, transparent)`,
      },
      '&:hover fieldset': {
        borderColor: `color-mix(in srgb, ${color.light} 45%, transparent)`,
      },
      '&.Mui-focused fieldset': {
        borderColor: `color-mix(in srgb, ${color.light} 65%, transparent)`,
      },
    },
    '& .MuiInputLabel-root': {
      color: 'color-mix(in srgb, #fffaf2 55%, transparent)',
      fontSize: '0.75rem',
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: `color-mix(in srgb, ${color.light} 80%, #fff)`,
    },
  }

  return createPortal(
    <Box
      role="presentation"
      onClick={onClose}
      sx={{ position: 'absolute', inset: 0, zIndex: 20, bgcolor: 'transparent' }}
    >
      <Paper
        ref={popoverRef}
        role="dialog"
        aria-modal
        aria-labelledby="pin-message-title"
        elevation={0}
        onClick={(event) => event.stopPropagation()}
        sx={{
          position: 'absolute',
          left: anchor.left,
          top: anchor.top,
          width: 'min(240px, calc(100vw - 2rem))',
          p: '0.5rem 0.75rem',
          borderRadius: '8px',
          color: '#fffaf2',
          fontFamily: cardFont,
          overflow: 'visible',
          background: `linear-gradient(165deg, color-mix(in srgb, ${color.deep} 26%, #000 74%) 0%, color-mix(in srgb, ${color.deep} 16%, #000 84%) 55%, color-mix(in srgb, ${color.deep} 9%, #000 91%) 100%)`,
          boxShadow: `
            0 0 4px 1px color-mix(in srgb, ${color.mid} 10%, transparent),
            0 0 7px 1px color-mix(in srgb, ${color.mid} 4%, transparent),
            0 8px 16px rgba(0, 0, 0, 0.34),
            inset 0 1px 0 color-mix(in srgb, ${color.light} 6%, transparent)
          `,
          '&:hover .pin-edit-tab, &:focus-within .pin-edit-tab': {
            opacity: 1,
            transform: 'translateY(-50%) translateX(0)',
            pointerEvents: 'auto',
          },
        }}
      >
        {canEdit && !editing && (
          <IconButton
            type="button"
            className="pin-edit-tab"
            aria-label={t('edit')}
            onClick={() => setEditing(true)}
            sx={{
              position: 'absolute',
              top: '25%',
              left: '100%',
              ml: '-1px',
              zIndex: 2,
              opacity: 0,
              pointerEvents: 'none',
              transform: 'translateY(-50%) translateX(-4px)',
              transition: 'opacity 160ms ease, transform 160ms ease',
              width: 26,
              height: 30,
              p: 0,
              borderRadius: '0 7px 7px 0',
              color: '#fffaf2',
              bgcolor: `color-mix(in srgb, ${color.deep} 55%, #000 45%)`,
              boxShadow: `
                2px 0 8px rgba(0, 0, 0, 0.28),
                inset 0 1px 0 color-mix(in srgb, ${color.light} 18%, transparent)
              `,
              '&:hover': {
                bgcolor: `color-mix(in srgb, ${color.mid} 40%, #000 60%)`,
                color: '#fff',
              },
            }}
          >
            <EditOutlinedIcon sx={{ fontSize: '0.85rem' }} />
          </IconButton>
        )}

        {editing ? (
          <Box component="form" onSubmit={(event) => void handleSave(event)}>
            <TextField
              label={t('name')}
              value={name}
              onChange={(event) => setName(event.target.value)}
              fullWidth
              required
              autoFocus
              disabled={saving}
              slotProps={{ htmlInput: { maxLength: 15 } }}
              sx={fieldSx}
            />
            <TextField
              label={t('message')}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              fullWidth
              required
              multiline
              minRows={3}
              disabled={saving}
              slotProps={{ htmlInput: { maxLength: 280 } }}
              sx={{ ...fieldSx, mb: error ? 1 : 0 }}
            />
            {error && (
              <Typography sx={{ m: 0, mb: 1, fontSize: '0.78rem', color: '#ff8a80' }}>
                {error}
              </Typography>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, mt: 0.5 }}>
              <Button
                type="button"
                size="medium"
                disabled={saving}
                onClick={() => {
                  setEditing(false)
                  setName(pin.name)
                  setMessage(pin.message)
                  setError(null)
                }}
                sx={{
                  color: 'color-mix(in srgb, #fffaf2 70%, transparent)',
                  textTransform: 'none',
                  minWidth: 0,
                  minHeight: 0,
                  py: 0,
                }}
              >
                {t('cancel')}
              </Button>
              <Button
                type="submit"
                size="medium"
                disabled={!canSave}
                sx={{
                  textTransform: 'none',
                  minWidth: 0,
                  minHeight: 0,
                  px: 1.2,
                  py: 0,
                  color: '#fffaf2',
                  bgcolor: `color-mix(in srgb, ${color.mid} 35%, #000 65%)`,
                  '&:hover': {
                    bgcolor: `color-mix(in srgb, ${color.mid} 48%, #000 52%)`,
                  },
                  '&.Mui-disabled': {
                    color: 'color-mix(in srgb, #fffaf2 40%, transparent)',
                    opacity: 0.5,
                  },
                }}
              >
                {saving ? t('saving') : t('save')}
              </Button>
            </Box>
          </Box>
        ) : (
          <>
            <Typography
              sx={{
                m: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontFamily: cardFont,
                fontWeight: 400,
                fontSize: '1rem',
                lineHeight: 1.55,
                letterSpacing: '0.02em',
                color: textColor,
              }}
            >
              {showingTranslation && translatedText
                ? translatedText
                : pin.message}
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 1,
                mt: 0.4,
              }}
            >
              {translateError && (
                <Typography
                  sx={{
                    m: 0,
                    mr: 'auto',
                    fontSize: '0.7rem',
                    color: '#ff8a80',
                  }}
                >
                  {translateError}
                </Typography>
              )}
              <Button
                type="button"
                size="small"
                disabled={translating}
                endIcon={
                  <GTranslateIcon sx={{ fontSize: '0.85rem !important' }} />
                }
                onClick={() => {
                  void handleTranslateToggle()
                }}
                sx={{
                  minWidth: 0,
                  py: 0,
                  minHeight: 0,
                  textTransform: 'none',
                  fontSize: '0.7rem',
                  fontWeight: 300,
                  letterSpacing: '0.02em',
                  color: 'color-mix(in srgb, #fffaf2 62%, transparent)',
                  '& .MuiButton-endIcon': {
                    ml: 0.3,
                  },
                  '&:hover': {
                    bgcolor: 'transparent',
                    color: '#fffaf2',
                  },
                }}
              >
                {translating
                  ? t('translating')
                  : showingTranslation
                    ? t('showOriginal')
                    : t('translate')}
              </Button>
            </Box>

            <Box
              aria-hidden
              sx={{
                my: '0.2rem',
                height: '1px',
                bgcolor: 'color-mix(in srgb, #fffaf2 18%, transparent)',
              }}
            />

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.2,
              }}
            >
              <Typography
                id="pin-message-title"
                component="h2"
                sx={{
                  mt: 0.5,
                  minWidth: 0,
                  fontFamily: cardFont,
                  fontWeight: 400,
                  fontSize: '0.88rem',
                  lineHeight: 1.45,
                  letterSpacing: '0.03em',
                  color: textColor,
                }}
              >
                -{pin.name}
              </Typography>

              <IconButton
                type="button"
                aria-label={t('like')}
                aria-pressed={liked}
                onClick={onToggleLike}
                sx={{
                  gap: 0.5,
                  p: '0.15rem 0.2rem',
                  borderRadius: 1,
                  color: liked
                    ? `color-mix(in srgb, ${color.light} 75%, #fff 25%)`
                    : 'color-mix(in srgb, #fffaf2 70%, transparent)',
                  fontSize: '1rem',
                  '&:hover': {
                    color: '#fffaf2',
                    bgcolor: 'transparent',
                    transform: 'scale(1.06)',
                  },
                }}
              >
                {liked ? (
                  <FavoriteIcon fontSize="inherit" aria-hidden />
                ) : (
                  <FavoriteBorderIcon fontSize="inherit" aria-hidden />
                )}
                <Box
                  component="span"
                  sx={{
                    minWidth: '0.7em',
                    fontSize: '0.85rem',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {pin.likes}
                </Box>
              </IconButton>
            </Box>
          </>
        )}
      </Paper>
    </Box>,
    container,
  )
}
