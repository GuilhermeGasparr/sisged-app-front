import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DadosDisciplina } from '../../types/disciplina'
import type { Fluxo, NovoFluxoAPartirDeModelo } from '../../types/fluxo'
import { simulacoesKeys } from '../simulacoes/useSimulacoes'
import * as svc from './fluxos.service'

export const fluxosKeys = {
  lista: ['fluxos'] as const,
  modelosBase: ['fluxos-base'] as const,
  catalogoDisciplinas: ['fluxos-catalogo', 'disciplinas'] as const,
  catalogoAreas: ['fluxos-catalogo', 'areas'] as const,
  publicados: (cursoId: string) => ['fluxos-publicados', cursoId] as const,
}

/**
 * Fluxos do curso do coordenador, com tudo aninhado.
 * Atenção: no backend cada fluxo custa várias consultas; por isso o cache é mantido
 * e atualizado a partir da resposta das mutações, sem refazer a listagem inteira.
 */
export const useFluxos = (enabled = true) =>
  useQuery({ queryKey: fluxosKeys.lista, queryFn: svc.listarFluxos, enabled, staleTime: 2 * 60 * 1000 })

export const useModelosBase = (enabled = true) =>
  useQuery({ queryKey: fluxosKeys.modelosBase, queryFn: svc.listarModelosBase, enabled })

export const useCatalogoDisciplinas = (enabled = true) =>
  useQuery({ queryKey: fluxosKeys.catalogoDisciplinas, queryFn: svc.listarCatalogoDisciplinas, enabled })

export const useCatalogoAreas = (enabled = true) =>
  useQuery({ queryKey: fluxosKeys.catalogoAreas, queryFn: svc.listarCatalogoAreas, enabled })

/** Lista pública usada no cadastro do aluno. */
export const useFluxosPublicados = (cursoId: string) =>
  useQuery({
    queryKey: fluxosKeys.publicados(cursoId),
    queryFn: () => svc.listarFluxosPublicados(cursoId),
    enabled: Boolean(cursoId),
  })

/** Toda mutação de fluxo devolve o fluxo atualizado: substituímos/anexamos no cache. */
function useMutacaoDeFluxo<V>(fn: (vars: V) => Promise<Fluxo>, invalidateBaseTemplates = false) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (fluxo) => {
      qc.setQueryData<Fluxo[]>(fluxosKeys.lista, (atual) => {
        if (!atual) return atual
        return atual.some((f) => f.id === fluxo.id)
          ? atual.map((f) => (f.id === fluxo.id ? fluxo : f))
          : [...atual, fluxo]
      })
      if (invalidateBaseTemplates || fluxo.eh_modelo_base) {
        void qc.invalidateQueries({ queryKey: fluxosKeys.modelosBase })
      }
    },
  })
}

type Ref = { fluxoId: string; fluxoDisciplinaId: string }

export const useCriarFluxo = () => useMutacaoDeFluxo(svc.criarFluxo)

export function useCriarFluxoAPartirDeModelo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { modeloId: string; dados: NovoFluxoAPartirDeModelo }) =>
      svc.criarFluxoAPartirDeModelo(v.modeloId, v.dados),
    onSuccess: (fluxo) => {
      qc.setQueryData<Fluxo[]>(fluxosKeys.lista, (atual) => {
        if (!atual) return atual
        return atual.some((f) => f.id === fluxo.id)
          ? atual.map((f) => (f.id === fluxo.id ? fluxo : f))
          : [...atual, fluxo]
      })
      void Promise.all([
        qc.invalidateQueries({ queryKey: fluxosKeys.catalogoDisciplinas }),
        qc.invalidateQueries({ queryKey: fluxosKeys.catalogoAreas }),
      ])
    },
  })
}

export const useAtualizarFluxo = () =>
  useMutacaoDeFluxo(
    (v: { id: string; dados: Parameters<typeof svc.atualizarFluxo>[1] }) => svc.atualizarFluxo(v.id, v.dados),
    true,
  )
export const usePublicarFluxo = () => useMutacaoDeFluxo(svc.publicarFluxo, true)
export const useArquivarFluxo = () => useMutacaoDeFluxo(svc.arquivarFluxo, true)
export const useDesarquivarFluxo = () => useMutacaoDeFluxo(svc.desarquivarFluxo, true)
export const useDuplicarFluxo = () =>
  useMutacaoDeFluxo((v: { id: string; nome: string; ingresso: string }) =>
    svc.duplicarFluxo(v.id, { nome: v.nome, ingresso: v.ingresso }),
  )

export const useExcluirFluxo = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: svc.excluirFluxo,
    onSuccess: (_result, id) => {
      qc.setQueryData<Fluxo[]>(fluxosKeys.lista, (atual) => atual?.filter((f) => f.id !== id))
      void qc.invalidateQueries({ queryKey: fluxosKeys.modelosBase })
    },
  })
}

export const useAdicionarDisciplina = () =>
  useMutacaoDeFluxo((v: { fluxoId: string; dados: Parameters<typeof svc.adicionarDisciplina>[1] }) =>
    svc.adicionarDisciplina(v.fluxoId, v.dados),
  )
export const useAtualizarDisciplina = () =>
  useMutacaoDeFluxo((v: Ref & { dados: Parameters<typeof svc.atualizarDisciplina>[2] }) =>
    svc.atualizarDisciplina(v.fluxoId, v.fluxoDisciplinaId, v.dados),
  )
export const useRemoverDisciplina = () =>
  useMutacaoDeFluxo((v: Ref) => svc.removerDisciplina(v.fluxoId, v.fluxoDisciplinaId))

export const useAdicionarPreRequisito = () =>
  useMutacaoDeFluxo((v: Ref & { requisitoId: string }) =>
    svc.adicionarPreRequisito(v.fluxoId, v.fluxoDisciplinaId, v.requisitoId),
  )
export const useRemoverPreRequisito = () =>
  useMutacaoDeFluxo((v: Ref & { requisitoId: string }) =>
    svc.removerPreRequisito(v.fluxoId, v.fluxoDisciplinaId, v.requisitoId),
  )

export const useAdicionarAreaDaDisciplina = () =>
  useMutacaoDeFluxo((v: Ref & { areaId: string }) =>
    svc.adicionarAreaDaDisciplina(v.fluxoId, v.fluxoDisciplinaId, v.areaId),
  )
export const useRemoverAreaDaDisciplina = () =>
  useMutacaoDeFluxo((v: Ref & { areaId: string }) =>
    svc.removerAreaDaDisciplina(v.fluxoId, v.fluxoDisciplinaId, v.areaId),
  )

/** Os fluxos embutem os dados da disciplina: recarrega o catálogo e a lista de fluxos. */
function useMutacaoDeCatalogo<V, R>(fn: (vars: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: fluxosKeys.catalogoDisciplinas }),
        qc.invalidateQueries({ queryKey: fluxosKeys.lista }),
      ]),
  })
}

export const useSalvarDisciplina = () =>
  useMutacaoDeCatalogo(({ id, dados }: { id?: string; dados: DadosDisciplina }) =>
    id ? svc.editarDisciplina(id, dados) : svc.criarDisciplina(dados),
  )
export const useExcluirDisciplina = () => useMutacaoDeCatalogo(svc.excluirDisciplina)

function useMutacaoDeArea<V, R>(fn: (vars: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: fluxosKeys.catalogoAreas }),
        qc.invalidateQueries({ queryKey: fluxosKeys.lista }),
        qc.invalidateQueries({ queryKey: simulacoesKeys.areas }),
      ]),
  })
}

export const useSalvarArea = () =>
  useMutacaoDeArea(({ id, nome }: { id?: string; nome: string }) =>
    id ? svc.editarArea(id, nome) : svc.criarArea(nome),
  )
export const useExcluirArea = () => useMutacaoDeArea(svc.excluirArea)
