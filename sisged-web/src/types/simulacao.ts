import type { Area, Disciplina } from './disciplina'

export type ItemSimulacao = {
  simulacao_id: string
  fluxo_disciplina_id: string
  semestre_simulado: number
  disciplina: Disciplina | null
  pre_requisitos: string[]
  areas: Area[]
}

export type Simulacao = {
  id: string
  aluno_id: string
  nome: string
  criada_em: string
  atualizada_em: string
  itens: ItemSimulacao[]
}

export type ValidacaoSimulacao = {
  valida: boolean
  erros: string[]
  creditos_por_semestre: Record<string, number>
  limite_creditos_semestre: number | null
  semestres_restantes_estimados?: number | null
}

export type Foco = {
  aluno_id: string
  area_id: string
  area: Area | null
}
