import { api, ApiError } from '../../lib/apiClient'
import type {
  AtualizacaoPeriodo,
  EstadoModoMatricula,
  Matricula,
  NovoHorario,
  NovoPeriodo,
  Oferta,
  PeriodoMatricula,
  RecomendacaoMatricula,
  ResumoPeriodoMatricula,
} from '../../types/matricula'

const base = '/matriculas'

// ----- Coordenador -----
export const criarPeriodo = (fluxoId: string, dados: NovoPeriodo) =>
  api<PeriodoMatricula>(`${base}/periodos/${fluxoId}`, { method: 'POST', body: dados })
export const atualizarPeriodo = (periodoId: string, dados: AtualizacaoPeriodo) =>
  api<PeriodoMatricula>(`${base}/periodos/${periodoId}`, { method: 'PATCH', body: dados })
export const obterResumoPeriodo = (periodoId: string) =>
  api<ResumoPeriodoMatricula>(`${base}/periodos/${periodoId}/resumo`)
export const iniciarPeriodo = (id: string) => api<PeriodoMatricula>(`${base}/periodos/${id}/iniciar`, { method: 'PATCH' })
export const desagendarPeriodo = (id: string) =>
  api<PeriodoMatricula>(`${base}/periodos/${id}/desagendar`, { method: 'PATCH' })
export const finalizarPeriodo = (id: string) =>
  api<PeriodoMatricula>(`${base}/periodos/${id}/finalizar`, { method: 'PATCH' })
export const criarOferta = (periodoId: string, fluxoDisciplinaId: string, horarios: NovoHorario[]) =>
  api<Oferta>(`${base}/periodos/${periodoId}/ofertas`, {
    method: 'POST',
    body: { fluxo_disciplina_id: fluxoDisciplinaId, horarios },
  })
export const atualizarOferta = (ofertaId: string, horarios: NovoHorario[]) =>
  api<Oferta>(`${base}/ofertas/${ofertaId}`, {
    method: 'PATCH',
    body: { horarios },
  })
export const excluirOferta = (ofertaId: string) => api<void>(`${base}/ofertas/${ofertaId}`, { method: 'DELETE' })

// ----- Compartilhadas -----
export const verificarModoMatricula = () => api<EstadoModoMatricula>(`${base}/verificar-modo-matricula`)
export const listarPeriodos = () => api<PeriodoMatricula[]>(`${base}/periodos`)
export const listarOfertas = (periodoId: string) => api<Oferta[]>(`${base}/periodos/${periodoId}/ofertas`)

// ----- Aluno -----
export const iniciarMatricula = (periodoId: string) =>
  api<Matricula>(`${base}/periodos/${periodoId}/iniciar-matricula`, { method: 'POST' })

/** 404 = aluno ainda não iniciou a matrícula neste período (não é erro). */
export async function obterMinhaMatricula(periodoId: string): Promise<Matricula | null> {
  try {
    return await api<Matricula>(`${base}/periodos/${periodoId}/minha-matricula`)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

export const obterRecomendacaoMatricula = (periodoId: string) =>
  api<RecomendacaoMatricula>(`${base}/periodos/${periodoId}/recomendacao`)
export const aplicarRecomendacaoMatricula = (periodoId: string, ofertasEsperadas: string[]) =>
  api<Matricula>(`${base}/periodos/${periodoId}/aplicar-recomendacao`, { method: 'POST', body: { ofertas_esperadas: ofertasEsperadas } })

export const adicionarOferta = (periodoId: string, ofertaId: string) =>
  api<Matricula>(`${base}/periodos/${periodoId}/itens`, { method: 'POST', body: { oferta_id: ofertaId } })
export const removerOferta = (periodoId: string, ofertaId: string) =>
  api<Matricula>(`${base}/periodos/${periodoId}/itens/${ofertaId}`, { method: 'DELETE' })
export const enviarMatricula = (periodoId: string, ofertasEsperadas: string[]) =>
  api<Matricula>(`${base}/periodos/${periodoId}/enviar`, { method: 'POST', body: { ofertas_esperadas: ofertasEsperadas } })
