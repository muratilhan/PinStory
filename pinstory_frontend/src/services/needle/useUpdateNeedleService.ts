import type { ApiResult, ExecutionResult } from '@/api/types'
import { useApi } from '@/api/useApi'
import type { Needle, UpdateNeedlePayload } from '@/services/types'

interface UseUpdateNeedleService {
  apiResult: ApiResult<Needle>
  updateNeedle: (
    id: string,
    payload: UpdateNeedlePayload,
  ) => Promise<ExecutionResult<Needle>>
}

export const useUpdateNeedleService = (): UseUpdateNeedleService => {
  const apiResult = useApi<Needle>()

  const updateNeedle = async (
    id: string,
    payload: UpdateNeedlePayload,
  ): Promise<ExecutionResult<Needle>> => {
    return apiResult.execute(`/api/needles/${id}`, 'PATCH', {
      payload,
      requiresAuth: true,
    })
  }

  return { apiResult, updateNeedle }
}
