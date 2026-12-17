import type { NodeProps } from '@xyflow/react'
import { CheckCheck, RotateCcw } from 'lucide-react'
import type { SemestreHeaderFlowNode } from './grafoUtils'

export function SemestreHeaderNode({ data }: NodeProps<SemestreHeaderFlowNode>) {
  const excedeLimite = data.maxCreditos !== undefined && data.totalCreditos > data.maxCreditos

  return (
    <div className="w-[260px] rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-xs backdrop-blur-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
          {data.semestre}º Semestre
        </span>
        <span
          className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
            excedeLimite ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
          }`}
        >
          {data.totalCreditos}
          {data.maxCreditos ? ` / ${data.maxCreditos}` : ''} créd.
        </span>
      </div>

      {data.modo === 'aluno' && (data.onConcluirSemestre || data.onLimparSemestre) && (
        <div className="nodrag nopan mt-1.5 flex items-center justify-between gap-1 border-t border-slate-100 pt-1.5">
          <span className="text-[11px] text-slate-400">{data.totalDisciplinas} disc.</span>
          <div className="flex items-center gap-1">
            {!data.todasConcluidas && data.onConcluirSemestre && (
              <button
                type="button"
                disabled={data.ocupado}
                onClick={() => data.onConcluirSemestre?.(data.semestre)}
                className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
              >
                <CheckCheck size={11} />
                Concluir
              </button>
            )}
            {data.algumaMarcada && data.onLimparSemestre && (
              <button
                type="button"
                disabled={data.ocupado}
                onClick={() => data.onLimparSemestre?.(data.semestre)}
                className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-50"
              >
                <RotateCcw size={10} />
                Limpar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
