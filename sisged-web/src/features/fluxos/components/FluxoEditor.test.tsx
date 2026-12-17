import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ToastProvider } from '../../../components/ui/Toast'
import type { Fluxo } from '../../../types/fluxo'
import { fluxosKeys } from '../useFluxos'
import { FluxoEditor } from './FluxoEditor'

it('exige optativas suficientes e dados salvos antes de abrir a confirmação de publicação', async () => {
  const user = userEvent.setup()
  const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  qc.setQueryData(fluxosKeys.catalogoDisciplinas, [])
  qc.setQueryData(fluxosKeys.catalogoAreas, [])
  const fluxo: Fluxo = {
    id: 'f', curso_id: 'curso', nome: 'Computação', ingresso: '2027.1', status: 'RASCUNHO',
    criado_por_id: null, eh_modelo_base: false, max_creditos_semestre: 8, creditos_optativas_minimos: 4,
    disciplinas: [{
      id: 'fd', fluxo_id: 'f', disciplina_id: 'a', semestre: 1, tipo: 'OBRIGATORIA',
      disciplina: { id: 'a', nome: 'Algoritmos', creditos: 4 }, pre_requisitos: [], areas: [],
    }],
  }
  function editor(dados: Fluxo) {
    return (
      <QueryClientProvider client={qc}>
        <ToastProvider>
          <FluxoEditor fluxo={dados} onDeleted={vi.fn()} onDuplicated={vi.fn()} />
        </ToastProvider>
      </QueryClientProvider>
    )
  }

  const { rerender } = render(editor(fluxo))
  const publicar = screen.getByRole('button', { name: 'Publicar' })
  expect(publicar).toBeDisabled()
  expect(screen.getByText(/optativas disponíveis somam 0 créditos/)).toBeInTheDocument()
  const minimo = screen.getByRole('spinbutton', { name: /optativas mín/i })
  await user.clear(minimo)
  await user.type(minimo, '0')
  expect(screen.getByText(/Salve os dados alterados/i)).toBeInTheDocument()
  expect(publicar).toBeDisabled()

  rerender(editor({ ...fluxo, creditos_optativas_minimos: 0 }))
  expect(publicar).toBeEnabled()
  await user.clear(minimo)
  expect(publicar).toBeDisabled()
  await user.type(minimo, '0')
  await user.click(publicar)
  expect(screen.getByText('Publicar fluxo curricular')).toBeInTheDocument()
})
