import { useAuth } from '../auth/useAuth'
import { AuthLayout } from '../components/auth/AuthLayout'
import { AuthPanel } from '../components/auth/AuthPanel'
import { AuthSwitchLink } from '../components/auth/AuthSwitchLink'
import { LoginForm } from '../components/auth/LoginForm'
import { Alert } from '../components/ui/Alert'
import { supabaseConfigured } from '../lib/supabase'

export default function LoginPage() {
  // Após o login, <PublicOnly> redireciona para a home do papel real do usuário.
  const { signIn, erroPerfil } = useAuth()

  return (
    <AuthLayout>
      <AuthPanel title="Bem-vindo de volta!" subtitle="Seu próximo capítulo começa aqui." showHelp>
        {!supabaseConfigured && (
          <div className="mt-6">
            <Alert tone="warning">
              Configuração ausente: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.
            </Alert>
          </div>
        )}
        {erroPerfil && (
          <div className="mt-6">
            <Alert tone="error">Não foi possível carregar seu perfil: {erroPerfil}</Alert>
          </div>
        )}
        <LoginForm onSubmit={signIn} />
        <AuthSwitchLink text="Novo no Sisgedi?" to="/cadastro" linkLabel="Criar conta →" />
      </AuthPanel>
    </AuthLayout>
  )
}
