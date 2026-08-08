import type { ApiResult, ExecutionResult } from '@/api/types'
import { useApi } from '@/api/useApi'
import type { Needle } from '@/services/types'

interface UseGetNeedlesService {
  apiResult: ApiResult<Needle[]>
  getNeedles: () => Promise<ExecutionResult<Needle[]>>
}

export const useGetNeedlesService = (): UseGetNeedlesService => {
  const apiResult = useApi<Needle[]>()

  const getNeedles = async (): Promise<ExecutionResult<Needle[]>> => {
    return apiResult.execute('/api/needles', 'GET')
  }

  return { apiResult, getNeedles }
}
