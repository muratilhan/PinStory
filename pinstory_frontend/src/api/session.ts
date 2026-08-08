import type { User } from '@/services/types'

const ACCESS_TOKEN_KEY = 'pinstory_access_token'
const USER_KEY = 'pinstory_user'

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function setAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export function setStoredUser(user: User): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function isLoggedIn(): boolean {
  return Boolean(getAccessToken() && getStoredUser())
}

export function saveSession(accessToken: string, user: User): void {
  setAccessToken(accessToken)
  setStoredUser(user)
}

export function clearSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/** @deprecated use clearSession */
export function clearAccessToken(): void {
  clearSession()
}
