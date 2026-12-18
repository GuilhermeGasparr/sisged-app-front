import { useState } from 'react'
import type { FormEvent } from 'react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { EmptyState } from '../../../components/ui/EmptyState'
import { FormError } from '../../../components/ui/FormError'
import { ConfirmModal } from '../../../components/ui/Modal'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull } from '../../../lib/errors'
import type { Area } from '../../../types/disciplina'
import { useExcluirArea, useSalvarArea } from '../useFluxos'

const inputClass =
  'mt-1 block h-9 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'

type Props = {
  areas: Area[]
}

export function CatalogoAreas({ areas }: Props) {
  const salvar = useSalvarArea()
  const excluir = useExcluirArea()
  const toast = useToast()
  const [editandoId, setEditandoId] = useState<string>()
  const [nome, setNome] = useState('')
  const [paraExcluir, setParaExcluir] = useState<Area | null>(null)

  function preencher(area?: Area) {
    salvar.reset()
    excluir.reset()
    setEditandoId(area?.id)
    setNome(area?.nome ?? '')
  }

  const duplicada = areas.some(a => a.id !== editandoId && a.nome.trim().toLocaleLowerCase('pt-BR') === nome.trim().toLocaleLowerCase('pt-BR'))

  function enviar(event: FormEvent) {
    event.preventDefault()
    excluir.reset()
    const nomeLimpo = nome.trim()
    if (nomeLimpo.length < 2 || duplicada || ocupado) return
    salvar.mutate(
      { id: editandoId, nome: nomeLimpo },
      {
        onSuccess: (area) => {
          toast.success(editandoId ? 'Área de interesse atualizada.' : `Área "${area.nome}" criada no curso.`)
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
        toast.success(`Área "${alvo.nome}" removida do curso.`)
        if (alvo.id === editandoId) preencher()
      },
      onError: () => setParaExcluir(null),
    })
  }

  const ocupado = salvar.isPending || excluir.isPending

  return (
    <div className="space-y-3 border-t border-slate-200 pt-4">
      <p className="text-sm text-slate-500">
        Cadastre uma área mesmo sem ter um fluxo. Para vinculá-la, abra um rascunho e escolha a área no cartão da disciplina em “Edição em lista”.
      </p>

      <form onSubmit={enviar} className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 grow basis-56 text-xs font-semibold text-slate-600">
          Nome da área de interesse
          <input
            className={`${inputClass} w-full`}
            placeholder="Ex.: Inteligência Artificial e Ciência de Dados"
            minLength={2}
            maxLength={100}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </label>
        <ActionButton type="submit" disabled={ocupado || duplicada || nome.trim().length < 2}>
          {salvar.isPending ? 'Salvando...' : editandoId ? 'Salvar área' : 'Criar área'}
        </ActionButton>
        {editandoId && (
          <ActionButton variant="secondary" onClick={() => preencher()}>
            Cancelar
          </ActionButton>
        )}
      </form>

      {duplicada && <FormError message="Já existe uma área com esse nome no curso." />}
      <FormError message={errorOrNull(salvar.error ?? excluir.error)} />

      {areas.length === 0 ? (
        <EmptyState>Nenhuma área de interesse cadastrada para este curso ainda.</EmptyState>
      ) : (
        <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto">
          {areas.map((area) => (
            <li key={area.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
              <span className="min-w-0 grow basis-36 font-medium break-words text-slate-800">{area.nome}</span>
              <ActionButton variant="secondary" onClick={() => preencher(area)} disabled={ocupado}>
                Editar
              </ActionButton>
              <ActionButton variant="danger" onClick={() => setParaExcluir(area)} disabled={ocupado}>
                Excluir
              </ActionButton>
            </li>
          ))}
        </ul>
      )}

      <ConfirmModal
        open={Boolean(paraExcluir)}
        title="Excluir área de interesse"
        message={`Excluir a área "${paraExcluir?.nome ?? ''}" do curso? Ela será desvinculada das disciplinas em que estiver associada.`}
        confirmLabel="Excluir área"
        variant="danger"
        loading={excluir.isPending}
        onConfirm={confirmarExclusao}
        onCancel={() => setParaExcluir(null)}
      />
    </div>
  )
}
