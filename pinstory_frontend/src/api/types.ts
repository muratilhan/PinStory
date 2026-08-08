export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

export type ExecuteOptions<TPayload = unknown> = {
  payload?: TPayload
  requiresAuth?: boolean
  headers?: Record<string, string>
}

export type ExecutionResult<T> = {
  success: boolean
  data: T | null
  error: string | null
  status: number | null
}

export type ApiResult<T> = {
  data: T | null
  error: string | null
  loading: boolean
  status: number | null
  execute: <TPayload = unknown>(
    path: string,
    method: HttpMethod,
    options?: ExecuteOptions<TPayload>,
  ) => Promise<ExecutionResult<T>>
  reset: () => void
}

export type ApiSuccessResponse<T> = {
  success: true
  data: T
}

export type ApiErrorResponse = {
  success: false
  message: string
  errors?: Record<string, string[] | undefined>
}
