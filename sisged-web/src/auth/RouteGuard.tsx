import { useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { createQueryClient } from '../lib/queryClient'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '../components/ui/Spinner'
import type { UserRole } from '../types/auth'
import { homePath, papelParaRole } from './homePath'
import { useAuth } from './useAuth'

function FullScreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Spinner label="Carregando..." />
    </div>
  )
}

// Uma requisição antiga, inclusive uma mutação ainda em voo, só pode atualizar
// o cache da conta que a iniciou. Trocar de conta também descarta o estado das telas.
function PrivateRoutes() {
  const [client] = useState(createQueryClient)
  return <QueryClientProvider client={client}><Outlet /></QueryClientProvider>
}

/** Exige sessão; com `role`, bloqueia a tela para o outro papel. */
export function RequireAuth({ role }: { role?: UserRole }) {
  const { status, perfil } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullScreenSpinner />
  if (status === 'unauthenticated' || !perfil) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }
  if (role && papelParaRole(perfil.papel) !== role) {
    return <Navigate to={homePath(perfil.papel)} replace />
  }
  return <PrivateRoutes key={perfil.id} />
}

/** Telas de login/cadastro: quem já está logado vai direto para a própria home. */
export function PublicOnly() {
  const { status, perfil } = useAuth()

  if (status === 'loading') return <FullScreenSpinner />
  if (status === 'authenticated' && perfil) return <Navigate to={homePath(perfil.papel)} replace />
  return <Outlet />
}
