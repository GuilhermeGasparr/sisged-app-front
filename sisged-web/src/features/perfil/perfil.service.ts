import { api, ApiError } from '../../lib/apiClient'
import type { RegisterData } from '../../types/auth'
import type { Perfil } from '../../types/usuario'

export const obterMeuPerfil = () => api<Perfil>('/me')
export const listarCoordenadoresPendentes = () => api<Perfil[]>('/perfis/coordenadores/pendentes')
export const aprovarCoordenador = (perfilId: string) =>
  api<Perfil>(`/perfis/coordenadores/${perfilId}/aprovar`, { method: 'PATCH' })
export const excluirPerfil = (perfilId: string) =>
  api<void>(`/perfis/${perfilId}`, { method: 'DELETE' })

type NovoAluno = { email: string; senha: string; nome: string; curso_id: string; fluxo_id: string }
type NovoCoordenador =
  | { email: string; senha: string; nome: string; curso_id: string }
  | { email: string; senha: string; nome: string; novo_curso: { nome: string; codigo: string } }

const cadastrarAluno = (dados: NovoAluno) => api<Perfil>('/perfis/aluno', { method: 'POST', body: dados })
const cadastrarCoordenador = (dados: NovoCoordenador) =>
  api<Perfil>('/perfis/coordenador', { method: 'POST', body: dados })

/**
 * Cadastro de usuário (o backend cria a conta no Supabase Auth + perfil
 * e, quando o coordenador informa um novo curso, cria o curso de forma atômica).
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

  try {
    if (data.newCourse) {
      await cadastrarCoordenador({
        email: data.email,
        senha: data.password,
        nome,
        novo_curso: {
          nome: data.newCourse.nome.trim(),
          codigo: data.newCourse.codigo.trim(),
        },
      })
    } else {
      await cadastrarCoordenador({
        email: data.email,
        senha: data.password,
        nome,
        curso_id: data.courseId,
      })
    }
  } catch (err) {
    if (data.newCourse && err instanceof ApiError && err.status === 409) {
      throw new ApiError(
        409,
        `${err.message} Se for o mesmo curso, use a opção "Curso já cadastrado".`,
      )
    }
    throw err
  }
}
