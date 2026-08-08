import { useState, type MouseEvent } from 'react'
import { IconButton, Menu, MenuItem } from '@mui/material'
import { useLocale } from '../i18n/LocaleProvider'
import type { Locale } from '../i18n/types'
import GTranslateIcon from '@mui/icons-material/GTranslate';

const OPTIONS: { id: Locale; label: string }[] = [
  { id: 'tr', label: 'TR' },
  { id: 'en', label: 'EN' },
]

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const open = Boolean(anchorEl)

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleSelect = (next: Locale) => {
    setLocale(next)
    handleClose()
  }

  return (
    <>
      <IconButton
        type="button"
        aria-label={t('language')}
        aria-haspopup="menu"
        aria-expanded={open ? 'true' : undefined}
        aria-controls={open ? 'language-menu' : undefined}
        onClick={handleOpen}
        sx={{
          minWidth: 0,
          width: '33px',
          height: '33px',
          color: 'rgba(244, 241, 234, 0.9)',
          bgcolor: 'rgba(12, 16, 24, 0.45)',
          borderRadius: '8px',
          boxShadow: 'none',
          backdropFilter: 'blur(4px)',
          '&:hover': {
            bgcolor: 'rgba(18, 24, 36, 0.65)',
            color: '#fff',
          },
        }}
      >
        <GTranslateIcon sx={{ fontSize: { xs: '0.95rem', sm: '1rem' } }} />
      </IconButton>

      <Menu
        id="language-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              minWidth: 88,
              bgcolor: 'rgba(8, 14, 24, 0.94)',
              color: '#e8eef8',
              border: '1px solid color-mix(in srgb, #2a4060 45%, transparent)',
              borderRadius: '8px',
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(8px)',
            },
          },
        }}
      >
        {OPTIONS.map((option) => (
          <MenuItem
            key={option.id}
            selected={locale === option.id}
            onClick={() => handleSelect(option.id)}
            sx={{
              fontSize: '0.82rem',
              letterSpacing: '0.06em',
              justifyContent: 'center',
              '&.Mui-selected': {
                bgcolor: 'color-mix(in srgb, #2a5080 35%, transparent)',
              },
              '&.Mui-selected:hover': {
                bgcolor: 'color-mix(in srgb, #2a5080 48%, transparent)',
              },
              '&:hover': {
                bgcolor: 'color-mix(in srgb, #1a3048 70%, transparent)',
              },
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
