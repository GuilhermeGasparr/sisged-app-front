import type { StatusProgresso } from './fluxo'

export type StatusDisciplina = 'PENDENTE' | StatusProgresso

export type DisciplinaAfetada = {
  fluxo_disciplina_id: string
  nome: string
  status_anterior: StatusProgresso
}

export type ProgressoMutationResult = {
  fluxo_disciplina_id: string
  status: StatusDisciplina
  atualizado_em: string | null
  revertidos_em_cascata: DisciplinaAfetada[]
}

export type ProgressoLoteItem = {
  fluxo_disciplina_id: string
  status: StatusDisciplina
}

export type ProgressoLoteResult = {
  atualizados: ProgressoLoteItem[]
  revertidos_em_cascata: DisciplinaAfetada[]
}

export type ProgressoResumo = {
  total_disciplinas: number
  disciplinas_exigidas_total?: number
  disciplinas_efetivas_concluidas?: number
  concluidas: number
  cursando: number
  pendentes: number
  obrigatorias_total: number
  obrigatorias_concluidas: number
  optativas_concluidas: number
  creditos_concluidos: number
  creditos_cursando: number
  creditos_obrigatorias_total: number
  creditos_obrigatorias_concluidos: number
  creditos_optativas_concluidos: number
  creditos_optativas_minimos: number
  creditos_exigidos_total: number
  max_creditos_semestre?: number
  percentual_disciplinas: number
  percentual_creditos: number
}

export type PreRequisitoPendenteInfo = {
  id: string
  nome: string
  status: StatusDisciplina
}

export type DependenteAfetadoInfo = {
  id: string
  nome: string
  status: StatusProgresso
}

export type ProgressoErroEstruturado =
  | {
      codigo: 'PRE_REQUISITO_PENDENTE'
      mensagem: string
      disciplina?: { id: string; nome: string }
      pre_requisitos_pendentes: PreRequisitoPendenteInfo[]
    }
  | {
      codigo: 'DEPENDENTES_VINCULADOS'
      mensagem: string
      disciplina?: { id: string; nome: string }
      dependentes_afetados: DependenteAfetadoInfo[]
    }
