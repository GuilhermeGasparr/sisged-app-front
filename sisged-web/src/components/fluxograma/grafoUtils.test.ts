import { describe, expect, it } from 'vitest'
import {
  FILTROS_INICIAIS,
  aplicarFiltrosGrafo,
  calcularCadeiaDependencias,
  calcularEstadoVisual,
  calcularOptativasDesbloqueadas,
  gerarLayoutFluxograma,
} from './grafoUtils'
import type { DisciplinaGrafoItem } from './grafoUtils'

const AREA_IA = { id: 'area-ia', curso_id: 'c1', nome: 'Inteligência Artificial' }
const AREA_ENG = { id: 'area-eng', curso_id: 'c1', nome: 'Engenharia de Software' }

const GRAFO_EXEMPLO: DisciplinaGrafoItem[] = [
  {
    id: 'alg',
    codigo: 'CC101',
    nome: 'Algoritmos',
    creditos: 4,
    semestre: 1,
    tipo: 'OBRIGATORIA',
    pre_requisitos: [],
    areas: [],
    progresso: 'CONCLUIDA',
    prioridade: null,
  },
  {
    id: 'calc1',
    codigo: 'CC102',
    nome: 'Cálculo I',
    creditos: 4,
    semestre: 1,
    tipo: 'OBRIGATORIA',
    pre_requisitos: [],
    areas: [],
    progresso: null,
    prioridade: null,
  },
  {
    id: 'ed',
    codigo: 'CC201',
    nome: 'Estruturas de Dados',
    creditos: 4,
    semestre: 2,
    tipo: 'OBRIGATORIA',
    pre_requisitos: ['alg'],
    areas: [],
    progresso: 'CURSANDO',
    prioridade: 5,
  },
  {
    id: 'ia',
    codigo: 'CC301',
    nome: 'Inteligência Artificial',
    creditos: 4,
    semestre: 3,
    tipo: 'OBRIGATORIA',
    pre_requisitos: ['ed'],
    areas: [AREA_IA],
    progresso: null,
    prioridade: null,
  },
  {
    id: 'ml',
    codigo: 'CC401',
    nome: 'Machine Learning',
    creditos: 4,
    semestre: 4,
    tipo: 'OPTATIVA',
    pre_requisitos: ['ia'],
    areas: [AREA_IA],
    progresso: null,
    prioridade: null,
  },
  {
    id: 'visao',
    codigo: 'CC402',
    nome: 'Visão Computacional',
    creditos: 4,
    semestre: 4,
    tipo: 'OPTATIVA',
    pre_requisitos: ['ia'],
    areas: [AREA_IA],
    progresso: null,
    prioridade: null,
  },
  {
    id: 'es',
    codigo: 'CC302',
    nome: 'Engenharia de Software',
    creditos: 4,
    semestre: 3,
    tipo: 'OBRIGATORIA',
    pre_requisitos: ['calc1'],
    areas: [AREA_ENG],
    progresso: null,
    prioridade: null,
  },
]

describe('grafoUtils (React Flow Fluxograma)', () => {
  it('mapeia corretamente disciplinas obrigatórias que desbloqueiam optativas (US08)', () => {
    const mapa = calcularOptativasDesbloqueadas(GRAFO_EXEMPLO)
    expect(mapa.get('ia')).toEqual(['Machine Learning', 'Visão Computacional'])
    expect(mapa.has('alg')).toBe(false)
    expect(mapa.has('ml')).toBe(false)
  })

  it('isola a cadeia transitiva completa de pré e pós-requisitos diretos e indiretos (US07)', () => {
    const cadeia = calcularCadeiaDependencias(GRAFO_EXEMPLO, ['ed'])
    // Ancestrais: alg | Selecionada: ed | Descendentes: ia, ml, visao | Fora: calc1, es
    expect([...cadeia.ancestraisIds]).toEqual(['alg'])
    expect([...cadeia.descendentesIds].sort()).toEqual(['ia', 'ml', 'visao'])
    expect(cadeia.cadeiaIds.has('calc1')).toBe(false)
    expect(cadeia.cadeiaIds.has('es')).toBe(false)
  })

  it('oculta disciplinas não relacionadas quando filtro de dependências está ativo e restaura ao limpar', () => {
    const porId = new Map(GRAFO_EXEMPLO.map((i) => [i.id, i]))
    const estados = new Map(GRAFO_EXEMPLO.map((i) => [i.id, calcularEstadoVisual(i, porId, 'aluno')]))

    const filtrado = aplicarFiltrosGrafo(
      GRAFO_EXEMPLO,
      { ...FILTROS_INICIAIS, dependenciaIds: ['ed'], modoDependencia: 'ocultar' },
      estados,
    )
    expect(filtrado.ativo).toBe(true)
    expect(filtrado.visiveisIds.size).toBe(5)
    expect(filtrado.visiveisIds.has('calc1')).toBe(false)
    expect(filtrado.visiveisIds.has('es')).toBe(false)

    const limpo = aplicarFiltrosGrafo(GRAFO_EXEMPLO, FILTROS_INICIAIS, estados)
    expect(limpo.ativo).toBe(false)
    expect(limpo.visiveisIds.size).toBe(GRAFO_EXEMPLO.length)
  })

  it('gera nós em colunas por semestre sem sobreposição e arestas direcionadas pré -> pós', () => {
    const { nodes, edges } = gerarLayoutFluxograma({
      itens: GRAFO_EXEMPLO,
      modo: 'aluno',
      filtros: FILTROS_INICIAIS,
    })

    const discNodes = nodes.filter((n) => n.type === 'disciplina')
    expect(discNodes).toHaveLength(GRAFO_EXEMPLO.length)

    // Sem sobreposição de coordenadas (X, Y)
    const coords = new Set(discNodes.map((n) => `${n.position.x},${n.position.y}`))
    expect(coords.size).toBe(discNodes.length)

    // Semestre 1 tem X menor que Semestre 2, que tem X menor que Semestre 3
    const xAlg = discNodes.find((n) => n.id === 'alg')!.position.x
    const xEd = discNodes.find((n) => n.id === 'ed')!.position.x
    const xIa = discNodes.find((n) => n.id === 'ia')!.position.x
    expect(xAlg).toBeLessThan(xEd)
    expect(xEd).toBeLessThan(xIa)

    // Aresta alg -> ed existe e está verde (alg concluída)
    const edgeAlgEd = edges.find((e) => e.id === 'alg->ed')
    expect(edgeAlgEd).toBeDefined()
    expect(edgeAlgEd?.style?.stroke).toBe('#10b981')
  })
})
