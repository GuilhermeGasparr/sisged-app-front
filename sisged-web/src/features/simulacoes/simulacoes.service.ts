import { api } from '../../lib/apiClient'
import type { Area } from '../../types/disciplina'
import type { ItemCatalogo } from '../../types/fluxo'
import type { Foco, Simulacao, ValidacaoSimulacao } from '../../types/simulacao'

const base = '/simulacoes'

export const listarSimulacoes = () => api<Simulacao[]>(base)
export const criarSimulacao = (nome: string) => api<Simulacao>(base, { method: 'POST', body: { nome } })
export const excluirSimulacao = (id: string) => api<void>(`${base}/${id}`, { method: 'DELETE' })
export const validarSimulacao = (id: string) =>
  api<ValidacaoSimulacao>(`${base}/${id}/validar`, { method: 'POST' })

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
