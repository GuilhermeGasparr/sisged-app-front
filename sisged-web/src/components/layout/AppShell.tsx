import { LogOut } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { Badge } from '../ui/Badge'
import { Logo } from '../ui/Logo'

type NavItem = { to: string; label: string; end?: boolean }

const NAV: Record<'ALUNO' | 'COORDENADOR', NavItem[]> = {
  ALUNO: [
    { to: '/aluno', label: 'Meu fluxo', end: true },
    { to: '/aluno/simulacoes', label: 'Simulações' },
    { to: '/aluno/matricula', label: 'Matrícula' },
  ],
  COORDENADOR: [
    { to: '/coordenador', label: 'Fluxos', end: true },
    { to: '/coordenador/matricula', label: 'Modo matrícula' },
  ],
}

export function AppShell() {
  const { perfil, signOut } = useAuth()
  if (!perfil) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="flex gap-1">
              {NAV[perfil.papel].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }: { isActive: boolean }) =>
                    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold leading-tight text-slate-900">{perfil.nome}</p>
              <p className="text-xs text-slate-500">{perfil.email}</p>
            </div>
            <Badge tone="blue">{perfil.papel === 'ALUNO' ? 'Estudante' : 'Coordenador'}</Badge>
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sair"
              title="Sair"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
