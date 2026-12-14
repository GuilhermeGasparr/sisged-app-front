import type { Papel } from '../types/usuario'
import type { UserRole } from '../types/auth'

export const papelParaRole = (papel: Papel): UserRole => (papel === 'ALUNO' ? 'aluno' : 'coordenador')

export const homePath = (papel: Papel): string => (papel === 'ALUNO' ? '/aluno' : '/coordenador')
