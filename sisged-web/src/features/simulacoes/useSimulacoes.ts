import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { NovoItemSimulacao } from '../../types/simulacao'
import { matriculasKeys } from '../matriculas/matriculas.keys'
import * as svc from './simulacoes.service'

export const simulacoesKeys = {
  lista: ['simulacoes'] as const,
  catalogo: ['catalogo'] as const,
  areas: ['areas'] as const,
  focos: ['focos'] as const,
  recomendacoes: ['simulacoes', 'recomendacoes'] as const,
  melhorCaminho: ['simulacoes', 'recomendacoes', 'melhor-caminho'] as const,
  preferenciaArea: (areaIds?: string[]) =>
    ['simulacoes', 'recomendacoes', 'preferencia-area', ...(areaIds ?? [])] as const,
  conclusaoDisciplina: (fluxoDisciplinaId: string) =>
    ['simulacoes', 'recomendacoes', 'conclusao-disciplina', fluxoDisciplinaId] as const,
}

export const useSimulacoes = () => useQuery({ queryKey: simulacoesKeys.lista, queryFn: svc.listarSimulacoes })
export const useCatalogo = () => useQuery({ queryKey: simulacoesKeys.catalogo, queryFn: svc.listarCatalogo })
export const useAreas = () => useQuery({ queryKey: simulacoesKeys.areas, queryFn: svc.listarAreas })
export const useFocos = () => useQuery({ queryKey: simulacoesKeys.focos, queryFn: svc.listarFocos })

export const useMelhorCaminho = (enabled = true) =>
  useQuery({
    queryKey: simulacoesKeys.melhorCaminho,
    queryFn: svc.obterMelhorCaminho,
    enabled,
  })

export const usePreferenciaArea = (enabled: boolean, areaIds?: string[]) =>
  useQuery({
    queryKey: simulacoesKeys.preferenciaArea(areaIds),
    queryFn: () => svc.obterPreferenciaArea(areaIds),
    enabled,
  })

export const useConclusaoDisciplina = (fluxoDisciplinaId: string, enabled = true) =>
  useQuery({
    queryKey: simulacoesKeys.conclusaoDisciplina(fluxoDisciplinaId),
    queryFn: () => svc.obterConclusaoDisciplina(fluxoDisciplinaId),
    enabled: enabled && Boolean(fluxoDisciplinaId),
  })

function useInvalidating<V, R>(fn: (vars: V) => Promise<R>, keys: readonly (readonly unknown[])[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all(keys.map((key) => qc.invalidateQueries({ queryKey: key }))),
  })
}

export const useCriarSimulacao = () => useInvalidating(svc.criarSimulacao, [simulacoesKeys.lista])

export const useRenomearSimulacao = () =>
  useInvalidating(
    (v: { id: string; nome: string }) => svc.renomearSimulacao(v.id, v.nome),
    [simulacoesKeys.lista],
  )

export const useExcluirSimulacao = () => useInvalidating(svc.excluirSimulacao, [simulacoesKeys.lista])

export const useAdicionarItem = () =>
  useInvalidating(
    (v: { id: string; fluxoDisciplinaId: string; semestre: number }) =>
      svc.adicionarItem(v.id, v.fluxoDisciplinaId, v.semestre),
    [simulacoesKeys.lista],
  )
export const useMoverItem = () =>
  useInvalidating(
    (v: { id: string; fluxoDisciplinaId: string; semestre: number }) =>
      svc.moverItem(v.id, v.fluxoDisciplinaId, v.semestre),
    [simulacoesKeys.lista],
  )
export const useRemoverItem = () =>
  useInvalidating(
    (v: { id: string; fluxoDisciplinaId: string }) => svc.removerItem(v.id, v.fluxoDisciplinaId),
    [simulacoesKeys.lista],
  )

export const useValidarSimulacao = () => useMutation({ mutationFn: svc.validarSimulacao })

export const useValidacaoAutomaticaSimulacao = (
  simulacaoId: string,
  assinaturaItens: string,
  enabled: boolean,
) =>
  useQuery({
    queryKey: ['simulacoes', 'recomendacoes', 'validacao', simulacaoId, assinaturaItens] as const,
    queryFn: () => svc.validarSimulacao(simulacaoId),
    enabled: enabled && Boolean(simulacaoId),
  })

export const useAvaliarCenarioDescartavel = (itens: NovoItemSimulacao[], enabled: boolean) =>
  useQuery({
    queryKey: ['simulacoes', 'recomendacoes', 'cenario-descartavel', itens] as const,
    queryFn: () => svc.simularCenarioDescartavel(itens),
    enabled,
  })

export const useSimularCenarioDescartavel = () => useMutation({ mutationFn: svc.simularCenarioDescartavel })

export const useAutoOrganizarSimulacao = () =>
  useInvalidating(svc.autoOrganizarSimulacao, [simulacoesKeys.lista])

export const useAutoOrganizarCenarioDescartavel = () =>
  useMutation({ mutationFn: svc.autoOrganizarCenarioDescartavel })

const recomendacoes = [simulacoesKeys.recomendacoes, matriculasKeys.todasRecomendacoes]
const aoAlterarPrioridade = [simulacoesKeys.catalogo, ...recomendacoes]
const aoAlterarFoco = [simulacoesKeys.focos, ...recomendacoes]

export const useDefinirPrioridade = () =>
  useInvalidating(
    (v: { fluxoDisciplinaId: string; peso: number }) => svc.definirPrioridade(v.fluxoDisciplinaId, v.peso),
    aoAlterarPrioridade,
  )
export const useRemoverPrioridade = () =>
  useInvalidating(svc.removerPrioridade, aoAlterarPrioridade)

export const useAdicionarFoco = () => useInvalidating(svc.adicionarFoco, aoAlterarFoco)
export const useRemoverFoco = () => useInvalidating(svc.removerFoco, aoAlterarFoco)
