import { Link } from 'react-router-dom'

type AuthSwitchLinkProps = {
  text: string
  linkLabel: string
  to: string
}

/** Link para alternar entre login e cadastro (ex.: "Já tem uma conta? Entrar →"). */
export function AuthSwitchLink({ text, linkLabel, to }: AuthSwitchLinkProps) {
  return (
    <p className="mt-6 text-center text-sm text-slate-500">
      {text}{' '}
      <Link to={to} className="font-semibold text-blue-600 hover:underline">
        {linkLabel}
      </Link>
    </p>
  )
}