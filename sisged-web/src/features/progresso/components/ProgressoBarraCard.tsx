import type { ReactNode } from 'react'
import { BookOpen, ChartPie } from 'lucide-react'
import { Card } from '../../../components/ui/Card'
import type { ItemCatalogo } from '../../../types/fluxo'
import type { ProgressoResumo } from '../../../types/progresso'

type Props = {
  itens: ItemCatalogo[]
  resumo?: ProgressoResumo
  estimativa?: ReactNode
}

/**
 * KPIs + barra visual de percentual de conclusão (US05).
 * Recalcula imediatamente a partir de `itens` para refletir atualizações otimistas sem atraso,
 * alinhado exatamente com o critério de graduação do backend (`obrigatórias + optativas mínimas`).
 */
export function ProgressoBarraCard({ itens, resumo, estimativa }: Props) {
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
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Card>
        <div className="flex items-center justify-between gap-2 text-sm font-medium text-slate-600">
          Progresso no curso <ChartPie size={18} className="text-blue-600" />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
          <p className="text-2xl font-bold tracking-tight text-slate-900">{pctCreditos.toFixed(1).replace('.', ',')}%</p>
          <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
            {creditosEfetivos} / {creditosExigidos} créditos
          </span>
        </div>
        <div role="progressbar" aria-label="Percentual de progresso do curso" aria-valuenow={Math.round(pctCreditos)}
          aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-emerald-600 transition-all duration-300" style={{ width: `${pctCreditos}%` }} />
        </div>
        <p className="mt-2 text-xs text-slate-500">{pctDisciplinas.toFixed(1).replace('.', ',')}% das disciplinas exigidas</p>
      </Card>
      <Card>
        <div className="flex items-center justify-between gap-2 text-sm font-medium text-slate-600">
          Neste semestre <BookOpen size={18} className="text-blue-600" />
        </div>
        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          {cursando.length} <span className="text-sm font-medium">{cursando.length === 1 ? 'disciplina' : 'disciplinas'} em curso</span>
        </p>
        <p className="mt-2 text-xs leading-5 text-slate-500">{creditosCursando} créditos em curso · {concluidas.length} de {totalDisciplinas} disciplinas concluídas</p>
        <p className="text-xs text-slate-500">{creditosConcluidos} créditos obtidos{minOptativas > 0 && ` · ${creditosOptConcluidos}/${minOptativas} optativos`}</p>
      </Card>
      {estimativa}
    </div>
  )
}
