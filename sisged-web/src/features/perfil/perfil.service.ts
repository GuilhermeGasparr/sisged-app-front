import { api, ApiError } from '../../lib/apiClient'
import { cadastrarCurso, deletarCurso } from '../cursos/cursos.service'
import type { RegisterData } from '../../types/auth'
import type { Curso } from '../../types/curso'
import type { Perfil } from '../../types/usuario'

export const obterMeuPerfil = () => api<Perfil>('/me')

type NovoAluno = { email: string; senha: string; nome: string; curso_id: string; fluxo_id: string }
type NovoCoordenador = { email: string; senha: string; nome: string; curso_id: string }

const cadastrarAluno = (dados: NovoAluno) => api<Perfil>('/perfis/aluno', { method: 'POST', body: dados })
const cadastrarCoordenador = (dados: NovoCoordenador) =>
  api<Perfil>('/perfis/coordenador', { method: 'POST', body: dados })

/**
 * Cadastro de usuário (o backend cria a conta no Supabase Auth + perfil).
 *
 * Coordenador que informa um curso novo: hoje são 2 chamadas (POST /cursos e
 * POST /perfis/coordenador). Se a 2ª falhar, desfazemos a 1ª para não deixar curso órfão.
 * Ver sugestão no documento de arquitetura: endpoint único e transacional.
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

  let cursoId = data.courseId
  let cursoCriado: Curso | null = null

  if (data.newCourse) {
    try {
      cursoCriado = await cadastrarCurso({
        nome: data.newCourse.nome.trim(),
        codigo: data.newCourse.codigo.trim(),
      })
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        throw new ApiError(
          409,
          `${err.message} Se for o mesmo curso, use a opção "Curso já cadastrado".`,
        )
      }
      throw err
    }
    cursoId = cursoCriado.id
  }

  try {
    await cadastrarCoordenador({ email: data.email, senha: data.password, nome, curso_id: cursoId })
  } catch (err) {
    if (cursoCriado) await deletarCurso(cursoCriado.id).catch(() => undefined)
    throw err
  }
}
