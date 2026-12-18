import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { Fluxograma } from './Fluxograma'
import type { DisciplinaGrafoItem } from './grafoUtils'

beforeAll(() => {
  // O jsdom não calcula layout. O React Flow só exibe nós depois da medição.
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(260)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(150)
  vi.stubGlobal('DOMMatrixReadOnly', class { m22 = 1 })
  vi.stubGlobal('ResizeObserver', class {
    private readonly callback: ResizeObserverCallback
    constructor(callback: ResizeObserverCallback) { this.callback = callback }
    observe(target: Element) {
      this.callback([{ target } as ResizeObserverEntry], this)
    }
    unobserve() {}
    disconnect() {}
  })
})

afterAll(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const ITENS_TESTE: DisciplinaGrafoItem[] = [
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
    prioridade: null,
  },
]

describe('Fluxograma React Flow — Interatividade de cliques nos nós', () => {
  it('edita apenas os resultados do filtro e respeita o bloqueio durante o salvamento', async () => {
    const user = userEvent.setup()
    const onMudarStatus = vi.fn()
    const itens: DisciplinaGrafoItem[] = [
      ...ITENS_TESTE,
      { ...ITENS_TESTE[0], id: 'ed', nome: 'Estruturas', codigo: 'CC202', semestre: 2, pre_requisitos: ['fd-alg'] },
      { ...ITENS_TESTE[0], id: 'avulsa', nome: 'Geometria', codigo: 'CC300' },
    ]
    const props = { itens, onMudarStatus }
    const { rerender } = render(<Fluxograma {...props} modo="aluno" />)
    const seletor = 'Disciplina filtrada'
    expect(screen.queryByLabelText(seletor)).not.toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Filtrar cadeia de dependências de uma disciplina'), 'ed')
    const campo = screen.getByLabelText(seletor)
    expect(campo).toHaveValue('ed')
    expect(within(campo).getAllByRole('option')).toHaveLength(2)
    await user.selectOptions(campo, 'fd-alg')
    const grupo = screen.getByRole('group', { name: 'Editar progresso de Algoritmos' })
    const concluir = within(grupo).getByRole('button', { name: 'Concluída' })
    await user.click(concluir)
    expect(onMudarStatus).toHaveBeenCalledWith('fd-alg', 'CONCLUIDA')
    rerender(<Fluxograma {...props} modo="aluno" desabilitadaMutacao />)
    expect(concluir).toBeDisabled()
    expect(campo).toBeDisabled()
    rerender(<Fluxograma {...props} modo="coordenador" />)
    expect(screen.queryByLabelText(seletor)).not.toBeInTheDocument()
  })

  it('mantém pointer-events ativo nos nós e dispara callbacks ao clicar nos botões das cadeiras e do semestre', async () => {
    const user = userEvent.setup()
    const onMudarStatus = vi.fn()
    const onMudarPrioridade = vi.fn()
    const onConcluirSemestre = vi.fn()

    const { container } = render(
      <Fluxograma
        itens={ITENS_TESTE}
        modo="aluno"
        onMudarStatus={onMudarStatus}
        onMudarPrioridade={onMudarPrioridade}
        onConcluirSemestre={onConcluirSemestre}
      />,
    )

    // Verifica que nenhum .react-flow__node ficou com pointer-events: none inline
    const rfNodes = container.querySelectorAll<HTMLElement>('.react-flow__node')
    expect(rfNodes.length).toBeGreaterThan(0)
    rfNodes.forEach((nodeEl) => {
      expect(nodeEl.style.pointerEvents).not.toBe('none')
    })

    // Clica no botão "Concl." dentro do nó da disciplina
    await user.click(screen.getByRole('button', { name: 'Concl.' }))
    expect(onMudarStatus).toHaveBeenCalledWith('fd-alg', 'CONCLUIDA')

    // Altera prioridade P1..P5 dentro do nó da disciplina
    await user.selectOptions(screen.getByRole('combobox', { name: 'Prioridade de Algoritmos' }), '5')
    expect(onMudarPrioridade).toHaveBeenCalledWith('fd-alg', 5)

    // Clica em "Concluir" no cabeçalho do 1º semestre
    await user.click(screen.getByRole('button', { name: /Concluir/i }))
    expect(onConcluirSemestre).toHaveBeenCalledWith(1)
  })
})
