import type { UserRole } from '../types/auth'

export const MIN_PASSWORD_LENGTH = 8

export const EMAIL_PLACEHOLDER: Record<UserRole, string> = {
  aluno: 'seu.nome@aluno.uece.br',
  coordenador: 'seu.nome@uece.br',
}
