import type { Area, Disciplina } from './disciplina'

export type TipoDisciplina = 'OBRIGATORIA' | 'OPTATIVA'
export type StatusProgresso = 'CURSANDO' | 'CONCLUIDA'
export type StatusFluxo = 'RASCUNHO' | 'PUBLICADO' | 'ARQUIVADO'

/** Disciplina dentro de um fluxo (FlowDisciplineOut do backend). */
export type FluxoDisciplina = {
  id: string
  fluxo_id: string
  disciplina_id: string
  semestre: number
  tipo: TipoDisciplina
  disciplina: Disciplina | null
  /** IDs de outras `fluxo_disciplinas` do mesmo fluxo. */
  pre_requisitos: string[]
  areas: Area[]
}

/** Fluxo curricular completo (FlowOut do backend). */
export type Fluxo = {
  id: string
  curso_id: string
  criado_por_id: string | null
  nome: string
  ingresso: string
  status: StatusFluxo
  eh_modelo_base: boolean
  max_creditos_semestre: number
  creditos_optativas_minimos: number
  disciplinas: FluxoDisciplina[]
}

/** Dados mínimos de um fluxo publicado, usados no cadastro do aluno. */
export type FluxoResumo = {
  id: string
  nome: string
}

export type NovoFluxo = {
  nome: string
  ingresso: string
  max_creditos_semestre: number
  creditos_optativas_minimos?: number
  eh_modelo_base: boolean
}

export type AtualizacaoFluxo = Partial<
  Pick<NovoFluxo, 'nome' | 'ingresso' | 'max_creditos_semestre' | 'creditos_optativas_minimos' | 'eh_modelo_base'>
>

export type ModeloBaseResumo = {
  id: string
  status: StatusFluxo
  curso_id: string | null
  curso_nome: string | null
  curso_codigo: string | null
  nome: string
  ingresso: string
  max_creditos_semestre: number
  creditos_optativas_minimos: number
  total_disciplinas: number
}

export type NovoFluxoAPartirDeModelo = {
  nome: string
  ingresso: string
  max_creditos_semestre?: number
  creditos_optativas_minimos?: number
}

export type NovaDisciplinaDoFluxo = {
  disciplina_id: string
  semestre: number
  tipo: TipoDisciplina
}

export type AtualizacaoDisciplinaDoFluxo = Partial<Pick<NovaDisciplinaDoFluxo, 'semestre' | 'tipo'>>

/** Item do catálogo do aluno (GET /simulacoes/catalogo/disciplinas). */
export type ItemCatalogo = {
  fluxo_disciplina_id: string
  fluxo_id: string
  disciplina_id: string
  semestre: number
  tipo: TipoDisciplina
  disciplina: Disciplina
  pre_requisitos: string[]
  areas: Area[]
  progresso: StatusProgresso | null
  prioridade: number | null
}
