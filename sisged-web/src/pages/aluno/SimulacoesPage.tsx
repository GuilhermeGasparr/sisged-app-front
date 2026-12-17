import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Compass,
  FlaskConical,
  GraduationCap,
  LogOut,
  Pencil,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  useAdicionarItem,
  useAutoOrganizarCenarioDescartavel,
  useAutoOrganizarSimulacao,
  useAvaliarCenarioDescartavel,
  useCatalogo,
  useCriarSimulacao,
  useExcluirSimulacao,
  useMelhorCaminho,
  useMoverItem,
  useRemoverItem,
  useRenomearSimulacao,
  useSimulacoes,
  useValidacaoAutomaticaSimulacao,
} from '../../features/simulacoes/useSimulacoes'
import { ActionButton } from '../../components/ui/ActionButton'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { CompactSelect } from '../../components/ui/CompactSelect'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormError } from '../../components/ui/FormError'
<<<<<<< HEAD
import { ConfirmModal } from '../../components/ui/Modal'
import { Spinner } from '../../components/ui/Spinner'
import { useToast } from '../../components/ui/useToast'
import { getErrorMessage } from '../../lib/errors'
import type { ItemSimulacao } from '../../types/simulacao'

export default function SimulacoesPage() {
  const simulacoes = useSimulacoes()
  const catalogo = useCatalogo()
  const toast = useToast()
=======
import { ConfirmModal, Modal } from '../../components/ui/Modal'
import { Spinner } from '../../components/ui/Spinner'
import { useToast } from '../../components/ui/useToast'
import { errorOrNull, getErrorMessage } from '../../lib/errors'
import type { ItemCatalogo } from '../../types/fluxo'
import type { NovoItemSimulacao, ValidacaoSimulacao } from '../../types/simulacao'

type ItemPlanoVisual = {
  fluxo_disciplina_id: string
  semestre_simulado: number
  nome: string
  creditos: number
}

/**
 * Determina automaticamente o primeiro semestre válido (>= 1 + semestre dos pré-requisitos)
 * que ainda possui espaço dentro de `limiteCreditos`, evitando alocar tudo cegamente no 1º semestre.
 */
function sugerirSemestreAutomatico(
  disciplina: ItemCatalogo | undefined,
  itensAtivos: ItemPlanoVisual[],
  catalogoPorId: Map<string, ItemCatalogo>,
  limiteCreditos: number,
): number {
  if (!disciplina) return 1

  const semPorId = new Map(itensAtivos.map((i) => [i.fluxo_disciplina_id, i.semestre_simulado]))
  const creditosPorSem = new Map<number, number>()
  for (const item of itensAtivos) {
    creditosPorSem.set(item.semestre_simulado, (creditosPorSem.get(item.semestre_simulado) ?? 0) + item.creditos)
  }

  let minSemestre = 1
  for (const reqId of disciplina.pre_requisitos) {
    const reqCat = catalogoPorId.get(reqId)
    if (reqCat?.progresso === 'CONCLUIDA' || reqCat?.progresso === 'CURSANDO') continue
    const semNoPlano = semPorId.get(reqId)
    if (semNoPlano !== undefined) {
      minSemestre = Math.max(minSemestre, semNoPlano + 1)
    } else {
      minSemestre = Math.max(minSemestre, 2)
    }
  }

  const credDisc = disciplina.disciplina.creditos ?? 4
  for (let s = minSemestre; s <= 30; s++) {
    const usados = creditosPorSem.get(s) ?? 0
    if (usados === 0 || usados + credDisc <= limiteCreditos) {
      return s
    }
  }
  return Math.min(30, minSemestre)
}

function ResumoEstimativaBanner({
  avaliacao,
  carregando,
  temItens,
  onAutoOrganizar,
  organizando,
}: {
  avaliacao?: ValidacaoSimulacao
  carregando: boolean
  temItens: boolean
  onAutoOrganizar: () => void
  organizando: boolean
}) {
  if (carregando && !avaliacao) {
    return <Spinner label="Calculando projeção de formatura..." />
  }
  if (!avaliacao) return null

  const estimativa = avaliacao.semestres_restantes_estimados
  const semRota = !avaliacao.valida && avaliacao.semestres_minimos_viaveis == null
  const invalida = semRota || (temItens && !avaliacao.valida)

  return (
    <div className="space-y-3">
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
          invalida ? 'border-amber-200 bg-amber-50/80' : 'border-indigo-100 bg-indigo-50/70'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-white ${
              invalida ? 'bg-amber-600' : 'bg-indigo-600'
            }`}
          >
            {invalida ? <AlertTriangle size={18} /> : <GraduationCap size={18} />}
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase tracking-wide ${
                invalida ? 'text-amber-800' : 'text-indigo-700'
              }`}
            >
              Previsão total até a formatura
            </p>
            <p className="text-lg font-bold text-slate-900">
              {invalida
                ? semRota
                  ? 'Estimativa indisponível'
                  : `Plano com conflito. Após os ajustes, a previsão é de ${avaliacao.semestres_minimos_viaveis} semestre(s).`
                : estimativa === null || estimativa === undefined
                  ? 'Adicione disciplinas ou gere a rota automática'
                  : estimativa === 0
                    ? 'Sem semestres adicionais previstos'
                    : `${estimativa} ${estimativa === 1 ? 'semestre restante' : 'semestres restantes'}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {avaliacao.limite_creditos_semestre !== null && (
            <Badge>Teto: {avaliacao.limite_creditos_semestre} créd./sem.</Badge>
          )}
          {!invalida &&
            (avaliacao.conclui_graduacao ? (
              <Badge tone="green">Rota completa de formatura</Badge>
            ) : (
              <Badge tone="blue">
                {avaliacao.semestres_simulados ?? 0} montado(s) + {avaliacao.semestres_adicionais_pos_simulacao ?? 0}{' '}
                projetado(s)
              </Badge>
            ))}
          {invalida && !semRota && (
            <ActionButton onClick={onAutoOrganizar} disabled={organizando}>
              <Sparkles size={14} />
              {organizando ? 'Organizando...' : 'Corrigir semestres automaticamente'}
            </ActionButton>
          )}
        </div>
      </div>

      {invalida && (
        <Alert tone="error">
          <p className="font-semibold">
            {semRota ? 'Não foi possível projetar a conclusão do curso.' : 'Revise os conflitos ou use a correção automática.'}
          </p>
          <ul className="mt-1 list-disc pl-5">
            {avaliacao.erros.map((erro, index) => (
              <li key={`${erro}-${index}`}>{erro}</li>
            ))}
          </ul>
        </Alert>
      )}
    </div>
  )
}

export default function SimulacoesPage() {
  const simulacoes = useSimulacoes()
  const catalogo = useCatalogo()
  const melhorCaminho = useMelhorCaminho()
  const toast = useToast()
  const navigate = useNavigate()
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

  const criar = useCriarSimulacao()
  const renomear = useRenomearSimulacao()
  const excluir = useExcluirSimulacao()
  const adicionar = useAdicionarItem()
  const mover = useMoverItem()
  const remover = useRemoverItem()
  const autoOrganizarSalva = useAutoOrganizarSimulacao()
  const autoOrganizarDescartavel = useAutoOrganizarCenarioDescartavel()

  const [modoDescartavel, setModoDescartavel] = useState(false)
  const [itensDescartaveis, setItensDescartaveis] = useState<NovoItemSimulacao[]>([])
  const [modalSalvarDescartavel, setModalSalvarDescartavel] = useState(false)
  const [nomeSalvarDescartavel, setNomeSalvarDescartavel] = useState('Simulação personalizada')

  const [selecionadaId, setSelecionadaId] = useState<string | null>(null)
<<<<<<< HEAD
  const [nome, setNome] = useState('')
  const [disciplinaId, setDisciplinaId] = useState('')
  const [semestreEscolhido, setSemestreEscolhido] = useState('')
  const [paraExcluir, setParaExcluir] = useState<{ id: string; nome: string } | null>(null)
=======
  const [nomeNova, setNomeNova] = useState('')
  const [iniciarComRotaRecomendada, setIniciarComRotaRecomendada] = useState(true)
  const [editandoNome, setEditandoNome] = useState(false)
  const [novoNomeSimulacao, setNovoNomeSimulacao] = useState('')
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

  const [disciplinaId, setDisciplinaId] = useState('')
  const [semestreManual, setSemestreManual] = useState('')
  const [paraExcluir, setParaExcluir] = useState<{ id: string; nome: string } | null>(null)

  const lista = useMemo(() => simulacoes.data ?? [], [simulacoes.data])
  const catalogoPorId = useMemo(
    () => new Map<string, ItemCatalogo>((catalogo.data ?? []).map((c) => [c.fluxo_disciplina_id, c])),
    [catalogo.data],
  )

  const selecionada = modoDescartavel
    ? null
    : (lista.find((s) => s.id === selecionadaId) ?? lista[0] ?? null)

  const assinaturaSalva = useMemo(
    () =>
      (selecionada?.itens ?? [])
        .map((i) => `${i.fluxo_disciplina_id}:${i.semestre_simulado}`)
        .sort()
        .join('|'),
    [selecionada?.itens],
  )

  const validacaoSalva = useValidacaoAutomaticaSimulacao(
    selecionada?.id ?? '',
    assinaturaSalva,
    !modoDescartavel && Boolean(selecionada) && (selecionada?.itens.length ?? 0) > 0,
  )

  const avaliacaoDescartavel = useAvaliarCenarioDescartavel(itensDescartaveis, modoDescartavel)

  const itensAtivos: ItemPlanoVisual[] = useMemo(() => {
    if (modoDescartavel) {
      return itensDescartaveis.map((i) => {
        const cat = catalogoPorId.get(i.fluxo_disciplina_id)
        return {
          fluxo_disciplina_id: i.fluxo_disciplina_id,
          semestre_simulado: i.semestre_simulado,
          nome: cat?.disciplina.nome ?? 'Disciplina',
          creditos: cat?.disciplina.creditos ?? 0,
        }
      })
    }
    return (selecionada?.itens ?? []).map((i) => ({
      fluxo_disciplina_id: i.fluxo_disciplina_id,
      semestre_simulado: i.semestre_simulado,
      nome: i.disciplina?.nome ?? 'Disciplina',
      creditos: i.disciplina?.creditos ?? 0,
    }))
  }, [modoDescartavel, itensDescartaveis, catalogoPorId, selecionada?.itens])

  const disponiveis = useMemo(() => {
    const jaNoPlano = new Set(itensAtivos.map((i) => i.fluxo_disciplina_id))
    return (catalogo.data ?? []).filter(
      (c) => c.progresso !== 'CONCLUIDA' && !jaNoPlano.has(c.fluxo_disciplina_id),
    )
  }, [catalogo.data, itensAtivos])

  const semestres = useMemo(() => {
    const grupos = new Map<number, ItemPlanoVisual[]>()
    for (const item of itensAtivos) {
      grupos.set(item.semestre_simulado, [...(grupos.get(item.semestre_simulado) ?? []), item])
    }
    return [...grupos.entries()].sort(([a], [b]) => a - b)
  }, [itensAtivos])

  const opcoesSemestre = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}º semestre` })),
    [],
  )

  const consultaAvaliacao = modoDescartavel ? avaliacaoDescartavel : validacaoSalva
  const avaliacaoAtiva = consultaAvaliacao.data
  const semRotaBase = melhorCaminho.isError || melhorCaminho.data?.semestres_restantes === null
  const preencherAoCriar = iniciarComRotaRecomendada && !semRotaBase
  const limiteCreditos =
    avaliacaoAtiva?.limite_creditos_semestre ?? melhorCaminho.data?.max_creditos_semestre ?? 24

  const totalSemestresSelect = useMemo(() => {
    const maior = (selecionada?.itens ?? []).reduce((max, i) => Math.max(max, i.semestre_simulado), 10)
    return Math.min(30, Math.max(12, maior + 2))
  }, [selecionada])

  const opcoesSemestre = useMemo(
    () => Array.from({ length: totalSemestresSelect }, (_, i) => ({ value: String(i + 1), label: `${i + 1}º semestre` })),
    [totalSemestresSelect],
  )

  const escolhida = disponiveis.find((d) => d.fluxo_disciplina_id === disciplinaId)
  const semestreSugerido = useMemo(
    () => sugerirSemestreAutomatico(escolhida, itensAtivos, catalogoPorId, limiteCreditos),
    [escolhida, itensAtivos, catalogoPorId, limiteCreditos],
  )
  const semestreFinal = semestreManual || String(semestreSugerido)

<<<<<<< HEAD
  function limparErros() {
    criar.reset()
=======
  const preRequisitosForaDoPlano = useMemo(() => {
    if (!escolhida) return []
    const noPlano = new Set(itensAtivos.map((i) => i.fluxo_disciplina_id))
    return escolhida.pre_requisitos
      .map((reqId) => catalogoPorId.get(reqId))
      .filter(
        (req): req is ItemCatalogo =>
          req !== undefined &&
          req.progresso !== 'CONCLUIDA' &&
          req.progresso !== 'CURSANDO' &&
          !noPlano.has(req.fluxo_disciplina_id),
      )
  }, [escolhida, itensAtivos, catalogoPorId])

  function limparErros() {
    criar.reset()
    renomear.reset()
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
    excluir.reset()
    adicionar.reset()
    mover.reset()
    remover.reset()
<<<<<<< HEAD
  }

  function criarSimulacao(event: FormEvent) {
    event.preventDefault()
    limparErros()
    criar.mutate(nome.trim(), {
      onSuccess: (nova) => {
        setNome('')
        setSelecionadaId(nova.id)
        toast.success(`Simulação "${nova.nome}" criada.`)
      },
    })
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const alvo = paraExcluir
    limparErros()
    excluir.mutate(alvo.id, {
      onSuccess: () => {
        setParaExcluir(null)
        setSelecionadaId(null)
        toast.success(`Simulação "${alvo.nome}" excluída.`)
      },
      onError: () => setParaExcluir(null),
    })
=======
    autoOrganizarSalva.reset()
    autoOrganizarDescartavel.reset()
  }

  function ativarModoDescartavel(preencherComRecomendacao = false) {
    limparErros()
    setEditandoNome(false)
    setDisciplinaId('')
    setSemestreManual('')
    if (preencherComRecomendacao && melhorCaminho.data) {
      setItensDescartaveis(
        melhorCaminho.data.semestres.flatMap((sem) =>
          sem.disciplinas.map((d) => ({
            fluxo_disciplina_id: d.fluxo_disciplina_id,
            semestre_simulado: sem.semestre_recomendado,
          })),
        ),
      )
    }
    setModoDescartavel(true)
  }

  function executarAutoOrganizacao() {
    limparErros()
    if (modoDescartavel) {
      autoOrganizarDescartavel.mutate(itensDescartaveis, {
        onSuccess: (organizados) => {
          setItensDescartaveis(
            organizados.flatMap((sem) =>
              sem.disciplinas.map((d) => ({
                fluxo_disciplina_id: d.fluxo_disciplina_id,
                semestre_simulado: sem.semestre_recomendado,
              })),
            ),
          )
          toast.success(`Plano organizado automaticamente em ${organizados.length} semestre(s) válidos.`)
        },
      })
      return
    }
    if (!selecionada) return
    autoOrganizarSalva.mutate(selecionada.id, {
      onSuccess: () => toast.success('Semestres da simulação reorganizados automaticamente sem conflitos.'),
    })
  }

  function encerrarDescartavelSemSalvar() {
    setItensDescartaveis([])
    setModoDescartavel(false)
    toast.info('Simulação descartada. Seu histórico oficial permanece inalterado.')
    void navigate('/aluno')
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  }

  function criarSimulacao(event: FormEvent) {
    event.preventDefault()
<<<<<<< HEAD
    if (!selecionada || !disciplinaId) return
    limparErros()
    adicionar.mutate(
      { id: selecionada.id, fluxoDisciplinaId: disciplinaId, semestre: Number(semestreFinal) },
=======
    limparErros()
    criar.mutate(
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
      {
        nome: nomeNova.trim(),
        preencher_melhor_caminho: preencherAoCriar,
      },
      {
        onSuccess: (nova) => {
          setNomeNova('')
          setModoDescartavel(false)
          setSelecionadaId(nova.id)
          setEditandoNome(false)
          toast.success(
            preencherAoCriar
              ? `Simulação "${nova.nome}" criada já preenchida com a rota recomendada.`
              : `Simulação "${nova.nome}" criada em branco.`,
          )
        },
      },
    )
  }

  function salvarRenomeacao(event: FormEvent) {
    event.preventDefault()
    if (!selecionada || !novoNomeSimulacao.trim()) return
    limparErros()
    renomear.mutate(
      { id: selecionada.id, nome: novoNomeSimulacao.trim() },
      {
        onSuccess: (atualizada) => {
          setEditandoNome(false)
          toast.success(`Simulação renomeada para "${atualizada.nome}".`)
        },
      },
    )
  }

  function salvarCenarioDescartavelComoSimulacao(event: FormEvent) {
    event.preventDefault()
    if (!nomeSalvarDescartavel.trim()) return
    criar.mutate(
      { nome: nomeSalvarDescartavel.trim(), itens: itensDescartaveis },
      {
        onSuccess: (nova) => {
          setModalSalvarDescartavel(false)
          setItensDescartaveis([])
          setModoDescartavel(false)
          setSelecionadaId(nova.id)
          toast.success(`Cenário salvo como "${nova.nome}".`)
        },
      },
    )
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const alvo = paraExcluir
    limparErros()
    excluir.mutate(alvo.id, {
      onSuccess: () => {
        setParaExcluir(null)
        setSelecionadaId(null)
        toast.success(`Simulação "${alvo.nome}" excluída.`)
      },
      onError: () => setParaExcluir(null),
    })
  }

  function adicionarDisciplina(event: FormEvent) {
    event.preventDefault()
    if (!disciplinaId) return
    const semNum = Number(semestreFinal)

    if (modoDescartavel) {
      setItensDescartaveis((atuais) => [
        ...atuais.filter((i) => i.fluxo_disciplina_id !== disciplinaId),
        { fluxo_disciplina_id: disciplinaId, semestre_simulado: semNum },
      ])
      setDisciplinaId('')
      setSemestreManual('')
      return
    }

    if (!selecionada) return
    limparErros()
    adicionar.mutate(
      { id: selecionada.id, fluxoDisciplinaId: disciplinaId, semestre: semNum },
      {
        onSuccess: () => {
          setDisciplinaId('')
          setSemestreManual('')
        },
      },
    )
  }

  function moverDisciplina(fluxoDisciplinaId: string, novoSemestre: number) {
    if (modoDescartavel) {
      setItensDescartaveis((atuais) =>
        atuais.map((i) =>
          i.fluxo_disciplina_id === fluxoDisciplinaId ? { ...i, semestre_simulado: novoSemestre } : i,
        ),
      )
      return
    }
    if (!selecionada) return
    limparErros()
    mover.mutate({ id: selecionada.id, fluxoDisciplinaId, semestre: novoSemestre })
  }

  function removerDisciplina(fluxoDisciplinaId: string) {
    if (modoDescartavel) {
      setItensDescartaveis((atuais) => atuais.filter((i) => i.fluxo_disciplina_id !== fluxoDisciplinaId))
      return
    }
    if (!selecionada) return
    limparErros()
    remover.mutate({ id: selecionada.id, fluxoDisciplinaId })
  }

  const organizando = autoOrganizarSalva.isPending || autoOrganizarDescartavel.isPending
  const erroAcao = [
    criar.error,
    renomear.error,
    excluir.error,
    adicionar.error,
    mover.error,
    remover.error,
    autoOrganizarSalva.error,
    autoOrganizarDescartavel.error,
  ].find(Boolean)

  const semestresProjetados = avaliacaoAtiva?.proximos_semestres_projetados ?? []

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Simulações</h1>
          <p className="mt-1 text-slate-500">
            Altere a ordem das disciplinas futuras e veja automaticamente a projeção completa de semestres até a
            formatura.
          </p>
        </div>

        <ActionButton
          variant={modoDescartavel ? 'primary' : 'secondary'}
          onClick={() => ativarModoDescartavel(itensDescartaveis.length === 0)}
        >
          <FlaskConical size={15} />
          Modo Simulação Rápida (sem salvar)
        </ActionButton>
      </div>

      {simulacoes.isPending && <Spinner label="Carregando simulações..." />}
      {simulacoes.error && <Alert tone="error">{getErrorMessage(simulacoes.error)}</Alert>}
      <FormError message={erroAcao ? getErrorMessage(erroAcao) : null} />

      {simulacoes.data && (
        <div className="grid gap-6 lg:grid-cols-[19rem_1fr]">
          <div className="space-y-4">
            <Card title="Modo descartável">
              <p className="mb-3 text-xs text-slate-500">
                Teste mudanças de rota em memória e veja a estimativa em tempo real sem alterar nada salvo.
              </p>
              <button
                type="button"
                onClick={() => ativarModoDescartavel(itensDescartaveis.length === 0)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${
                  modoDescartavel
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <FlaskConical size={15} />
                  Simulação descartável
                </span>
                {itensDescartaveis.length > 0 && <Badge tone="blue">{itensDescartaveis.length}</Badge>}
              </button>
            </Card>

<<<<<<< HEAD
            {lista.length === 0 ? (
              <EmptyState>Nenhuma simulação ainda.</EmptyState>
            ) : (
              <ul className="space-y-1">
                {lista.map((s) => (
                  <li key={s.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelecionadaId(s.id)
                        validar.reset()
                        limparErros()
                      }}
                      className={`min-w-0 flex-1 truncate rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                        s.id === selecionada?.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {s.nome}
                    </button>
                    <button
                      type="button"
                      aria-label={`Excluir ${s.nome}`}
                      onClick={() => setParaExcluir({ id: s.id, nome: s.nome })}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
=======
            <Card title="Simulações salvas">
              <form onSubmit={criarSimulacao} className="mb-4 space-y-2.5">
                <div className="flex gap-2">
                  <input
                    aria-label="Nome da nova simulação"
                    placeholder="Nova simulação..."
                    value={nomeNova}
                    onChange={(e) => setNomeNova(e.target.value)}
                    maxLength={150}
                    required
                    className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                  <ActionButton type="submit" disabled={criar.isPending}>
                    Criar
                  </ActionButton>
                </div>
                {semRotaBase ? (
                  <Alert tone="warning">
                    A rota automática está indisponível.{' '}
                    {melhorCaminho.error ? getErrorMessage(melhorCaminho.error) : melhorCaminho.data?.avisos.join(' ')}{' '}
                    Você pode criar uma simulação vazia.
                  </Alert>
                ) : (
                  <Checkbox
                    label="Já iniciar com rota recomendada"
                    checked={iniciarComRotaRecomendada}
                    onChange={(e) => setIniciarComRotaRecomendada(e.target.checked)}
                  />
                )}
              </form>
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

              {lista.length === 0 ? (
                <EmptyState>Nenhuma simulação salva ainda.</EmptyState>
              ) : (
                <ul className="space-y-1">
                  {lista.map((s) => {
                    const ativa = !modoDescartavel && s.id === selecionada?.id
                    return (
                      <li key={s.id} className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setModoDescartavel(false)
                            setSelecionadaId(s.id)
                            setEditandoNome(false)
                            limparErros()
                          }}
                          className={`min-w-0 flex-1 truncate rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                            ativa ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {s.nome}
                        </button>
                        <button
                          type="button"
                          aria-label={`Excluir ${s.nome}`}
                          onClick={() => setParaExcluir({ id: s.id, nome: s.nome })}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
          </div>

          {modoDescartavel || selecionada ? (
            <div className="space-y-6">
              <Card
                title={
                  modoDescartavel ? (
                    <span className="flex flex-wrap items-center gap-2">
                      Modo Simulação Descartável
                      <Badge tone="amber">Não salvo · Histórico protegido</Badge>
                    </span>
                  ) : editandoNome && selecionada ? (
                    <form onSubmit={salvarRenomeacao} className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label="Novo nome da simulação"
                        value={novoNomeSimulacao}
                        onChange={(e) => setNovoNomeSimulacao(e.target.value)}
                        minLength={1}
                        maxLength={150}
                        required
                        className="h-9 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                      />
                      <ActionButton type="submit" disabled={renomear.isPending}>
                        <Check size={14} />
                        Salvar
                      </ActionButton>
                      <ActionButton variant="secondary" onClick={() => setEditandoNome(false)}>
                        <X size={14} />
                        Cancelar
                      </ActionButton>
                    </form>
                  ) : (
                    <span className="flex flex-wrap items-center gap-2">
                      {selecionada?.nome}
                      <button
                        type="button"
                        aria-label="Renomear simulação"
                        title="Renomear simulação"
                        onClick={() => {
                          if (!selecionada) return
                          setNovoNomeSimulacao(selecionada.nome)
                          setEditandoNome(true)
                        }}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Pencil size={15} />
                      </button>
                    </span>
                  )
                }
                actions={
                  <div className="flex flex-wrap items-center gap-2">
                    <ActionButton
                      variant="secondary"
                      onClick={executarAutoOrganizacao}
                      disabled={organizando || (itensAtivos.length === 0 && semRotaBase)}
                    >
                      <Sparkles size={14} />
                      {organizando
                        ? 'Organizando...'
                        : itensAtivos.length === 0
                          ? 'Preencher rota recomendada'
                          : 'Auto-organizar semestres'}
                    </ActionButton>

                    {modoDescartavel && (
                      <>
                        {melhorCaminho.data && melhorCaminho.data.semestres.length > 0 && (
                          <ActionButton
                            variant="secondary"
                            onClick={() => ativarModoDescartavel(true)}
                          >
                            <Compass size={14} />
                            Restaurar melhor caminho
                          </ActionButton>
                        )}
                        {itensDescartaveis.length > 0 && (
                          <>
                            <ActionButton
                              variant="secondary"
                              onClick={() => setItensDescartaveis([])}
                            >
                              <RotateCcw size={14} />
                              Limpar
                            </ActionButton>
                            <ActionButton onClick={() => setModalSalvarDescartavel(true)}>
                              <BookmarkPlus size={14} />
                              Salvar cópia
                            </ActionButton>
                          </>
                        )}
                        <ActionButton variant="danger" onClick={encerrarDescartavelSemSalvar}>
                          <LogOut size={14} />
                          Encerrar sem salvar
                        </ActionButton>
                      </>
                    )}
                  </div>
                }
              >
<<<<<<< HEAD
                {validar.error && <FormError message={getErrorMessage(validar.error)} />}
                {validar.data &&
                  (validar.data.valida ? (
                    <Alert tone="success">
                      Simulação válida: pré-requisitos e limite de créditos respeitados
                      {validar.data.limite_creditos_semestre !== null &&
                        ` (limite de ${validar.data.limite_creditos_semestre} créditos por semestre)`}
                      {validar.data.semestres_restantes_estimados
                        ? ` · Previsão desta simulação: ${validar.data.semestres_restantes_estimados} semestre(s).`
                        : '.'}
                    </Alert>
                  ) : (
                    <Alert tone="error">
                      <p className="font-semibold">Foram encontrados problemas:</p>
                      <ul className="mt-1 list-disc pl-5">
                        {validar.data.erros.map((erro, index) => (
                          <li key={`${erro}-${index}`}>{erro}</li>
                        ))}
                      </ul>
                    </Alert>
                  ))}

                <form onSubmit={adicionarDisciplina} className="mt-4 flex flex-wrap items-center gap-2">
                  <CompactSelect
                    aria-label="Disciplina a adicionar"
                    className="min-w-0 flex-1"
                    placeholder={catalogo.isPending ? 'Carregando...' : 'Adicionar disciplina...'}
                    options={disponiveis.map((d) => ({
                      value: d.fluxo_disciplina_id,
                      label: `${d.disciplina.nome} (${d.disciplina.creditos ?? '?'} créd.)`,
                    }))}
                    value={disciplinaId}
                    onChange={(e) => setDisciplinaId(e.target.value)}
                  />
                  <CompactSelect
                    aria-label="Semestre da simulação"
                    options={opcoesSemestre}
                    value={semestreFinal}
                    onChange={(e) => setSemestreEscolhido(e.target.value)}
                  />
                  <ActionButton type="submit" disabled={!disciplinaId || adicionar.isPending}>
                    Adicionar
                  </ActionButton>
=======
                {consultaAvaliacao.error && <Alert tone="error">{getErrorMessage(consultaAvaliacao.error)}</Alert>}
                <ResumoEstimativaBanner
                  avaliacao={avaliacaoAtiva}
                  carregando={consultaAvaliacao.isLoading}
                  temItens={itensAtivos.length > 0}
                  onAutoOrganizar={executarAutoOrganizacao}
                  organizando={organizando}
                />

                {!modoDescartavel && itensAtivos.length === 0 && melhorCaminho.data && !semRotaBase && (
                  <Alert tone="info">
                    Estimativa base atual do seu curso:{' '}
                    <strong>{melhorCaminho.data.semestres_restantes} semestre(s) restante(s)</strong>. Clique em{' '}
                    <strong>"Preencher rota recomendada"</strong> acima para carregar toda a trilha ou adicione
                    disciplinas específicas abaixo.
                  </Alert>
                )}

                <form onSubmit={adicionarDisciplina} className="mt-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <CompactSelect
                      aria-label="Disciplina a adicionar"
                      className="min-w-0 flex-1"
                      placeholder={catalogo.isPending ? 'Carregando...' : 'Incluir disciplina no plano...'}
                      options={disponiveis.map((d) => ({
                        value: d.fluxo_disciplina_id,
                        label: `${d.semestre}º sem. matriz · ${d.disciplina.nome} (${d.disciplina.creditos ?? '?'} créd.)`,
                      }))}
                      value={disciplinaId}
                      onChange={(e) => {
                        setDisciplinaId(e.target.value)
                        setSemestreManual('')
                      }}
                    />
                    <CompactSelect
                      aria-label="Semestre da simulação"
                      options={opcoesSemestre}
                      value={semestreFinal}
                      onChange={(e) => setSemestreManual(e.target.value)}
                    />
                    <ActionButton type="submit" disabled={!disciplinaId || (!modoDescartavel && adicionar.isPending)}>
                      Adicionar
                    </ActionButton>
                  </div>

                  {escolhida && preRequisitosForaDoPlano.length > 0 && (
                    <p className="text-xs text-amber-700">
                      Atenção: <strong>{escolhida.disciplina.nome}</strong> exige pré-requisito ainda não adicionado ao
                      plano ({preRequisitosForaDoPlano.map((p) => p.disciplina.nome).join(', ')}). Adicione-o antes ou
                      clique em <strong>Auto-organizar semestres</strong> após incluir.
                    </p>
                  )}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
                </form>
              </Card>

              {semestres.length === 0 ? (
                <EmptyState>
                  {semRotaBase
                    ? 'Selecione disciplinas específicas para montar a simulação.'
                    : 'Selecione disciplinas específicas ou clique em "Preencher rota recomendada".'}
                </EmptyState>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
                      Semestres configurados por você ({semestres.length})
                    </h2>
                    <div className="grid gap-4 md:grid-cols-2">
                      {semestres.map(([semestre, itensSem]) => {
                        const creditos = itensSem.reduce((soma, i) => soma + i.creditos, 0)
                        return (
                          <Card
                            key={semestre}
                            title={`+${semestre}º semestre futuro`}
                            actions={
                              <Badge tone={creditos > limiteCreditos ? 'red' : 'slate'}>
                                {creditos} / {limiteCreditos} créditos
                              </Badge>
                            }
                          >
                            <ul className="space-y-2">
                              {itensSem.map((item) => (
                                <li
                                  key={item.fluxo_disciplina_id}
                                  className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2"
                                >
                                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                                    {item.nome}
                                  </span>
                                  <CompactSelect
                                    aria-label={`Semestre de ${item.nome}`}
                                    options={opcoesSemestre}
                                    value={String(item.semestre_simulado)}
                                    onChange={(e) =>
                                      moverDisciplina(item.fluxo_disciplina_id, Number(e.target.value))
                                    }
                                  />
                                  <button
                                    type="button"
                                    aria-label={`Remover ${item.nome} da simulação`}
                                    onClick={() => removerDisciplina(item.fluxo_disciplina_id)}
                                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </Card>
                        )
                      })}
                    </div>
                  </div>

                  {avaliacaoAtiva?.valida && semestresProjetados.length > 0 && (
                    <div>
                      <h2 className="mb-1 text-sm font-bold uppercase tracking-wide text-indigo-700">
                        Continuação projetada automaticamente até a formatura (+{semestresProjetados.length} semestres)
                      </h2>
                      <p className="mb-3 text-xs text-slate-500">
                        Disciplinas restantes do curso alocadas automaticamente após os semestres que você definiu
                        acima, compondo a estimativa total de{' '}
                        <strong>{avaliacaoAtiva.semestres_restantes_estimados} semestres</strong>.
                      </p>
                      <div className="grid gap-4 md:grid-cols-2">
                        {semestresProjetados.map((semProj) => (
                          <div
                            key={semProj.semestre_recomendado}
                            className="rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-4"
                          >
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-indigo-900">
                                +{semProj.semestre_recomendado}º semestre futuro (projetado)
                              </span>
<<<<<<< HEAD
                              <CompactSelect
                                aria-label={`Semestre de ${item.disciplina?.nome ?? 'disciplina'}`}
                                options={opcoesSemestre}
                                value={String(item.semestre_simulado)}
                                onChange={(e) => {
                                  limparErros()
                                  mover.mutate(
                                    {
                                      id: selecionada.id,
                                      fluxoDisciplinaId: item.fluxo_disciplina_id,
                                      semestre: Number(e.target.value),
                                    },
                                    { onSuccess: () => validar.reset() },
                                  )
                                }}
                              />
                              <button
                                type="button"
                                aria-label="Remover da simulação"
                                onClick={() => {
                                  limparErros()
                                  remover.mutate(
                                    { id: selecionada.id, fluxoDisciplinaId: item.fluxo_disciplina_id },
                                    { onSuccess: () => validar.reset() },
                                  )
                                }}
                                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={15} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </Card>
                    )
                  })}
=======
                              <Badge tone="blue">
                                {semProj.total_creditos} / {limiteCreditos} créditos
                              </Badge>
                            </div>
                            <ul className="space-y-1.5 text-sm text-slate-700">
                              {semProj.disciplinas.map((d) => (
                                <li
                                  key={d.fluxo_disciplina_id}
                                  className="flex items-center justify-between gap-2 rounded-lg bg-white/80 px-3 py-1.5"
                                >
                                  <span className="truncate font-medium">{d.disciplina.nome}</span>
                                  <span className="shrink-0 text-xs text-slate-500">{d.creditos} créd.</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
                </div>
              )}
            </div>
          ) : (
            <EmptyState>
              Crie uma simulação salva ao lado (já iniciada com sua rota recomendada) ou use o Modo Simulação Rápida.
            </EmptyState>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(paraExcluir)}
        title="Excluir simulação"
        message={`Excluir a simulação "${paraExcluir?.nome ?? ''}"?`}
        confirmLabel="Excluir"
        variant="danger"
        loading={excluir.isPending}
        onConfirm={confirmarExclusao}
        onCancel={() => setParaExcluir(null)}
      />
<<<<<<< HEAD
=======

      <Modal
        open={modalSalvarDescartavel}
        title="Salvar cenário descartável"
        onClose={() => !criar.isPending && setModalSalvarDescartavel(false)}
        size="sm"
      >
        <form onSubmit={salvarCenarioDescartavelComoSimulacao} className="space-y-4">
          <p className="text-sm text-slate-600">
            Deseja guardar uma cópia deste cenário com <strong>{itensDescartaveis.length} disciplina(s)</strong> em
            suas simulações salvas?
          </p>
          <label className="block space-y-1 text-xs font-semibold text-slate-700">
            Nome da simulação
            <input
              aria-label="Nome para salvar o cenário descartável"
              value={nomeSalvarDescartavel}
              onChange={(e) => setNomeSalvarDescartavel(e.target.value)}
              minLength={1}
              maxLength={150}
              required
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <FormError message={errorOrNull(criar.error)} />
          <div className="flex justify-end gap-2 pt-2">
            <ActionButton
              variant="secondary"
              onClick={() => setModalSalvarDescartavel(false)}
              disabled={criar.isPending}
            >
              Cancelar
            </ActionButton>
            <ActionButton type="submit" disabled={criar.isPending || !nomeSalvarDescartavel.trim()}>
              {criar.isPending ? 'Salvando...' : 'Salvar simulação'}
            </ActionButton>
          </div>
        </form>
      </Modal>
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
    </>
  )
}
