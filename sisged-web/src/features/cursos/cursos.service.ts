import { api } from '../../lib/apiClient'
import type { Curso, NovoCurso } from '../../types/curso'

export const listarCursos = (nome?: string) => api<Curso[]>('/cursos', { query: { nome } })
export const obterMeuCurso = () => api<Curso>('/cursos/meu-curso')
export const cadastrarCurso = (dados: NovoCurso) => api<Curso>('/cursos', { method: 'POST', body: dados })
export const deletarCurso = (id: string) => api<void>(`/cursos/${id}`, { method: 'DELETE' })
