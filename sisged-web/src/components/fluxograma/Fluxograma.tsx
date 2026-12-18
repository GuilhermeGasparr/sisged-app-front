import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useStore,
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
import { DetalhesDisciplina } from './DetalhesDisciplina'
import { DisciplinaNode } from './DisciplinaNode'
import { EditarStatusFiltrado } from './EditarStatusFiltrado'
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
  const { fitView, setViewport } = useReactFlow()
  const [mostrarMiniMap, setMostrarMiniMap] = useState(false)
  const largura = useStore(state => state.width)
  const cabecalhos = nodes.filter(n => n.type === 'semestreHeader')
  const larguraGrafo = (cabecalhos.at(-1)?.position.x ?? 0) + 260
  const alvo = nodes.find(n => n.type === 'disciplina' && n.data.selecionadaFiltro)
  const inicio = alvo?.position.x ?? 0
  const focarColuna = useCallback((x: number, duration: number) => {
    const zoom = Math.min(1, Math.max(0.6, (largura - 32) / 260))
    const esquerda = Math.min(x * zoom, Math.max(0, larguraGrafo * zoom - largura + 36))
    void setViewport({ x: 18 - esquerda, y: 16, zoom }, { duration })
  }, [largura, larguraGrafo, setViewport])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (largura && (largura < 600 || larguraGrafo > largura * 1.35)) {
        focarColuna(inicio, 0)
      } else {
        void fitView({ padding: 0.09, duration: 180, maxZoom: 1.05 })
      }
    }, 30)
    return () => window.clearTimeout(timer)
  }, [fitView, fitTrigger, largura, larguraGrafo, inicio, focarColuna])

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-end gap-1 border-b border-slate-200 bg-slate-50 p-1.5 sm:gap-1.5 sm:p-2">
        <select aria-label="Ir ao semestre" value="" onChange={event => focarColuna(Number(event.target.value), 220)}
          className="mr-auto h-8 min-w-0 rounded-lg border border-slate-200 bg-white px-1 sm:px-2 text-xs font-semibold text-slate-700">
          <option disabled value="">Ir ao semestre</option>
          {cabecalhos.map(n => <option key={n.id} value={n.position.x}>{n.data.semestre}º semestre</option>)}
        </select>
        <button type="button" title="Voltar à leitura por semestre" onClick={() => focarColuna(inicio, 220)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50">
          Ampliar
        </button>
        <button
          type="button"
          aria-label="Ajustar tela"
          onClick={() => void fitView({ padding: 0.16, duration: 250, maxZoom: 1.05 })}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 sm:px-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <Maximize2 size={13} />
          Ajustar<span className="hidden sm:inline">tela</span>
        </button>
        <button
          type="button"
          aria-label="Alternar mapa" aria-pressed={mostrarMiniMap}
          onClick={() => setMostrarMiniMap((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 sm:px-2.5 text-xs font-semibold shadow-xs transition ${
            mostrarMiniMap
              ? 'border-blue-200 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MapIcon size={13} />
          <span className="hidden sm:inline">Mapa</span>
        </button>
      </div>
      <div className="w-full min-h-72 flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.16, maxZoom: 1.05 }}
          minZoom={0.1}
          maxZoom={1.6}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={true}
          selectNodesOnDrag={false}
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
        </ReactFlow>
      </div>
    </div>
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
  const [detalheId, setDetalheId] = useState<string | null>(null)
  const detalhe = detalheId ? itens.find(i => i.id === detalheId) : undefined
  const [filtros, setFiltros] = useState<FiltrosGrafoState>(FILTROS_INICIAIS)

  const alternarFiltroDependencia = useCallback((id: string) => {
    setFiltros((atual) => ({
      ...atual,
      dependenciaIds: atual.dependenciaIds.includes(id)
        ? atual.dependenciaIds.filter((x) => x !== id)
        : [...atual.dependenciaIds, id],
    }))
  }, [setFiltros])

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
        onAbrirDetalhes: setDetalheId,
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
    <div id="meu-fluxograma" className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Fluxograma da matriz</h2>
        <p className="mt-1 text-sm text-slate-500">Selecione o nome de uma disciplina para ver detalhes. Arraste o fundo para navegar.</p>
      </div>
      {detalhe && <DetalhesDisciplina
        key={detalhe.id}
        item={detalhe}
        itens={itens}
        aluno={modo === 'aluno'}
        selecionada={filtros.dependenciaIds.includes(detalhe.id)}
        ocupado={desabilitadaMutacao}
        onAbrir={setDetalheId}
        onFechar={() => setDetalheId(null)}
        onFiltrar={alternarFiltroDependencia}
        onMudarStatus={onMudarStatus}
        onMudarPrioridade={onMudarPrioridade}
      />}
      <FiltrosFluxograma
        itens={itens}
        areas={areas}
        modo={modo}
        filtros={filtros}
        totalVisiveis={totalDisciplinasVisiveis}
        onChange={setFiltros}
      />

      {modo === 'aluno' && resultadoFiltro.ativo && onMudarStatus && (
        <EditarStatusFiltrado
          key={fitTrigger}
          itens={itens.filter(i => resultadoFiltro.destacadosIds.has(i.id))}
          preferida={filtros.dependenciaIds.at(-1)}
          ocupado={desabilitadaMutacao}
          onMudarStatus={onMudarStatus}
        />
      )}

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
          className="h-[510px] sm:h-[640px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm"
        >
          <ReactFlowProvider>
            <CanvasInterno nodes={nodes} edges={edges} fitTrigger={fitTrigger} />
          </ReactFlowProvider>
        </div>
      )}
    </div>
  )
}
