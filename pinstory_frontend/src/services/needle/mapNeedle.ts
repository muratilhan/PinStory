import type { Needle } from '@/services/types'
import type { PinRecord } from '@/types/pin'

export function needleToPinRecord(needle: Needle): PinRecord {
  return {
    id: needle.id,
    userId: needle.userId,
    lng: needle.longitude,
    lat: needle.latitude,
    color: needle.color,
    name: needle.name,
    message: needle.message,
    likes: needle.likes,
  }
}
