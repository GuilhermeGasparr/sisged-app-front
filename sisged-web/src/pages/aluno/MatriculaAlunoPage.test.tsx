import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '../../components/ui/Toast'
import * as matriculasSvc from '../../features/matriculas/matriculas.service'
import { progressoKeys } from '../../features/progresso/useProgresso'
import { listarCatalogo } from '../../features/simulacoes/simulacoes.service'
import { simulacoesKeys, useCatalogo } from '../../features/simulacoes/useSimulacoes'
import type { ItemCatalogo } from '../../types/fluxo'
import type { Matricula, Oferta, PeriodoMatricula } from '../../types/matricula'
import MatriculaAlunoPage from './MatriculaAlunoPage'

vi.mock('../../features/matriculas/matriculas.service')
vi.mock('../../features/simulacoes/simulacoes.service')

function hojeMaisDias(dias: number): string {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

const PERIODO_ABERTO: PeriodoMatricula = {
  id: 'per-1',
  fluxo_id: 'fluxo-1',
  criado_por_id: 'coord-1',
  semestre_letivo: '2027.1',
  data_inicio: hojeMaisDias(-1),
  data_fim: hojeMaisDias(5),
  iniciado: true,
  finalizado_em: null,
  criado_em: new Date().toISOString(),
}

const OFERTAS_MOCK: Oferta[] = [
  {
    id: 'of-alg',
    periodo_id: 'per-1',
    fluxo_disciplina_id: 'fd-alg',
    semestre: 1,
    tipo: 'OBRIGATORIA',
    ja_concluida: true,
    disciplina: { id: 'd-alg', curso_id: 'c-1', codigo: 'CC1', nome: 'Algoritmos', creditos: 4 },
    horarios: [{ id: 'h1', oferta_id: 'of-alg', dia_semana: 0, turno: 'MANHA', slot_inicio: 0, slot_fim: 1 }],
  },
  {
    id: 'of-bd',
    periodo_id: 'per-1',
    fluxo_disciplina_id: 'fd-bd',
    semestre: 3,
    tipo: 'OBRIGATORIA',
    bloqueada_por_pre_requisitos: true,
    pre_requisitos_pendentes: ['Estruturas de Dados'],
    disciplina: { id: 'd-bd', curso_id: 'c-1', codigo: 'CC4', nome: 'Banco de Dados', creditos: 4 },
    horarios: [{ id: 'h2', oferta_id: 'of-bd', dia_semana: 2, turno: 'TARDE', slot_inicio: 0, slot_fim: 1 }],
  },
  {
    id: 'of-calc2',
    periodo_id: 'per-1',
    fluxo_disciplina_id: 'fd-calc2',
    semestre: 2,
    tipo: 'OBRIGATORIA',
    disciplina: { id: 'd-calc2', curso_id: 'c-1', codigo: 'MA2', nome: 'Cálculo II', creditos: 4 },
    horarios: [{ id: 'h3', oferta_id: 'of-calc2', dia_semana: 1, turno: 'MANHA', slot_inicio: 0, slot_fim: 1 }],
  },
  {
    id: 'of-poo',
    periodo_id: 'per-1',
    fluxo_disciplina_id: 'fd-poo',
    semestre: 2,
    tipo: 'OBRIGATORIA',
    disciplina: { id: 'd-poo', curso_id: 'c-1', codigo: 'CC3', nome: 'Programação OO', creditos: 4 },
    horarios: [{ id: 'h4', oferta_id: 'of-poo', dia_semana: 1, turno: 'MANHA', slot_inicio: 1, slot_fim: 2 }],
  },
]

const MATRICULA_COM_CALC2: Matricula = {
  id: 'mat-1',
  aluno_id: 'aluno-1',
  periodo_id: 'per-1',
  status: 'RASCUNHO',
  enviada_em: null,
  itens: [
    {
      oferta_id: 'of-calc2',
      disciplina: OFERTAS_MOCK[2].disciplina,
      horarios: OFERTAS_MOCK[2].horarios,
    },
  ],
}

describe('MatriculaAlunoPage — Validação proativa (US14/US15) e Recomendação Inteligente (US16)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(matriculasSvc.listarPeriodos).mockResolvedValue([PERIODO_ABERTO])
    vi.mocked(matriculasSvc.verificarModoMatricula).mockResolvedValue({
      ativo: true,
      periodo: PERIODO_ABERTO,
      matricula_status: 'RASCUNHO',
      max_creditos_semestre: 20,
    })
    vi.mocked(matriculasSvc.listarOfertas).mockResolvedValue(OFERTAS_MOCK)
    vi.mocked(matriculasSvc.obterMinhaMatricula).mockResolvedValue(MATRICULA_COM_CALC2)
    vi.mocked(matriculasSvc.obterRecomendacaoMatricula).mockResolvedValue({
      ofertas_recomendadas: [OFERTAS_MOCK[2]],
      total_creditos: 4,
      max_creditos_semestre: 20,
      semestres_estimados_fluxo_ideal: 2,
      semestres_restantes_ajustados: 3,
      disciplinas_ideais_nao_ofertadas: ['Estruturas de Dados'],
      disciplinas_ideais_com_conflito: [],
      avisos: ['Disciplinas recomendadas não ofertadas neste período: Estruturas de Dados.'],
    })
    vi.mocked(matriculasSvc.aplicarRecomendacaoMatricula).mockResolvedValue(MATRICULA_COM_CALC2)
  })

  function renderMatricula(qc: QueryClient) {
    return render(
      <QueryClientProvider client={qc}>
        <ToastProvider>
          <MatriculaAlunoPage />
        </ToastProvider>
      </QueryClientProvider>,
    )
  }

  it('respeita a abertura agendada no servidor mesmo se a data local já estiver na janela', async () => {
    vi.mocked(matriculasSvc.listarPeriodos).mockResolvedValue([{ ...PERIODO_ABERTO, estado: 'AGENDADO' }])
    renderMatricula(new QueryClient())
    expect(await screen.findByText(/As ofertas estarão disponíveis/)).toBeInTheDocument()
    expect(matriculasSvc.listarOfertas).not.toHaveBeenCalled()
    expect(matriculasSvc.obterMinhaMatricula).not.toHaveBeenCalled()
    expect(matriculasSvc.obterRecomendacaoMatricula).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: /Recomendar para matrícula/i })).not.toBeInTheDocument()
  })

  it('mostra só a grade enviada após a finalização, sem carregar ofertas', async () => {
    vi.mocked(matriculasSvc.listarPeriodos).mockResolvedValue([{
      ...PERIODO_ABERTO, iniciado: false, finalizado_em: new Date().toISOString(), estado: 'FINALIZADO',
    }])
    vi.mocked(matriculasSvc.obterMinhaMatricula).mockResolvedValue({
      ...MATRICULA_COM_CALC2, status: 'ENVIADA', enviada_em: new Date().toISOString(),
    })
    renderMatricula(new QueryClient())
    expect(await screen.findByRole('button', { name: 'Enviada' })).toBeDisabled()
    expect(screen.getByText('Minha grade')).toBeInTheDocument()
    expect(screen.queryByText('Disciplinas ofertadas')).not.toBeInTheDocument()
    expect(matriculasSvc.listarOfertas).not.toHaveBeenCalled()
  })

  it('recarrega a grade após conflito com outra aba sem repetir o envio', async () => {
    const user = userEvent.setup()
    vi.mocked(matriculasSvc.obterMinhaMatricula)
      .mockResolvedValueOnce(MATRICULA_COM_CALC2)
      .mockResolvedValue({ ...MATRICULA_COM_CALC2, itens: [] })
    vi.mocked(matriculasSvc.enviarMatricula).mockRejectedValue(new Error('A grade mudou.'))
    renderMatricula(new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    await user.click(await screen.findByRole('button', { name: 'Enviar matrícula' }))
    await waitFor(() => expect(matriculasSvc.obterMinhaMatricula).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Enviar matrícula' })).toBeDisabled())
    expect(matriculasSvc.enviarMatricula).toHaveBeenCalledTimes(1)
  })

  it('recarrega o catálogo ao voltar ao fluxograma logo após enviar a matrícula', async () => {
    const user = userEvent.setup()
    // O catálogo anterior ainda estaria válido se o envio não o invalidasse.
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
    const item: ItemCatalogo = {
      fluxo_disciplina_id: 'fd-calc2',
      fluxo_id: PERIODO_ABERTO.fluxo_id,
      disciplina_id: 'd-calc2',
      disciplina: OFERTAS_MOCK[2].disciplina!,
      semestre: 2,
      tipo: 'OBRIGATORIA',
      pre_requisitos: [],
      areas: [],
      progresso: null,
      prioridade: null,
    }
    qc.setQueryData(simulacoesKeys.catalogo, [item])
    qc.setQueryData(progressoKeys.resumo, { cursando: 0 })
    qc.setQueryData(simulacoesKeys.melhorCaminho, { semestres_restantes: 2 })
    vi.mocked(listarCatalogo).mockResolvedValue([{ ...item, progresso: 'CURSANDO' }])
    vi.mocked(matriculasSvc.enviarMatricula).mockResolvedValue({
      ...MATRICULA_COM_CALC2,
      status: 'ENVIADA',
      enviada_em: new Date().toISOString(),
    })

    const pagina = renderMatricula(qc)
    await user.click(await screen.findByRole('button', { name: 'Enviar matrícula' }))
    expect(await screen.findByRole('button', { name: 'Enviada' })).toBeDisabled()
    expect(matriculasSvc.enviarMatricula).toHaveBeenCalledWith(PERIODO_ABERTO.id, ['of-calc2'])
    pagina.unmount()

    expect(qc.getQueryState(progressoKeys.resumo)?.isInvalidated).toBe(true)
    expect(qc.getQueryState(simulacoesKeys.melhorCaminho)?.isInvalidated).toBe(true)
    const { result } = renderHook(useCatalogo, {
      wrapper: ({ children }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>,
    })
    await waitFor(() => expect(result.current.data?.[0].progresso).toBe('CURSANDO'))
    expect(listarCatalogo).toHaveBeenCalledTimes(1)
  })

  it('busca ofertas por código e horário e mantém a grade ao filtrar só as selecionadas', async () => {
    const user = userEvent.setup()
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    renderMatricula(qc)
    await screen.findByText('Banco de Dados')
    const busca = screen.getByRole('searchbox', { name: 'Buscar oferta por disciplina ou horário' })
    await user.type(busca, 'cc4')
    expect(screen.getByText('Banco de Dados')).toBeInTheDocument()
    expect(screen.queryByText('Algoritmos')).not.toBeInTheDocument()
    await user.clear(busca)
    await user.type(busca, 'tarde')
    expect(screen.getByText('1 de 4 ofertas')).toBeInTheDocument()
    await user.click(screen.getByLabelText('Só selecionadas'))
    expect(screen.getByText('0 de 4 ofertas')).toBeInTheDocument()
    expect(screen.getByText('1 turma selecionada')).toBeInTheDocument()
    await user.clear(busca)
    expect(screen.getByText('1 de 4 ofertas')).toBeInTheDocument()
    await user.click(screen.getByLabelText('Só selecionadas'))
    expect(screen.getByText('4 de 4 ofertas')).toBeInTheDocument()
  })

  it('desabilita ofertas já concluídas, sem pré-requisito ou em choque de horário e aplica recomendação em 1 clique', async () => {
    const user = userEvent.setup()
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    renderMatricula(qc)

    // Aguarda renderização das ofertas
    await screen.findByText('Banco de Dados')

    // 1. Disciplina já concluída (Algoritmos) -> botão Adicionar desabilitado
    const itemAlg = screen.getByText('Algoritmos').closest('li')!
    expect(within(itemAlg).getByText('Já concluída')).toBeInTheDocument()
    expect(within(itemAlg).getByRole('button', { name: 'Adicionar' })).toBeDisabled()

    // 2. Pré-requisito pendente (Banco de Dados) -> exibe nome do pré-requisito e desabilita botão (US14)
    const itemBd = screen.getByText('Banco de Dados').closest('li')!
    expect(within(itemBd).getByText(/Pré-requisito pendente: Estruturas de Dados/i)).toBeInTheDocument()
    expect(within(itemBd).getByRole('button', { name: 'Adicionar' })).toBeDisabled()

    // 3. Conflito de horário com Cálculo II (Programação OO) -> detalha disciplina + horário e desabilita botão (US15)
    const itemPoo = screen.getByText('Programação OO').closest('li')!
    expect(
      within(itemPoo).getByText(/Conflito de horário detectado com Cálculo II no horário Ter · Manhã/i),
    ).toBeInTheDocument()
    expect(within(itemPoo).getByRole('button', { name: 'Adicionar' })).toBeDisabled()

    // 4. Abre Recomendação Inteligente (US16), verifica projeção ajustada e aplica em 1 clique
    await user.click(screen.getByRole('button', { name: /Recomendar para matrícula/i }))
    expect(await screen.findByText(/Projeção ajustada: 3 sem\. restante\(s\)/i)).toBeInTheDocument()
    expect(screen.getByText(/não ofertadas neste período: Estruturas de Dados/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Preencher grade com recomendação/i }))
    await waitFor(() => {
      expect(matriculasSvc.aplicarRecomendacaoMatricula).toHaveBeenCalledWith('per-1', ['of-calc2'])
    })
  })
})
