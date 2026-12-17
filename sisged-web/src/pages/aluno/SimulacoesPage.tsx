import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import {
  useAdicionarItem,
  useCatalogo,
  useCriarSimulacao,
  useExcluirSimulacao,
  useMoverItem,
  useRemoverItem,
  useSimulacoes,
  useValidarSimulacao,
} from '../../features/simulacoes/useSimulacoes'
import { ActionButton } from '../../components/ui/ActionButton'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { CompactSelect } from '../../components/ui/CompactSelect'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormError } from '../../components/ui/FormError'
import { ConfirmModal } from '../../components/ui/Modal'
import { Spinner } from '../../components/ui/Spinner'
import { useToast } from '../../components/ui/useToast'
import { getErrorMessage } from '../../lib/errors'
import type { ItemSimulacao } from '../../types/simulacao'

export default function SimulacoesPage() {
  const simulacoes = useSimulacoes()
  const catalogo = useCatalogo()
  const toast = useToast()

  const criar = useCriarSimulacao()
  const excluir = useExcluirSimulacao()
  const adicionar = useAdicionarItem()
  const mover = useMoverItem()
  const remover = useRemoverItem()
  const validar = useValidarSimulacao()

  const [selecionadaId, setSelecionadaId] = useState<string | null>(null)
  const [nome, setNome] = useState('')
  const [disciplinaId, setDisciplinaId] = useState('')
  const [semestreEscolhido, setSemestreEscolhido] = useState('')
  const [paraExcluir, setParaExcluir] = useState<{ id: string; nome: string } | null>(null)

  const lista = simulacoes.data ?? []
  const selecionada = lista.find((s) => s.id === selecionadaId) ?? lista[0] ?? null

  const disponiveis = useMemo(() => {
    const jaNaSimulacao = new Set(selecionada?.itens.map((i) => i.fluxo_disciplina_id))
    return (catalogo.data ?? []).filter(
      (c) => c.progresso !== 'CONCLUIDA' && !jaNaSimulacao.has(c.fluxo_disciplina_id),
    )
  }, [catalogo.data, selecionada])

  const semestres = useMemo(() => {
    const grupos = new Map<number, ItemSimulacao[]>()
    for (const item of selecionada?.itens ?? []) {
      grupos.set(item.semestre_simulado, [...(grupos.get(item.semestre_simulado) ?? []), item])
    }
    return [...grupos.entries()].sort(([a], [b]) => a - b)
  }, [selecionada])

  const totalSemestresSelect = useMemo(() => {
    const maior = (selecionada?.itens ?? []).reduce((max, i) => Math.max(max, i.semestre_simulado), 10)
    return Math.min(30, Math.max(12, maior + 2))
  }, [selecionada])

  const opcoesSemestre = useMemo(
    () => Array.from({ length: totalSemestresSelect }, (_, i) => ({ value: String(i + 1), label: `${i + 1}º semestre` })),
    [totalSemestresSelect],
  )

  const escolhida = disponiveis.find((d) => d.fluxo_disciplina_id === disciplinaId)
  const semestreFinal = semestreEscolhido || String(escolhida?.semestre ?? 1)

  function limparErros() {
    criar.reset()
    excluir.reset()
    adicionar.reset()
    mover.reset()
    remover.reset()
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
  }

  function adicionarDisciplina(event: FormEvent) {
    event.preventDefault()
    if (!selecionada || !disciplinaId) return
    limparErros()
    adicionar.mutate(
      { id: selecionada.id, fluxoDisciplinaId: disciplinaId, semestre: Number(semestreFinal) },
      {
        onSuccess: () => {
          setDisciplinaId('')
          setSemestreEscolhido('')
          validar.reset()
        },
      },
    )
  }

  const erroAcao = [criar.error, excluir.error, adicionar.error, mover.error, remover.error].find(Boolean)

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Simulações</h1>
        <p className="mt-1 text-slate-500">Monte planos de semestres e valide pré-requisitos e limite de créditos.</p>
      </div>

      {simulacoes.isPending && <Spinner label="Carregando simulações..." />}
      {simulacoes.error && <Alert tone="error">{getErrorMessage(simulacoes.error)}</Alert>}
      <FormError message={erroAcao ? getErrorMessage(erroAcao) : null} />

      {simulacoes.data && (
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <Card title="Minhas simulações">
            <form onSubmit={criarSimulacao} className="mb-4 flex gap-2">
              <input
                aria-label="Nome da nova simulação"
                placeholder="Nome da simulação"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                maxLength={150}
                required
                className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
              <ActionButton type="submit" disabled={criar.isPending}>
                Criar
              </ActionButton>
            </form>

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

          {selecionada ? (
            <div className="space-y-6">
              <Card
                title={selecionada.nome}
                actions={
                  <ActionButton
                    variant="secondary"
                    onClick={() => validar.mutate(selecionada.id)}
                    disabled={validar.isPending || selecionada.itens.length === 0}
                  >
                    {validar.isPending ? 'Validando...' : 'Validar simulação'}
                  </ActionButton>
                }
              >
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
                </form>
              </Card>

              {semestres.length === 0 ? (
                <EmptyState>Adicione disciplinas para montar o plano.</EmptyState>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {semestres.map(([semestre, itens]) => {
                    const creditos = itens.reduce((soma, i) => soma + (i.disciplina?.creditos ?? 0), 0)
                    const limite = validar.data?.limite_creditos_semestre
                    return (
                      <Card
                        key={semestre}
                        title={`${semestre}º semestre`}
                        actions={
                          <Badge tone={limite && creditos > limite ? 'red' : 'slate'}>
                            {creditos}
                            {limite ? ` / ${limite}` : ''} créditos
                          </Badge>
                        }
                      >
                        <ul className="space-y-2">
                          {itens.map((item) => (
                            <li
                              key={item.fluxo_disciplina_id}
                              className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2"
                            >
                              <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                                {item.disciplina?.nome ?? 'Disciplina'}
                              </span>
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
                </div>
              )}
            </div>
          ) : (
            <EmptyState>Crie sua primeira simulação ao lado.</EmptyState>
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
    </>
  )
}
