import { AuthLayout } from '../components/auth/AuthLayout'
import { AuthPanel } from '../components/auth/AuthPanel'
import { AuthSwitchLink } from '../components/auth/AuthSwitchLink'
import { RegisterForm } from '../components/auth/RegisterForm'
import type { RegisterData } from '../types/auth'
import type { Course } from '../types/course'

// TODO: buscar os cursos na API (TanStack Query) em vez de usar esta lista fixa.
const COURSES: Course[] = [{ id: 'ciencia-da-computacao', name: 'Ciência da Computação' }]

async function handleRegister(data: RegisterData) {
  console.log(data)
}

export default function RegisterPage() {
  return (
    <AuthLayout>
      <AuthPanel
        title="Comece sua jornada."
        subtitle="Crie sua conta e conecte sua matriz curricular."
      >
        <RegisterForm courses={COURSES} onSubmit={handleRegister} />
        <AuthSwitchLink text="Já tem uma conta?" to="/" linkLabel="Entrar →" />
      </AuthPanel>
    </AuthLayout>
  )
}