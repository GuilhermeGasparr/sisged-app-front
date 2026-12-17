import { api } from '../../lib/apiClient'
import type {
  ProgressoLoteItem,
  ProgressoLoteResult,
  ProgressoMutationResult,
  ProgressoResumo,
  StatusDisciplina,
} from '../../types/progresso'

const base = '/progresso'

export const obterResumoProgresso = () => api<ProgressoResumo>(`${base}/resumo`)

export function atualizarProgressoDisciplina(
  fluxoDisciplinaId: string,
  status: StatusDisciplina,
  cascata = false,
): Promise<ProgressoMutationResult> {
  if (status === 'PENDENTE') {
    return api<ProgressoMutationResult>(`${base}/${fluxoDisciplinaId}`, {
      method: 'DELETE',
      query: cascata ? { cascata: 'true' } : undefined,
    })
  }
  return api<ProgressoMutationResult>(`${base}/${fluxoDisciplinaId}`, {
    method: 'PUT',
    body: { status, cascata },
  })
}

export function atualizarProgressoLote(
  itens: ProgressoLoteItem[],
  cascata = false,
): Promise<ProgressoLoteResult> {
  return api<ProgressoLoteResult>(`${base}/lote`, {
    method: 'PUT',
    body: { itens, cascata },
  })
}
