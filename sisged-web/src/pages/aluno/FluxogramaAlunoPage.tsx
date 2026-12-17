import { useCallback, useMemo, useState } from 'react'
<<<<<<< HEAD
import { CheckCheck, Columns3, Lock, Network, RotateCcw, Sparkles } from 'lucide-react'
=======
import { CheckCheck, Columns3, Flame, Lock, Network, RotateCcw, Sparkles } from 'lucide-react'
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
import { Fluxograma } from '../../components/fluxograma/Fluxograma'
import {
  adaptarCatalogoParaGrafo,
  calcularOptativasDesbloqueadas,
} from '../../components/fluxograma/grafoUtils'
import { useMeuCurso } from '../../features/cursos/useCursos'
import { ProgressoBarraCard } from '../../features/progresso/components/ProgressoBarraCard'
import {
  BloqueioPreRequisitoModal,
  CascataProgressoModal,
} from '../../features/progresso/components/ProgressoModais'
import type { BloqueioInfo, CascataInfo } from '../../features/progresso/components/ProgressoModais'
import {
  encontrarDependentesMarcados,
  useAtualizarProgresso,
  useAtualizarProgressoLote,
  useResumoProgresso,
} from '../../features/progresso/useProgresso'
import {
  useAdicionarFoco,
  useAreas,
  useCatalogo,
  useConclusaoDisciplina,
  useDefinirPrioridade,
  useFocos,
  useMelhorCaminho,
  usePreferenciaArea,
  useRemoverFoco,
  useRemoverPrioridade,
} from '../../features/simulacoes/useSimulacoes'
import { PainelRecomendacaoFluxo } from '../../features/simulacoes/components/PainelRecomendacaoFluxo'
import type { ModoOverlayFluxo } from '../../features/simulacoes/components/PainelRecomendacaoFluxo'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import type { BadgeTone } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { CompactSelect } from '../../components/ui/CompactSelect'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormError } from '../../components/ui/FormError'
import { Spinner } from '../../components/ui/Spinner'
import { useToast } from '../../components/ui/useToast'
import { ApiError } from '../../lib/apiClient'
import { errorOrNull, getErrorMessage } from '../../lib/errors'
import type { ItemCatalogo } from '../../types/fluxo'
import type { ProgressoErroEstruturado, ProgressoLoteItem, StatusDisciplina } from '../../types/progresso'

const STATUS_META: Record<StatusDisciplina, { label: string; tone: BadgeTone }> = {
  CONCLUIDA: { label: 'Concluída', tone: 'green' },
  CURSANDO: { label: 'Cursando', tone: 'blue' },
  PENDENTE: { label: 'Pendente', tone: 'slate' },
}

const STATUS_OPTIONS: { value: StatusDisciplina; label: string; activeClass: string }[] = [
  { value: 'PENDENTE', label: 'Pendente', activeClass: 'bg-slate-700 text-white' },
  { value: 'CURSANDO', label: 'Cursando', activeClass: 'bg-blue-600 text-white' },
  { value: 'CONCLUIDA', label: 'Concluída', activeClass: 'bg-emerald-600 text-white' },
]

const PESOS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `Prioridade ${n}` }))

function extrairErroProgresso(err: unknown): ProgressoErroEstruturado | null {
  if (!(err instanceof ApiError) || !err.data || typeof err.data !== 'object') return null
  const data = err.data as Record<string, unknown>
  if (data.codigo === 'PRE_REQUISITO_PENDENTE' || data.codigo === 'DEPENDENTES_VINCULADOS') {
    return data as unknown as ProgressoErroEstruturado
  }
  return null
}

export default function FluxogramaAlunoPage() {
  const curso = useMeuCurso()
  const catalogo = useCatalogo()
  const resumo = useResumoProgresso()
  const areas = useAreas()
  const focos = useFocos()

  const atualizarProgresso = useAtualizarProgresso()
  const atualizarLote = useAtualizarProgressoLote()
  const definirPrioridade = useDefinirPrioridade()
  const removerPrioridade = useRemoverPrioridade()
  const adicionarFoco = useAdicionarFoco()
  const removerFoco = useRemoverFoco()
  const toast = useToast()

  const [visualizacao, setVisualizacao] = useState<'grafo' | 'colunas'>('grafo')
<<<<<<< HEAD
=======
  const [modoOverlay, setModoOverlay] = useState<ModoOverlayFluxo>('nenhum')
  const [alvoDisciplinaId, setAlvoDisciplinaId] = useState('')
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  const [bloqueio, setBloqueio] = useState<BloqueioInfo | null>(null)
  const [cascata, setCascata] = useState<CascataInfo | null>(null)

  const itens = useMemo(() => catalogo.data ?? [], [catalogo.data])
<<<<<<< HEAD
=======
  const melhorCaminho = useMelhorCaminho(itens.length > 0)
  const preferenciaArea = usePreferenciaArea(modoOverlay === 'preferencia_area' && itens.length > 0)
  const conclusaoDisciplina = useConclusaoDisciplina(
    alvoDisciplinaId,
    modoOverlay === 'conclusao_disciplina' && itens.length > 0,
  )

  const recomendacaoPorId = useMemo(() => {
    const semestresAtivos =
      modoOverlay === 'melhor_caminho'
        ? melhorCaminho.data?.semestres
        : modoOverlay === 'preferencia_area'
          ? preferenciaArea.data?.semestres
          : modoOverlay === 'conclusao_disciplina'
            ? conclusaoDisciplina.data?.trilha_ate_alvo
            : undefined
    if (!semestresAtivos || semestresAtivos.length === 0) return undefined
    const mapa = new Map<string, number>()
    for (const sem of semestresAtivos) {
      for (const disc of sem.disciplinas) {
        mapa.set(disc.fluxo_disciplina_id, sem.semestre_recomendado)
      }
    }
    return mapa
  }, [modoOverlay, melhorCaminho.data, preferenciaArea.data, conclusaoDisciplina.data])

  const caminhoCriticoIds = useMemo(() => {
    if (modoOverlay === 'melhor_caminho' && melhorCaminho.data) {
      return new Set(melhorCaminho.data.caminho_critico_ids)
    }
    if (modoOverlay === 'preferencia_area' && preferenciaArea.data) {
      return new Set(preferenciaArea.data.caminho_critico_ids)
    }
    if (modoOverlay === 'conclusao_disciplina' && conclusaoDisciplina.data?.eh_caminho_critico) {
      return new Set([conclusaoDisciplina.data.disciplina_alvo.fluxo_disciplina_id])
    }
    return undefined
  }, [modoOverlay, melhorCaminho.data, preferenciaArea.data, conclusaoDisciplina.data])
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  const itensGrafo = useMemo(() => adaptarCatalogoParaGrafo(itens), [itens])
  const optativasDesbloqueadas = useMemo(() => calcularOptativasDesbloqueadas(itensGrafo), [itensGrafo])
  const porId = useMemo(() => new Map(itens.map((i) => [i.fluxo_disciplina_id, i])), [itens])

  const semestres = useMemo(() => {
    const grupos = new Map<number, ItemCatalogo[]>()
    for (const item of itens) grupos.set(item.semestre, [...(grupos.get(item.semestre) ?? []), item])
    return [...grupos.entries()].sort(([a], [b]) => a - b)
  }, [itens])

  const focoIds = new Set((focos.data ?? []).map((f) => f.area_id))
  const salvandoProgresso = atualizarProgresso.isPending || atualizarLote.isPending

  const limparErros = useCallback(() => {
    atualizarProgresso.reset()
    atualizarLote.reset()
    definirPrioridade.reset()
    removerPrioridade.reset()
    adicionarFoco.reset()
    removerFoco.reset()
  }, [atualizarProgresso, atualizarLote, definirPrioridade, removerPrioridade, adicionarFoco, removerFoco])

  const tratarErroProgresso = useCallback(
    (err: unknown, repetirComCascata?: () => void) => {
      const estruturado = extrairErroProgresso(err)
      if (estruturado?.codigo === 'PRE_REQUISITO_PENDENTE') {
        setBloqueio({
          disciplinaNome: estruturado.disciplina?.nome ?? 'esta disciplina',
          preRequisitos: estruturado.pre_requisitos_pendentes,
          mensagemCustom: estruturado.mensagem,
        })
        atualizarProgresso.reset()
        atualizarLote.reset()
        return
      }
      if (estruturado?.codigo === 'DEPENDENTES_VINCULADOS' && repetirComCascata) {
        setCascata({
          titulo: 'Disciplinas dependentes marcadas',
          descricao: estruturado.mensagem,
          dependentes: estruturado.dependentes_afetados,
          confirmar: repetirComCascata,
        })
        atualizarProgresso.reset()
        atualizarLote.reset()
      }
    },
    [atualizarProgresso, atualizarLote],
  )

  const solicitarMudancaStatus = useCallback(
    (item: ItemCatalogo, novoStatus: StatusDisciplina) => {
      const statusAtual: StatusDisciplina = item.progresso ?? 'PENDENTE'
      if (statusAtual === novoStatus) return
      limparErros()

      if (novoStatus === 'CURSANDO' || novoStatus === 'CONCLUIDA') {
        const pendentes = item.pre_requisitos
          .map((reqId) => porId.get(reqId))
          .filter((req): req is ItemCatalogo => req !== undefined && req.progresso !== 'CONCLUIDA')

        if (pendentes.length > 0) {
          setBloqueio({
            disciplinaNome: item.disciplina.nome,
            preRequisitos: pendentes.map((req) => ({
              id: req.fluxo_disciplina_id,
              nome: req.disciplina.nome,
              status: req.progresso ?? 'PENDENTE',
            })),
          })
          return
        }
      }

      const executar = (usarCascata: boolean) => {
        atualizarProgresso.mutate(
          { fluxoDisciplinaId: item.fluxo_disciplina_id, status: novoStatus, cascata: usarCascata },
          {
            onSuccess: (res) => {
              setCascata(null)
              const rotulo = STATUS_META[novoStatus].label
              if (res.revertidos_em_cascata.length > 0) {
                toast.info(
                  `${item.disciplina.nome} → ${rotulo}. ${res.revertidos_em_cascata.length} disciplina(s) dependente(s) voltaram para Pendente.`,
                )
              } else {
                toast.success(`${item.disciplina.nome} marcada como ${rotulo}.`)
              }
            },
            onError: (err) => {
              setCascata(null)
              tratarErroProgresso(err, () => executar(true))
            },
          },
        )
      }

      if (statusAtual === 'CONCLUIDA' && novoStatus !== 'CONCLUIDA') {
        const dependentes = encontrarDependentesMarcados(itens, new Set([item.fluxo_disciplina_id]))
        if (dependentes.length > 0) {
          setCascata({
            titulo: `Alterar "${item.disciplina.nome}"?`,
            descricao: `Alterar ${item.disciplina.nome} para ${STATUS_META[novoStatus].label} exige reverter as disciplinas dependentes já marcadas.`,
            dependentes: dependentes.map((d) => ({
              id: d.fluxo_disciplina_id,
              nome: d.disciplina.nome,
              status: d.progresso === 'CONCLUIDA' ? 'CONCLUIDA' : 'CURSANDO',
            })),
            confirmar: () => executar(true),
          })
          return
        }
      }

      executar(false)
    },
    [itens, porId, limparErros, atualizarProgresso, toast, tratarErroProgresso],
  )

  const concluirSemestre = useCallback(
    (numero: number, lista: ItemCatalogo[]) => {
      limparErros()
      const idsNoSemestre = new Set(lista.map((i) => i.fluxo_disciplina_id))
      const paraConcluir = lista.filter((i) => i.progresso !== 'CONCLUIDA')
      if (paraConcluir.length === 0) return

      for (const item of paraConcluir) {
        const faltantes = item.pre_requisitos
          .map((reqId) => porId.get(reqId))
          .filter(
            (req): req is ItemCatalogo =>
              req !== undefined && req.progresso !== 'CONCLUIDA' && !idsNoSemestre.has(req.fluxo_disciplina_id),
          )
        if (faltantes.length > 0) {
          setBloqueio({
            disciplinaNome: item.disciplina.nome,
            preRequisitos: faltantes.map((req) => ({
              id: req.fluxo_disciplina_id,
              nome: req.disciplina.nome,
              status: req.progresso ?? 'PENDENTE',
            })),
          })
          return
        }
      }

      const payload: ProgressoLoteItem[] = paraConcluir.map((i) => ({
        fluxo_disciplina_id: i.fluxo_disciplina_id,
        status: 'CONCLUIDA',
      }))

      atualizarLote.mutate(
        { itens: payload, cascata: false },
        {
          onSuccess: () =>
            toast.success(`${numero}º semestre marcado como concluído (${paraConcluir.length} disciplinas).`),
          onError: (err) => tratarErroProgresso(err),
        },
      )
    },
    [porId, limparErros, atualizarLote, toast, tratarErroProgresso],
  )

  const limparSemestre = useCallback(
    (numero: number, lista: ItemCatalogo[]) => {
      limparErros()
      const marcados = lista.filter((i) => i.progresso !== null)
      if (marcados.length === 0) return

      const idsAlvo = new Set(marcados.map((i) => i.fluxo_disciplina_id))
      const payload: ProgressoLoteItem[] = marcados.map((i) => ({
        fluxo_disciplina_id: i.fluxo_disciplina_id,
        status: 'PENDENTE',
      }))

      const executar = (usarCascata: boolean) => {
        atualizarLote.mutate(
          { itens: payload, cascata: usarCascata },
          {
            onSuccess: (res) => {
              setCascata(null)
              const extras = res.revertidos_em_cascata.length
              toast.info(
                extras > 0
                  ? `${numero}º semestre limpo e ${extras} dependente(s) revertida(s) em cascata.`
                  : `${numero}º semestre retornado para Pendente.`,
              )
            },
            onError: (err) => {
              setCascata(null)
              tratarErroProgresso(err, () => executar(true))
            },
          },
        )
      }

      const dependentesExternos = encontrarDependentesMarcados(itens, idsAlvo).filter(
        (d) => !idsAlvo.has(d.fluxo_disciplina_id),
      )
      if (dependentesExternos.length > 0) {
        setCascata({
          titulo: `Limpar o ${numero}º semestre?`,
          descricao: `Desmarcar as disciplinas do ${numero}º semestre também reverterá disciplinas dependentes de semestres posteriores.`,
          dependentes: dependentesExternos.map((d) => ({
            id: d.fluxo_disciplina_id,
            nome: d.disciplina.nome,
            status: d.progresso === 'CONCLUIDA' ? 'CONCLUIDA' : 'CURSANDO',
          })),
          confirmar: () => executar(true),
        })
        return
      }

      executar(false)
    },
    [itens, limparErros, atualizarLote, toast, tratarErroProgresso],
  )

  const mudarPrioridade = useCallback(
    (item: ItemCatalogo, peso: number | null) => {
      limparErros()
      if (peso !== null) {
        definirPrioridade.mutate(
          { fluxoDisciplinaId: item.fluxo_disciplina_id, peso },
          { onSuccess: () => toast.success(`Prioridade ${peso} salva para ${item.disciplina.nome}.`) },
        )
      } else {
        removerPrioridade.mutate(item.fluxo_disciplina_id, {
          onSuccess: () => toast.info(`Prioridade removida de ${item.disciplina.nome}.`),
        })
      }
    },
    [limparErros, definirPrioridade, removerPrioridade, toast],
  )

  const handleMudarStatusPorId = useCallback(
    (id: string, novoStatus: StatusDisciplina) => {
      const item = porId.get(id)
      if (item) solicitarMudancaStatus(item, novoStatus)
    },
    [porId, solicitarMudancaStatus],
  )

  const handleMudarPrioridadePorId = useCallback(
    (id: string, peso: number | null) => {
      const item = porId.get(id)
      if (item) mudarPrioridade(item, peso)
    },
    [porId, mudarPrioridade],
  )

  const handleConcluirSemestrePorNumero = useCallback(
    (numero: number) => {
      const lista = semestres.find(([s]) => s === numero)?.[1]
      if (lista) concluirSemestre(numero, lista)
    },
    [semestres, concluirSemestre],
  )

  const handleLimparSemestrePorNumero = useCallback(
    (numero: number) => {
      const lista = semestres.find(([s]) => s === numero)?.[1]
      if (lista) limparSemestre(numero, lista)
    },
    [semestres, limparSemestre],
  )

  function alternarFoco(areaId: string) {
    limparErros()
    if (focoIds.has(areaId)) removerFoco.mutate(areaId)
    else adicionarFoco.mutate(areaId)
  }

  const erroAcao = [
    atualizarProgresso.error,
    atualizarLote.error,
    definirPrioridade.error,
    removerPrioridade.error,
    adicionarFoco.error,
    removerFoco.error,
  ].find(Boolean)

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Meu fluxo</h1>
          <p className="mt-1 text-slate-500">
            {curso.data
              ? `${curso.data.nome} · ${curso.data.codigo} — marque disciplinas e explore dependências no fluxograma.`
              : 'Acompanhe e marque o progresso das suas disciplinas no fluxograma interativo.'}
          </p>
        </div>

        {itens.length > 0 && (
          <div
            role="tablist"
            aria-label="Modo de visualização do fluxograma"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={visualizacao === 'grafo'}
              onClick={() => setVisualizacao('grafo')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                visualizacao === 'grafo'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Network size={15} />
              Grafo interativo
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={visualizacao === 'colunas'}
              onClick={() => setVisualizacao('colunas')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                visualizacao === 'colunas'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns3 size={15} />
              Colunas
            </button>
          </div>
        )}
      </div>

      {catalogo.isPending && <Spinner label="Carregando disciplinas..." />}
      {catalogo.error && <Alert tone="error">{getErrorMessage(catalogo.error)}</Alert>}

      {catalogo.data && (
        <>
          <ProgressoBarraCard itens={itens} resumo={resumo.data} />
<<<<<<< HEAD
=======

          {itens.length > 0 && (
            <PainelRecomendacaoFluxo
              itens={itens}
              modoAtivo={modoOverlay}
              alvoDisciplinaId={alvoDisciplinaId}
              melhorCaminho={melhorCaminho}
              preferenciaArea={preferenciaArea}
              conclusaoDisciplina={conclusaoDisciplina}
              onMudarModo={setModoOverlay}
              onMudarAlvoDisciplina={setAlvoDisciplinaId}
            />
          )}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

          <Card title="Áreas de interesse">
            <p className="mb-3 text-sm text-slate-500">
              Marque as áreas que mais interessam a você; elas guiam a sugestão de caminhos.
            </p>
            {areas.isPending && <Spinner />}
            {areas.error && <Alert tone="error">{getErrorMessage(areas.error)}</Alert>}
            {areas.data?.length === 0 && <EmptyState>Nenhuma área cadastrada para o seu curso.</EmptyState>}
            <div className="flex flex-wrap gap-2">
              {areas.data?.map((area) => {
                const ativa = focoIds.has(area.id)
                return (
                  <button
                    key={area.id}
                    type="button"
                    aria-pressed={ativa}
                    onClick={() => alternarFoco(area.id)}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                      ativa
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    {area.nome}
                  </button>
                )
              })}
            </div>
          </Card>

          <FormError message={erroAcao ? getErrorMessage(erroAcao) : errorOrNull(focos.error)} />

          {itens.length === 0 ? (
            <EmptyState>O fluxo do seu curso ainda não possui disciplinas cadastradas.</EmptyState>
          ) : visualizacao === 'grafo' ? (
            <Fluxograma
              itens={itensGrafo}
              areas={areas.data ?? []}
              modo="aluno"
              maxCreditosSemestre={resumo.data?.max_creditos_semestre}
<<<<<<< HEAD
=======
              recomendacaoPorId={recomendacaoPorId}
              caminhoCriticoIds={caminhoCriticoIds}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
              desabilitadaMutacao={salvandoProgresso}
              onMudarStatus={handleMudarStatusPorId}
              onMudarPrioridade={handleMudarPrioridadePorId}
              onConcluirSemestre={handleConcluirSemestrePorNumero}
              onLimparSemestre={handleLimparSemestrePorNumero}
            />
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="flex gap-4">
                {semestres.map(([semestre, lista]) => {
                  const todasConcluidas = lista.every((i) => i.progresso === 'CONCLUIDA')
                  const algumaMarcada = lista.some((i) => i.progresso !== null)
                  return (
                    <div key={semestre} className="w-76 shrink-0 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                          {semestre}º semestre
                        </h2>
                        <div className="flex items-center gap-1">
                          {!todasConcluidas && (
                            <button
                              type="button"
                              disabled={salvandoProgresso}
                              onClick={() => concluirSemestre(semestre, lista)}
                              title={`Marcar todas do ${semestre}º semestre como concluídas`}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCheck size={12} />
                              Concluir sem.
                            </button>
                          )}
                          {algumaMarcada && (
                            <button
                              type="button"
                              disabled={salvandoProgresso}
                              onClick={() => limparSemestre(semestre, lista)}
                              title={`Limpar marcações do ${semestre}º semestre`}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                            >
                              <RotateCcw size={11} />
                              Limpar
                            </button>
                          )}
                        </div>
                      </div>

                      {lista.map((item) => {
                        const statusAtual: StatusDisciplina = item.progresso ?? 'PENDENTE'
                        const status = STATUS_META[statusAtual]
                        const pendentes = item.pre_requisitos.filter(
                          (id) => porId.get(id)?.progresso !== 'CONCLUIDA',
                        )
                        const bloqueada = !item.progresso && pendentes.length > 0
                        const optativasLiberadas = optativasDesbloqueadas.get(item.fluxo_disciplina_id) ?? []
                        const optativa = item.tipo === 'OPTATIVA'
<<<<<<< HEAD
=======
                        const semRecomendado = recomendacaoPorId?.get(item.fluxo_disciplina_id)
                        const ehCritica = caminhoCriticoIds?.has(item.fluxo_disciplina_id) ?? false
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

                        const borderClass =
                          item.progresso === 'CONCLUIDA'
                            ? 'border-emerald-300 bg-emerald-50/30'
                            : item.progresso === 'CURSANDO'
                              ? 'border-blue-300 bg-blue-50/30'
                              : bloqueada
                                ? 'border-slate-200 bg-slate-50/70'
                                : 'border-slate-200 bg-white'

                        return (
                          <article
                            key={item.fluxo_disciplina_id}
                            className={`relative space-y-3 rounded-xl border-2 p-4 shadow-sm transition ${
                              optativa ? 'border-dashed' : 'border-solid'
<<<<<<< HEAD
                            } ${borderClass}`}
=======
                            } ${borderClass} ${semRecomendado !== undefined ? 'ring-2 ring-indigo-500 ring-offset-1' : ''}`}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
                          >
                            {optativasLiberadas.length > 0 && (
                              <div className="group/opt absolute -right-2 -top-2 z-10">
                                <span
                                  tabIndex={0}
                                  aria-label={`Desbloqueia ${optativasLiberadas.length} optativa(s): ${optativasLiberadas.join(', ')}`}
                                  className="inline-flex items-center gap-0.5 rounded-full bg-violet-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow"
                                >
                                  <Sparkles size={10} />*{optativasLiberadas.length}
                                </span>
                                <div
                                  role="tooltip"
                                  className="pointer-events-none absolute right-0 top-6 z-20 hidden w-56 rounded-xl bg-slate-900 p-2.5 text-xs text-white shadow-xl group-focus-within/opt:block group-hover/opt:block"
                                >
                                  <p className="font-semibold text-violet-200">Optativas desbloqueadas:</p>
                                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px]">
                                    {optativasLiberadas.map((n) => (
                                      <li key={n}>{n}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            )}

                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                {item.disciplina.codigo && (
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                    {item.disciplina.codigo}
                                  </p>
                                )}
                                <h3 className="text-sm font-semibold leading-snug text-slate-900">
                                  {item.disciplina.nome}
                                </h3>
                              </div>
                              <Badge tone={status.tone}>{status.label}</Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge tone={optativa ? 'blue' : 'slate'}>
                                {optativa ? 'Optativa' : 'Obrigatória'}
                              </Badge>
                              {item.disciplina.creditos !== undefined && (
                                <Badge>{item.disciplina.creditos} créd.</Badge>
                              )}
                              {item.areas.map((a) => (
                                <Badge key={a.id} tone="blue">
                                  {a.nome}
                                </Badge>
                              ))}
<<<<<<< HEAD
=======
                              {semRecomendado !== undefined && (
                                <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                  Rec. Sem. +{semRecomendado}
                                </span>
                              )}
                              {ehCritica && (
                                <span className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                                  <Flame size={10} />
                                  Crítica
                                </span>
                              )}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
                            </div>

                            {item.pre_requisitos.length > 0 && (
                              <button
                                type="button"
                                onClick={() => bloqueada && solicitarMudancaStatus(item, 'CONCLUIDA')}
                                disabled={!bloqueada}
                                className={`flex w-full items-start gap-1.5 rounded-lg text-left text-xs ${
                                  bloqueada
                                    ? 'cursor-pointer bg-amber-50 px-2.5 py-1.5 text-amber-800 hover:bg-amber-100'
                                    : 'cursor-default text-slate-500'
                                }`}
                              >
                                {bloqueada && <Lock size={12} className="mt-0.5 shrink-0" />}
                                <span>
                                  Pré-req.:{' '}
                                  {item.pre_requisitos
                                    .map((id) => porId.get(id)?.disciplina.nome ?? 'Disciplina')
                                    .join(', ')}
                                </span>
                              </button>
                            )}

                            <div
                              role="group"
                              aria-label={`Status de ${item.disciplina.nome}`}
                              className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
                            >
                              {STATUS_OPTIONS.map((opt) => {
                                const ativo = statusAtual === opt.value
                                const indisponivel = bloqueada && opt.value !== 'PENDENTE'
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    aria-pressed={ativo}
                                    disabled={salvandoProgresso}
                                    onClick={() => solicitarMudancaStatus(item, opt.value)}
                                    className={`rounded-md px-1.5 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                      ativo
                                        ? opt.activeClass
                                        : indisponivel
                                          ? 'text-slate-400 hover:bg-amber-50 hover:text-amber-700'
                                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                )
                              })}
                            </div>

                            <CompactSelect
                              aria-label={`Prioridade de ${item.disciplina.nome}`}
                              className="w-full"
                              placeholder="Sem prioridade"
                              options={PESOS}
                              value={item.prioridade ? String(item.prioridade) : ''}
                              onChange={(e) =>
                                mudarPrioridade(item, e.target.value ? Number(e.target.value) : null)
                              }
                            />
                          </article>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}

      <BloqueioPreRequisitoModal info={bloqueio} onClose={() => setBloqueio(null)} />
      <CascataProgressoModal
        info={cascata}
        loading={salvandoProgresso}
        onClose={() => setCascata(null)}
      />
    </>
  )
}
