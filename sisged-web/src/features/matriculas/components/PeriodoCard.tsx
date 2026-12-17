import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, Plus, Trash2, Users, X } from 'lucide-react'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { Badge } from '../../../components/ui/Badge'
import type { BadgeTone } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { EmptyState } from '../../../components/ui/EmptyState'
import { FormError } from '../../../components/ui/FormError'
import { ConfirmModal } from '../../../components/ui/Modal'
import { Spinner } from '../../../components/ui/Spinner'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import type { NovoHorario, Oferta, PeriodoMatricula, Turno } from '../../../types/matricula'
import type { EstadoPeriodo } from '../../../utils/horarios'
import { DIAS, SLOTS, TURNOS, estadoDoPeriodo, formatarData, rotuloHorario } from '../../../utils/horarios'
import {
  useAlterarPeriodo,
  useAtualizarOferta,
  useAtualizarPeriodo,
  useExcluirOferta,
  useOfertas,
  useResumoPeriodo,
} from '../useMatriculas'
import { NovaOfertaForm } from './NovaOfertaForm'

const ESTADO: Record<EstadoPeriodo, { label: string; tone: BadgeTone }> = {
  ABERTO: { label: 'Matrícula aberta', tone: 'green' },
  AGENDADO: { label: 'Abertura agendada', tone: 'amber' },
  FORA_DO_PRAZO: { label: 'Prazo encerrado', tone: 'amber' },
  NAO_INICIADO: { label: 'Não iniciado', tone: 'slate' },
  FINALIZADO: { label: 'Finalizado', tone: 'slate' },
}

const DIA_OPTIONS = DIAS.map((d, i) => ({ value: String(i), label: d }))
const TURNO_OPTIONS = TURNOS.map((t) => ({ value: t.value, label: t.label }))
const SLOT_OPTIONS = SLOTS.map((s, i) => ({ value: String(i), label: s }))
const HORARIO_PADRAO: NovoHorario = { dia_semana: 0, turno: 'MANHA', slot_inicio: 0, slot_fim: 1 }

const inputClass =
  'h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100'

export function PeriodoCard({ periodo }: { periodo: PeriodoMatricula }) {
  const [expandido, setExpandido] = useState(false)
<<<<<<< HEAD
  const [confirmarFinalizacao, setConfirmarFinalizacao] = useState(false)
  const alterar = useAlterarPeriodo()
  const ofertas = useOfertas(expandido ? periodo.id : '')
  const excluir = useExcluirOferta(periodo.id)
  const toast = useToast()

=======
  const [editandoPeriodo, setEditandoPeriodo] = useState(false)
  const [semestreEdit, setSemestreEdit] = useState(periodo.semestre_letivo)
  const [inicioEdit, setInicioEdit] = useState(periodo.data_inicio.slice(0, 10))
  const [fimEdit, setFimEdit] = useState(periodo.data_fim.slice(0, 10))

  const [ofertaEditandoId, setOfertaEditandoId] = useState<string | null>(null)
  const [horariosEdit, setHorariosEdit] = useState<NovoHorario[]>([])
  const [erroHorarioLocal, setErroHorarioLocal] = useState<string | null>(null)

  const [confirmarFinalizacao, setConfirmarFinalizacao] = useState(false)

  const alterar = useAlterarPeriodo()
  const atualizarPeriodo = useAtualizarPeriodo()
  const atualizarOferta = useAtualizarOferta(periodo.id)
  const ofertas = useOfertas(expandido ? periodo.id : '')
  const resumo = useResumoPeriodo(periodo.id, expandido || periodo.iniciado || Boolean(periodo.finalizado_em))
  const excluir = useExcluirOferta(periodo.id)
  const toast = useToast()

>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  const estadoCodigo = estadoDoPeriodo(periodo)
  const estado = ESTADO[estadoCodigo]
  const finalizado = Boolean(periodo.finalizado_em)
  const bloqueado = periodo.iniciado || finalizado
  const jaOfertadas = new Set((ofertas.data ?? []).map((o) => o.fluxo_disciplina_id))

  const demandaPorOferta = useMemo(() => {
    const mapa = new Map<string, { enviadas: number; rascunhos: number }>()
    for (const item of resumo.data?.demanda_por_oferta ?? []) {
      mapa.set(item.oferta_id, { enviadas: item.enviadas, rascunhos: item.rascunhos })
    }
    return mapa
  }, [resumo.data])

  function abrirEdicaoPeriodo() {
    atualizarPeriodo.reset()
    setSemestreEdit(periodo.semestre_letivo)
    setInicioEdit(periodo.data_inicio.slice(0, 10))
    setFimEdit(periodo.data_fim.slice(0, 10))
    setEditandoPeriodo(true)
  }

  function salvarEdicaoPeriodo(event: FormEvent) {
    event.preventDefault()
    atualizarPeriodo.mutate(
      {
        id: periodo.id,
        dados: {
          semestre_letivo: semestreEdit.trim(),
          data_inicio: inicioEdit,
          data_fim: fimEdit,
        },
      },
      {
        onSuccess: () => {
          setEditandoPeriodo(false)
          toast.success('Período de matrícula atualizado.')
        },
      },
    )
  }

  function abrirEdicaoOferta(oferta: Oferta) {
    atualizarOferta.reset()
    setErroHorarioLocal(null)
    setOfertaEditandoId(oferta.id)
    setHorariosEdit(
      oferta.horarios.length > 0
        ? oferta.horarios.map((h) => ({
            dia_semana: h.dia_semana,
            turno: h.turno,
            slot_inicio: h.slot_inicio,
            slot_fim: h.slot_fim,
          }))
        : [{ ...HORARIO_PADRAO }],
    )
  }

  function alterarHorarioEdit(indice: number, parcial: Partial<NovoHorario>) {
    setHorariosEdit((atual) => atual.map((h, i) => (i === indice ? { ...h, ...parcial } : h)))
  }

  function salvarHorariosOferta(event: FormEvent, ofertaId: string) {
    event.preventDefault()
    setErroHorarioLocal(null)
    const vistos = new Set<string>()
    for (const h of horariosEdit) {
      if (h.slot_inicio > h.slot_fim) {
        setErroHorarioLocal('O slot inicial não pode ser posterior ao final.')
        return
      }
      const chave = `${h.dia_semana}-${h.turno}`
      if (vistos.has(chave)) {
        setErroHorarioLocal('Não pode haver dois horários no mesmo dia e turno.')
        return
      }
      vistos.add(chave)
    }

    atualizarOferta.mutate(
      { ofertaId, horarios: horariosEdit },
      {
        onSuccess: () => {
          setOfertaEditandoId(null)
          toast.success('Horários da oferta atualizados.')
        },
      },
    )
  }

  return (
    <Card
      title={
        <span className="flex flex-wrap items-center gap-3">
          Período {periodo.semestre_letivo}
          <Badge tone={estado.tone}>{estado.label}</Badge>
          {resumo.data && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Users size={13} />
              {resumo.data.total_matriculas_enviadas} enviada(s) · {resumo.data.total_matriculas_rascunho} em rascunho
            </span>
          )}
        </span>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {!bloqueado && (
            <ActionButton
              variant="secondary"
              onClick={() => (editandoPeriodo ? setEditandoPeriodo(false) : abrirEdicaoPeriodo())}
            >
              {editandoPeriodo ? 'Cancelar edição' : 'Editar período'}
            </ActionButton>
          )}
          <ActionButton variant="secondary" onClick={() => setExpandido((v) => !v)}>
            {expandido ? 'Ocultar ofertas' : 'Ver ofertas'}
          </ActionButton>
<<<<<<< HEAD
          {finalizado ? null : periodo.iniciado ? (
=======
          {finalizado ? null : estadoCodigo === 'AGENDADO' ? (
            <ActionButton
              variant="secondary"
              disabled={alterar.isPending}
              onClick={() => alterar.mutate(
                { id: periodo.id, acao: 'desagendar' },
                { onSuccess: () => toast.success('Agendamento cancelado. As ofertas foram mantidas.') },
              )}
            >
              Cancelar agendamento
            </ActionButton>
          ) : periodo.iniciado ? (
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
            <ActionButton
              variant="danger"
              disabled={alterar.isPending}
              onClick={() => setConfirmarFinalizacao(true)}
            >
              Finalizar
            </ActionButton>
          ) : (
            <ActionButton
              disabled={alterar.isPending}
              onClick={() =>
                alterar.mutate(
                  { id: periodo.id, acao: 'iniciar' },
<<<<<<< HEAD
                  { onSuccess: () => toast.success(`Período ${periodo.semestre_letivo} iniciado.`) },
=======
                  {
                    onSuccess: (p) => toast.success(
                      p.estado === 'AGENDADO'
                        ? `Abertura agendada para ${formatarData(p.data_inicio)}.`
                        : `Período ${p.semestre_letivo} iniciado.`,
                    ),
                  },
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
                )
              }
            >
              Iniciar matrícula
            </ActionButton>
          )}
        </div>
      }
    >
      <p className="text-sm text-slate-500">
        {formatarData(periodo.data_inicio)} a {formatarData(periodo.data_fim)}
        {periodo.finalizado_em && (
          <span> · Encerrado em {new Date(periodo.finalizado_em).toLocaleString('pt-BR')}</span>
        )}
      </p>

      {!bloqueado && editandoPeriodo && (
        <form
          onSubmit={salvarEdicaoPeriodo}
          className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
        >
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Semestre letivo
            <input
              className={`${inputClass} block w-32`}
              maxLength={20}
              value={semestreEdit}
              onChange={(e) => setSemestreEdit(e.target.value)}
              required
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Início
            <input
              type="date"
              className={`${inputClass} block`}
              value={inicioEdit}
              onChange={(e) => setInicioEdit(e.target.value)}
              required
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            Fim
            <input
              type="date"
              className={`${inputClass} block`}
              min={inicioEdit || undefined}
              value={fimEdit}
              onChange={(e) => setFimEdit(e.target.value)}
              required
            />
          </label>
          <ActionButton type="submit" disabled={atualizarPeriodo.isPending}>
            {atualizarPeriodo.isPending ? 'Salvando...' : 'Salvar período'}
          </ActionButton>
          <FormError message={errorOrNull(atualizarPeriodo.error)} />
        </form>
      )}

      <div className="mt-3 space-y-3">
        <FormError message={errorOrNull(alterar.error)} />
      </div>

      {expandido && (
        <div className="mt-5 space-y-4">
          {bloqueado && (
            <Alert tone="info">
              {finalizado
                ? 'Este período foi finalizado e suas ofertas são somente leitura.'
                : 'Com o período iniciado, as ofertas não podem mais ser alteradas.'}
            </Alert>
          )}
          {ofertas.isPending && <Spinner label="Carregando ofertas..." />}
          {ofertas.error && <Alert tone="error">{getErrorMessage(ofertas.error)}</Alert>}
          {ofertas.data?.length === 0 && <EmptyState>Nenhuma disciplina ofertada ainda.</EmptyState>}

          <ul className="space-y-2">
<<<<<<< HEAD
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
                  disabled={bloqueado || excluir.isPending}
                  onClick={() => excluir.mutate(oferta.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
=======
            {ofertas.data?.map((oferta) => {
              const demanda = demandaPorOferta.get(oferta.id)
              const editandoEsta = !bloqueado && ofertaEditandoId === oferta.id
              return (
                <li key={oferta.id} className="space-y-3 rounded-lg bg-slate-50 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {oferta.disciplina?.nome ?? 'Disciplina'}
                        </p>
                        {oferta.semestre && <Badge>{oferta.semestre}º sem.</Badge>}
                        {demanda && (demanda.enviadas > 0 || demanda.rascunhos > 0) && (
                          <Badge tone={demanda.enviadas > 0 ? 'green' : 'slate'}>
                            {demanda.enviadas} confirmada(s)
                            {demanda.rascunhos > 0 ? ` · ${demanda.rascunhos} rascunho` : ''}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 flex flex-wrap gap-1">
                        {oferta.horarios.length === 0 && <Badge>Sem horário</Badge>}
                        {oferta.horarios.map((h) => (
                          <Badge key={h.id} tone="blue">
                            {rotuloHorario(h)}
                          </Badge>
                        ))}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!bloqueado && (
                        <button
                          type="button"
                          aria-label="Editar horários da oferta"
                          title="Editar horários"
                          onClick={() => (editandoEsta ? setOfertaEditandoId(null) : abrirEdicaoOferta(oferta))}
                          className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Remover oferta"
                        disabled={bloqueado || excluir.isPending}
                        onClick={() => excluir.mutate(oferta.id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {editandoEsta && (
                    <form
                      onSubmit={(e) => salvarHorariosOferta(e, oferta.id)}
                      className="space-y-2 rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <p className="text-xs font-semibold text-slate-600">Editar horários da oferta</p>
                      {horariosEdit.map((h, i) => (
                        <div key={i} className="flex flex-wrap items-center gap-2">
                          <CompactSelect
                            aria-label="Dia da semana"
                            options={DIA_OPTIONS}
                            value={String(h.dia_semana)}
                            onChange={(e) => alterarHorarioEdit(i, { dia_semana: Number(e.target.value) })}
                          />
                          <CompactSelect
                            aria-label="Turno"
                            options={TURNO_OPTIONS}
                            value={h.turno}
                            onChange={(e) => alterarHorarioEdit(i, { turno: e.target.value as Turno })}
                          />
                          <span className="text-xs text-slate-500">de</span>
                          <CompactSelect
                            aria-label="Slot inicial"
                            options={SLOT_OPTIONS}
                            value={String(h.slot_inicio)}
                            onChange={(e) => alterarHorarioEdit(i, { slot_inicio: Number(e.target.value) })}
                          />
                          <span className="text-xs text-slate-500">até</span>
                          <CompactSelect
                            aria-label="Slot final"
                            options={SLOT_OPTIONS}
                            value={String(h.slot_fim)}
                            onChange={(e) => alterarHorarioEdit(i, { slot_fim: Number(e.target.value) })}
                          />
                          {horariosEdit.length > 1 && (
                            <button
                              type="button"
                              aria-label="Remover horário"
                              onClick={() => setHorariosEdit((atual) => atual.filter((_, j) => j !== i))}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <ActionButton
                          variant="secondary"
                          onClick={() => setHorariosEdit((atual) => [...atual, { ...HORARIO_PADRAO }])}
                        >
                          <Plus size={14} /> Horário
                        </ActionButton>
                        <ActionButton type="submit" disabled={atualizarOferta.isPending}>
                          {atualizarOferta.isPending ? 'Salvando...' : 'Salvar horários'}
                        </ActionButton>
                        <ActionButton variant="secondary" onClick={() => setOfertaEditandoId(null)}>
                          Cancelar
                        </ActionButton>
                      </div>
                      <FormError message={erroHorarioLocal ?? errorOrNull(atualizarOferta.error)} />
                    </form>
                  )}
                </li>
              )
            })}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
          </ul>
          <FormError message={errorOrNull(excluir.error)} />

          {!bloqueado && (
            <NovaOfertaForm periodoId={periodo.id} fluxoId={periodo.fluxo_id} jaOfertadas={jaOfertadas} />
          )}
        </div>
      )}

      <ConfirmModal
        open={confirmarFinalizacao}
        title="Finalizar período de matrícula"
<<<<<<< HEAD
        message={`Encerrar definitivamente o período ${periodo.semestre_letivo}? Após finalizar, ele não poderá ser reaberto nem ter ofertas alteradas.`}
=======
        message={`Encerrar definitivamente o período ${periodo.semestre_letivo}? As matrículas enviadas serão efetivadas e ingressantes sem matrícula receberão alocação automática nas ofertas do 1º semestre.`}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
        confirmLabel="Finalizar período"
        variant="danger"
        loading={alterar.isPending}
        onConfirm={() =>
          alterar.mutate(
            { id: periodo.id, acao: 'finalizar' },
            {
              onSuccess: () => {
                setConfirmarFinalizacao(false)
                toast.info(`Período ${periodo.semestre_letivo} finalizado.`)
              },
              onError: () => setConfirmarFinalizacao(false),
            },
          )
        }
        onCancel={() => setConfirmarFinalizacao(false)}
      />
    </Card>
  )
}
