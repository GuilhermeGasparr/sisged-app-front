import type { Fluxo } from '../../types/fluxo'

type Regras = Pick<Fluxo, 'disciplinas' | 'max_creditos_semestre' | 'creditos_optativas_minimos'>

export function pendenciasPublicacao(fluxo: Regras): string[] {
  const { disciplinas, max_creditos_semestre: teto, creditos_optativas_minimos: minimo } = fluxo
  if (!disciplinas.length) return ['Adicione ao menos uma disciplina ao fluxo.']

  const pendencias: string[] = []
  let optativas = 0
  for (const { disciplina, tipo } of disciplinas) {
    const creditos = disciplina?.creditos ?? 0
    if (!disciplina || creditos <= 0) {
      pendencias.push('Revise as disciplinas ausentes ou sem créditos no catálogo.')
    } else if (creditos > teto) {
      pendencias.push(`${disciplina.nome} tem ${creditos} créditos e ultrapassa o limite de ${teto} por semestre.`)
    } else if (tipo === 'OPTATIVA') {
      optativas += creditos
    }
  }
  if (optativas < minimo) {
    pendencias.push(`As optativas disponíveis somam ${optativas} créditos. O fluxo exige ${minimo}.`)
  }
  return [...new Set(pendencias)]
}
