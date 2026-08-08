import type { ApiResult, ExecutionResult } from '@/api/types'
import { useApi } from '@/api/useApi'
import type { ToggleLikeResult } from '@/services/types'

interface UseLikeNeedleService {
  apiResult: ApiResult<ToggleLikeResult>
  likeNeedle: (id: string) => Promise<ExecutionResult<ToggleLikeResult>>
}

export const useLikeNeedleService = (): UseLikeNeedleService => {
  const apiResult = useApi<ToggleLikeResult>()

  const likeNeedle = async (
    id: string,
  ): Promise<ExecutionResult<ToggleLikeResult>> => {
    return apiResult.execute(`/api/needles/${id}/like`, 'POST', {
      requiresAuth: true,
    })
  }

  return { apiResult, likeNeedle }
}
