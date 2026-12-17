import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react'
import type { Edge, NodeTypes } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Map as MapIcon, Maximize2 } from 'lucide-react'
import type { Area } from '../../types/disciplina'
import type { StatusDisciplina } from '../../types/progresso'
import { ActionButton } from '../ui/ActionButton'
import { EmptyState } from '../ui/EmptyState'
import { DisciplinaNode } from './DisciplinaNode'
import { FiltrosFluxograma } from './FiltrosFluxograma'
import { SemestreHeaderNode } from './SemestreHeaderNode'
import { FILTROS_INICIAIS, gerarLayoutFluxograma } from './grafoUtils'
import type {
  DisciplinaGrafoItem,
  FiltrosGrafoState,
  FluxogramaNode,
  ModoFluxograma,
} from './grafoUtils'

const NODE_TYPES: NodeTypes = {
  disciplina: DisciplinaNode,
  semestreHeader: SemestreHeaderNode,
}

type FluxogramaProps = {
  itens: DisciplinaGrafoItem[]
  areas?: Area[]
  modo: ModoFluxograma
  maxCreditosSemestre?: number
  recomendacaoPorId?: Map<string, number>
  caminhoCriticoIds?: Set<string>
  desabilitadaMutacao?: boolean
  onMudarStatus?: (id: string, novoStatus: StatusDisciplina) => void
  onMudarPrioridade?: (id: string, peso: number | null) => void
  onConcluirSemestre?: (semestre: number) => void
  onLimparSemestre?: (semestre: number) => void
}

function corMiniMap(node: FluxogramaNode): string {
  if (node.type === 'semestreHeader') return '#e2e8f0'
  switch (node.data.estado) {
    case 'CONCLUIDA':
      return '#10b981'
    case 'CURSANDO':
      return '#3b82f6'
    case 'BLOQUEADA':
      return '#cbd5e1'
    case 'DISPONIVEL':
      return '#94a3b8'
    default:
      return '#64748b'
  }
}

function CanvasInterno({
  nodes,
  edges,
  fitTrigger,
}: {
  nodes: FluxogramaNode[]
  edges: Edge[]
  fitTrigger: string
}) {
  const { fitView } = useReactFlow()
  const [mostrarMiniMap, setMostrarMiniMap] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: 0.16, duration: 260, maxZoom: 1.05 })
    }, 30)
    return () => window.clearTimeout(timer)
  }, [fitView, fitTrigger])

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      fitView
      fitViewOptions={{ padding: 0.16, maxZoom: 1.05 }}
      minZoom={0.25}
      maxZoom={1.6}
      nodesDraggable={false}
      nodesConnectable={false}
<<<<<<< HEAD
      elementsSelectable={false}
=======
      elementsSelectable={true}
      selectNodesOnDrag={false}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#cbd5e1" />
      <Controls showInteractive={false} />
      {mostrarMiniMap && (
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => corMiniMap(node as FluxogramaNode)}
          className="rounded-xl! border! border-slate-200! bg-white/95! shadow-md!"
        />
      )}
      <Panel position="top-right" className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void fitView({ padding: 0.16, duration: 250, maxZoom: 1.05 })}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <Maximize2 size={13} />
          Ajustar tela
        </button>
        <button
          type="button"
          onClick={() => setMostrarMiniMap((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold shadow-xs transition ${
            mostrarMiniMap
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MapIcon size={13} />
          MiniMap
        </button>
      </Panel>
    </ReactFlow>
  )
}

/**
 * Componente reutilizável de Fluxograma interativo com React Flow (`@xyflow/react`).
 * Usado tanto na visão do Aluno (marcação + filtros + recomendações) quanto no Editor do Coordenador.
 */
export function Fluxograma({
  itens,
  areas = [],
  modo,
  maxCreditosSemestre,
  recomendacaoPorId,
  caminhoCriticoIds,
  desabilitadaMutacao,
  onMudarStatus,
  onMudarPrioridade,
  onConcluirSemestre,
  onLimparSemestre,
}: FluxogramaProps) {
  const [filtros, setFiltros] = useState<FiltrosGrafoState>(FILTROS_INICIAIS)

  const alternarFiltroDependencia = useCallback((id: string) => {
    setFiltros((atual) => ({
      ...atual,
      dependenciaIds: atual.dependenciaIds.includes(id)
        ? atual.dependenciaIds.filter((x) => x !== id)
        : [...atual.dependenciaIds, id],
    }))
  }, [])

  const { nodes, edges, resultadoFiltro } = useMemo(
    () =>
      gerarLayoutFluxograma({
        itens,
        modo,
        filtros,
        maxCreditosSemestre,
        recomendacaoPorId,
        caminhoCriticoIds,
        desabilitadaMutacao,
        onMudarStatus,
        onMudarPrioridade,
        onAlternarFiltroDependencia: alternarFiltroDependencia,
        onConcluirSemestre,
        onLimparSemestre,
      }),
    [
      itens,
      modo,
      filtros,
      maxCreditosSemestre,
      recomendacaoPorId,
      caminhoCriticoIds,
      desabilitadaMutacao,
      onMudarStatus,
      onMudarPrioridade,
      alternarFiltroDependencia,
      onConcluirSemestre,
      onLimparSemestre,
    ],
  )

  const totalDisciplinasVisiveis = resultadoFiltro.destacadosIds.size
  const fitTrigger = `${itens.length}-${filtros.dependenciaIds.join(',')}-${filtros.modoDependencia}-${filtros.status}-${filtros.tipo}-${filtros.areaId}-${filtros.busca}`

  return (
    <div className="space-y-4">
      <FiltrosFluxograma
        itens={itens}
        areas={areas}
        modo={modo}
        filtros={filtros}
        totalVisiveis={totalDisciplinasVisiveis}
        onChange={setFiltros}
      />

      {nodes.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <EmptyState>Nenhuma disciplina corresponde aos filtros aplicados.</EmptyState>
          <ActionButton variant="secondary" onClick={() => setFiltros(FILTROS_INICIAIS)}>
            Limpar Filtro
          </ActionButton>
        </div>
      ) : (
        <div
          aria-label="Fluxograma interativo de disciplinas"
          className="h-[640px] min-h-[480px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm"
        >
          <ReactFlowProvider>
            <CanvasInterno nodes={nodes} edges={edges} fitTrigger={fitTrigger} />
          </ReactFlowProvider>
        </div>
      )}
    </div>
  )
}
