import { createContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { LoginCredentials } from '../types/auth'
import type { Perfil } from '../types/usuario'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export type AuthContextValue = {
  status: AuthStatus
  session: Session | null
  perfil: Perfil | null
  /** Mensagem quando há sessão mas o perfil não pôde ser carregado (ex.: API fora do ar). */
  erroPerfil: string | null
  signIn: (credentials: LoginCredentials) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
