import { useState } from 'react'
import { getAccessToken } from '@/api/session'
import type {
  ApiErrorResponse,
  ApiResult,
  ApiSuccessResponse,
  ExecuteOptions,
  ExecutionResult,
  HttpMethod,
} from '@/api/types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

function buildUrl(path: string): string {
  if (path.startsWith('http')) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${API_URL}${normalized}`
}

export function useApi<T>(): ApiResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<number | null>(null)

  const reset = () => {
    setData(null)
    setError(null)
    setLoading(false)
    setStatus(null)
  }

  const execute = async <TPayload = unknown>(
    path: string,
    method: HttpMethod,
    options: ExecuteOptions<TPayload> = {},
  ): Promise<ExecutionResult<T>> => {
    setLoading(true)
    setError(null)

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        ...options.headers,
      }

      if (options.payload !== undefined) {
        headers['Content-Type'] = 'application/json'
      }

      const token = getAccessToken()
      if (options.requiresAuth) {
        if (!token) {
          const result: ExecutionResult<T> = {
            success: false,
            data: null,
            error: 'Authentication required',
            status: 401,
          }
          setError(result.error)
          setStatus(401)
          setData(null)
          return result
        }
        headers.Authorization = `Bearer ${token}`
      } else if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      const response = await fetch(buildUrl(path), {
        method,
        headers,
        body:
          options.payload === undefined
            ? undefined
            : JSON.stringify(options.payload),
      })

      setStatus(response.status)

      let body: ApiSuccessResponse<T> | ApiErrorResponse | null = null
      const text = await response.text()
      if (text) {
        try {
          body = JSON.parse(text) as ApiSuccessResponse<T> | ApiErrorResponse
        } catch {
          body = null
        }
      }

      if (!response.ok || !body || body.success !== true) {
        const message =
          body && 'message' in body && body.message
            ? body.message
            : `Request failed (${response.status})`
        const result: ExecutionResult<T> = {
          success: false,
          data: null,
          error: message,
          status: response.status,
        }
        setError(message)
        setData(null)
        return result
      }

      const result: ExecutionResult<T> = {
        success: true,
        data: body.data,
        error: null,
        status: response.status,
      }
      setData(body.data)
      setError(null)
      return result
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network request failed'
      const result: ExecutionResult<T> = {
        success: false,
        data: null,
        error: message,
        status: null,
      }
      setError(message)
      setData(null)
      return result
    } finally {
      setLoading(false)
    }
  }

  return { data, error, loading, status, execute, reset }
}
