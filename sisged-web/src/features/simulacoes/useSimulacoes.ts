import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as svc from './simulacoes.service'

export const simulacoesKeys = {
  lista: ['simulacoes'] as const,
  catalogo: ['catalogo'] as const,
  areas: ['areas'] as const,
  focos: ['focos'] as const,
}

export const useSimulacoes = () => useQuery({ queryKey: simulacoesKeys.lista, queryFn: svc.listarSimulacoes })
export const useCatalogo = () => useQuery({ queryKey: simulacoesKeys.catalogo, queryFn: svc.listarCatalogo })
export const useAreas = () => useQuery({ queryKey: simulacoesKeys.areas, queryFn: svc.listarAreas })
export const useFocos = () => useQuery({ queryKey: simulacoesKeys.focos, queryFn: svc.listarFocos })

function useInvalidating<V, R>(fn: (vars: V) => Promise<R>, key: readonly unknown[]) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
}

export const useCriarSimulacao = () => useInvalidating(svc.criarSimulacao, simulacoesKeys.lista)
export const useExcluirSimulacao = () => useInvalidating(svc.excluirSimulacao, simulacoesKeys.lista)

export const useAdicionarItem = () =>
  useInvalidating(
    (v: { id: string; fluxoDisciplinaId: string; semestre: number }) =>
      svc.adicionarItem(v.id, v.fluxoDisciplinaId, v.semestre),
    simulacoesKeys.lista,
  )
export const useMoverItem = () =>
  useInvalidating(
    (v: { id: string; fluxoDisciplinaId: string; semestre: number }) =>
      svc.moverItem(v.id, v.fluxoDisciplinaId, v.semestre),
    simulacoesKeys.lista,
  )
export const useRemoverItem = () =>
  useInvalidating(
    (v: { id: string; fluxoDisciplinaId: string }) => svc.removerItem(v.id, v.fluxoDisciplinaId),
    simulacoesKeys.lista,
  )

export const useValidarSimulacao = () => useMutation({ mutationFn: svc.validarSimulacao })

export const useDefinirPrioridade = () =>
  useInvalidating(
    (v: { fluxoDisciplinaId: string; peso: number }) => svc.definirPrioridade(v.fluxoDisciplinaId, v.peso),
    simulacoesKeys.catalogo,
  )
export const useRemoverPrioridade = () => useInvalidating(svc.removerPrioridade, simulacoesKeys.catalogo)

export const useAdicionarFoco = () => useInvalidating(svc.adicionarFoco, simulacoesKeys.focos)
export const useRemoverFoco = () => useInvalidating(svc.removerFoco, simulacoesKeys.focos)
