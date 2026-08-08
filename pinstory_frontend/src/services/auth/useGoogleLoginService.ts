import type { ApiResult, ExecutionResult } from '@/api/types'
import { saveSession } from '@/api/session'
import { useApi } from '@/api/useApi'
import type { GoogleLoginPayload, GoogleLoginResponse } from '@/services/types'

interface UseGoogleLoginService {
  apiResult: ApiResult<GoogleLoginResponse>
  googleLogin: (
    payload: GoogleLoginPayload,
  ) => Promise<ExecutionResult<GoogleLoginResponse>>
}

export const useGoogleLoginService = (): UseGoogleLoginService => {
  const apiResult = useApi<GoogleLoginResponse>()

  const googleLogin = async (
    payload: GoogleLoginPayload,
  ): Promise<ExecutionResult<GoogleLoginResponse>> => {
    const result = await apiResult.execute('/api/auth/google', 'POST', {
      payload,
    })

    if (result.success && result.data) {
      saveSession(result.data.accessToken, result.data.user)
    }

    return result
  }

  return { apiResult, googleLogin }
}
