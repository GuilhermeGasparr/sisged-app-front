import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { FormError } from '../../../components/ui/FormError'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import type { NovoHorario, Turno } from '../../../types/matricula'
import { DIAS, SLOTS, TURNOS } from '../../../utils/horarios'
import { useFluxos } from '../../fluxos/useFluxos'
import { useCriarOferta } from '../useMatriculas'

const HORARIO_INICIAL: NovoHorario = { dia_semana: 0, turno: 'MANHA', slot_inicio: 0, slot_fim: 1 }

const DIA_OPTIONS = DIAS.map((d, i) => ({ value: String(i), label: d }))
const TURNO_OPTIONS = TURNOS.map((t) => ({ value: t.value, label: t.label }))
const SLOT_OPTIONS = SLOTS.map((s, i) => ({ value: String(i), label: s }))

type Props = {
  periodoId: string
  fluxoId: string
  /** fluxo_disciplina_id já ofertados neste período. */
  jaOfertadas: Set<string>
}

export function NovaOfertaForm({ periodoId, fluxoId, jaOfertadas }: Props) {
  const fluxos = useFluxos()
  const criar = useCriarOferta()

  const [fluxoDisciplinaId, setFluxoDisciplinaId] = useState('')
  const [horarios, setHorarios] = useState<NovoHorario[]>([{ ...HORARIO_INICIAL }])
  const [erroLocal, setErroLocal] = useState<string | null>(null)

  function alterar(indice: number, parcial: Partial<NovoHorario>) {
    setHorarios((atual) => atual.map((h, i) => (i === indice ? { ...h, ...parcial } : h)))
  }

  function enviar(event: FormEvent) {
    event.preventDefault()
    setErroLocal(null)

    // Mesmas regras do backend, para avisar antes de enviar.
    const vistos = new Set<string>()
    for (const h of horarios) {
      if (h.slot_inicio > h.slot_fim) return setErroLocal('O slot inicial não pode ser posterior ao final.')
      const chave = `${h.dia_semana}-${h.turno}`
      if (vistos.has(chave)) return setErroLocal('Não pode haver dois horários no mesmo dia e turno.')
      vistos.add(chave)
    }

    criar.mutate(
      { periodoId, fluxoDisciplinaId, horarios },
      {
        onSuccess: () => {
          setFluxoDisciplinaId('')
          setHorarios([{ ...HORARIO_INICIAL }])
        },
      },
    )
  }

  if (fluxos.error) {
    return <Alert tone="warning">Não foi possível listar as disciplinas do fluxo: {getErrorMessage(fluxos.error)}</Alert>
  }

  const fluxo = fluxos.data?.find((f) => f.id === fluxoId)
  const opcoes = (fluxo?.disciplinas ?? [])
    .filter((d) => !jaOfertadas.has(d.id))
    .map((d) => ({ value: d.id, label: `${d.semestre}º sem. · ${d.disciplina?.nome ?? 'Disciplina'}` }))

  return (
    <form onSubmit={enviar} className="space-y-3 rounded-xl bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-800">Ofertar disciplina</p>
      <CompactSelect
        aria-label="Disciplina a ofertar"
        className="w-full"
        placeholder={fluxos.isPending ? 'Carregando...' : 'Selecione a disciplina'}
        options={opcoes}
        value={fluxoDisciplinaId}
        onChange={(e) => setFluxoDisciplinaId(e.target.value)}
        required
      />

      {horarios.map((h, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          <CompactSelect
            aria-label="Dia da semana"
            options={DIA_OPTIONS}
            value={String(h.dia_semana)}
            onChange={(e) => alterar(i, { dia_semana: Number(e.target.value) })}
          />
          <CompactSelect
            aria-label="Turno"
            options={TURNO_OPTIONS}
            value={h.turno}
            onChange={(e) => alterar(i, { turno: e.target.value as Turno })}
          />
          <span className="text-xs text-slate-500">de</span>
          <CompactSelect
            aria-label="Slot inicial"
            options={SLOT_OPTIONS}
            value={String(h.slot_inicio)}
            onChange={(e) => alterar(i, { slot_inicio: Number(e.target.value) })}
          />
          <span className="text-xs text-slate-500">até</span>
          <CompactSelect
            aria-label="Slot final"
            options={SLOT_OPTIONS}
            value={String(h.slot_fim)}
            onChange={(e) => alterar(i, { slot_fim: Number(e.target.value) })}
          />
          {horarios.length > 1 && (
            <button
              type="button"
              aria-label="Remover horário"
              onClick={() => setHorarios((atual) => atual.filter((_, j) => j !== i))}
              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <X size={15} />
            </button>
          )}
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        <ActionButton
          variant="secondary"
          onClick={() => setHorarios((atual) => [...atual, { ...HORARIO_INICIAL }])}
        >
          <Plus size={14} /> Horário
        </ActionButton>
        <ActionButton type="submit" disabled={!fluxoDisciplinaId || criar.isPending}>
          {criar.isPending ? 'Salvando...' : 'Ofertar'}
        </ActionButton>
      </div>
      <FormError message={erroLocal ?? errorOrNull(criar.error)} />
    </form>
  )
}
