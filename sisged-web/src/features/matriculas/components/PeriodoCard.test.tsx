import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ToastProvider } from '../../../components/ui/Toast'
import type { PeriodoMatricula } from '../../../types/matricula'
import * as svc from '../matriculas.service'
import { PeriodoCard } from './PeriodoCard'

vi.mock('../matriculas.service')

it('permite cancelar uma abertura futura sem finalizar o período nem remover ofertas', async () => {
  const user = userEvent.setup()
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const periodo: PeriodoMatricula = {
    id: 'p1', fluxo_id: 'f1', criado_por_id: null, semestre_letivo: '2027.1',
    data_inicio: '2027-02-01', data_fim: '2027-02-10', criado_em: '2026-12-01',
    iniciado: true, finalizado_em: null, estado: 'AGENDADO',
  }
  vi.mocked(svc.obterResumoPeriodo).mockResolvedValue({
    periodo_id: periodo.id, total_matriculas_enviadas: 0, total_matriculas_rascunho: 0, demanda_por_oferta: [],
  })
  vi.mocked(svc.desagendarPeriodo).mockResolvedValue({ ...periodo, iniciado: false, estado: 'NAO_INICIADO' })
  render(
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <PeriodoCard periodo={periodo} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  expect(screen.getByText('Abertura agendada')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Finalizar' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Cancelar agendamento' }))
  await waitFor(() => expect(svc.desagendarPeriodo).toHaveBeenCalledWith('p1'))
  expect(svc.finalizarPeriodo).not.toHaveBeenCalled()
  expect(svc.excluirOferta).not.toHaveBeenCalled()
})
