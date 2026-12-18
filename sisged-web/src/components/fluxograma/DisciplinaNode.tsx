import { Handle, Position } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'
import { Flame, GitBranch, Lock, Sparkles } from 'lucide-react'
import type { StatusDisciplina } from '../../types/progresso'
import type { DisciplinaFlowNode, EstadoVisualDisciplina } from './grafoUtils'

const ESTILO_ESTADO: Record<EstadoVisualDisciplina, string> = {
  CONCLUIDA: 'border-emerald-400 bg-emerald-50/90 text-slate-900',
  CURSANDO: 'border-blue-400 bg-blue-50/90 text-slate-900',
  DISPONIVEL: 'border-slate-300 bg-white text-slate-900 hover:border-blue-400',
  BLOQUEADA: 'border-slate-200 bg-slate-100/90 text-slate-600',
  NEUTRA: 'border-slate-300 bg-white text-slate-900',
}

const BADGE_ESTADO: Record<EstadoVisualDisciplina, { label: string; cls: string }> = {
  CONCLUIDA: { label: 'Concluída', cls: 'bg-emerald-100 text-emerald-800' },
  CURSANDO: { label: 'Cursando', cls: 'bg-blue-100 text-blue-800' },
  DISPONIVEL: { label: 'Disponível', cls: 'bg-slate-100 text-slate-700' },
  BLOQUEADA: { label: 'Bloqueada', cls: 'bg-amber-100 text-amber-800' },
  NEUTRA: { label: '', cls: '' },
}

const STATUS_BTNS: { value: StatusDisciplina; label: string; activeCls: string }[] = [
  { value: 'PENDENTE', label: 'Pend.', activeCls: 'bg-slate-700 text-white' },
  { value: 'CURSANDO', label: 'Curs.', activeCls: 'bg-blue-600 text-white' },
  { value: 'CONCLUIDA', label: 'Concl.', activeCls: 'bg-emerald-600 text-white' },
]

export function DisciplinaNode({ data }: NodeProps<DisciplinaFlowNode>) {
  const { item, modo, estado, optativasDesbloqueadas } = data
  const optativa = item.tipo === 'OPTATIVA'
  const bloqueada = estado === 'BLOQUEADA'
  const statusAtual: StatusDisciplina = item.progresso ?? 'PENDENTE'
  const badge = BADGE_ESTADO[estado]

  const borderStyle = optativa ? 'border-dashed border-2' : 'border-solid border-2'
  const ringStyle = data.selecionadaFiltro
    ? 'ring-3 ring-blue-500 ring-offset-2'
    : data.semestreRecomendado !== undefined
      ? 'ring-3 ring-indigo-500 ring-offset-1'
      : ''

  return (
    <div
      className={`relative w-[260px] rounded-xl p-3 shadow-sm transition ${borderStyle} ${ESTILO_ESTADO[estado]} ${ringStyle} ${
        data.esmaecida ? 'opacity-25' : 'opacity-100'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="size-2.5! border-2! border-white! bg-slate-400!"
      />

      {/* RF08 / US08: Indicador visual destacado no canto superior direito para obrigatórias que desbloqueiam optativas */}
      {optativasDesbloqueadas.length > 0 && (
        <div className="nodrag nopan group/opt absolute -right-2.5 -top-2.5 z-20">
          <button
            type="button"
            aria-label={`Desbloqueia ${optativasDesbloqueadas.length} optativa(s): ${optativasDesbloqueadas.join(', ')}`}
            className="flex items-center gap-0.5 rounded-full border border-violet-300 bg-violet-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-400"
          >
            <Sparkles size={10} />
            <span>*{optativasDesbloqueadas.length}</span>
          </button>

          <div
            role="tooltip"
            className="pointer-events-none absolute right-0 top-7 z-30 hidden w-56 rounded-xl border border-violet-200 bg-slate-900 p-2.5 text-left text-xs text-white shadow-xl group-focus-within/opt:block group-hover/opt:block"
          >
            <p className="font-semibold text-violet-200">Optativas desbloqueadas:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-100">
              {optativasDesbloqueadas.map((nomeOpt) => (
                <li key={nomeOpt}>{nomeOpt}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Cabeçalho: código + nome + badge de status */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {item.codigo && (
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                {item.codigo}
              </span>
            )}
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                optativa ? 'bg-violet-100 text-violet-700' : 'bg-slate-200/70 text-slate-700'
              }`}
            >
              {optativa ? 'Optativa' : 'Obrigatória'}
            </span>
          </div>
          <h3
            title={item.nome}
            className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900"
          >
            <button type="button" className="nodrag nopan text-left hover:text-blue-700 hover:underline"
              aria-label={`Detalhes de ${item.nome}`} onClick={() => data.onAbrirDetalhes?.(item.id)}>
              {item.nome}
            </button>
          </h3>
        </div>

        {modo === 'aluno' && badge.label && (
          <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
            {bloqueada && <Lock size={10} className="mr-0.5 inline" />}
            {badge.label}
          </span>
        )}
      </div>

      {/* Metadados: créditos, áreas, recomendação, caminho crítico */}
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {item.creditos !== undefined && (
          <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
            {item.creditos} créd.
          </span>
        )}
        {item.areas.slice(0, 2).map((area) => (
          <span
            key={area.id}
            className="max-w-[110px] truncate rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700"
          >
            {area.nome}
          </span>
        ))}
        {item.areas.length > 2 && (
          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
            +{item.areas.length - 2}
          </span>
        )}
        {data.semestreRecomendado !== undefined && (
          <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            Rec. Sem. +{data.semestreRecomendado}
          </span>
        )}
        {data.ehCaminhoCritico && (
          <span
            title="Disciplina no caminho crítico (atrasa a formatura se postergada)"
            className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700"
          >
            <Flame size={10} />
            Crítica
          </span>
        )}
      </div>

      {/* Controles interativos (Aluno: status + prioridade + filtro; Coordenador: filtro de cadeia) */}
      <div className="nodrag nopan mt-2.5 flex items-center gap-1.5 border-t border-slate-200/70 pt-2">
        {modo === 'aluno' && data.onMudarStatus ? (
          <div
            role="group"
            aria-label={`Status de ${item.nome}`}
            className="grid flex-1 grid-cols-3 gap-0.5 rounded-md bg-slate-200/70 p-0.5"
          >
            {STATUS_BTNS.map((opt) => {
              const ativo = statusAtual === opt.value
              const indisponivel = bloqueada && opt.value !== 'PENDENTE'
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={ativo}
                  disabled={data.desabilitadaMutacao}
                  onClick={() => data.onMudarStatus?.(item.id, opt.value)}
                  className={`rounded px-1 py-1 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    ativo
                      ? opt.activeCls
                      : indisponivel
                        ? 'text-slate-400 hover:bg-amber-50 hover:text-amber-800'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        ) : (
          <span className="flex-1 truncate text-[10px] text-slate-400">
            {data.preRequisitosNomes.length > 0
              ? `${data.preRequisitosNomes.length} pré-req.`
              : 'Sem pré-requisitos'}
          </span>
        )}

        {modo === 'aluno' && data.onMudarPrioridade && (
          <select
            aria-label={`Prioridade de ${item.nome}`}
            title="Peso de prioridade (1 a 5)"
            value={item.prioridade ? String(item.prioridade) : ''}
            onChange={(e) => data.onMudarPrioridade?.(item.id, e.target.value ? Number(e.target.value) : null)}
            className="h-6 rounded border border-slate-200 bg-white px-1 text-[10px] font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="">P–</option>
            {[1, 2, 3, 4, 5].map((p) => (
              <option key={p} value={String(p)}>
                P{p}
              </option>
            ))}
          </select>
        )}

        {data.onAlternarFiltroDependencia && (
          <button
            type="button"
            aria-label={`Filtrar cadeia de dependências de ${item.nome}`}
            aria-pressed={data.selecionadaFiltro}
            title={
              data.selecionadaFiltro
                ? 'Remover do filtro de dependências'
                : 'Filtrar cadeia de pré e pós-requisitos'
            }
            onClick={() => data.onAlternarFiltroDependencia?.(item.id)}
            className={`flex size-6 shrink-0 items-center justify-center rounded border transition ${
              data.selecionadaFiltro
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-600'
            }`}
          >
            <GitBranch size={12} />
          </button>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="size-2.5! border-2! border-white! bg-slate-400!"
      />
    </div>
  )
}
