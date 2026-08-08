import type { ApiResult, ExecutionResult } from '@/api/types'
import { useApi } from '@/api/useApi'
import type { UpdateProfilePayload, User } from '@/services/types'

interface UseUpdateMeService {
  apiResult: ApiResult<User>
  updateMe: (
    payload: UpdateProfilePayload,
  ) => Promise<ExecutionResult<User>>
}

export const useUpdateMeService = (): UseUpdateMeService => {
  const apiResult = useApi<User>()

  const updateMe = async (
    payload: UpdateProfilePayload,
  ): Promise<ExecutionResult<User>> => {
    return apiResult.execute('/api/users/me', 'PATCH', {
      payload,
      requiresAuth: true,
    })
  }

  return { apiResult, updateMe }
}
