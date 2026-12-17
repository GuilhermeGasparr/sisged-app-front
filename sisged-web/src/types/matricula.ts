import type { Disciplina } from './disciplina'

export type Turno = 'MANHA' | 'TARDE' | 'NOITE'

export type NovoHorario = {
  /** 0 = segunda ... 4 = sexta */
  dia_semana: number
  turno: Turno
  /** 0 = A ... 5 = F */
  slot_inicio: number
  slot_fim: number
}

export type HorarioOferta = NovoHorario & {
  id: string
  oferta_id: string
}

export type PeriodoMatricula = {
  id: string
  fluxo_id: string
  criado_por_id: string | null
  semestre_letivo: string
  data_inicio: string
  data_fim: string
  iniciado: boolean
  finalizado_em: string | null
  criado_em: string
}

export type NovoPeriodo = {
  semestre_letivo: string
  data_inicio: string
  data_fim: string
}

export type Oferta = {
  id: string
  periodo_id: string
  fluxo_disciplina_id: string
  disciplina: Disciplina | null
  horarios: HorarioOferta[]
}

export type ItemMatricula = {
  oferta_id: string
  disciplina: Disciplina | null
  horarios: HorarioOferta[]
}

export type Matricula = {
  id: string
  aluno_id: string
  periodo_id: string
  status: 'RASCUNHO' | 'ENVIADA'
  enviada_em: string | null
  itens: ItemMatricula[]
}
