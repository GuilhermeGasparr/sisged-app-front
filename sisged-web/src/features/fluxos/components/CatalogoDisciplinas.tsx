import { useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { FormError } from '../../../components/ui/FormError'
import { ConfirmModal } from '../../../components/ui/Modal'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull } from '../../../lib/errors'
import type { Disciplina } from '../../../types/disciplina'
import { useExcluirDisciplina, useSalvarDisciplina } from '../useFluxos'

const inputClass =
  'mt-1 block h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'
const VAZIO = { codigo: '', nome: '', creditos: '4' }

type Props = { disciplinas: Disciplina[]; onCriada: (id: string) => void }

export function CatalogoDisciplinas({ disciplinas, onCriada }: Props) {
  const salvar = useSalvarDisciplina()
  const excluir = useExcluirDisciplina()
  const toast = useToast()
  const [editandoId, setEditandoId] = useState<string>()
  const [campos, setCampos] = useState(VAZIO)
  const [paraExcluir, setParaExcluir] = useState<Disciplina | null>(null)

  function preencher(d?: Disciplina) {
    salvar.reset()
    excluir.reset()
    setEditandoId(d?.id)
    setCampos(d ? { codigo: d.codigo ?? '', nome: d.nome, creditos: String(d.creditos ?? 4) } : VAZIO)
  }

  function enviar(event: FormEvent) {
    event.preventDefault()
    excluir.reset()
    salvar.mutate(
      {
        id: editandoId,
        dados: { codigo: campos.codigo.trim(), nome: campos.nome.trim(), creditos: Number(campos.creditos) },
      },
      {
        onSuccess: (disciplina) => {
          toast.success(editandoId ? 'Disciplina atualizada.' : `Disciplina "${disciplina.nome}" criada no catálogo.`)
          if (!editandoId) onCriada(disciplina.id)
          preencher()
        },
      },
    )
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const alvo = paraExcluir
    salvar.reset()
    excluir.mutate(alvo.id, {
      onSuccess: () => {
        setParaExcluir(null)
        toast.success(`Disciplina "${alvo.nome}" removida do catálogo.`)
        if (alvo.id === editandoId) preencher()
      },
      onError: () => setParaExcluir(null),
    })
  }

  const ocupado = salvar.isPending || excluir.isPending

  return (
    <div className="space-y-3 border-t border-slate-200 pt-4">
      <p className="text-sm text-slate-500">O catálogo é compartilhado por todos os fluxos do curso.</p>

      <form onSubmit={enviar} className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-semibold text-slate-600">
          Código
          <input
            className={`${inputClass} w-32`}
            minLength={2}
            maxLength={20}
            value={campos.codigo}
            onChange={(e) => setCampos({ ...campos, codigo: e.target.value })}
            required
          />
        </label>
        <label className="min-w-48 flex-1 text-xs font-semibold text-slate-600">
          Nome da disciplina
          <input
            className={`${inputClass} w-full`}
            minLength={3}
            maxLength={150}
            value={campos.nome}
            onChange={(e) => setCampos({ ...campos, nome: e.target.value })}
            required
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Créditos
          <input
            type="number"
            min={1}
            max={40}
            className={`${inputClass} w-24`}
            value={campos.creditos}
            onChange={(e) => setCampos({ ...campos, creditos: e.target.value })}
            required
          />
        </label>
        <ActionButton type="submit" disabled={ocupado}>
          {salvar.isPending ? 'Salvando...' : editandoId ? 'Salvar disciplina' : 'Criar disciplina'}
        </ActionButton>
        {editandoId && (
          <ActionButton variant="secondary" onClick={() => preencher()}>
            Cancelar
          </ActionButton>
        )}
      </form>

      <FormError message={errorOrNull(salvar.error ?? excluir.error)} />

      <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
        {disciplinas.map((d) => (
          <li key={d.id} className="flex items-center gap-2 py-2 text-sm">
            <span className="min-w-0 flex-1">
              <strong>{d.codigo}</strong> {d.nome} ({d.creditos} créd.)
            </span>
            <ActionButton variant="secondary" onClick={() => preencher(d)} disabled={ocupado}>
              Editar
            </ActionButton>
            <ActionButton variant="danger" onClick={() => setParaExcluir(d)} disabled={ocupado}>
              Excluir
            </ActionButton>
          </li>
        ))}
      </ul>

      <ConfirmModal
        open={Boolean(paraExcluir)}
        title="Excluir disciplina do catálogo"
        message={`Excluir "${paraExcluir?.nome ?? ''}" do catálogo do curso?`}
        confirmLabel="Excluir"
        variant="danger"
        loading={excluir.isPending}
        onConfirm={confirmarExclusao}
        onCancel={() => setParaExcluir(null)}
      />
    </div>
  )
}
