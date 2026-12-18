import { useState } from 'react'
import type { FormEvent } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import { BookmarkPlus, Compass, EyeOff, Flame, GraduationCap, Sparkles, Target } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ActionButton } from '../../../components/ui/ActionButton'
import { Alert } from '../../../components/ui/Alert'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { CompactSelect } from '../../../components/ui/CompactSelect'
import { FormError } from '../../../components/ui/FormError'
import { Modal } from '../../../components/ui/Modal'
import { Spinner } from '../../../components/ui/Spinner'
import { useToast } from '../../../components/ui/useToast'
import { errorOrNull, getErrorMessage } from '../../../lib/errors'
import { ProgressoBarraCard } from '../../progresso/components/ProgressoBarraCard'
import type { ProgressoResumo } from '../../../types/progresso'
import type { ItemCatalogo } from '../../../types/fluxo'
import type {
  NovoItemSimulacao,
  RecomendacaoCaminho,
  SemestreRecomendado,
  SimulacaoConclusaoDisciplina,
} from '../../../types/simulacao'
import { useCriarSimulacao } from '../useSimulacoes'

export type ModoOverlayFluxo = 'nenhum' | 'melhor_caminho' | 'preferencia_area' | 'conclusao_disciplina'

type Props = {
  itens: ItemCatalogo[]
  resumo?: ProgressoResumo
  modoAtivo: ModoOverlayFluxo
  alvoDisciplinaId: string
  melhorCaminho: UseQueryResult<RecomendacaoCaminho>
  preferenciaArea: UseQueryResult<RecomendacaoCaminho>
  conclusaoDisciplina: UseQueryResult<SimulacaoConclusaoDisciplina>
  onMudarModo: (modo: ModoOverlayFluxo) => void
  onMudarAlvoDisciplina: (id: string) => void
}

function extrairItensParaSalvar(semestres: SemestreRecomendado[]): NovoItemSimulacao[] {
  return semestres.flatMap((sem) =>
    sem.disciplinas.map((d) => ({
      fluxo_disciplina_id: d.fluxo_disciplina_id,
      semestre_simulado: sem.semestre_recomendado,
    })),
  )
}

export function PainelRecomendacaoFluxo({
  itens,
  resumo,
  modoAtivo,
  alvoDisciplinaId,
  melhorCaminho,
  preferenciaArea,
  conclusaoDisciplina,
  onMudarModo,
  onMudarAlvoDisciplina,
}: Props) {
  const criarSimulacao = useCriarSimulacao()
  const toast = useToast()
  const navigate = useNavigate()

  const [mostrarTrilhaCompleta, setMostrarTrilhaCompleta] = useState(false)
  const [modalSalvarAberto, setModalSalvarAberto] = useState(false)
  const [nomeSimulacao, setNomeSimulacao] = useState('')

  const recAtiva =
    modoAtivo === 'preferencia_area'
      ? preferenciaArea.data
      : modoAtivo === 'melhor_caminho'
        ? melhorCaminho.data
        : undefined

  const consultaEstimativa = modoAtivo === 'preferencia_area' ? preferenciaArea : melhorCaminho
  const referenciaEstimativa = consultaEstimativa.data

  const opcoesDisciplinaAlvo = [...itens]
    .sort((a, b) => a.semestre - b.semestre || a.disciplina.nome.localeCompare(b.disciplina.nome, 'pt-BR'))
    .map((i) => ({
      value: i.fluxo_disciplina_id,
      label: `${i.semestre}º sem. · ${i.disciplina.nome}${
        i.progresso === 'CONCLUIDA' ? ' (Concluída)' : i.progresso === 'CURSANDO' ? ' (Cursando)' : ''
      }`,
    }))

  const semestresParaSalvar: SemestreRecomendado[] =
    modoAtivo === 'conclusao_disciplina'
      ? (conclusaoDisciplina.data?.trilha_ate_alvo ?? [])
      : (recAtiva?.semestres ?? [])

  function abrirModalSalvar() {
    criarSimulacao.reset()
    if (modoAtivo === 'preferencia_area') {
      const nomesAreas = recAtiva?.areas_foco_aplicadas.map((a) => a.nome).join(', ')
      setNomeSimulacao(nomesAreas ? `Rota Foco: ${nomesAreas}` : 'Rota por Área de Interesse')
    } else if (modoAtivo === 'conclusao_disciplina' && conclusaoDisciplina.data) {
      setNomeSimulacao(`Trilha até ${conclusaoDisciplina.data.disciplina_alvo.nome}`)
    } else {
      const sems = recAtiva?.semestres_restantes ?? 0
      setNomeSimulacao(`Melhor Caminho (${sems} sem.)`)
    }
    setModalSalvarAberto(true)
  }

  function salvarComoSimulacao(event: FormEvent) {
    event.preventDefault()
    const payloadItens = extrairItensParaSalvar(semestresParaSalvar)
    if (payloadItens.length === 0) return

    criarSimulacao.mutate(
      { nome: nomeSimulacao.trim(), itens: payloadItens },
      {
        onSuccess: (criada) => {
          setModalSalvarAberto(false)
          toast.success(`Recomendação salva em Simulações como "${criada.nome}".`)
          void navigate('/aluno/simulacoes')
        },
      },
    )
  }

  function rotuloEstimativa(): string {
    if (consultaEstimativa.error || referenciaEstimativa?.semestres_restantes === null) {
      return 'Estimativa indisponível'
    }
    if (!referenciaEstimativa) return 'Calculando...'
    if (referenciaEstimativa.ja_concluido) return 'Graduação concluída!'
    if (referenciaEstimativa.conclui_no_semestre_atual) return 'Conclusão prevista para este semestre'
    const n = referenciaEstimativa.semestres_restantes
    return `${n} ${n === 1 ? 'semestre restante' : 'semestres restantes'}`
  }

  return (
    <>
      <ProgressoBarraCard itens={itens} resumo={resumo} estimativa={
        <Card>
          <div className="flex items-center justify-between gap-2 text-sm font-medium text-slate-600">
            Estimativa de conclusão <GraduationCap size={20} className="text-blue-600" />
          </div>
          <p className="my-2 text-xl font-bold tracking-tight text-slate-900">{rotuloEstimativa()}</p>
          {referenciaEstimativa && referenciaEstimativa.caminho_critico_ids.length > 0 ? (
            <Badge tone="amber">{referenciaEstimativa.caminho_critico_ids.length} disc. no caminho crítico</Badge>
          ) : <p className="text-xs text-slate-500">Com base no progresso e nos pré-requisitos.</p>}
        </Card>
      } />
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-slate-900">Planejar semestres</h2>
          <div className="flex flex-wrap items-center gap-2">
            <ActionButton
              variant={modoAtivo === 'melhor_caminho' ? 'primary' : 'secondary'}
              onClick={() => onMudarModo(modoAtivo === 'melhor_caminho' ? 'nenhum' : 'melhor_caminho')}
            >
              <Compass size={15} />
              Recomendar Melhor Caminho
            </ActionButton>

            <ActionButton
              variant={modoAtivo === 'preferencia_area' ? 'primary' : 'secondary'}
              onClick={() => onMudarModo(modoAtivo === 'preferencia_area' ? 'nenhum' : 'preferencia_area')}
            >
              <Sparkles size={15} />
              Foco por Área
            </ActionButton>

            <ActionButton
              variant={modoAtivo === 'conclusao_disciplina' ? 'primary' : 'secondary'}
              onClick={() => {
                if (modoAtivo === 'conclusao_disciplina') {
                  onMudarModo('nenhum')
                } else {
                  if (!alvoDisciplinaId && opcoesDisciplinaAlvo.length > 0) {
                    const pendente = itens.find((i) => i.progresso !== 'CONCLUIDA')
                    onMudarAlvoDisciplina(pendente?.fluxo_disciplina_id ?? opcoesDisciplinaAlvo[0].value)
                  }
                  onMudarModo('conclusao_disciplina')
                }
              }}
            >
              <Target size={15} />
              Simular Conclusão de Disciplina
            </ActionButton>

            {modoAtivo !== 'nenhum' && (
              <ActionButton variant="secondary" onClick={() => onMudarModo('nenhum')}>
                <EyeOff size={15} />
                Limpar destaque
              </ActionButton>
            )}
          </div>
        </div>

        {modoAtivo !== 'nenhum' && (
          <div role="status" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            <strong>Simulação ativa.</strong> O cenário não altera seu histórico. Os botões de status da matriz continuam registrando o progresso real.
          </div>
        )}
        {consultaEstimativa.error ? (
          <Alert tone="error">{getErrorMessage(consultaEstimativa.error)}</Alert>
        ) : referenciaEstimativa?.semestres_restantes === null ? (
          <Alert tone="error">
            {referenciaEstimativa.avisos.join(' ')} Consulte a coordenação para revisar o fluxo curricular.
          </Alert>
        ) : null}

        {/* Painel expandido: Melhor Caminho ou Preferência por Área */}
        {(modoAtivo === 'melhor_caminho' || modoAtivo === 'preferencia_area') && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            {(modoAtivo === 'melhor_caminho' ? melhorCaminho.isPending : preferenciaArea.isPending) && (
              <Spinner label="Calculando rota recomendada..." />
            )}
            {recAtiva && recAtiva.semestres_restantes !== null && !consultaEstimativa.error && (
              <>
                {recAtiva.avisos.map((aviso) => (
                  <Alert key={aviso} tone="info">
                    {aviso}
                  </Alert>
                ))}

                {recAtiva.ja_concluido ? (
                  <Alert tone="success">
                    Parabéns! Você já concluiu todas as disciplinas obrigatórias e os créditos mínimos de optativas do
                    seu fluxo curricular.
                  </Alert>
                ) : recAtiva.conclui_no_semestre_atual ? (
                  <Alert tone="success">
                    A previsão depende da aprovação nas disciplinas marcadas como <strong>Cursando</strong>.
                  </Alert>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Sugestão para o próximo semestre ({recAtiva.proximo_semestre.length} disciplinas ·{' '}
                          {recAtiva.semestres[0]?.total_creditos ?? 0} / {recAtiva.max_creditos_semestre} créditos)
                        </h3>
                        <p className="text-xs text-slate-500">
                          As disciplinas recomendadas estão destacadas em roxo no fluxograma abaixo (respeitando seus
                          pesos de prioridade 1–5 e pré-requisitos).
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {recAtiva.semestres.length > 1 && (
                          <ActionButton
                            variant="secondary"
                            onClick={() => setMostrarTrilhaCompleta((v) => !v)}
                          >
                            {mostrarTrilhaCompleta
                              ? 'Ocultar semestres seguintes'
                              : `Ver todos os ${recAtiva.semestres_restantes} semestres`}
                          </ActionButton>
                        )}
                        {semestresParaSalvar.length > 0 && (
                          <ActionButton onClick={abrirModalSalvar}>
                            <BookmarkPlus size={15} />
                            Salvar como simulação
                          </ActionButton>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {recAtiva.proximo_semestre.map((disc) => (
                        <div
                          key={disc.fluxo_disciplina_id}
                          className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs"
                        >
                          <span className="font-bold text-indigo-950">{disc.disciplina.nome}</span>
                          <Badge>{disc.creditos} créd.</Badge>
                          {disc.prioridade !== null && <Badge tone="blue">P{disc.prioridade}</Badge>}
                          {disc.corresponde_foco && <Badge tone="green">Foco</Badge>}
                          {disc.eh_caminho_critico && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                              <Flame size={10} />
                              Crítica
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {mostrarTrilhaCompleta && recAtiva.semestres.length > 1 && (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {recAtiva.semestres.map((sem) => (
                          <div
                            key={sem.semestre_recomendado}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-bold uppercase tracking-wide text-indigo-700">
                                Semestre recomendado +{sem.semestre_recomendado}
                              </span>
                              <Badge>
                                {sem.total_creditos} / {recAtiva.max_creditos_semestre} créd.
                              </Badge>
                            </div>
                            <ul className="space-y-1 text-slate-700">
                              {sem.disciplinas.map((d) => (
                                <li key={d.fluxo_disciplina_id} className="flex items-center justify-between gap-2">
                                  <span className="truncate font-medium">{d.disciplina.nome}</span>
                                  <span className="shrink-0 text-slate-400">{d.creditos} cr.</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* Painel expandido: Simular Conclusão de Disciplina-Alvo */}
        {modoAtivo === 'conclusao_disciplina' && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Disciplina-alvo:</span>
                <CompactSelect
                  aria-label="Selecionar disciplina-alvo para simular conclusão"
                  className="min-w-64"
                  options={opcoesDisciplinaAlvo}
                  value={alvoDisciplinaId}
                  onChange={(e) => onMudarAlvoDisciplina(e.target.value)}
                />
              </div>

              {semestresParaSalvar.length > 0 && (
                <ActionButton onClick={abrirModalSalvar}>
                  <BookmarkPlus size={15} />
                  Salvar trilha como simulação
                </ActionButton>
              )}
            </div>

            {conclusaoDisciplina.isPending && <Spinner label="Calculando trilha até a disciplina..." />}
            {conclusaoDisciplina.error && (
              <Alert tone="error">{getErrorMessage(conclusaoDisciplina.error)}</Alert>
            )}

            {conclusaoDisciplina.data && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                  <p className="text-slate-500">Tempo estimado até concluir</p>
                  <p className="mt-1 text-lg font-bold text-indigo-700">
                    {conclusaoDisciplina.data.semestre_conclusao_alvo === 0
                      ? conclusaoDisciplina.data.status_atual === 'CONCLUIDA'
                        ? 'Já concluída'
                        : 'Em curso neste semestre'
                      : `${conclusaoDisciplina.data.semestre_conclusao_alvo} semestre(s)`}
                  </p>
                  {conclusaoDisciplina.data.eh_caminho_critico && (
                    <p className="mt-1 inline-flex items-center gap-1 font-semibold text-rose-700">
                      <Flame size={12} /> Pertence ao caminho crítico
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                  <p className="text-slate-500">Disciplinas desbloqueadas</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {conclusaoDisciplina.data.dependentes_diretos.length} direta(s) ·{' '}
                    {conclusaoDisciplina.data.dependentes_transitivos.length} na cadeia
                  </p>
                  <p className="mt-1 text-slate-500">
                    {conclusaoDisciplina.data.optativas_desbloqueadas.length} optativa(s) liberada(s)
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                  <p className="text-slate-500">Impacto na formatura</p>
                  <p className="mt-1 text-lg font-bold text-emerald-700">
                    {conclusaoDisciplina.data.semestres_formatura_atuais} →{' '}
                    {conclusaoDisciplina.data.semestres_formatura_apos_concluir} sem.
                  </p>
                  <p className="mt-1 text-slate-500">
                    Redução de {conclusaoDisciplina.data.reducao_semestres_formatura} semestre(s) após concluir a trilha
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      <Modal
        open={modalSalvarAberto}
        title="Salvar recomendação como simulação"
        onClose={() => !criarSimulacao.isPending && setModalSalvarAberto(false)}
        size="sm"
      >
        <form onSubmit={salvarComoSimulacao} className="space-y-4">
          <p className="text-sm text-slate-600">
            Serão salvos <strong>{semestresParaSalvar.length} semestre(s)</strong> planejados para você editar ou
            comparar livremente na aba Simulações.
          </p>
          <label className="block space-y-1 text-xs font-semibold text-slate-700">
            Nome da simulação
            <input
              aria-label="Nome para salvar a simulação recomendada"
              value={nomeSimulacao}
              onChange={(e) => setNomeSimulacao(e.target.value)}
              minLength={1}
              maxLength={150}
              required
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <FormError message={errorOrNull(criarSimulacao.error)} />
          <div className="flex justify-end gap-2 pt-2">
            <ActionButton
              variant="secondary"
              onClick={() => setModalSalvarAberto(false)}
              disabled={criarSimulacao.isPending}
            >
              Cancelar
            </ActionButton>
            <ActionButton type="submit" disabled={criarSimulacao.isPending || !nomeSimulacao.trim()}>
              {criarSimulacao.isPending ? 'Salvando...' : 'Salvar e abrir Simulações'}
            </ActionButton>
          </div>
        </form>
      </Modal>
    </>
  )
}
