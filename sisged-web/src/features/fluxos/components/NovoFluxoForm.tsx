import { useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Card } from '../../../components/ui/Card'
import { FormError } from '../../../components/ui/FormError'
import { errorOrNull } from '../../../lib/errors'
import { useCriarFluxo } from '../useFluxos'

const inputClass =
  'h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'

export function NovoFluxoForm({ onCriado }: { onCriado: (fluxoId: string) => void }) {
  const criar = useCriarFluxo()
  const [nome, setNome] = useState('')
  const [ingresso, setIngresso] = useState('')
  const [maxCreditos, setMaxCreditos] = useState('24')
  const [modeloBase, setModeloBase] = useState(false)

  function enviar(event: FormEvent) {
    event.preventDefault()
    criar.mutate(
      { nome: nome.trim(), ingresso: ingresso.trim(), max_creditos_semestre: Number(maxCreditos), eh_modelo_base: modeloBase },
      {
        onSuccess: (fluxo) => {
          setNome('')
          setIngresso('')
          setModeloBase(false)
          onCriado(fluxo.id)
        },
      },
    )
  }

  return (
    <Card title="Novo fluxo curricular">
      <form onSubmit={enviar} className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Nome
          <input
            className={`${inputClass} block w-64`}
            placeholder="Fluxo 2027.1"
            minLength={3}
            maxLength={150}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Ingresso
          <input
            className={`${inputClass} block w-28`}
            placeholder="2027.1"
            pattern="\d{4}\.[12]"
            title="Use o formato AAAA.1 ou AAAA.2"
            value={ingresso}
            onChange={(e) => setIngresso(e.target.value)}
            required
          />
        </label>
        <label className="space-y-1 text-xs font-semibold text-slate-600">
          Máx. créditos/semestre
          <input
            type="number"
            min={1}
            max={100}
            className={`${inputClass} block w-28`}
            value={maxCreditos}
            onChange={(e) => setMaxCreditos(e.target.value)}
            required
          />
        </label>
        <label className="flex h-9 items-center gap-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={modeloBase} onChange={(e) => setModeloBase(e.target.checked)} />
          Modelo base
        </label>
        <ActionButton type="submit" disabled={criar.isPending}>
          {criar.isPending ? 'Criando...' : 'Criar fluxo'}
        </ActionButton>
      </form>
      <div className="mt-3">
        <FormError message={errorOrNull(criar.error)} />
      </div>
    </Card>
  )
}
