import { useState } from 'react'
import { STATUS_OPTIONS } from '../../features/progresso/statusOptions'
import type { StatusDisciplina } from '../../types/progresso'
import { CompactSelect } from '../ui/CompactSelect'
import type { DisciplinaGrafoItem } from './grafoUtils'

type Props = {
  itens: DisciplinaGrafoItem[]
  preferida?: string
  ocupado?: boolean
  onMudarStatus: (id: string, status: StatusDisciplina) => void
}

export function EditarStatusFiltrado({ itens, preferida, ocupado, onMudarStatus }: Props) {
  const [escolha, setEscolha] = useState(preferida)
  const item = itens.find(i => i.id === escolha) ?? itens[0]
  if (!item) return null

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <label className="flex min-w-0 grow basis-72 flex-wrap items-center gap-2 text-sm font-semibold text-slate-700">
        Alterar status
        <CompactSelect
          aria-label="Disciplina filtrada"
          className="min-w-0 max-w-full flex-1 basis-56 font-normal"
          options={itens.map(i => ({ value: i.id, label: [i.codigo, i.nome].filter(Boolean).join(' · ') }))}
          value={item.id}
          onChange={event => setEscolha(event.target.value)}
          disabled={ocupado}
        />
      </label>
      <div role="group" aria-label={'Editar progresso de ' + item.nome}
        className="flex max-w-full flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {STATUS_OPTIONS.map(({ value, label, activeClass }) => {
          const ativo = (item.progresso ?? 'PENDENTE') === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={ativo}
              disabled={ocupado}
              onClick={() => onMudarStatus(item.id, value)}
              className={'rounded-md px-2 py-2 text-xs font-semibold disabled:opacity-60 ' +
                (ativo ? activeClass : 'text-slate-700 hover:bg-white')}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
