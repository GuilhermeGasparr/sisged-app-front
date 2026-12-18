import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AtualizacaoPeriodo, Matricula, NovoHorario, NovoPeriodo } from '../../types/matricula'
import { invalidarProgresso } from '../progresso/useProgresso'
import { matriculasKeys } from './matriculas.keys'
import * as svc from './matriculas.service'

export { matriculasKeys }

export const useModoMatricula = (enabled = true, poll = false) =>
  useQuery({
    queryKey: matriculasKeys.modo,
    queryFn: svc.verificarModoMatricula,
    enabled,
    staleTime: 60 * 1000,
    // O AppShell mantém o intervalo compartilhado com a tela de matrícula.
    refetchInterval: poll ? 60 * 1000 : false,
  })

export const usePeriodos = (enabled = true) =>
  useQuery({ queryKey: matriculasKeys.periodos, queryFn: svc.listarPeriodos, enabled, refetchInterval: 60 * 1000 })

export const useOfertas = (periodoId: string) =>
  useQuery({
    queryKey: matriculasKeys.ofertas(periodoId),
    queryFn: () => svc.listarOfertas(periodoId),
    enabled: Boolean(periodoId),
  })

export const useResumoPeriodo = (periodoId: string, enabled = true) =>
  useQuery({
    queryKey: matriculasKeys.resumo(periodoId),
    queryFn: () => svc.obterResumoPeriodo(periodoId),
    enabled: Boolean(periodoId) && enabled,
  })

export const useMinhaMatricula = (periodoId: string) =>
  useQuery({
    queryKey: matriculasKeys.minha(periodoId),
    queryFn: () => svc.obterMinhaMatricula(periodoId),
    enabled: Boolean(periodoId),
  })

export const useRecomendacaoMatricula = (periodoId: string, enabled = true) =>
  useQuery({
    queryKey: matriculasKeys.recomendacao(periodoId),
    queryFn: () => svc.obterRecomendacaoMatricula(periodoId),
    enabled: Boolean(periodoId) && enabled,
  })

// ----- Coordenador -----
export function useCriarPeriodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { fluxoId: string; dados: NovoPeriodo }) => svc.criarPeriodo(v.fluxoId, v.dados),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
        qc.invalidateQueries({ queryKey: matriculasKeys.modo }),
      ]),
  })
}

export function useAtualizarPeriodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { id: string; dados: AtualizacaoPeriodo }) => svc.atualizarPeriodo(v.id, v.dados),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
        qc.invalidateQueries({ queryKey: matriculasKeys.modo }),
      ]),
  })
}

export function useAlterarPeriodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { id: string; acao: 'iniciar' | 'finalizar' | 'desagendar' }) => {
      if (v.acao === 'desagendar') return svc.desagendarPeriodo(v.id)
      return v.acao === 'iniciar' ? svc.iniciarPeriodo(v.id) : svc.finalizarPeriodo(v.id)
    },
    onError: () => qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
    onSuccess: (_res, v) =>
      Promise.all([
        qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
        qc.invalidateQueries({ queryKey: matriculasKeys.modo }),
        qc.invalidateQueries({ queryKey: matriculasKeys.resumo(v.id) }),
      ]),
  })
}

export function useCriarOferta() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { periodoId: string; fluxoDisciplinaId: string; horarios: NovoHorario[] }) =>
      svc.criarOferta(v.periodoId, v.fluxoDisciplinaId, v.horarios),
    onSuccess: (_oferta, v) =>
      Promise.all([
        qc.invalidateQueries({ queryKey: matriculasKeys.ofertas(v.periodoId) }),
        qc.invalidateQueries({ queryKey: matriculasKeys.resumo(v.periodoId) }),
        qc.invalidateQueries({ queryKey: matriculasKeys.recomendacao(v.periodoId) }),
      ]),
  })
}

export function useAtualizarOferta(periodoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { ofertaId: string; horarios: NovoHorario[] }) => svc.atualizarOferta(v.ofertaId, v.horarios),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: matriculasKeys.ofertas(periodoId) }),
        qc.invalidateQueries({ queryKey: matriculasKeys.recomendacao(periodoId) }),
      ]),
  })
}

export function useExcluirOferta(periodoId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: svc.excluirOferta,
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: matriculasKeys.ofertas(periodoId) }),
        qc.invalidateQueries({ queryKey: matriculasKeys.resumo(periodoId) }),
        qc.invalidateQueries({ queryKey: matriculasKeys.recomendacao(periodoId) }),
      ]),
  })
}

// ----- Aluno (cada operação devolve a matrícula atualizada) -----
function useMatriculaMutation<V>(
  periodoId: string,
  fn: (vars: V) => Promise<Matricula>,
  syncProgressOnSuccess = false,
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onError: () => {
      // Uma segunda aba ou o encerramento do período podem ter alterado a seleção.
      void qc.invalidateQueries({ queryKey: matriculasKeys.periodos })
      void qc.invalidateQueries({ queryKey: matriculasKeys.modo })
      void qc.invalidateQueries({ queryKey: matriculasKeys.minha(periodoId) })
    },
    onSuccess: (matricula) => {
      qc.setQueryData(matriculasKeys.minha(periodoId), matricula)
      void qc.invalidateQueries({ queryKey: matriculasKeys.modo })
      if (syncProgressOnSuccess) {
        void invalidarProgresso(qc)
        void qc.invalidateQueries({ queryKey: matriculasKeys.ofertas(periodoId) })
        // A sugestão deixa de ser exibida após o envio. Evita recalculá-la em segundo plano.
        void qc.invalidateQueries({ queryKey: matriculasKeys.recomendacao(periodoId), refetchType: 'none' })
      }
    },
  })
}

export const useIniciarMatricula = (periodoId: string) =>
  useMatriculaMutation<void>(periodoId, () => svc.iniciarMatricula(periodoId))
export const useAplicarRecomendacaoMatricula = (periodoId: string) =>
  useMatriculaMutation<string[]>(periodoId, (ids) => svc.aplicarRecomendacaoMatricula(periodoId, ids))
export const useAdicionarOferta = (periodoId: string) =>
  useMatriculaMutation<string>(periodoId, (ofertaId) => svc.adicionarOferta(periodoId, ofertaId))
export const useRemoverOferta = (periodoId: string) =>
  useMatriculaMutation<string>(periodoId, (ofertaId) => svc.removerOferta(periodoId, ofertaId))
export const useEnviarMatricula = (periodoId: string) =>
  useMatriculaMutation<string[]>(periodoId, (ids) => svc.enviarMatricula(periodoId, ids), true)
