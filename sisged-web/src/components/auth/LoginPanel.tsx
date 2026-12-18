import { Building2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LoginForm } from './LoginForm'
import type { LoginCredentials } from '../../types/auth'

type LoginPanelProps = {
  onSubmit: (credentials: LoginCredentials) => Promise<void>
}

export function LoginPanel({ onSubmit }: LoginPanelProps) {
  return (
    <section className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-[531px]">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <Building2 size={16} />
            Universidade Estadual do Ceará
          </span>
        </div>

        <h2 className="mt-8 text-4xl font-bold tracking-tight text-slate-900">
          Bem-vindo de volta!
        </h2>
        <p className="mt-1 text-slate-500">Seu próximo capítulo começa aqui.</p>

        <LoginForm onSubmit={onSubmit} />

        <p className="mt-6 text-center text-sm text-slate-500">
          Novo no Sisgedi?{' '}
          <Link to="/cadastro" className="font-semibold text-blue-600 hover:underline">
            Criar conta →
          </Link>
        </p>

        <footer className="mt-8 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Sisgedi ·{' '}
          <Link to="/privacidade" className="hover:underline">
            Política de privacidade
          </Link>
          {' · '}
          <Link to="/termos" className="hover:underline">
            Termos de uso
          </Link>
        </footer>
      </div>
    </section>
  )
}
