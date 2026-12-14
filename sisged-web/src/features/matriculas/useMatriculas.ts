import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Matricula, NovoHorario, NovoPeriodo } from '../../types/matricula'
import * as svc from './matriculas.service'

export const matriculasKeys = {
  periodos: ['periodos'] as const,
  ofertas: (periodoId: string) => ['ofertas', periodoId] as const,
  minha: (periodoId: string) => ['minha-matricula', periodoId] as const,
}

export const usePeriodos = (enabled = true) =>
  useQuery({ queryKey: matriculasKeys.periodos, queryFn: svc.listarPeriodos, enabled })

export const useOfertas = (periodoId: string) =>
  useQuery({
    queryKey: matriculasKeys.ofertas(periodoId),
    queryFn: () => svc.listarOfertas(periodoId),
    enabled: Boolean(periodoId),
  })

export const useMinhaMatricula = (periodoId: string) =>
  useQuery({
    queryKey: matriculasKeys.minha(periodoId),
    queryFn: () => svc.obterMinhaMatricula(periodoId),
    enabled: Boolean(periodoId),
  })

// ----- Coordenador -----
export function useCriarPeriodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { fluxoId: string; dados: NovoPeriodo }) => svc.criarPeriodo(v.fluxoId, v.dados),
    onSuccess: () => qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
  })
}

export function useAlterarPeriodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { id: string; acao: 'iniciar' | 'finalizar' }) =>
      v.acao === 'iniciar' ? svc.iniciarPeriodo(v.id) : svc.finalizarPeriodo(v.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
  })
}

export function useCriarOferta() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { periodoId: string; fluxoDisciplinaId: string; horarios: NovoHorario[] }) =>
      svc.criarOferta(v.periodoId, v.fluxoDisciplinaId, v.horarios),
    onSuccess: (_oferta, v) => qc.invalidateQueries({ queryKey: matriculasKeys.ofertas(v.periodoId) }),
  })
}

export function useExcluirOferta(periodoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: svc.excluirOferta,
    onSuccess: () => qc.invalidateQueries({ queryKey: matriculasKeys.ofertas(periodoId) }),
  })
}

// ----- Aluno (cada operação devolve a matrícula atualizada) -----
function useMatriculaMutation<V>(periodoId: string, fn: (vars: V) => Promise<Matricula>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (matricula) => qc.setQueryData(matriculasKeys.minha(periodoId), matricula),
  })
}

export const useIniciarMatricula = (periodoId: string) =>
  useMatriculaMutation<void>(periodoId, () => svc.iniciarMatricula(periodoId))
export const useAdicionarOferta = (periodoId: string) =>
  useMatriculaMutation<string>(periodoId, (ofertaId) => svc.adicionarOferta(periodoId, ofertaId))
export const useRemoverOferta = (periodoId: string) =>
  useMatriculaMutation<string>(periodoId, (ofertaId) => svc.removerOferta(periodoId, ofertaId))
export const useEnviarMatricula = (periodoId: string) =>
  useMatriculaMutation<void>(periodoId, () => svc.enviarMatricula(periodoId))
