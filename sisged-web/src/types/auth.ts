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
  /** Curso já cadastrado (aluno e coordenador). Cursos novos são criados pela administração. */
  courseId: string
  /** Fluxo curricular (somente aluno). */
  fluxoId: string
}
