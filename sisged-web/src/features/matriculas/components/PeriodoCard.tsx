import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { Badge } from '../../../components/ui/Badge'
import type { BadgeTone } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/EmptyState'
import { FormError } from '../../../components/ui/FormError'
import { Spinner } from '../../../components/ui/Spinner'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import type { EstadoPeriodo } from '../../../utils/horarios'
import type { PeriodoMatricula } from '../../../types/matricula'
import { estadoDoPeriodo, formatarData, rotuloHorario } from '../../../utils/horarios'
import { useAlterarPeriodo, useExcluirOferta, useOfertas } from '../useMatriculas'
import { NovaOfertaForm } from './NovaOfertaForm'

const ESTADO: Record<EstadoPeriodo, { label: string; tone: BadgeTone }> = {
  ABERTO: { label: 'Matrícula aberta', tone: 'green' },
  FORA_DO_PRAZO: { label: 'Iniciado (fora do prazo)', tone: 'amber' },
  NAO_INICIADO: { label: 'Não iniciado', tone: 'slate' },
}

export function PeriodoCard({ periodo }: { periodo: PeriodoMatricula }) {
  const [expandido, setExpandido] = useState(false)
  const alterar = useAlterarPeriodo()
  const ofertas = useOfertas(expandido ? periodo.id : '')
  const excluir = useExcluirOferta(periodo.id)

  const estado = ESTADO[estadoDoPeriodo(periodo)]
  const jaOfertadas = new Set((ofertas.data ?? []).map((o) => o.fluxo_disciplina_id))

  return (
    <Card
      title={
        <span className="flex items-center gap-3">
          Período {periodo.semestre_letivo}
          <Badge tone={estado.tone}>{estado.label}</Badge>
        </span>
      }
      actions={
        <div className="flex items-center gap-2">
          <ActionButton variant="secondary" onClick={() => setExpandido((v) => !v)}>
            {expandido ? 'Ocultar ofertas' : 'Ver ofertas'}
          </ActionButton>
          {periodo.iniciado ? (
            <ActionButton
              variant="danger"
              disabled={alterar.isPending}
              onClick={() => alterar.mutate({ id: periodo.id, acao: 'finalizar' })}
            >
              Finalizar
            </ActionButton>
          ) : (
            <ActionButton disabled={alterar.isPending} onClick={() => alterar.mutate({ id: periodo.id, acao: 'iniciar' })}>
              Iniciar matrícula
            </ActionButton>
          )}
        </div>
      }
    >
      <p className="text-sm text-slate-500">
        {formatarData(periodo.data_inicio)} a {formatarData(periodo.data_fim)}
      </p>
      <div className="mt-3 space-y-3">
        <FormError message={errorOrNull(alterar.error)} />
      </div>

      {expandido && (
        <div className="mt-5 space-y-4">
          {periodo.iniciado && (
            <Alert tone="info">Com o período iniciado, as ofertas não podem mais ser alteradas.</Alert>
          )}
          {ofertas.isPending && <Spinner label="Carregando ofertas..." />}
          {ofertas.error && <Alert tone="error">{getErrorMessage(ofertas.error)}</Alert>}
          {ofertas.data?.length === 0 && <EmptyState>Nenhuma disciplina ofertada ainda.</EmptyState>}

          <ul className="space-y-2">
            {ofertas.data?.map((oferta) => (
              <li key={oferta.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{oferta.disciplina?.nome ?? 'Disciplina'}</p>
                  <p className="mt-1 flex flex-wrap gap-1">
                    {oferta.horarios.length === 0 && <Badge>Sem horário</Badge>}
                    {oferta.horarios.map((h) => (
                      <Badge key={h.id} tone="blue">
                        {rotuloHorario(h)}
                      </Badge>
                    ))}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Remover oferta"
                  disabled={periodo.iniciado || excluir.isPending}
                  onClick={() => excluir.mutate(oferta.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
          <FormError message={errorOrNull(excluir.error)} />

          {!periodo.iniciado && (
            <NovaOfertaForm periodoId={periodo.id} fluxoId={periodo.fluxo_id} jaOfertadas={jaOfertadas} />
          )}
        </div>
      )}
    </Card>
  )
}
