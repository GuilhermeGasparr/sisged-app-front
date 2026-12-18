import { useMemo, useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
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
  useAplicarRecomendacaoMatricula,
  useEnviarMatricula,
  useIniciarMatricula,
  useMinhaMatricula,
  useModoMatricula,
  useOfertas,
  usePeriodos,
  useRecomendacaoMatricula,
  useRemoverOferta,
} from '../../features/matriculas/useMatriculas'
import { getErrorMessage } from '../../lib/errors'
import type { HorarioOferta, ItemMatricula } from '../../types/matricula'
import { estadoDoPeriodo, formatarData, horariosConflitam, rotuloHorario } from '../../utils/horarios'

function detalharConflito(
  horariosOferta: HorarioOferta[],
  itensEscolhidos: ItemMatricula[],
): { disciplinaNome: string; horarioTexto: string } | null {
  for (const item of itensEscolhidos) {
    for (const hOferta of horariosOferta) {
      for (const hItem of item.horarios) {
        if (horariosConflitam([hOferta], [hItem])) {
          return {
            disciplinaNome: item.disciplina?.nome ?? 'outra disciplina',
            horarioTexto: rotuloHorario(hOferta),
          }
        }
      }
    }
  }
  return null
}

export default function MatriculaAlunoPage() {
  const periodos = usePeriodos()
  const modoMatricula = useModoMatricula()
  const [busca, setBusca] = useState('')
  const [apenasMarcadas, setApenasMarcadas] = useState(false)
  const [escolhido, setEscolhido] = useState('')
  const [mostrarRecomendacao, setMostrarRecomendacao] = useState(false)

  const lista = periodos.data ?? []
  const periodo =
    lista.find((p) => p.id === escolhido) ?? lista.find((p) => estadoDoPeriodo(p) === 'ABERTO') ?? lista[0]
  const periodoId = periodo?.id ?? ''
  const estadoPeriodo = periodo ? estadoDoPeriodo(periodo) : null
  const aberto = estadoPeriodo === 'ABERTO'
  const finalizado = estadoPeriodo === 'FINALIZADO'

  const consultarGrade = aberto || finalizado || estadoPeriodo === 'FORA_DO_PRAZO'
  const ofertas = useOfertas(aberto ? periodoId : '')
  const matricula = useMinhaMatricula(consultarGrade ? periodoId : '')
  const enviada = matricula.data?.status === 'ENVIADA'
  const recomendacao = useRecomendacaoMatricula(periodoId, mostrarRecomendacao && aberto && !enviada)
  const iniciar = useIniciarMatricula(periodoId)
  const aplicarRecomendacao = useAplicarRecomendacaoMatricula(periodoId)
  const adicionar = useAdicionarOferta(periodoId)
  const remover = useRemoverOferta(periodoId)
  const enviar = useEnviarMatricula(periodoId)
  const toast = useToast()

  const itens = useMemo(() => matricula.data?.itens ?? [], [matricula.data?.itens])
  const gravando = iniciar.isPending || aplicarRecomendacao.isPending || adicionar.isPending || remover.isPending || enviar.isPending
  const somenteLeitura = !aberto || enviada || gravando || matricula.isError
  const escolhidas = useMemo(() => new Set(itens.map((i) => i.oferta_id)), [itens])
  const termo = busca.trim().toLocaleLowerCase('pt-BR')
  const ofertasVisiveis = (ofertas.data ?? []).filter(oferta => {
    const texto = [oferta.disciplina?.codigo, oferta.disciplina?.nome, ...oferta.horarios.map(rotuloHorario)].join(' ')
    return (!apenasMarcadas || escolhidas.has(oferta.id)) && texto.toLocaleLowerCase('pt-BR').includes(termo)
  })
  const disciplinasEscolhidas = useMemo(() => {
    const mapa = new Set<string>()
    for (const o of ofertas.data ?? []) {
      if (escolhidas.has(o.id)) mapa.add(o.fluxo_disciplina_id)
    }
    return mapa
  }, [ofertas.data, escolhidas])

  const creditos = itens.reduce((soma, i) => soma + (i.disciplina?.creditos ?? 0), 0)
  const maxCreditos =
    recomendacao.data?.max_creditos_semestre ?? modoMatricula.data?.max_creditos_semestre ?? 24

  const erroAcao = [
    iniciar.error,
    aplicarRecomendacao.error,
    adicionar.error,
    remover.error,
    enviar.error,
  ].find(Boolean)

  function limparErros() {
    iniciar.reset()
    aplicarRecomendacao.reset()
    adicionar.reset()
    remover.reset()
    enviar.reset()
  }

  return (
    <>
      <div>
        <p className="eyebrow mb-2">Planejamento do semestre</p>
        <h1>Matrícula</h1>
        <p className="mt-1 text-slate-500">
          Monte sua grade semanal sem choques de horário ou preencha automaticamente com a recomendação inteligente.
        </p>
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
              <div className="flex flex-wrap items-center gap-2">
                {aberto && !enviada && (
                  <ActionButton
                    variant={mostrarRecomendacao ? 'secondary' : 'primary'}
                    onClick={() => setMostrarRecomendacao((v) => !v)}
                  >
                    <Sparkles size={15} />
                    {mostrarRecomendacao ? 'Ocultar recomendação' : 'Recomendar para matrícula'}
                  </ActionButton>
                )}
                {lista.length > 1 && (
                  <CompactSelect
                    aria-label="Período de matrícula"
                    options={lista.map((p) => ({ value: p.id, label: p.semestre_letivo }))}
                    value={periodo.id}
                    onChange={(e) => {
                      setEscolhido(e.target.value)
                      setBusca('')
                      setApenasMarcadas(false)
                      setMostrarRecomendacao(false)
                      limparErros()
                    }}
                    disabled={gravando}
                  />
                )}
              </div>
            }
          >
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <Badge tone={aberto ? 'green' : finalizado ? 'slate' : 'amber'}>
                {aberto ? 'Aberto' : finalizado ? 'Finalizado' : estadoPeriodo === 'AGENDADO' ? 'Agendado' : 'Fechado'}
              </Badge>
              <span>
                {formatarData(periodo.data_inicio)} a {formatarData(periodo.data_fim)}
              </span>
              <Badge tone="slate">Limite: {maxCreditos} créd./semestre</Badge>
              {enviada && <Badge tone="blue">Matrícula enviada</Badge>}
            </div>
            {!aberto && (
              <div className="mt-4">
                <Alert tone={finalizado ? 'info' : 'warning'}>
                  {finalizado
                    ? 'Este período de matrícula já foi finalizado pelo coordenador.'
                    : estadoPeriodo === 'AGENDADO'
                      ? `As ofertas estarão disponíveis em ${formatarData(periodo.data_inicio)}.`
                      : 'Este período não está aberto para matrícula.'}
                </Alert>
              </div>
            )}
          </Card>

          {consultarGrade && matricula.error && <Alert tone="error">{getErrorMessage(matricula.error)}</Alert>}
          <FormError message={erroAcao ? getErrorMessage(erroAcao) : null} />

          {mostrarRecomendacao && aberto && !enviada && (
            <Card
              title="Recomendação inteligente para este período"
              actions={
                recomendacao.data &&
                recomendacao.data.ofertas_recomendadas.length > 0 && (
                  <ActionButton
                    disabled={somenteLeitura || matricula.isPending || recomendacao.isFetching}
                    onClick={() => {
                      limparErros()
                      aplicarRecomendacao.mutate([...escolhidas], {
                        onSuccess: () =>
                          toast.success('Grade preenchida com as disciplinas recomendadas sem conflito!'),
                      })
                    }}
                  >
                    {aplicarRecomendacao.isPending ? 'Aplicando...' : 'Preencher grade com recomendação'}
                  </ActionButton>
                )
              }
            >
              {itens.length > 0 && (
                <Alert tone="info">Ao preencher a grade, a recomendação substituirá as ofertas do rascunho atual.</Alert>
              )}
              {recomendacao.isPending && <Spinner label="Calculando melhor combinação de ofertas..." />}
              {recomendacao.error && <Alert tone="error">{getErrorMessage(recomendacao.error)}</Alert>}
              {recomendacao.data && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="blue">
                      {recomendacao.data.ofertas_recomendadas.length} disciplina(s) sugerida(s) ·{' '}
                      {recomendacao.data.total_creditos} / {recomendacao.data.max_creditos_semestre} créd.
                    </Badge>
                    <Badge tone="slate">
                      Fluxo ideal: {recomendacao.data.semestres_estimados_fluxo_ideal} sem. restante(s)
                    </Badge>
                    <Badge
                      tone={
                        recomendacao.data.semestres_restantes_ajustados >
                        recomendacao.data.semestres_estimados_fluxo_ideal
                          ? 'amber'
                          : 'green'
                      }
                    >
                      Projeção ajustada: {recomendacao.data.semestres_restantes_ajustados} sem. restante(s)
                    </Badge>
                  </div>

                  {recomendacao.data.avisos.map((aviso, idx) => (
                    <Alert key={idx} tone="warning">
                      {aviso}
                    </Alert>
                  ))}

                  {recomendacao.data.ofertas_recomendadas.length === 0 ? (
                    <EmptyState>
                      Nenhuma oferta elegível para avançar sua graduação está disponível neste período.
                    </EmptyState>
                  ) : (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {recomendacao.data.ofertas_recomendadas.map((oferta) => (
                        <li
                          key={oferta.id}
                          className="rounded-xl border border-blue-100 bg-blue-50/40 px-3 py-2.5 text-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {oferta.disciplina?.nome ?? 'Disciplina'}
                            </span>
                            <Badge>{oferta.disciplina?.creditos ?? 0} créd.</Badge>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {oferta.semestre && <Badge tone="slate">{oferta.semestre}º sem.</Badge>}
                            {oferta.horarios.map((h) => (
                              <Badge key={h.id} tone="blue">
                                {rotuloHorario(h)}
                              </Badge>
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Card>
          )}

          {aberto && matricula.isSuccess && !matricula.data && (
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                  Você ainda não iniciou sua matrícula neste período. Inicie manualmente ou aplique a recomendação inteligente acima.
                </p>
                <ActionButton
                  onClick={() => {
                    limparErros()
                    iniciar.mutate()
                  }}
                  disabled={gravando}
                >
                  {iniciar.isPending ? 'Iniciando...' : 'Iniciar matrícula'}
                </ActionButton>
              </div>
            </Card>
          )}

          {consultarGrade && matricula.data && (aberto || enviada) && (
            <div className={aberto ? 'grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]' : ''}>
              {aberto && (
                <Card title="Disciplinas ofertadas">
                  {ofertas.isPending && <Spinner />}
                  {ofertas.error && <Alert tone="error">{getErrorMessage(ofertas.error)}</Alert>}
                  {ofertas.data?.length === 0 && <EmptyState>Nenhuma disciplina ofertada neste período.</EmptyState>}
                  {Boolean(ofertas.data?.length) && (
                    <div className="mb-4 space-y-3">
                      <div className="relative">
                        <Search size={16} className="absolute top-3 left-3 text-slate-500" />
                        <input type="search" aria-label="Buscar oferta por disciplina ou horário"
                          placeholder="Disciplina, código ou horário" value={busca} onChange={e => setBusca(e.target.value)}
                          className="h-10 w-full rounded-lg border border-slate-200 pr-2 pl-10 text-sm" />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span aria-live="polite">{ofertasVisiveis.length} de {ofertas.data?.length} ofertas</span>
                        <label className="flex cursor-pointer items-center gap-2 font-medium">
                          <input type="checkbox" checked={apenasMarcadas} className="size-4 accent-blue-600"
                            onChange={e => setApenasMarcadas(e.target.checked)} />
                          Só selecionadas
                        </label>
                      </div>
                      {!ofertasVisiveis.length && (
                        <button type="button" className="text-sm font-semibold text-blue-700"
                          onClick={() => { setBusca(''); setApenasMarcadas(false) }}>
                          Nenhuma oferta encontrada. Limpar filtros
                        </button>
                      )}
                    </div>
                  )}
                  <ul className="space-y-3">
                    {ofertasVisiveis.map((oferta) => {
                      const marcada = escolhidas.has(oferta.id)
                      const outraTurmaMesmaDisc =
                        !marcada && disciplinasEscolhidas.has(oferta.fluxo_disciplina_id)
                      const jaConcluida = Boolean(oferta.ja_concluida)
                      const bloqueadaPreReq = Boolean(oferta.bloqueada_por_pre_requisitos)
                      const faltantes = oferta.pre_requisitos_pendentes ?? []
                      const conflito = !marcada ? detalharConflito(oferta.horarios, itens) : null
                      const creditosOferta = oferta.disciplina?.creditos ?? 0
                      const excedeCreditos =
                        !marcada && !jaConcluida && !bloqueadaPreReq && creditos + creditosOferta > maxCreditos
                      const indisponivel =
                        jaConcluida || bloqueadaPreReq || Boolean(conflito) || excedeCreditos || outraTurmaMesmaDisc

                      return (
                        <li
                          key={oferta.id}
                          className={`rounded-xl border p-3 transition ${
                            marcada
                              ? 'border-blue-200 bg-blue-50/30'
                              : indisponivel
                                ? 'border-slate-200 bg-slate-50/70 opacity-85'
                                : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900">
                                {oferta.disciplina?.nome ?? 'Disciplina'}
                              </p>
                              <p className="mt-1 flex flex-wrap gap-1">
                                {oferta.semestre && <Badge tone="slate">{oferta.semestre}º sem.</Badge>}
                                {oferta.tipo === 'OPTATIVA' && <Badge tone="amber">Optativa</Badge>}
                                {oferta.disciplina?.creditos !== undefined && (
                                  <Badge>{oferta.disciplina.creditos} créd.</Badge>
                                )}
                                {oferta.horarios.map((h) => (
                                  <Badge key={h.id} tone="blue">
                                    {rotuloHorario(h)}
                                  </Badge>
                                ))}
                                {jaConcluida && <Badge tone="green">Já concluída</Badge>}
                                {!jaConcluida && oferta.ja_cursando && (
                                  <Badge tone="amber">Em andamento</Badge>
                                )}
                                {bloqueadaPreReq && <Badge tone="red">Pré-requisito pendente</Badge>}
                                {conflito && <Badge tone="red">Conflito de horário</Badge>}
                                {excedeCreditos && <Badge tone="amber">Excede limite de créditos</Badge>}
                              </p>
                              {bloqueadaPreReq && faltantes.length > 0 && (
                                <p className="mt-1.5 text-xs font-medium text-red-600">
                                  Pré-requisito pendente: {faltantes.join(', ')}.
                                </p>
                              )}
                              {conflito && (
                                <p className="mt-1.5 text-xs font-medium text-red-600">
                                  Conflito de horário detectado com {conflito.disciplinaNome} no horário{' '}
                                  {conflito.horarioTexto}.
                                </p>
                              )}
                            </div>
                            {marcada ? (
                              <ActionButton
                                variant="danger"
                                disabled={somenteLeitura}
                                onClick={() => {
                                  limparErros()
                                  remover.mutate(oferta.id)
                                }}
                              >
                                Remover
                              </ActionButton>
                            ) : (
                              <ActionButton
                                disabled={somenteLeitura || indisponivel}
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
              )}

              <Card
                title="Minha grade"
                className="xl:sticky xl:top-24"
                actions={
                  <div className="flex items-center gap-3">
                    <Badge tone={creditos > maxCreditos ? 'red' : 'blue'}>
                      {creditos} / {maxCreditos} créditos
                    </Badge>
                    <ActionButton
                      onClick={() => {
                        limparErros()
                        enviar.mutate([...escolhidas], {
                          onSuccess: () =>
                            toast.success(
                              'Matrícula enviada com sucesso! Suas disciplinas foram marcadas como Em curso no fluxograma.',
                            ),
                        })
                      }}
                      disabled={somenteLeitura || itens.length === 0 || creditos > maxCreditos}
                    >
                      {enviar.isPending ? 'Enviando...' : enviada ? 'Enviada' : 'Enviar matrícula'}
                    </ActionButton>
                  </div>
                }
              >
                <div className="mb-4">
                  <div className="mb-2 flex flex-wrap justify-between gap-2 text-xs font-medium text-slate-600">
                    <span>{itens.length} {itens.length === 1 ? 'turma selecionada' : 'turmas selecionadas'}</span>
                    <span>{Math.max(0, maxCreditos - creditos)} créditos disponíveis</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, creditos * 100 / Math.max(1, maxCreditos))}%` }} />
                  </div>
                </div>
                {enviada && matricula.data.enviada_em && (
                  <div className="mb-4">
                    <Alert tone="success">
                      Matrícula enviada em {new Date(matricula.data.enviada_em).toLocaleString('pt-BR')}. As
                      disciplinas selecionadas já constam como <strong>Cursando</strong> no seu fluxograma.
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
