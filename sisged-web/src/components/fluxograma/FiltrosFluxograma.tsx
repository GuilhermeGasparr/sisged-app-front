import { Filter, GitBranch, Search, Sparkles, X } from 'lucide-react'
import type { Area } from '../../types/disciplina'
import type { TipoDisciplina } from '../../types/fluxo'
import { ActionButton } from '../ui/ActionButton'
import { CompactSelect } from '../ui/CompactSelect'
import { FILTROS_INICIAIS, filtrosEstaoAtivos } from './grafoUtils'
import type { DisciplinaGrafoItem, FiltrosGrafoState, ModoFluxograma } from './grafoUtils'

type Props = {
  itens: DisciplinaGrafoItem[]
  areas: Area[]
  modo: ModoFluxograma
  filtros: FiltrosGrafoState
  totalVisiveis: number
  onChange: (proximos: FiltrosGrafoState) => void
}

const STATUS_OPTIONS = [
  { value: 'TODOS', label: 'Todos os status' },
  { value: 'CONCLUIDA', label: 'Concluídas' },
  { value: 'CURSANDO', label: 'Cursando' },
  { value: 'DISPONIVEL', label: 'Disponíveis' },
  { value: 'BLOQUEADA', label: 'Bloqueadas' },
]

const TIPO_OPTIONS = [
  { value: 'TODOS', label: 'Obrig. e Opt.' },
  { value: 'OBRIGATORIA', label: 'Apenas Obrigatórias' },
  { value: 'OPTATIVA', label: 'Apenas Optativas' },
]

export function FiltrosFluxograma({ itens, areas, modo, filtros, totalVisiveis, onChange }: Props) {
  const porId = new Map(itens.map((i) => [i.id, i]))
  const ativo = filtrosEstaoAtivos(filtros)

  const disponiveisDependencia = itens
    .filter((i) => !filtros.dependenciaIds.includes(i.id))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' }))
    .map((i) => ({
      value: i.id,
      label: `${i.semestre}º sem. · ${i.codigo ? `${i.codigo} - ` : ''}${i.nome}`,
    }))

  function adicionarDependencia(id: string) {
    if (!id || filtros.dependenciaIds.includes(id)) return
    onChange({ ...filtros, dependenciaIds: [...filtros.dependenciaIds, id] })
  }

  function removerDependencia(id: string) {
    onChange({ ...filtros, dependenciaIds: filtros.dependenciaIds.filter((item) => item !== id) })
  }

  function limparFiltros() {
    onChange({ ...FILTROS_INICIAIS })
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            aria-label="Buscar disciplina por nome ou código"
            placeholder="Buscar disciplina ou código..."
            value={filtros.busca}
            onChange={(e) => onChange({ ...filtros, busca: e.target.value })}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          />
        </div>

        <CompactSelect
          aria-label="Filtrar cadeia de dependências de uma disciplina"
          className="min-w-52 max-w-xs"
          placeholder="Filtrar dependências de..."
          options={disponiveisDependencia}
          value=""
          disabled={disponiveisDependencia.length === 0}
          onChange={(e) => adicionarDependencia(e.target.value)}
        />

        {modo === 'aluno' && (
          <CompactSelect
            aria-label="Filtrar por status"
            options={STATUS_OPTIONS}
            value={filtros.status}
            onChange={(e) =>
              onChange({ ...filtros, status: e.target.value as FiltrosGrafoState['status'] })
            }
          />
        )}

        <CompactSelect
          aria-label="Filtrar por tipo de disciplina"
          options={TIPO_OPTIONS}
          value={filtros.tipo}
          onChange={(e) => onChange({ ...filtros, tipo: e.target.value as 'TODOS' | TipoDisciplina })}
        />

        {areas.length > 0 && (
          <CompactSelect
            aria-label="Filtrar por área de interesse"
            placeholder="Todas as áreas"
            options={areas.map((a) => ({ value: a.id, label: a.nome }))}
            value={filtros.areaId}
            onChange={(e) => onChange({ ...filtros, areaId: e.target.value })}
          />
        )}

        {ativo && (
          <ActionButton variant="secondary" onClick={limparFiltros}>
            <X size={14} />
            Limpar Filtro
          </ActionButton>
        )}
      </div>

      {/* Chips de disciplinas selecionadas no filtro transitivo de dependências (RF07 / US07) */}
      {filtros.dependenciaIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-blue-800">
            <GitBranch size={13} />
            Cadeia de dependências (pré e pós-requisitos):
          </span>
          {filtros.dependenciaIds.map((id) => (
            <span
              key={id}
              className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 font-semibold text-white"
            >
              {porId.get(id)?.nome ?? 'Disciplina'}
              <button
                type="button"
                aria-label={`Remover ${porId.get(id)?.nome ?? 'disciplina'} do filtro`}
                onClick={() => removerDependencia(id)}
                className="rounded-full p-0.5 hover:bg-blue-700"
              >
                <X size={11} />
              </button>
            </span>
          ))}

          <div className="ml-auto flex items-center gap-1 rounded-lg bg-white p-0.5 ring-1 ring-blue-200">
            <button
              type="button"
              onClick={() => onChange({ ...filtros, modoDependencia: 'ocultar' })}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                filtros.modoDependencia === 'ocultar'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ocultar demais
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...filtros, modoDependencia: 'esmaecer' })}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                filtros.modoDependencia === 'esmaecer'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Esmaecer demais
            </button>
          </div>
        </div>
      )}

      {/* Legenda visual imediata ("ao bater o olho" — RNF01 & RF08) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          {modo === 'aluno' && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded border-2 border-emerald-400 bg-emerald-50" />
                Concluída
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded border-2 border-blue-400 bg-blue-50" />
                Cursando
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded border-2 border-slate-300 bg-white" />
                Disponível
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded border-2 border-slate-200 bg-slate-100" />
                Bloqueada
              </span>
            </>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded border-2 border-dashed border-violet-400 bg-violet-50" />
            Optativa
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
              <Sparkles size={9} />
              *N
            </span>
            Desbloqueia optativas (passe o mouse)
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-medium text-slate-500">
          <Filter size={12} />
          Exibindo <strong className="text-slate-800">{totalVisiveis}</strong> de {itens.length}
        </span>
      </div>
    </div>
  )
}
