import type { PinColor } from '../types/pin'

export const PIN_PALETTE: PinColor[] = [
  { id: 'red', mid: '#e53935', light: '#ff8a80', deep: '#8e0000', shadow: '#4a0000' },
  { id: 'blue', mid: '#1e88e5', light: '#90caf9', deep: '#0d47a1', shadow: '#062a5e' },
  { id: 'amber', mid: '#f9a825', light: '#ffe082', deep: '#f57f17', shadow: '#8d4e00' },
  { id: 'green', mid: '#43a047', light: '#a5d6a7', deep: '#1b5e20', shadow: '#0d3b12' },
  { id: 'violet', mid: '#8e24aa', light: '#ce93d8', deep: '#4a148c', shadow: '#2a0a50' },
  { id: 'orange', mid: '#fb8c00', light: '#ffcc80', deep: '#e65100', shadow: '#8a3000' },
  { id: 'teal', mid: '#00897b', light: '#80cbc4', deep: '#004d40', shadow: '#00332b' },
  { id: 'rose', mid: '#d81b60', light: '#f48fb1', deep: '#880e4f', shadow: '#4a082c' },
  { id: 'silver', mid: '#e4e4e4', light: '#ffffff', deep: '#9e9e9e', shadow: '#616161' },
]

export function pinColorById(id: string): PinColor {
  return PIN_PALETTE.find((c) => c.id === id) ?? PIN_PALETTE[0]
}
