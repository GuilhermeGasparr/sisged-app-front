import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useSalvarArea } from '../fluxos/useFluxos'
import { matriculasKeys } from '../matriculas/matriculas.keys'
import {
  simulacoesKeys,
  useAdicionarFoco,
  useDefinirPrioridade,
  useRemoverFoco,
  useRemoverPrioridade,
} from './useSimulacoes'

vi.mock('./simulacoes.service')
vi.mock('../fluxos/fluxos.service')

describe('Sincronização das preferências com o planejamento', () => {
  it.each(['definirPeso', 'removerPeso', 'adicionarFoco', 'removerFoco'] as const)(
    'invalida as recomendações do fluxo e da matrícula após %s',
    async (acao) => {
      const qc = new QueryClient()
      const recomendacao = matriculasKeys.recomendacao('periodo-1')
      qc.setQueryData(recomendacao, { ofertas_recomendadas: [] })
      qc.setQueryData(simulacoesKeys.melhorCaminho, { semestres_restantes: 3 })
      qc.setQueryData(matriculasKeys.minha('periodo-1'), { status: 'RASCUNHO' })

      const { result } = renderHook(() => {
        const definirPeso = useDefinirPrioridade()
        const removerPeso = useRemoverPrioridade()
        const adicionarFoco = useAdicionarFoco()
        const removerFoco = useRemoverFoco()
        return {
          definirPeso: () => definirPeso.mutateAsync({ fluxoDisciplinaId: 'fd-1', peso: 5 }),
          removerPeso: () => removerPeso.mutateAsync('fd-1'),
          adicionarFoco: () => adicionarFoco.mutateAsync('area-1'),
          removerFoco: () => removerFoco.mutateAsync('area-1'),
        }
      }, {
        wrapper: ({ children }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>,
      })

      await act(async () => { await result.current[acao]() })
      expect(qc.getQueryState(simulacoesKeys.melhorCaminho)?.isInvalidated).toBe(true)
      expect(qc.getQueryState(recomendacao)?.isInvalidated).toBe(true)
      expect(qc.getQueryState(matriculasKeys.minha('periodo-1'))?.isInvalidated).toBe(false)
    },
  )

  it('atualiza a chave de áreas usada pelo fluxograma ao editar o catálogo', async () => {
    const qc = new QueryClient()
    qc.setQueryData(simulacoesKeys.areas, [])
    const { result } = renderHook(useSalvarArea, {
      wrapper: ({ children }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>,
    })
    await act(async () => { await result.current.mutateAsync({ id: 'area-1', nome: 'Redes' }) })
    expect(qc.getQueryState(simulacoesKeys.areas)?.isInvalidated).toBe(true)
  })
})
