const todasOfertas = ['ofertas'] as const
const todasRecomendacoes = ['recomendacao-matricula'] as const

export const matriculasKeys = {
  modo: ['modo-matricula'] as const,
  periodos: ['periodos'] as const,
  todasOfertas,
  ofertas: (periodoId: string) => [...todasOfertas, periodoId] as const,
  minha: (periodoId: string) => ['minha-matricula', periodoId] as const,
  resumo: (periodoId: string) => ['resumo-periodo', periodoId] as const,
  todasRecomendacoes,
  recomendacao: (periodoId: string) => [...todasRecomendacoes, periodoId] as const,
}
