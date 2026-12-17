import { useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { AuthLayout } from '../components/auth/AuthLayout'
import { AuthPanel } from '../components/auth/AuthPanel'
import { AuthSwitchLink } from '../components/auth/AuthSwitchLink'
import { RegisterForm } from '../components/auth/RegisterForm'
import { useCursos } from '../features/cursos/useCursos'
import { useFluxosPublicados } from '../features/fluxos/useFluxos'
import { useRegistrarUsuario } from '../features/perfil/usePerfil'
import { errorOrNull } from '../lib/errors'
import type { RegisterData } from '../types/auth'

export default function RegisterPage() {
  const { signIn } = useAuth()
  const registrar = useRegistrarUsuario()
  const cursos = useCursos()

  // Curso escolhido pelo aluno: define de quais cursos buscar os fluxos curriculares.
  const [cursoDoAluno, setCursoDoAluno] = useState('')
  const fluxos = useFluxosPublicados(cursoDoAluno)

  async function handleRegister(data: RegisterData) {
    await registrar.mutateAsync(data)
    // Conta criada no backend: tenta entrar direto (o <PublicOnly> leva para a home do papel).
    try {
      await signIn({ role: data.role, email: data.email, password: data.password, remember: true })
    } catch {
      throw new Error('Sua conta foi criada com sucesso, mas não foi possível entrar automaticamente. Acesse a tela de login.')
    }
  }

  return (
    <AuthLayout>
      <AuthPanel title="Comece sua jornada." subtitle="Crie sua conta e conecte sua matriz curricular.">
        <RegisterForm
          courses={cursos.data ?? []}
          coursesStatus={{ loading: cursos.isPending, error: errorOrNull(cursos.error) }}
          fluxos={fluxos.data ?? []}
          fluxosStatus={{ loading: Boolean(cursoDoAluno) && fluxos.isPending, error: errorOrNull(fluxos.error) }}
          onCourseChange={setCursoDoAluno}
          onSubmit={handleRegister}
        />
        <AuthSwitchLink text="Já tem uma conta?" to="/" linkLabel="Entrar →" />
      </AuthPanel>
    </AuthLayout>
  )
}
