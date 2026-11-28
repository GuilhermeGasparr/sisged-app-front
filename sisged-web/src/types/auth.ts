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
  courseId: string
}