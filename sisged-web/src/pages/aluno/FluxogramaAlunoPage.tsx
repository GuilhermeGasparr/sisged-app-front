import { useMemo } from 'react'
import { Lock } from 'lucide-react'
import { useMeuCurso } from '../../features/cursos/useCursos'
import {
  useAdicionarFoco,
  useAreas,
  useCatalogo,
  useDefinirPrioridade,
  useFocos,
  useRemoverFoco,
  useRemoverPrioridade,
} from '../../features/simulacoes/useSimulacoes'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import type { BadgeTone } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { CompactSelect } from '../../components/ui/CompactSelect'
import { EmptyState } from '../../components/ui/EmptyState'
import { FormError } from '../../components/ui/FormError'
import { Spinner } from '../../components/ui/Spinner'
import { errorOrNull, getErrorMessage } from '../../lib/errors'
import type { ItemCatalogo } from '../../types/fluxo'

const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  CONCLUIDA: { label: 'Concluída', tone: 'green' },
  CURSANDO: { label: 'Cursando', tone: 'blue' },
  PENDENTE: { label: 'Pendente', tone: 'slate' },
}

const PESOS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `Prioridade ${n}` }))

export default function FluxogramaAlunoPage() {
  const curso = useMeuCurso()
  const catalogo = useCatalogo()
  const areas = useAreas()
  const focos = useFocos()

  const definirPrioridade = useDefinirPrioridade()
  const removerPrioridade = useRemoverPrioridade()
  const adicionarFoco = useAdicionarFoco()
  const removerFoco = useRemoverFoco()

  const itens = useMemo(() => catalogo.data ?? [], [catalogo.data])
  const porId = useMemo(() => new Map(itens.map((i) => [i.fluxo_disciplina_id, i])), [itens])

  const semestres = useMemo(() => {
    const grupos = new Map<number, ItemCatalogo[]>()
    for (const item of itens) grupos.set(item.semestre, [...(grupos.get(item.semestre) ?? []), item])
    return [...grupos.entries()].sort(([a], [b]) => a - b)
  }, [itens])

  const focoIds = new Set((focos.data ?? []).map((f) => f.area_id))
  const concluidas = itens.filter((i) => i.progresso === 'CONCLUIDA')
  const cursando = itens.filter((i) => i.progresso === 'CURSANDO')
  const creditosConcluidos = concluidas.reduce((soma, i) => soma + (i.disciplina.creditos ?? 0), 0)

  function mudarPrioridade(item: ItemCatalogo, valor: string) {
    if (valor) definirPrioridade.mutate({ fluxoDisciplinaId: item.fluxo_disciplina_id, peso: Number(valor) })
    else removerPrioridade.mutate(item.fluxo_disciplina_id)
  }

  function alternarFoco(areaId: string) {
    if (focoIds.has(areaId)) removerFoco.mutate(areaId)
    else adicionarFoco.mutate(areaId)
  }

  const erroAcao = [definirPrioridade.error, removerPrioridade.error, adicionarFoco.error, removerFoco.error].find(Boolean)

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Meu fluxo</h1>
        <p className="mt-1 text-slate-500">
          {curso.data ? `${curso.data.nome} · ${curso.data.codigo}` : 'Acompanhe suas disciplinas por semestre.'}
        </p>
      </div>

      {catalogo.isPending && <Spinner label="Carregando disciplinas..." />}
      {catalogo.error && <Alert tone="error">{getErrorMessage(catalogo.error)}</Alert>}

      {catalogo.data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-500">Concluídas</p>
              <p className="mt-1 text-3xl font-bold text-emerald-600">
                {concluidas.length}
                <span className="text-base font-medium text-slate-400"> / {itens.length}</span>
              </p>
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Cursando</p>
              <p className="mt-1 text-3xl font-bold text-blue-600">{cursando.length}</p>
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Créditos concluídos</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{creditosConcluidos}</p>
            </Card>
          </div>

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
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="flex gap-4">
                {semestres.map(([semestre, lista]) => (
                  <div key={semestre} className="w-72 shrink-0 space-y-3">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{semestre}º semestre</h2>
                    {lista.map((item) => {
                      const status = STATUS[item.progresso ?? 'PENDENTE']
                      const pendentes = item.pre_requisitos.filter(
                        (id) => porId.get(id)?.progresso !== 'CONCLUIDA',
                      )
                      const bloqueada = !item.progresso && pendentes.length > 0
                      return (
                        <article
                          key={item.fluxo_disciplina_id}
                          className={`space-y-3 rounded-xl border bg-white p-4 shadow-sm ${
                            item.progresso === 'CONCLUIDA' ? 'border-emerald-200' : 'border-slate-200'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold leading-snug text-slate-900">
                              {item.disciplina.nome}
                            </h3>
                            <Badge tone={status.tone}>{status.label}</Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge>{item.tipo === 'OBRIGATORIA' ? 'Obrigatória' : 'Optativa'}</Badge>
                            {item.disciplina.creditos !== undefined && <Badge>{item.disciplina.creditos} créd.</Badge>}
                            {item.areas.map((a) => (
                              <Badge key={a.id} tone="blue">
                                {a.nome}
                              </Badge>
                            ))}
                          </div>

                          {item.pre_requisitos.length > 0 && (
                            <p
                              className={`flex items-start gap-1.5 text-xs ${
                                bloqueada ? 'text-amber-700' : 'text-slate-500'
                              }`}
                            >
                              {bloqueada && <Lock size={12} className="mt-0.5 shrink-0" />}
                              <span>
                                Pré-req.:{' '}
                                {item.pre_requisitos
                                  .map((id) => porId.get(id)?.disciplina.nome ?? 'Disciplina')
                                  .join(', ')}
                              </span>
                            </p>
                          )}

                          <CompactSelect
                            aria-label={`Prioridade de ${item.disciplina.nome}`}
                            className="w-full"
                            placeholder="Sem prioridade"
                            options={PESOS}
                            value={item.prioridade ? String(item.prioridade) : ''}
                            onChange={(e) => mudarPrioridade(item, e.target.value)}
                          />
                        </article>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
