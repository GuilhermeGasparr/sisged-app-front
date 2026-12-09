export type Papel = 'ALUNO' | 'COORDENADOR'

export type Perfil = {
  id: string
  email: string | null
  nome: string
  papel: Papel
  curso_id: string
  fluxo_id: string | null
  aprovado: boolean
  criado_em: string
  atualizado_em: string
}
