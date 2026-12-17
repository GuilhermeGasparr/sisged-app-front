import type { Edge, Node } from '@xyflow/react'
import { MarkerType } from '@xyflow/react'
import type { Area } from '../../types/disciplina'
import type { FluxoDisciplina, ItemCatalogo, StatusProgresso, TipoDisciplina } from '../../types/fluxo'
import type { StatusDisciplina } from '../../types/progresso'

export type ModoFluxograma = 'aluno' | 'coordenador'

export type EstadoVisualDisciplina =
  | 'CONCLUIDA'
  | 'CURSANDO'
  | 'DISPONIVEL'
  | 'BLOQUEADA'
  | 'NEUTRA'

export type DisciplinaGrafoItem = {
  id: string
  codigo?: string
  nome: string
  creditos?: number
  semestre: number
  tipo: TipoDisciplina
  pre_requisitos: string[]
  areas: Area[]
  progresso: StatusProgresso | null
  prioridade: number | null
}

export type FiltrosGrafoState = {
  busca: string
  dependenciaIds: string[]
  modoDependencia: 'ocultar' | 'esmaecer'
  status: 'TODOS' | 'CONCLUIDA' | 'CURSANDO' | 'DISPONIVEL' | 'BLOQUEADA'
  tipo: 'TODOS' | TipoDisciplina
  areaId: string
}

export const FILTROS_INICIAIS: FiltrosGrafoState = {
  busca: '',
  dependenciaIds: [],
  modoDependencia: 'ocultar',
  status: 'TODOS',
  tipo: 'TODOS',
  areaId: '',
}

export type DisciplinaNodeData = {
  item: DisciplinaGrafoItem
  modo: ModoFluxograma
  estado: EstadoVisualDisciplina
  optativasDesbloqueadas: string[]
  preRequisitosNomes: string[]
  esmaecida: boolean
  emFocoDependencia: boolean
  selecionadaFiltro: boolean
  semestreRecomendado?: number
  ehCaminhoCritico?: boolean
  desabilitadaMutacao?: boolean
  onMudarStatus?: (id: string, novoStatus: StatusDisciplina) => void
  onMudarPrioridade?: (id: string, peso: number | null) => void
  onAlternarFiltroDependencia?: (id: string) => void
}

export type SemestreHeaderNodeData = {
  semestre: number
  totalDisciplinas: number
  totalCreditos: number
  maxCreditos?: number
  modo: ModoFluxograma
  todasConcluidas: boolean
  algumaMarcada: boolean
  ocupado?: boolean
  onConcluirSemestre?: (semestre: number) => void
  onLimparSemestre?: (semestre: number) => void
}

export type DisciplinaFlowNode = Node<DisciplinaNodeData, 'disciplina'>
export type SemestreHeaderFlowNode = Node<SemestreHeaderNodeData, 'semestreHeader'>
export type FluxogramaNode = DisciplinaFlowNode | SemestreHeaderFlowNode

export function adaptarCatalogoParaGrafo(itens: ItemCatalogo[]): DisciplinaGrafoItem[] {
  return itens.map((item) => ({
    id: item.fluxo_disciplina_id,
    codigo: item.disciplina.codigo,
    nome: item.disciplina.nome,
    creditos: item.disciplina.creditos,
    semestre: item.semestre,
    tipo: item.tipo,
    pre_requisitos: item.pre_requisitos,
    areas: item.areas,
    progresso: item.progresso,
    prioridade: item.prioridade,
  }))
}

export function adaptarFluxoParaGrafo(itens: FluxoDisciplina[]): DisciplinaGrafoItem[] {
  return itens.map((item) => ({
    id: item.id,
    codigo: item.disciplina?.codigo,
    nome: item.disciplina?.nome ?? 'Disciplina',
    creditos: item.disciplina?.creditos,
    semestre: item.semestre,
    tipo: item.tipo,
    pre_requisitos: item.pre_requisitos,
    areas: item.areas,
    progresso: null,
    prioridade: null,
  }))
}

export function calcularEstadoVisual(
  item: DisciplinaGrafoItem,
  porId: Map<string, DisciplinaGrafoItem>,
  modo: ModoFluxograma,
): EstadoVisualDisciplina {
  if (modo === 'coordenador') return 'NEUTRA'
  if (item.progresso === 'CONCLUIDA') return 'CONCLUIDA'
  if (item.progresso === 'CURSANDO') return 'CURSANDO'
  const temPreRequisitoPendente = item.pre_requisitos.some(
    (reqId) => porId.get(reqId)?.progresso !== 'CONCLUIDA',
  )
  return temPreRequisitoPendente ? 'BLOQUEADA' : 'DISPONIVEL'
}

/**
 * RF08 / US08: Mapeia cada disciplina obrigatória para os nomes das disciplinas optativas
 * que ela desbloqueia (como pré-requisito direto).
 */
export function calcularOptativasDesbloqueadas(itens: DisciplinaGrafoItem[]): Map<string, string[]> {
  const porId = new Map(itens.map((i) => [i.id, i]))
  const mapa = new Map<string, string[]>()

  for (const item of itens) {
    if (item.tipo !== 'OPTATIVA') continue
    for (const reqId of item.pre_requisitos) {
      const req = porId.get(reqId)
      if (!req || req.tipo !== 'OBRIGATORIA') continue
      const lista = mapa.get(reqId) ?? []
      if (!lista.includes(item.nome)) lista.push(item.nome)
      mapa.set(reqId, lista)
    }
  }

  for (const [key, nomes] of mapa.entries()) {
    mapa.set(
      key,
      [...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })),
    )
  }

  return mapa
}

export type CadeiaDependencias = {
  cadeiaIds: Set<string>
  ancestraisIds: Set<string>
  descendentesIds: Set<string>
  selecionadasIds: Set<string>
}

/**
 * RF07 / US07: Calcula a cadeia transitiva completa (pré-requisitos e pós-requisitos
 * diretos e indiretos) para uma ou mais disciplinas selecionadas.
 */
export function calcularCadeiaDependencias(
  itens: DisciplinaGrafoItem[],
  selecionadas: string[],
): CadeiaDependencias {
  const porId = new Map(itens.map((i) => [i.id, i]))
  const dependentesPorId = new Map<string, string[]>()

  for (const item of itens) {
    for (const reqId of item.pre_requisitos) {
      dependentesPorId.set(reqId, [...(dependentesPorId.get(reqId) ?? []), item.id])
    }
  }

  const selecionadasIds = new Set(selecionadas.filter((id) => porId.has(id)))
  const ancestraisIds = new Set<string>()
  const descendentesIds = new Set<string>()

  // BFS para cima (pré-requisitos diretos e indiretos)
  const filaUp = [...selecionadasIds]
  const visitUp = new Set<string>(selecionadasIds)
  while (filaUp.length > 0) {
    const atual = filaUp.shift()!
    for (const reqId of porId.get(atual)?.pre_requisitos ?? []) {
      if (!porId.has(reqId) || visitUp.has(reqId)) continue
      visitUp.add(reqId)
      ancestraisIds.add(reqId)
      filaUp.push(reqId)
    }
  }

  // BFS para baixo (pós-requisitos diretos e indiretos)
  const filaDown = [...selecionadasIds]
  const visitDown = new Set<string>(selecionadasIds)
  while (filaDown.length > 0) {
    const atual = filaDown.shift()!
    for (const depId of dependentesPorId.get(atual) ?? []) {
      if (!porId.has(depId) || visitDown.has(depId)) continue
      visitDown.add(depId)
      descendentesIds.add(depId)
      filaDown.push(depId)
    }
  }

  const cadeiaIds = new Set<string>([...selecionadasIds, ...ancestraisIds, ...descendentesIds])
  return { cadeiaIds, ancestraisIds, descendentesIds, selecionadasIds }
}

export function filtrosEstaoAtivos(filtros: FiltrosGrafoState): boolean {
  return (
    filtros.busca.trim().length > 0 ||
    filtros.dependenciaIds.length > 0 ||
    filtros.status !== 'TODOS' ||
    filtros.tipo !== 'TODOS' ||
    filtros.areaId !== ''
  )
}

export type ResultadoFiltroGrafo = {
  visiveisIds: Set<string>
  destacadosIds: Set<string>
  cadeia: CadeiaDependencias
  ativo: boolean
}

export function aplicarFiltrosGrafo(
  itens: DisciplinaGrafoItem[],
  filtros: FiltrosGrafoState,
  estadoPorId: Map<string, EstadoVisualDisciplina>,
): ResultadoFiltroGrafo {
  const ativo = filtrosEstaoAtivos(filtros)
  const cadeia = calcularCadeiaDependencias(itens, filtros.dependenciaIds)
  const termo = filtros.busca.trim().toLowerCase()
  const temFiltroDep = cadeia.selecionadasIds.size > 0

  const correspondentes = new Set<string>()
  for (const item of itens) {
    if (temFiltroDep && !cadeia.cadeiaIds.has(item.id)) continue
    if (filtros.tipo !== 'TODOS' && item.tipo !== filtros.tipo) continue
    if (filtros.status !== 'TODOS' && estadoPorId.get(item.id) !== filtros.status) continue
    if (filtros.areaId && !item.areas.some((a) => a.id === filtros.areaId)) continue
    if (termo) {
      const texto = `${item.codigo ?? ''} ${item.nome}`.toLowerCase()
      if (!texto.includes(termo)) continue
    }
    correspondentes.add(item.id)
  }

  // No modo "esmaecer" do filtro de dependências (sem outros filtros de corte), mantém todos no canvas mas destaca a cadeia
  const apenasEsmaecer =
    temFiltroDep &&
    filtros.modoDependencia === 'esmaecer' &&
    filtros.tipo === 'TODOS' &&
    filtros.status === 'TODOS' &&
    !filtros.areaId &&
    !termo

  const visiveisIds = apenasEsmaecer ? new Set(itens.map((i) => i.id)) : correspondentes

  return {
    visiveisIds,
    destacadosIds: correspondentes,
    cadeia,
    ativo,
  }
}

export type LayoutOptions = {
  itens: DisciplinaGrafoItem[]
  modo: ModoFluxograma
  filtros: FiltrosGrafoState
  maxCreditosSemestre?: number
  recomendacaoPorId?: Map<string, number>
  caminhoCriticoIds?: Set<string>
  desabilitadaMutacao?: boolean
  onMudarStatus?: (id: string, novoStatus: StatusDisciplina) => void
  onMudarPrioridade?: (id: string, peso: number | null) => void
  onAlternarFiltroDependencia?: (id: string) => void
  onConcluirSemestre?: (semestre: number) => void
  onLimparSemestre?: (semestre: number) => void
}

const COL_GAP_X = 320
const ROW_GAP_Y = 178
const HEADER_Y = 0
const FIRST_NODE_Y = 78

export function gerarLayoutFluxograma(opts: LayoutOptions): {
  nodes: FluxogramaNode[]
  edges: Edge[]
  resultadoFiltro: ResultadoFiltroGrafo
} {
  const { itens, modo, filtros } = opts
  const porId = new Map(itens.map((i) => [i.id, i]))
  const estadoPorId = new Map(itens.map((i) => [i.id, calcularEstadoVisual(i, porId, modo)]))
  const optativasPorId = calcularOptativasDesbloqueadas(itens)
  const resultadoFiltro = aplicarFiltrosGrafo(itens, filtros, estadoPorId)

  const visiveis = itens.filter((i) => resultadoFiltro.visiveisIds.has(i.id))

  // Agrupa visíveis por semestre em ordem crescente
  const grupos = new Map<number, DisciplinaGrafoItem[]>()
  for (const item of visiveis) {
    grupos.set(item.semestre, [...(grupos.get(item.semestre) ?? []), item])
  }
  const semestresOrdenados = [...grupos.entries()].sort(([a], [b]) => a - b)

  // Para totais do cabeçalho, considera o semestre completo no modo aluno (ou visíveis)
  const todosPorSemestre = new Map<number, DisciplinaGrafoItem[]>()
  for (const item of itens) {
    todosPorSemestre.set(item.semestre, [...(todosPorSemestre.get(item.semestre) ?? []), item])
  }

  const nodes: FluxogramaNode[] = []

  semestresOrdenados.forEach(([semestre, lista], colIndex) => {
    const x = colIndex * COL_GAP_X
    const listaCompleta = todosPorSemestre.get(semestre) ?? lista
    const totalCreditos = listaCompleta.reduce((acc, i) => acc + (i.creditos ?? 0), 0)

    nodes.push({
      id: `semestre-header-${semestre}`,
      type: 'semestreHeader',
      position: { x, y: HEADER_Y },
      draggable: false,
      selectable: false,
      focusable: false,
<<<<<<< HEAD
=======
      style: { pointerEvents: 'all' },
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
      data: {
        semestre,
        totalDisciplinas: listaCompleta.length,
        totalCreditos,
        maxCreditos: opts.maxCreditosSemestre,
        modo,
        todasConcluidas: listaCompleta.every((i) => i.progresso === 'CONCLUIDA'),
        algumaMarcada: listaCompleta.some((i) => i.progresso !== null),
        ocupado: opts.desabilitadaMutacao,
        onConcluirSemestre: opts.onConcluirSemestre,
        onLimparSemestre: opts.onLimparSemestre,
      },
    })

    const ordenada = [...lista].sort((a, b) => {
      if (a.tipo !== b.tipo) return a.tipo === 'OBRIGATORIA' ? -1 : 1
      return a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })
    })

    ordenada.forEach((item, rowIndex) => {
      const esmaecida = !resultadoFiltro.destacadosIds.has(item.id)
      const emFocoDependencia =
        resultadoFiltro.cadeia.selecionadasIds.size > 0 && resultadoFiltro.cadeia.cadeiaIds.has(item.id)
      const selecionadaFiltro = resultadoFiltro.cadeia.selecionadasIds.has(item.id)

      nodes.push({
        id: item.id,
        type: 'disciplina',
        position: { x, y: FIRST_NODE_Y + rowIndex * ROW_GAP_Y },
        draggable: false,
<<<<<<< HEAD
=======
        selectable: true,
        style: { pointerEvents: 'all' },
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
        data: {
          item,
          modo,
          estado: estadoPorId.get(item.id) ?? 'NEUTRA',
          optativasDesbloqueadas: optativasPorId.get(item.id) ?? [],
          preRequisitosNomes: item.pre_requisitos.map((reqId) => porId.get(reqId)?.nome ?? 'Disciplina'),
          esmaecida,
          emFocoDependencia,
          selecionadaFiltro,
          semestreRecomendado: opts.recomendacaoPorId?.get(item.id),
          ehCaminhoCritico: opts.caminhoCriticoIds?.has(item.id) ?? false,
          desabilitadaMutacao: opts.desabilitadaMutacao,
          onMudarStatus: opts.onMudarStatus,
          onMudarPrioridade: opts.onMudarPrioridade,
          onAlternarFiltroDependencia: opts.onAlternarFiltroDependencia,
        },
      })
    })
  })

  // Constrói arestas direcionadas pré-requisito -> pós-requisito
  const edges: Edge[] = []
  for (const item of visiveis) {
    for (const reqId of item.pre_requisitos) {
      if (!resultadoFiltro.visiveisIds.has(reqId)) continue
      const req = porId.get(reqId)
      const concluido = modo === 'aluno' && req?.progresso === 'CONCLUIDA'
      const ambosDestacados =
        resultadoFiltro.destacadosIds.has(reqId) && resultadoFiltro.destacadosIds.has(item.id)
      const naRecomendacao =
        Boolean(opts.recomendacaoPorId?.has(reqId)) && Boolean(opts.recomendacaoPorId?.has(item.id))
      const naCadeiaAtiva =
        resultadoFiltro.cadeia.selecionadasIds.size > 0 &&
        resultadoFiltro.cadeia.cadeiaIds.has(reqId) &&
        resultadoFiltro.cadeia.cadeiaIds.has(item.id)

      let stroke = '#94a3b8' // slate-400
      let strokeWidth = 1.75
      let animated = false

      if (naRecomendacao) {
        stroke = '#4f46e5' // indigo-600
        strokeWidth = 2.5
        animated = true
      } else if (naCadeiaAtiva) {
        stroke = '#2563eb' // blue-600
        strokeWidth = 2.4
      } else if (concluido) {
        stroke = '#10b981' // emerald-500
        strokeWidth = 2
      } else if (modo === 'aluno') {
        stroke = '#cbd5e1' // slate-300
      }

      edges.push({
        id: `${reqId}->${item.id}`,
        source: reqId,
        target: item.id,
        type: 'smoothstep',
        animated,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 16,
          height: 16,
          color: stroke,
        },
        style: {
          stroke,
          strokeWidth,
          opacity: ambosDestacados ? 1 : 0.18,
          strokeDasharray: !concluido && modo === 'aluno' && !naCadeiaAtiva && !naRecomendacao ? '5 3' : undefined,
        },
      })
    }
  }

  return { nodes, edges, resultadoFiltro }
}
