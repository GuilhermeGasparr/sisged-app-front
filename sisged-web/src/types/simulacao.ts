import type { Area, Disciplina } from './disciplina'
import type { TipoDisciplina } from './fluxo'

export type NovoItemSimulacao = {
  fluxo_disciplina_id: string
  semestre_simulado: number
}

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
<<<<<<< HEAD
  semestres_restantes_estimados?: number | null
=======
  semestres_simulados?: number
  semestres_restantes_estimados?: number | null
  semestres_minimos_viaveis?: number | null
  semestres_adicionais_pos_simulacao?: number | null
  conclui_graduacao?: boolean
  obrigatorias_faltantes?: number
  creditos_optativas_faltantes?: number
  proximos_semestres_projetados?: SemestreRecomendado[]
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
}

export type Foco = {
  aluno_id: string
  area_id: string
  area: Area | null
}

export type DisciplinaRecomendada = {
  fluxo_disciplina_id: string
  disciplina_id: string
  semestre_recomendado: number
  semestre_matriz: number
  tipo: TipoDisciplina
  creditos: number
  prioridade: number | null
  eh_caminho_critico: boolean
  corresponde_foco: boolean
  disciplina: Disciplina
  pre_requisitos: string[]
  areas: Area[]
}

export type SemestreRecomendado = {
  semestre_recomendado: number
  total_creditos: number
  disciplinas: DisciplinaRecomendada[]
}

export type ModoRecomendacao = 'MELHOR_CAMINHO' | 'PREFERENCIA_AREA'

export type RecomendacaoCaminho = {
  modo: ModoRecomendacao
  semestres_restantes: number | null
  max_creditos_semestre: number
  creditos_optativas_minimos: number
  creditos_pendentes_planejados: number
  ja_concluido: boolean
  conclui_no_semestre_atual: boolean
  areas_foco_aplicadas: Area[]
  proximo_semestre: DisciplinaRecomendada[]
  semestres: SemestreRecomendado[]
  caminho_critico_ids: string[]
  avisos: string[]
}

export type ItemImpactoDisciplina = {
  fluxo_disciplina_id: string
  nome: string
  codigo: string | null
  semestre: number
  tipo: TipoDisciplina
}

export type SimulacaoConclusaoDisciplina = {
  disciplina_alvo: ItemImpactoDisciplina
  status_atual: 'PENDENTE' | 'CURSANDO' | 'CONCLUIDA'
  semestre_conclusao_alvo: number
  eh_caminho_critico: boolean
  semestres_formatura_atuais: number
  semestres_formatura_apos_concluir: number
  reducao_semestres_formatura: number
  trilha_ate_alvo: SemestreRecomendado[]
  dependentes_diretos: ItemImpactoDisciplina[]
  dependentes_transitivos: ItemImpactoDisciplina[]
  optativas_desbloqueadas: ItemImpactoDisciplina[]
}
