import type { ReactNode } from 'react'
import { Building2, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

type AuthPanelProps = {
  title: string
  subtitle: string
  /** Exibe o link "Ajuda" no topo. */
  showHelp?: boolean
  children: ReactNode
}

/** Moldura do lado direito: cabeçalho da instituição, título, conteúdo e rodapé. */
export function AuthPanel({ title, subtitle, showHelp = false, children }: AuthPanelProps) {
  return (
    <div className="w-full max-w-[531px]">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-slate-500">
          <Building2 size={16} />
          Universidade Estadual do Ceará
        </span>

        {showHelp && (
          <a
            href="/ajuda"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 font-semibold text-blue-600 hover:underline"
          >
            Ajuda
            <ExternalLink size={15} />
          </a>
        )}
      </div>

      <h2 className="mt-7 text-3xl font-bold tracking-tight text-[#001244] lg:text-4xl">{title}</h2>
      <p className="mt-1 text-slate-500">{subtitle}</p>

      {children}

      <footer className="mt-8 text-center text-xs text-slate-500">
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
  )
}