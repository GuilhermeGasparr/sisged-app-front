import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ItemCatalogo } from '../../types/fluxo'
import { ProgressoBarraCard } from './components/ProgressoBarraCard'
import { BloqueioPreRequisitoModal } from './components/ProgressoModais'
import { encontrarDependentesMarcados } from './useProgresso'

const ITENS_EXEMPLO: ItemCatalogo[] = [
  {
    fluxo_disciplina_id: 'fd-1',
    fluxo_id: 'f-1',
    disciplina_id: 'd-1',
    semestre: 1,
    tipo: 'OBRIGATORIA',
    disciplina: { id: 'd-1', codigo: 'CC1', nome: 'Algoritmos', creditos: 4 },
    pre_requisitos: [],
    areas: [],
    progresso: 'CONCLUIDA',
    prioridade: null,
  },
  {
    fluxo_disciplina_id: 'fd-2',
    fluxo_id: 'f-1',
    disciplina_id: 'd-2',
    semestre: 2,
    tipo: 'OBRIGATORIA',
    disciplina: { id: 'd-2', codigo: 'CC2', nome: 'Estruturas de Dados', creditos: 4 },
    pre_requisitos: ['fd-1'],
    areas: [],
    progresso: 'CONCLUIDA',
    prioridade: null,
  },
  {
    fluxo_disciplina_id: 'fd-3',
    fluxo_id: 'f-1',
    disciplina_id: 'd-3',
    semestre: 3,
    tipo: 'OBRIGATORIA',
    disciplina: { id: 'd-3', codigo: 'CC3', nome: 'Banco de Dados', creditos: 4 },
    pre_requisitos: ['fd-2'],
    areas: [],
    progresso: 'CURSANDO',
    prioridade: null,
  },
  {
    fluxo_disciplina_id: 'fd-4',
    fluxo_id: 'f-1',
    disciplina_id: 'd-4',
    semestre: 4,
    tipo: 'OPTATIVA',
    disciplina: { id: 'd-4', codigo: 'CC4', nome: 'Machine Learning', creditos: 4 },
    pre_requisitos: ['fd-2'],
    areas: [],
    progresso: null,
    prioridade: null,
  },
]

describe('progresso do aluno', () => {
  it('encontra dependentes transitivos marcados (CONCLUIDA e CURSANDO)', () => {
    const dependentes = encontrarDependentesMarcados(ITENS_EXEMPLO, new Set(['fd-1']))
    expect(dependentes.map((d) => d.fluxo_disciplina_id)).toEqual(['fd-2', 'fd-3'])
  })

  it('exibe barra de progresso com percentual correto', () => {
    render(<ProgressoBarraCard itens={ITENS_EXEMPLO} />)
    const bar = screen.getByRole('progressbar', { name: 'Percentual de progresso do curso' })
    // 2 de 3 obrigatórias (8/12 créd.) = 66.7% -> aria-valuenow 67
    expect(bar).toHaveAttribute('aria-valuenow', '67')
  })

  it('renderiza modal de bloqueio no formato exato da US09', () => {
    render(
      <BloqueioPreRequisitoModal
        info={{
          disciplinaNome: 'Banco de Dados',
          preRequisitos: [{ id: 'fd-2', nome: 'Estruturas de Dados', status: 'PENDENTE' }],
        }}
        onClose={() => undefined}
      />,
    )
    expect(
      screen.getByText('Não é possível selecionar Banco de Dados. Pré-requisito pendente: Estruturas de Dados'),
    ).toBeInTheDocument()
  })

  it('atinge 100% em créditos e disciplinas exigidas mesmo com banco extra de optativas não cursadas', () => {
    const itensComBancoOptativas: ItemCatalogo[] = [
      { ...ITENS_EXEMPLO[0], progresso: 'CONCLUIDA' },
      { ...ITENS_EXEMPLO[1], progresso: 'CONCLUIDA' },
      { ...ITENS_EXEMPLO[2], progresso: 'CONCLUIDA' },
      { ...ITENS_EXEMPLO[3], progresso: 'CONCLUIDA' },
      {
        fluxo_disciplina_id: 'fd-5',
        fluxo_id: 'f-1',
        disciplina_id: 'd-5',
        semestre: 5,
        tipo: 'OPTATIVA',
        disciplina: { id: 'd-5', codigo: 'CC5', nome: 'Segurança', creditos: 4 },
        pre_requisitos: [],
        areas: [],
        progresso: null,
        prioridade: null,
      },
    ]

    render(
      <ProgressoBarraCard
        itens={itensComBancoOptativas}
        resumo={{
          total_disciplinas: 5,
          concluidas: 4,
          cursando: 0,
          pendentes: 1,
          obrigatorias_total: 3,
          obrigatorias_concluidas: 3,
          optativas_concluidas: 1,
          creditos_concluidos: 16,
          creditos_cursando: 0,
          creditos_obrigatorias_total: 12,
          creditos_obrigatorias_concluidos: 12,
          creditos_optativas_concluidos: 4,
          creditos_optativas_minimos: 4,
          creditos_exigidos_total: 16,
          percentual_disciplinas: 100,
          percentual_creditos: 100,
        }}
      />,
    )

    const bar = screen.getByRole('progressbar', { name: 'Percentual de progresso do curso' })
    expect(bar).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('100,0% das disciplinas exigidas')).toBeInTheDocument()
  })
})
