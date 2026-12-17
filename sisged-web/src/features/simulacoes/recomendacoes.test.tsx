import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { UseQueryResult } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { FILTROS_INICIAIS, gerarLayoutFluxograma } from '../../components/fluxograma/grafoUtils'
import { ToastProvider } from '../../components/ui/Toast'
import type { ItemCatalogo } from '../../types/fluxo'
import type { RecomendacaoCaminho, SimulacaoConclusaoDisciplina } from '../../types/simulacao'
import { PainelRecomendacaoFluxo } from './components/PainelRecomendacaoFluxo'
import type { ModoOverlayFluxo } from './components/PainelRecomendacaoFluxo'

const ITENS_CATALOGO: ItemCatalogo[] = [
  {
    fluxo_disciplina_id: 'fd-alg',
    fluxo_id: 'f-1',
    disciplina_id: 'd-alg',
    semestre: 1,
    tipo: 'OBRIGATORIA',
    disciplina: { id: 'd-alg', codigo: 'CC101', nome: 'Algoritmos', creditos: 4 },
    pre_requisitos: [],
    areas: [],
    progresso: null,
    prioridade: 5,
  },
  {
    fluxo_disciplina_id: 'fd-ed',
    fluxo_id: 'f-1',
    disciplina_id: 'd-ed',
    semestre: 2,
    tipo: 'OBRIGATORIA',
    disciplina: { id: 'd-ed', codigo: 'CC201', nome: 'Estruturas de Dados', creditos: 4 },
    pre_requisitos: ['fd-alg'],
    areas: [],
    progresso: null,
    prioridade: null,
  },
]

const REC_EXEMPLO: RecomendacaoCaminho = {
  modo: 'MELHOR_CAMINHO',
  semestres_restantes: 2,
  max_creditos_semestre: 20,
  creditos_optativas_minimos: 0,
  creditos_pendentes_planejados: 8,
  ja_concluido: false,
  conclui_no_semestre_atual: false,
  areas_foco_aplicadas: [],
  proximo_semestre: [
    {
      fluxo_disciplina_id: 'fd-alg',
      disciplina_id: 'd-alg',
      semestre_recomendado: 1,
      semestre_matriz: 1,
      tipo: 'OBRIGATORIA',
      creditos: 4,
      prioridade: 5,
      eh_caminho_critico: true,
      corresponde_foco: false,
      disciplina: { id: 'd-alg', codigo: 'CC101', nome: 'Algoritmos', creditos: 4 },
      pre_requisitos: [],
      areas: [],
    },
  ],
  semestres: [
    {
      semestre_recomendado: 1,
      total_creditos: 4,
      disciplinas: [
        {
          fluxo_disciplina_id: 'fd-alg',
          disciplina_id: 'd-alg',
          semestre_recomendado: 1,
          semestre_matriz: 1,
          tipo: 'OBRIGATORIA',
          creditos: 4,
          prioridade: 5,
          eh_caminho_critico: true,
          corresponde_foco: false,
          disciplina: { id: 'd-alg', codigo: 'CC101', nome: 'Algoritmos', creditos: 4 },
          pre_requisitos: [],
          areas: [],
        },
      ],
    },
    {
      semestre_recomendado: 2,
      total_creditos: 4,
      disciplinas: [
        {
          fluxo_disciplina_id: 'fd-ed',
          disciplina_id: 'd-ed',
          semestre_recomendado: 2,
          semestre_matriz: 2,
          tipo: 'OBRIGATORIA',
          creditos: 4,
          prioridade: null,
          eh_caminho_critico: true,
          corresponde_foco: false,
          disciplina: { id: 'd-ed', codigo: 'CC201', nome: 'Estruturas de Dados', creditos: 4 },
          pre_requisitos: ['fd-alg'],
          areas: [],
        },
      ],
    },
  ],
  caminho_critico_ids: ['fd-alg', 'fd-ed'],
  avisos: [],
}

const CONCLUSAO_EXEMPLO: SimulacaoConclusaoDisciplina = {
  disciplina_alvo: {
    fluxo_disciplina_id: 'fd-ed',
    nome: 'Estruturas de Dados',
    codigo: 'CC201',
    semestre: 2,
    tipo: 'OBRIGATORIA',
  },
  status_atual: 'PENDENTE',
  semestre_conclusao_alvo: 2,
  eh_caminho_critico: true,
  semestres_formatura_atuais: 3,
  semestres_formatura_apos_concluir: 1,
  reducao_semestres_formatura: 2,
  trilha_ate_alvo: REC_EXEMPLO.semestres,
  dependentes_diretos: [
    {
      fluxo_disciplina_id: 'fd-ia',
      nome: 'Inteligência Artificial',
      codigo: 'CC301',
      semestre: 3,
      tipo: 'OBRIGATORIA',
    },
  ],
  dependentes_transitivos: [
    {
      fluxo_disciplina_id: 'fd-ia',
      nome: 'Inteligência Artificial',
      codigo: 'CC301',
      semestre: 3,
      tipo: 'OBRIGATORIA',
    },
  ],
  optativas_desbloqueadas: [],
}

function fakeQuery<T>(data: T): UseQueryResult<T> {
  return {
    data,
    error: null,
    isPending: false,
    isError: false,
    isSuccess: true,
  } as unknown as UseQueryResult<T>
}

function Harness({ recomendacao = REC_EXEMPLO }: { recomendacao?: typeof REC_EXEMPLO }) {
  const [modo, setModo] = useState<ModoOverlayFluxo>('nenhum')
  const [alvo, setAlvo] = useState('fd-ed')
  const qc = new QueryClient()

  return (
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <MemoryRouter>
          <PainelRecomendacaoFluxo
            itens={ITENS_CATALOGO}
            modoAtivo={modo}
            alvoDisciplinaId={alvo}
            melhorCaminho={fakeQuery(recomendacao)}
            preferenciaArea={fakeQuery({ ...REC_EXEMPLO, modo: 'PREFERENCIA_AREA' })}
            conclusaoDisciplina={fakeQuery(CONCLUSAO_EXEMPLO)}
            onMudarModo={setModo}
            onMudarAlvoDisciplina={setAlvo}
          />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}

describe('Etapa 4 — Painel de Recomendação e Overlay no Grafo', () => {
  it('explica o impedimento antes e depois de abrir uma recomendação inviável', async () => {
    const user = userEvent.setup()
    const aviso = 'Faltam 4 créditos de optativas.'
    render(
      <Harness
        recomendacao={{
          ...REC_EXEMPLO,
          semestres_restantes: null,
          caminho_critico_ids: [],
          proximo_semestre: [],
          semestres: [],
          avisos: [aviso],
        }}
      />,
    )

    expect(screen.getByText('Estimativa indisponível')).toBeInTheDocument()
    expect(screen.getByText(/Faltam 4 créditos/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Recomendar Melhor Caminho/i }))
    expect(screen.getAllByText(/Faltam 4 créditos/)).toHaveLength(1)
    expect(screen.queryByText(/Graduação concluída|Sugestão para o próximo semestre/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Salvar/i })).not.toBeInTheDocument()
  })

  it('exibe estimativa de semestres restantes, recomenda próximo semestre e simula conclusão de disciplina', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(screen.getByText('2 semestres restantes')).toBeInTheDocument()
    expect(screen.getByText('2 disc. no caminho crítico')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Recomendar Melhor Caminho/i }))
    expect(screen.getByText(/Sugestão para o próximo semestre/i)).toBeInTheDocument()
    expect(screen.getByText('Algoritmos')).toBeInTheDocument()
    expect(screen.getByText('P5')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Simular Conclusão de Disciplina/i }))
    expect(screen.getByText('2 semestre(s)')).toBeInTheDocument()
    expect(screen.getByText('1 direta(s) · 1 na cadeia')).toBeInTheDocument()
    expect(screen.getByText('3 → 1 sem.')).toBeInTheDocument()
  })

  it('destaca nós recomendados, caminho crítico e arestas animadas no layout React Flow', () => {
    const { nodes, edges } = gerarLayoutFluxograma({
      itens: [
        {
          id: 'fd-alg',
          codigo: 'CC101',
          nome: 'Algoritmos',
          creditos: 4,
          semestre: 1,
          tipo: 'OBRIGATORIA',
          pre_requisitos: [],
          areas: [],
          progresso: null,
          prioridade: 5,
        },
        {
          id: 'fd-ed',
          codigo: 'CC201',
          nome: 'Estruturas de Dados',
          creditos: 4,
          semestre: 2,
          tipo: 'OBRIGATORIA',
          pre_requisitos: ['fd-alg'],
          areas: [],
          progresso: null,
          prioridade: null,
        },
      ],
      modo: 'aluno',
      filtros: FILTROS_INICIAIS,
      recomendacaoPorId: new Map([
        ['fd-alg', 1],
        ['fd-ed', 2],
      ]),
      caminhoCriticoIds: new Set(['fd-alg', 'fd-ed']),
    })

    const nodeAlg = nodes.find((n) => n.id === 'fd-alg')
    expect(nodeAlg?.type).toBe('disciplina')
    if (nodeAlg?.type === 'disciplina') {
      expect(nodeAlg.data.semestreRecomendado).toBe(1)
      expect(nodeAlg.data.ehCaminhoCritico).toBe(true)
    }

    const edge = edges.find((e) => e.id === 'fd-alg->fd-ed')
    expect(edge?.animated).toBe(true)
    expect(edge?.style?.stroke).toBe('#4f46e5')
  })
})
