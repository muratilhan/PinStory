export type Needle = {
  id: string
  latitude: number
  longitude: number
  color: string
  likes: number
  liked?: boolean
  message: string
  name: string
  city: string | null
  country: string | null
  userId: string
  createdAt: string
  updatedAt: string
  /** Yeni iğne eskiyi sildiyse true */
  replaced?: boolean
  replacedId?: string | null
}

export type ToggleLikeResult = Needle & {
  liked: boolean
}

export type User = {
  id: string
  name: string
  email: string
  needle: Needle | null
  createdAt?: string
}

export type GoogleLoginPayload = {
  idToken: string
}

export type GoogleLoginResponse = {
  accessToken: string
  user: User
}

export type UpdateProfilePayload = {
  name?: string
}

export type CreateNeedlePayload = {
  latitude: number
  longitude: number
  color: string
  message: string
  name: string
  city?: string
  country?: string
}

export type UpdateNeedlePayload = {
  latitude?: number
  longitude?: number
  color?: string
  message?: string
  name?: string
  city?: string | null
  country?: string | null
}

export type TranslateNeedleResult = {
  needleId: string
  targetLang: 'tr' | 'en'
  translatedText: string
  cached: boolean
  sameLanguage?: boolean
}
