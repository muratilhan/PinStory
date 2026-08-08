/** İleride DB: id + lng + lat + color + name + message + likes */
export type PinRecord = {
  id: string
  userId?: string
  lng: number
  lat: number
  color: string
  name: string
  message: string
  likes: number
}

export type PinColor = {
  id: string
  mid: string
  light: string
  deep: string
  shadow: string
}

export type PinBlockReason = 'occupied' | 'water'

export type PinCursorState = {
  x: number
  y: number
  blocked: boolean
  reason?: PinBlockReason
}

export type PendingPin = {
  lng: number
  lat: number
}
