import { Lock, TriangleAlert } from 'lucide-react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Badge } from '../../../components/ui/Badge'
import { ConfirmModal, Modal } from '../../../components/ui/Modal'
import type { DependenteAfetadoInfo, PreRequisitoPendenteInfo } from '../../../types/progresso'

export type BloqueioInfo = {
  disciplinaNome: string
  preRequisitos: PreRequisitoPendenteInfo[]
  mensagemCustom?: string
}

export type CascataInfo = {
  titulo: string
  descricao: string
  dependentes: DependenteAfetadoInfo[]
  confirmar: () => void
}

export function BloqueioPreRequisitoModal({
  info,
  onClose,
}: {
  info: BloqueioInfo | null
  onClose: () => void
}) {
  const nomes = info?.preRequisitos.map((p) => p.nome).join(', ') ?? ''
  const mensagem =
    info?.mensagemCustom ??
    `Não é possível selecionar ${info?.disciplinaNome ?? 'esta disciplina'}. Pré-requisito pendente: ${nomes}`

  return (
    <Modal
      open={Boolean(info)}
      title="Pré-requisito pendente"
      onClose={onClose}
      size="sm"
      footer={<ActionButton onClick={onClose}>Entendi</ActionButton>}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
          <Lock size={18} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="text-sm font-medium">{mensagem}</p>
        </div>

        {info && info.preRequisitos.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Conclua primeiro:
            </p>
            <ul className="space-y-1.5">
              {info.preRequisitos.map((req) => (
                <li
                  key={req.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"
                >
                  <span className="font-medium text-slate-800">{req.nome}</span>
                  <Badge tone={req.status === 'CURSANDO' ? 'blue' : 'slate'}>
                    {req.status === 'CURSANDO' ? 'Cursando' : 'Pendente'}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  )
}

export function CascataProgressoModal({
  info,
  loading,
  onClose,
}: {
  info: CascataInfo | null
  loading: boolean
  onClose: () => void
}) {
  return (
    <ConfirmModal
      open={Boolean(info)}
      title={info?.titulo ?? 'Reverter disciplinas dependentes'}
      confirmLabel="Reverter em cascata"
      variant="danger"
      loading={loading}
      onConfirm={() => info?.confirmar()}
      onCancel={onClose}
      message={
        info ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-sm">{info.descricao}</p>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Disciplinas que voltarão para Pendente:
            </p>
            <ul className="max-h-48 space-y-1.5 overflow-y-auto">
              {info.dependentes.map((dep) => (
                <li
                  key={dep.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-sm"
                >
                  <span className="font-medium text-slate-800">{dep.nome}</span>
                  <Badge tone={dep.status === 'CONCLUIDA' ? 'green' : 'blue'}>
                    {dep.status === 'CONCLUIDA' ? 'Concluída' : 'Cursando'}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        ) : null
      }
    />
  )
}
