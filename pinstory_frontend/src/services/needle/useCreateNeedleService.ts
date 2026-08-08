import type { ApiResult, ExecutionResult } from '@/api/types'
import { useApi } from '@/api/useApi'
import type { CreateNeedlePayload, Needle } from '@/services/types'

interface UseCreateNeedleService {
  apiResult: ApiResult<Needle>
  createNeedle: (
    payload: CreateNeedlePayload,
  ) => Promise<ExecutionResult<Needle>>
}

export const useCreateNeedleService = (): UseCreateNeedleService => {
  const apiResult = useApi<Needle>()

  const createNeedle = async (
    payload: CreateNeedlePayload,
  ): Promise<ExecutionResult<Needle>> => {
    return apiResult.execute('/api/needles', 'POST', {
      payload,
      requiresAuth: true,
    })
  }

  return { apiResult, createNeedle }
}
