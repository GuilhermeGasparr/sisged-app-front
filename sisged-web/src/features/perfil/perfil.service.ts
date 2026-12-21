import { api } from '../../lib/apiClient'
import type { RegisterData } from '../../types/auth'
import type { Perfil } from '../../types/usuario'

export const obterMeuPerfil = () => api<Perfil>('/me')
export const listarCoordenadoresPendentes = () => api<Perfil[]>('/perfis/coordenadores/pendentes')
export const aprovarCoordenador = (perfilId: string) =>
  api<Perfil>(`/perfis/coordenadores/${perfilId}/aprovar`, { method: 'PATCH' })
export const excluirPerfil = (perfilId: string) =>
  api<void>(`/perfis/${perfilId}`, { method: 'DELETE' })

type NovoAluno = { email: string; senha: string; nome: string; curso_id: string; fluxo_id: string }
type NovoCoordenador = { email: string; senha: string; nome: string; curso_id: string }

const cadastrarAluno = (dados: NovoAluno) => api<Perfil>('/perfis/aluno', { method: 'POST', body: dados })
const cadastrarCoordenador = (dados: NovoCoordenador) =>
  api<Perfil>('/perfis/coordenador', { method: 'POST', body: dados })

/**
 * Cadastro de usuário (o backend cria a conta no Supabase Auth + perfil).
 * O curso precisa existir: cursos novos são criados pela administração (`POST /admin/cursos`).
 */
export async function registrarUsuario(data: RegisterData): Promise<void> {
  const nome = `${data.firstName} ${data.lastName}`.trim()

  if (data.role === 'aluno') {
    await cadastrarAluno({
      email: data.email,
      senha: data.password,
      nome,
      curso_id: data.courseId,
      fluxo_id: data.fluxoId,
    })
    return
  }

  await cadastrarCoordenador({
    email: data.email,
    senha: data.password,
    nome,
    curso_id: data.courseId,
  })
}
