import { Card } from '../../../components/ui/Card'
import type { ItemCatalogo } from '../../../types/fluxo'
import type { ProgressoResumo } from '../../../types/progresso'

type Props = {
  itens: ItemCatalogo[]
  resumo?: ProgressoResumo
}

/**
 * KPIs + barra visual de percentual de conclusão (US05).
 * Recalcula imediatamente a partir de `itens` para refletir atualizações otimistas sem atraso,
 * alinhado exatamente com o critério de graduação do backend (`obrigatórias + optativas mínimas`).
 */
export function ProgressoBarraCard({ itens, resumo }: Props) {
  const totalDisciplinas = itens.length
  const concluidas = itens.filter((i) => i.progresso === 'CONCLUIDA')
  const cursando = itens.filter((i) => i.progresso === 'CURSANDO')

  const obrigatorias = itens.filter((i) => i.tipo === 'OBRIGATORIA')
  const obrigatoriasConcluidas = concluidas.filter((i) => i.tipo === 'OBRIGATORIA')
  const optativasConcluidas = concluidas.filter((i) => i.tipo === 'OPTATIVA')

  const somaCreditos = (lista: ItemCatalogo[]) =>
    lista.reduce((acc, i) => acc + (i.disciplina.creditos ?? 0), 0)

  const creditosConcluidos = somaCreditos(concluidas)
  const creditosCursando = somaCreditos(cursando)
  const creditosObrigTotal = somaCreditos(obrigatorias)
  const creditosObrigConcluidos = somaCreditos(obrigatoriasConcluidas)
  const creditosOptConcluidos = somaCreditos(optativasConcluidas)
  const creditosTotaisFluxo = somaCreditos(itens)
  const minOptativas = resumo?.creditos_optativas_minimos ?? 0

  const optativasTotal = Math.max(0, totalDisciplinas - obrigatorias.length)
  const creditosOptCatalogo = Math.max(0, creditosTotaisFluxo - creditosObrigTotal)

  let optativasExigidas = 0
  if (optativasTotal > 0 && minOptativas > 0 && creditosOptCatalogo > 0) {
    const mediaCredOpt = creditosOptCatalogo / optativasTotal
    optativasExigidas = Math.min(optativasTotal, Math.max(1, Math.ceil(minOptativas / mediaCredOpt)))
  } else if (obrigatorias.length === 0 && minOptativas === 0) {
    optativasExigidas = optativasTotal
  }

  let optativasEfetivas = 0
  if (minOptativas > 0) {
    optativasEfetivas =
      creditosOptConcluidos >= minOptativas
        ? optativasExigidas
        : Math.min(optativasConcluidas.length, Math.max(0, optativasExigidas - 1))
  } else if (obrigatorias.length === 0) {
    optativasEfetivas = Math.min(optativasConcluidas.length, optativasExigidas)
  }

  let creditosExigidos: number
  let creditosEfetivos: number
  let disciplinasExigidas: number
  let disciplinasEfetivas: number

  if (creditosObrigTotal > 0) {
    creditosExigidos = creditosObrigTotal + minOptativas
    creditosEfetivos = creditosObrigConcluidos + (minOptativas > 0 ? Math.min(creditosOptConcluidos, minOptativas) : 0)
    disciplinasExigidas = obrigatorias.length + optativasExigidas
    disciplinasEfetivas = obrigatoriasConcluidas.length + optativasEfetivas
  } else {
    creditosExigidos = minOptativas > 0 ? minOptativas : creditosTotaisFluxo
    creditosEfetivos = creditosExigidos > 0 ? Math.min(creditosOptConcluidos, creditosExigidos) : 0
    disciplinasExigidas = optativasExigidas
    disciplinasEfetivas = optativasEfetivas
  }

  const pctDisciplinas =
    disciplinasExigidas > 0 ? Math.min(100, Math.round((disciplinasEfetivas / disciplinasExigidas) * 1000) / 10) : 0
  const pctCreditos =
    creditosExigidos > 0 ? Math.min(100, Math.round((creditosEfetivos / creditosExigidos) * 1000) / 10) : pctDisciplinas
  const pctCursando =
    creditosExigidos > 0
      ? Math.min(100 - pctCreditos, Math.round((creditosCursando / creditosExigidos) * 1000) / 10)
      : disciplinasExigidas > 0
        ? Math.min(100 - pctDisciplinas, Math.round((cursando.length / disciplinasExigidas) * 1000) / 10)
        : 0

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-500">Progresso do curso</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">{pctCreditos.toFixed(1).replace('.', ',')}%</p>
          <p className="mt-0.5 text-xs text-slate-400">
            {pctDisciplinas.toFixed(1).replace('.', ',')}% das disciplinas exigidas
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Concluídas</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">
            {concluidas.length}
            <span className="text-base font-medium text-slate-400">
              {' '}
              / {disciplinasExigidas > 0 ? disciplinasExigidas : totalDisciplinas}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {obrigatoriasConcluidas.length}/{obrigatorias.length} obrig. · {optativasConcluidas.length} opt. ({totalDisciplinas} no fluxo)
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Cursando</p>
          <p className="mt-1 text-3xl font-bold text-blue-600">{cursando.length}</p>
          <p className="mt-0.5 text-xs text-slate-400">{creditosCursando} créditos em andamento</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Créditos concluídos</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {creditosConcluidos}
            {creditosExigidos > 0 && (
              <span className="text-base font-medium text-slate-400"> / {creditosExigidos}</span>
            )}
          </p>
          {minOptativas > 0 && (
            <p className="mt-0.5 text-xs text-slate-400">
              Optativas: {creditosOptConcluidos}/{minOptativas} créd.
            </p>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-slate-800">Andamento geral da graduação</span>
          <span className="text-xs font-medium text-slate-500">
            {creditosEfetivos} de {creditosExigidos} créditos exigidos ({pctCreditos.toFixed(1).replace('.', ',')}%)
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Percentual de progresso do curso"
          aria-valuenow={Math.round(pctCreditos)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${pctCreditos}%` }}
          />
          {pctCursando > 0 && (
            <div
              className="h-full bg-blue-400 transition-all duration-300"
              style={{ width: `${pctCursando}%` }}
            />
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-emerald-500" />
            Concluídas ({concluidas.length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-blue-400" />
            Cursando ({cursando.length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-slate-200" />
            Pendentes ({Math.max(0, totalDisciplinas - concluidas.length - cursando.length)})
          </span>
        </div>
      </Card>
    </div>
  )
}
