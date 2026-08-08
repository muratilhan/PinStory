import type { ApiResult, ExecutionResult } from '@/api/types'
import { useApi } from '@/api/useApi'
import type { TranslateNeedleResult } from '@/services/types'

interface UseTranslateNeedleService {
  apiResult: ApiResult<TranslateNeedleResult>
  translateNeedle: (
    id: string,
    targetLang: 'tr' | 'en',
  ) => Promise<ExecutionResult<TranslateNeedleResult>>
}

export const useTranslateNeedleService = (): UseTranslateNeedleService => {
  const apiResult = useApi<TranslateNeedleResult>()

  const translateNeedle = async (
    id: string,
    targetLang: 'tr' | 'en',
  ): Promise<ExecutionResult<TranslateNeedleResult>> => {
    return apiResult.execute(`/api/needles/${id}/translate`, 'POST', {
      payload: { targetLang },
    })
  }

  return { apiResult, translateNeedle }
}
