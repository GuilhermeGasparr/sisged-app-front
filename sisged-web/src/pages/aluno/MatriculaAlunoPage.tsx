import { useMemo, useState } from 'react'
import { GradeSemanal } from '../../components/grade-semanal/GradeSemanal'
import { ActionButton } from '../../components/ui/ActionButton'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { CompactSelect } from '../../components/ui/CompactSelect'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormError } from '../../components/ui/FormError'
import { Spinner } from '../../components/ui/Spinner'
import { useToast } from '../../components/ui/useToast'
import {
  useAdicionarOferta,
  useEnviarMatricula,
  useIniciarMatricula,
  useMinhaMatricula,
  useOfertas,
  usePeriodos,
  useRemoverOferta,
} from '../../features/matriculas/useMatriculas'
import { getErrorMessage } from '../../lib/errors'
import { estadoDoPeriodo, formatarData, horariosConflitam, rotuloHorario } from '../../utils/horarios'

export default function MatriculaAlunoPage() {
  const periodos = usePeriodos()
  const [escolhido, setEscolhido] = useState('')

  const lista = periodos.data ?? []
  const periodo = lista.find((p) => p.id === escolhido) ?? lista.find((p) => estadoDoPeriodo(p) === 'ABERTO') ?? lista[0]
  const periodoId = periodo?.id ?? ''
  const estadoPeriodo = periodo ? estadoDoPeriodo(periodo) : null
  const aberto = estadoPeriodo === 'ABERTO'
  const finalizado = estadoPeriodo === 'FINALIZADO'

  const ofertas = useOfertas(periodoId)
  const matricula = useMinhaMatricula(periodoId)
  const iniciar = useIniciarMatricula(periodoId)
  const adicionar = useAdicionarOferta(periodoId)
  const remover = useRemoverOferta(periodoId)
  const enviar = useEnviarMatricula(periodoId)
  const toast = useToast()

  const itens = useMemo(() => matricula.data?.itens ?? [], [matricula.data?.itens])
  const enviada = matricula.data?.status === 'ENVIADA'
  const somenteLeitura = !aberto || enviada
  const escolhidas = useMemo(() => new Set(itens.map((i) => i.oferta_id)), [itens])
  const horariosEscolhidos = useMemo(() => itens.flatMap((i) => i.horarios), [itens])
  const creditos = itens.reduce((soma, i) => soma + (i.disciplina?.creditos ?? 0), 0)

  const erroAcao = [iniciar.error, adicionar.error, remover.error, enviar.error].find(Boolean)

  function limparErros() {
    iniciar.reset()
    adicionar.reset()
    remover.reset()
    enviar.reset()
  }

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Matrícula</h1>
        <p className="mt-1 text-slate-500">Escolha entre as disciplinas ofertadas e envie sua matrícula.</p>
      </div>

      {periodos.isPending && <Spinner label="Carregando períodos..." />}
      {periodos.error && <Alert tone="error">{getErrorMessage(periodos.error)}</Alert>}
      {periodos.data && lista.length === 0 && (
        <EmptyState>Nenhum período de matrícula foi aberto para o seu fluxo ainda.</EmptyState>
      )}

      {periodo && (
        <>
          <Card
            title={`Período ${periodo.semestre_letivo}`}
            actions={
              lista.length > 1 && (
                <CompactSelect
                  aria-label="Período de matrícula"
                  options={lista.map((p) => ({ value: p.id, label: p.semestre_letivo }))}
                  value={periodo.id}
                  onChange={(e) => setEscolhido(e.target.value)}
                />
              )
            }
          >
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <Badge tone={aberto ? 'green' : finalizado ? 'slate' : 'amber'}>
                {aberto ? 'Aberto' : finalizado ? 'Finalizado' : 'Fechado'}
              </Badge>
              <span>
                {formatarData(periodo.data_inicio)} a {formatarData(periodo.data_fim)}
              </span>
              {enviada && <Badge tone="blue">Matrícula enviada</Badge>}
            </div>
            {!aberto && (
              <div className="mt-4">
                <Alert tone={finalizado ? 'info' : 'warning'}>
                  {finalizado
                    ? 'Este período de matrícula já foi finalizado pelo coordenador.'
                    : 'Este período não está aberto para matrícula (o coordenador ainda não iniciou ou o prazo terminou).'}
                </Alert>
              </div>
            )}
          </Card>

          <FormError message={erroAcao ? getErrorMessage(erroAcao) : null} />

          {aberto && !matricula.data && !matricula.isPending && (
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">Você ainda não iniciou sua matrícula neste período.</p>
                <ActionButton
                  onClick={() => {
                    limparErros()
                    iniciar.mutate()
                  }}
                  disabled={iniciar.isPending}
                >
                  {iniciar.isPending ? 'Iniciando...' : 'Iniciar matrícula'}
                </ActionButton>
              </div>
            </Card>
          )}

          {matricula.data && (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <Card title="Disciplinas ofertadas">
                {ofertas.isPending && <Spinner />}
                {ofertas.error && <Alert tone="error">{getErrorMessage(ofertas.error)}</Alert>}
                {ofertas.data?.length === 0 && <EmptyState>Nenhuma disciplina ofertada neste período.</EmptyState>}
                <ul className="space-y-3">
                  {ofertas.data?.map((oferta) => {
                    const marcada = escolhidas.has(oferta.id)
                    const conflito = !marcada && horariosConflitam(oferta.horarios, horariosEscolhidos)
                    return (
                      <li key={oferta.id} className="rounded-xl border border-slate-200 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {oferta.disciplina?.nome ?? 'Disciplina'}
                            </p>
                            <p className="mt-1 flex flex-wrap gap-1">
                              {oferta.disciplina?.creditos !== undefined && (
                                <Badge>{oferta.disciplina.creditos} créd.</Badge>
                              )}
                              {oferta.horarios.map((h) => (
                                <Badge key={h.id} tone="blue">
                                  {rotuloHorario(h)}
                                </Badge>
                              ))}
                              {conflito && <Badge tone="red">Conflito de horário</Badge>}
                            </p>
                          </div>
                          {marcada ? (
                            <ActionButton
                              variant="danger"
                              disabled={somenteLeitura || remover.isPending}
                              onClick={() => {
                                limparErros()
                                remover.mutate(oferta.id)
                              }}
                            >
                              Remover
                            </ActionButton>
                          ) : (
                            <ActionButton
                              disabled={somenteLeitura || adicionar.isPending}
                              onClick={() => {
                                limparErros()
                                adicionar.mutate(oferta.id)
                              }}
                            >
                              Adicionar
                            </ActionButton>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </Card>

              <Card
                title="Minha grade"
                actions={
                  <div className="flex items-center gap-3">
                    <Badge>{creditos} créditos</Badge>
                    <ActionButton
                      onClick={() => {
                        limparErros()
                        enviar.mutate(undefined, {
                          onSuccess: () => toast.success('Matrícula enviada com sucesso!'),
                        })
                      }}
                      disabled={somenteLeitura || itens.length === 0 || enviar.isPending}
                    >
                      {enviar.isPending ? 'Enviando...' : enviada ? 'Enviada' : 'Enviar matrícula'}
                    </ActionButton>
                  </div>
                }
              >
                {enviada && matricula.data.enviada_em && (
                  <div className="mb-4">
                    <Alert tone="success">
                      Matrícula enviada em {new Date(matricula.data.enviada_em).toLocaleString('pt-BR')}.
                    </Alert>
                  </div>
                )}
                <GradeSemanal
                  blocos={itens.map((i) => ({
                    id: i.oferta_id,
                    titulo: i.disciplina?.nome ?? 'Disciplina',
                    horarios: i.horarios,
                  }))}
                />
              </Card>
            </div>
          )}
        </>
      )}
    </>
  )
}
