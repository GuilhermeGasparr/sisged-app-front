export type UserRole = 'aluno' | 'coordenador'

export type LoginCredentials = {
  role: UserRole
  email: string
  password: string
  remember: boolean
}

export type RegisterData = {
  role: UserRole
  firstName: string
  lastName: string
  email: string
  password: string
  /** Curso já cadastrado (aluno sempre; coordenador quando escolhe um existente). */
  courseId: string
  /** Fluxo curricular (somente aluno). */
  fluxoId: string
  /** Coordenador cadastrando o curso pela primeira vez. */
  newCourse: { nome: string; codigo: string } | null
}
