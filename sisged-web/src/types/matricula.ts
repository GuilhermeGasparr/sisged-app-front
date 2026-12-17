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

export type EstadoPeriodo = 'ABERTO' | 'AGENDADO' | 'FORA_DO_PRAZO' | 'NAO_INICIADO' | 'FINALIZADO'

export type PeriodoMatricula = {
  estado?: EstadoPeriodo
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

export type AtualizacaoPeriodo = Partial<NovoPeriodo>

export type Oferta = {
  id: string
  periodo_id: string
  fluxo_disciplina_id: string
  disciplina: Disciplina | null
  horarios: HorarioOferta[]
  semestre?: number | null
  tipo?: 'OBRIGATORIA' | 'OPTATIVA' | null
  ja_concluida?: boolean
  ja_cursando?: boolean
  bloqueada_por_pre_requisitos?: boolean
  pre_requisitos_pendentes?: string[]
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

export type EstadoModoMatricula = {
  ativo: boolean
  periodo: PeriodoMatricula | null
  matricula_status: 'NAO_INICIADA' | 'RASCUNHO' | 'ENVIADA' | null
  max_creditos_semestre: number | null
}

export type RecomendacaoMatricula = {
  ofertas_recomendadas: Oferta[]
  total_creditos: number
  max_creditos_semestre: number
  semestres_estimados_fluxo_ideal: number
  semestres_restantes_ajustados: number
  disciplinas_ideais_nao_ofertadas: string[]
  disciplinas_ideais_com_conflito: string[]
  avisos: string[]
}

export type DemandaOferta = {
  oferta_id: string
  fluxo_disciplina_id: string
  disciplina_nome: string
  disciplina_codigo: string | null
  enviadas: number
  rascunhos: number
}

export type ResumoPeriodoMatricula = {
  periodo_id: string
  total_matriculas_enviadas: number
  total_matriculas_rascunho: number
  demanda_por_oferta: DemandaOferta[]
}
