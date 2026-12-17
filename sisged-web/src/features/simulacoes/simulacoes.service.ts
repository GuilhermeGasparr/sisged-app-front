import { api } from '../../lib/apiClient'
import type { Area } from '../../types/disciplina'
import type { ItemCatalogo } from '../../types/fluxo'
import type {
  Foco,
  NovoItemSimulacao,
  RecomendacaoCaminho,
  SemestreRecomendado,
  Simulacao,
  SimulacaoConclusaoDisciplina,
  ValidacaoSimulacao,
} from '../../types/simulacao'

const base = '/simulacoes'

export type CriarSimulacaoInput =
  | string
  | { nome: string; preencher_melhor_caminho?: boolean; itens?: NovoItemSimulacao[] }

export const listarSimulacoes = () => api<Simulacao[]>(base)

export function criarSimulacao(input: CriarSimulacaoInput): Promise<Simulacao> {
  const body =
    typeof input === 'string'
      ? { nome: input }
      : {
          nome: input.nome,
          ...(input.preencher_melhor_caminho ? { preencher_melhor_caminho: true } : {}),
          ...(input.itens && input.itens.length > 0 ? { itens: input.itens } : {}),
        }
  return api<Simulacao>(base, { method: 'POST', body })
}

export const renomearSimulacao = (id: string, nome: string) =>
  api<Simulacao>(`${base}/${id}`, { method: 'PATCH', body: { nome } })

export const excluirSimulacao = (id: string) => api<void>(`${base}/${id}`, { method: 'DELETE' })

export const validarSimulacao = (id: string) =>
  api<ValidacaoSimulacao>(`${base}/${id}/validar`, { method: 'POST' })

export const simularCenarioDescartavel = (itens: NovoItemSimulacao[]) =>
  api<ValidacaoSimulacao>(`${base}/simular-cenario`, { method: 'POST', body: { itens } })

export const autoOrganizarSimulacao = (id: string) =>
  api<Simulacao>(`${base}/${id}/auto-organizar`, { method: 'POST' })

export const autoOrganizarCenarioDescartavel = (itens: NovoItemSimulacao[]) =>
  api<SemestreRecomendado[]>(`${base}/auto-organizar-cenario`, { method: 'POST', body: { itens } })

export const adicionarItem = (id: string, fluxoDisciplinaId: string, semestre: number) =>
  api<Simulacao>(`${base}/${id}/itens`, {
    method: 'POST',
    body: { fluxo_disciplina_id: fluxoDisciplinaId, semestre_simulado: semestre },
  })
export const moverItem = (id: string, fluxoDisciplinaId: string, semestre: number) =>
  api<Simulacao>(`${base}/${id}/itens/${fluxoDisciplinaId}`, {
    method: 'PATCH',
    body: { semestre_simulado: semestre },
  })
export const removerItem = (id: string, fluxoDisciplinaId: string) =>
  api<Simulacao>(`${base}/${id}/itens/${fluxoDisciplinaId}`, { method: 'DELETE' })

export const listarCatalogo = () => api<ItemCatalogo[]>(`${base}/catalogo/disciplinas`)
export const listarAreas = () => api<Area[]>(`${base}/areas`)

export const definirPrioridade = (fluxoDisciplinaId: string, peso: number) =>
  api<unknown>(`${base}/prioridades/${fluxoDisciplinaId}`, { method: 'PUT', body: { peso } })
export const removerPrioridade = (fluxoDisciplinaId: string) =>
  api<void>(`${base}/prioridades/${fluxoDisciplinaId}`, { method: 'DELETE' })

export const listarFocos = () => api<Foco[]>(`${base}/focos`)
export const adicionarFoco = (areaId: string) => api<Foco>(`${base}/focos/${areaId}`, { method: 'PUT' })
export const removerFoco = (areaId: string) => api<void>(`${base}/focos/${areaId}`, { method: 'DELETE' })

export const obterMelhorCaminho = () => api<RecomendacaoCaminho>(`${base}/melhor-caminho`)

export const obterPreferenciaArea = (areaIds?: string[]) =>
  api<RecomendacaoCaminho>(`${base}/preferencia-area`, {
    query: areaIds && areaIds.length > 0 ? { area_ids: areaIds } : undefined,
  })

export const obterConclusaoDisciplina = (fluxoDisciplinaId: string) =>
  api<SimulacaoConclusaoDisciplina>(`${base}/conclusao-disciplina/${fluxoDisciplinaId}`)
