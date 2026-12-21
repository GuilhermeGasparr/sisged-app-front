import { api } from '../../lib/apiClient'
import type { Curso } from '../../types/curso'

export const listarCursos = (nome?: string) => api<Curso[]>('/cursos', { query: { nome } })
export const obterMeuCurso = () => api<Curso>('/cursos/meu-curso')
export const deletarCurso = (id: string) => api<void>(`/cursos/${id}`, { method: 'DELETE' })
