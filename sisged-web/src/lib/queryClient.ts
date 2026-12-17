import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './apiClient'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        refetchOnWindowFocus: false,
        // Erros 4xx são respostas definitivas da API: não adianta tentar de novo.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 1,
      },
    },
  })
}

export const queryClient = createQueryClient()
