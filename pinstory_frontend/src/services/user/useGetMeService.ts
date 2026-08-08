import type { ApiResult, ExecutionResult } from '@/api/types'
import { useApi } from '@/api/useApi'
import type { User } from '@/services/types'

interface UseGetMeService {
  apiResult: ApiResult<User>
  getMe: () => Promise<ExecutionResult<User>>
}

export const useGetMeService = (): UseGetMeService => {
  const apiResult = useApi<User>()

  const getMe = async (): Promise<ExecutionResult<User>> => {
    return apiResult.execute('/api/users/me', 'GET', {
      requiresAuth: true,
    })
  }

  return { apiResult, getMe }
}
