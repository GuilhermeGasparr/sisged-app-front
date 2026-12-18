import { useEffect } from 'react'
import { BookOpen, Building2, CalendarDays, CircleHelp, CopyPlus, GitBranch, Layers, LogOut, Tags } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useMeuCurso } from '../../features/cursos/useCursos'
import { useModoMatricula } from '../../features/matriculas/useMatriculas'
import { Logo } from '../ui/Logo'

const NAV = {
  ALUNO: [
    { to: '/aluno', label: 'Matriz curricular', icon: GitBranch },
    { to: '/aluno/simulacoes', label: 'Simulações', icon: Layers },
    { to: '/aluno/matricula', label: 'Matrícula', icon: CalendarDays },
  ],
  COORDENADOR: [
    { to: '/coordenador', label: 'Fluxos curriculares', icon: GitBranch },
    { to: '/coordenador/modelos', label: 'Modelos base', icon: CopyPlus },
    { to: '/coordenador/areas', label: 'Áreas de interesse', icon: Tags },
    { to: '/coordenador/matricula', label: 'Modo matrícula', icon: CalendarDays },
  ],
}

export function AppShell() {
  const { perfil, signOut } = useAuth()
  const { pathname } = useLocation()
  const curso = useMeuCurso()
  const modo = useModoMatricula(perfil?.papel === 'ALUNO', true)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  if (!perfil) return null

  const aluno = perfil.papel === 'ALUNO'
  const iniciais = perfil.nome.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join('').toUpperCase()
  const itens = NAV[perfil.papel]
  return (
    <div className="sisgedi-app min-h-dvh lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-4">
        Ir ao conteúdo
      </a>
      <aside className="flex flex-col border-b border-[#0f3f89] bg-[#001244] p-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-3.5 lg:py-5">
        <div className="flex items-center justify-between lg:pl-2">
          <Link to={itens[0].to}><Logo inverse /></Link>
          <Link to="/ajuda" className="p-2 text-blue-100 lg:hidden" aria-label="Ajuda"><CircleHelp size={20} /></Link>
        </div>
        <p className="mt-9 mb-3 hidden px-2 text-[10px] font-semibold tracking-[.11em] text-[#a2b4e2] uppercase lg:block">
          {aluno ? 'Espaço acadêmico' : 'Espaço da coordenação'}
        </p>
        <nav aria-label="Menu principal" className={`mt-3 grid gap-1 lg:mt-0 lg:flex lg:flex-col lg:gap-2.5 ${aluno ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {itens.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to} to={to} end
              className={({ isActive }) =>
                `relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-[11px] leading-4 font-semibold transition sm:text-xs lg:flex-row lg:justify-start lg:gap-2.5 lg:px-3 lg:py-3.5 lg:text-left lg:text-[13px] ${isActive ? 'bg-blue-50 text-blue-700 shadow-[inset_4px_0_0_#4674ff]' : 'bg-white/5 text-blue-50 hover:bg-white/15'}`
              }
            >
              <Icon size={17} aria-hidden="true" />
              {label}
              {to === '/aluno/matricula' && modo.data?.ativo && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700 lg:ml-auto">
                  {modo.data.matricula_status === 'ENVIADA' ? 'Enviada' : 'Aberta'}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <Link to="/ajuda" className="mt-auto hidden items-center gap-3 rounded-lg p-3 text-sm font-medium text-blue-100 hover:bg-white/10 lg:flex">
          <CircleHelp size={17} />Central de ajuda
        </Link>
      </aside>

      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2 lg:sticky lg:top-0 lg:z-20 lg:min-h-[76px] lg:px-7">
          <div className="flex min-w-0 items-center gap-2 text-sm font-semibold">
            <Building2 size={18} className="hidden shrink-0 text-slate-500 xl:block" />
            <span className="hidden xl:inline">Universidade Estadual do Ceará</span>
            <span className="hidden font-normal text-slate-300 xl:inline">/</span>
            <BookOpen size={16} className="shrink-0 text-blue-600 xl:hidden" />
            <span className="truncate font-medium text-slate-600">{curso.data?.nome ?? 'Portal acadêmico'}</span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full border border-blue-100 bg-blue-50 text-xs font-bold text-blue-700" title={perfil.nome}>{iniciais}</span>
            <div className="hidden sm:block" title={perfil.email ?? ''}>
              <p className="max-w-44 truncate text-sm font-semibold">{perfil.nome}</p>
              <p className="text-xs text-slate-500">{aluno ? 'Estudante' : 'Coordenador'}</p>
            </div>
            <button type="button" onClick={() => void signOut()} aria-label="Sair" title="Sair"
              className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900">
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <main id="conteudo" className="mx-auto max-w-[1640px] min-w-0 space-y-5 px-4 py-6 sm:p-6 lg:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
