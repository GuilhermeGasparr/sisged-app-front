import { useState } from 'react'
import type { FormEvent } from 'react'
import { Card } from '../../../components/ui/Card'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { FormError } from '../../../components/ui/FormError'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import { useFluxos } from '../../fluxos/useFluxos'
import { useCriarPeriodo } from '../useMatriculas'

const inputClass =
  'h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'

export function NovoPeriodoForm() {
  const fluxos = useFluxos()
  const criar = useCriarPeriodo()

  const [fluxoId, setFluxoId] = useState('')
  const [semestre, setSemestre] = useState('')
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')

  // O backend só aceita criar período em fluxo publicado que não seja Modelo Base.
  const publicados = (fluxos.data ?? []).filter((f) => f.status === 'PUBLICADO' && !f.eh_modelo_base)

  function enviar(event: FormEvent) {
    event.preventDefault()
    criar.mutate(
      { fluxoId, dados: { semestre_letivo: semestre.trim(), data_inicio: inicio, data_fim: fim } },
      {
        onSuccess: () => {
          setSemestre('')
          setInicio('')
          setFim('')
        },
      },
    )
  }

  return (
    <Card title="Novo período de matrícula">
      {fluxos.error && (
        <div className="mb-4">
          <Alert tone="warning">
            Não foi possível listar os fluxos do curso: {getErrorMessage(fluxos.error)}
          </Alert>
        </div>
      )}
      {fluxos.data && publicados.length === 0 && (
        <div className="mb-4">
          <Alert tone="info">
            Nenhum fluxo publicado. Publique um fluxo em "Fluxos" para poder abrir um período de matrícula.
          </Alert>
        </div>
      )}
      <form onSubmit={enviar} className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Fluxo
          <CompactSelect
            aria-label="Fluxo do período"
            className="block w-56"
            placeholder={fluxos.isPending ? 'Carregando...' : 'Selecione o fluxo'}
            options={publicados.map((f) => ({ value: f.id, label: f.nome }))}
            value={fluxoId}
            onChange={(e) => setFluxoId(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Semestre letivo
          <input
            className={`${inputClass} block w-32`}
            placeholder="2027.1"
            maxLength={20}
            value={semestre}
            onChange={(e) => setSemestre(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Início
          <input
            type="date"
            className={`${inputClass} block`}
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Fim
          <input
            type="date"
            className={`${inputClass} block`}
            min={inicio || undefined}
            value={fim}
            onChange={(e) => setFim(e.target.value)}
            required
          />
        </label>
        <ActionButton type="submit" disabled={criar.isPending}>
          {criar.isPending ? 'Criando...' : 'Criar período'}
        </ActionButton>
      </form>
      <div className="mt-3">
        <FormError message={errorOrNull(criar.error)} />
      </div>
    </Card>
  )
}
