<<<<<<< HEAD
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ItemCatalogo } from '../../types/fluxo'
import type { ProgressoLoteItem, StatusDisciplina } from '../../types/progresso'
import { matriculasKeys } from '../matriculas/useMatriculas'
=======
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ItemCatalogo } from '../../types/fluxo'
import type { ProgressoLoteItem, StatusDisciplina } from '../../types/progresso'
import { matriculasKeys } from '../matriculas/matriculas.keys'
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
import { simulacoesKeys } from '../simulacoes/useSimulacoes'
import * as svc from './progresso.service'

export const progressoKeys = {
  resumo: ['progresso', 'resumo'] as const,
}

export const useResumoProgresso = () =>
  useQuery({ queryKey: progressoKeys.resumo, queryFn: svc.obterResumoProgresso })

<<<<<<< HEAD
=======
export function invalidarProgresso(qc: QueryClient) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: simulacoesKeys.catalogo }),
    qc.invalidateQueries({ queryKey: progressoKeys.resumo }),
    // A chave da lista também é o prefixo das recomendações e validações de simulações.
    qc.invalidateQueries({ queryKey: simulacoesKeys.lista }),
  ])
}

function invalidarAposEdicao(qc: QueryClient) {
  return Promise.all([
    invalidarProgresso(qc),
    qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
    qc.invalidateQueries({ queryKey: matriculasKeys.todasOfertas }),
    qc.invalidateQueries({ queryKey: matriculasKeys.todasRecomendacoes }),
  ])
}

>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
/** Calcula os IDs dependentes (transitivos) que seriam revertidos se `origemIds` deixarem de ser CONCLUIDA. */
export function encontrarDependentesMarcados(itens: ItemCatalogo[], origemIds: Set<string>): ItemCatalogo[] {
  const dependentesPorId = new Map<string, ItemCatalogo[]>()
  for (const item of itens) {
    for (const reqId of item.pre_requisitos) {
      dependentesPorId.set(reqId, [...(dependentesPorId.get(reqId) ?? []), item])
    }
  }

  const fila = [...origemIds]
  const visitados = new Set<string>(origemIds)
  const afetados: ItemCatalogo[] = []

  while (fila.length > 0) {
    const atual = fila.shift()!
    for (const dep of dependentesPorId.get(atual) ?? []) {
      if (visitados.has(dep.fluxo_disciplina_id)) continue
      visitados.add(dep.fluxo_disciplina_id)
      if (dep.progresso === 'CONCLUIDA' || dep.progresso === 'CURSANDO') {
        afetados.push(dep)
        fila.push(dep.fluxo_disciplina_id)
      }
    }
  }
  return afetados
}

export function useAtualizarProgresso() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (v: { fluxoDisciplinaId: string; status: StatusDisciplina; cascata?: boolean }) =>
      svc.atualizarProgressoDisciplina(v.fluxoDisciplinaId, v.status, v.cascata ?? false),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: simulacoesKeys.catalogo })
      const anterior = qc.getQueryData<ItemCatalogo[]>(simulacoesKeys.catalogo)

      if (anterior) {
        const paraLimpar = new Set<string>()
        if (vars.cascata && vars.status !== 'CONCLUIDA') {
          for (const dep of encontrarDependentesMarcados(anterior, new Set([vars.fluxoDisciplinaId]))) {
            paraLimpar.add(dep.fluxo_disciplina_id)
          }
        }

        qc.setQueryData<ItemCatalogo[]>(
          simulacoesKeys.catalogo,
          anterior.map((item) => {
            if (item.fluxo_disciplina_id === vars.fluxoDisciplinaId) {
              return { ...item, progresso: vars.status === 'PENDENTE' ? null : vars.status }
            }
            if (paraLimpar.has(item.fluxo_disciplina_id)) {
              return { ...item, progresso: null }
            }
            return item
          }),
        )
      }

      return { anterior }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.anterior) {
        qc.setQueryData(simulacoesKeys.catalogo, ctx.anterior)
      }
    },
<<<<<<< HEAD
    onSettled: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: simulacoesKeys.catalogo }),
        qc.invalidateQueries({ queryKey: progressoKeys.resumo }),
        qc.invalidateQueries({ queryKey: simulacoesKeys.lista }),
        qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
      ]),
=======
    onSettled: () => invalidarAposEdicao(qc),
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  })
}

export function useAtualizarProgressoLote() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (v: { itens: ProgressoLoteItem[]; cascata?: boolean }) =>
      svc.atualizarProgressoLote(v.itens, v.cascata ?? false),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: simulacoesKeys.catalogo })
      const anterior = qc.getQueryData<ItemCatalogo[]>(simulacoesKeys.catalogo)

      if (anterior) {
        const mapaAlvo = new Map(vars.itens.map((i) => [i.fluxo_disciplina_id, i.status]))
        const rebaixados = new Set(
          vars.itens
            .filter((i) => i.status !== 'CONCLUIDA')
            .map((i) => i.fluxo_disciplina_id),
        )
        const paraLimpar = new Set<string>()
        if (vars.cascata && rebaixados.size > 0) {
          for (const dep of encontrarDependentesMarcados(anterior, rebaixados)) {
            if (!mapaAlvo.has(dep.fluxo_disciplina_id)) {
              paraLimpar.add(dep.fluxo_disciplina_id)
            }
          }
        }

        qc.setQueryData<ItemCatalogo[]>(
          simulacoesKeys.catalogo,
          anterior.map((item) => {
            const novo = mapaAlvo.get(item.fluxo_disciplina_id)
            if (novo !== undefined) {
              return { ...item, progresso: novo === 'PENDENTE' ? null : novo }
            }
            if (paraLimpar.has(item.fluxo_disciplina_id)) {
              return { ...item, progresso: null }
            }
            return item
          }),
        )
      }

      return { anterior }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.anterior) {
        qc.setQueryData(simulacoesKeys.catalogo, ctx.anterior)
      }
    },
<<<<<<< HEAD
    onSettled: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: simulacoesKeys.catalogo }),
        qc.invalidateQueries({ queryKey: progressoKeys.resumo }),
        qc.invalidateQueries({ queryKey: simulacoesKeys.lista }),
        qc.invalidateQueries({ queryKey: matriculasKeys.periodos }),
      ]),
=======
    onSettled: () => invalidarAposEdicao(qc),
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  })
}
