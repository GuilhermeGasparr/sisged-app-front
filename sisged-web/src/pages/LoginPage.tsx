import { AuthLayout } from '../components/auth/AuthLayout'
import { AuthPanel } from '../components/auth/AuthPanel'
import { AuthSwitchLink } from '../components/auth/AuthSwitchLink'
import { LoginForm } from '../components/auth/LoginForm'
import type { LoginCredentials } from '../types/auth'

async function handleLogin(credentials: LoginCredentials) {
  // TODO: chamar o cliente Supabase Auth (src/lib) e, em caso de sucesso,
  // atualizar a sessão e redirecionar conforme o papel (aluno ou coordenador).
  console.log(credentials)
}

export default function LoginPage() {
  return (
    <AuthLayout>
      <AuthPanel
        title="Bem-vindo de volta!"
        subtitle="Seu próximo capítulo começa aqui."
        showHelp
      >
        <LoginForm onSubmit={handleLogin} />
        <AuthSwitchLink text="Novo no Sisgedi?" to="/cadastro" linkLabel="Criar conta →" />
      </AuthPanel>
    </AuthLayout>
  )
}