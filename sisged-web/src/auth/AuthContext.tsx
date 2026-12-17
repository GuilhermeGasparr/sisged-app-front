import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { setRememberSession, supabase } from '../lib/supabase'
import { getErrorMessage } from '../lib/errors'
import { obterMeuPerfil } from '../features/perfil/perfil.service'
import { perfilKeys, useMeuPerfil } from '../features/perfil/usePerfil'
import type { LoginCredentials } from '../types/auth'
import { AuthContext } from './context'
import type { AuthContextValue, AuthStatus } from './context'
import { papelParaRole } from './homePath'

function traduzirErroAuth(message: string): string {
  const msg = message.toLowerCase()
  if (msg.includes('invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (msg.includes('email not confirmed')) return 'E-mail ainda não confirmado.'
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return 'Não foi possível conectar ao serviço de autenticação.'
  }
  return message
}

/** Sessão (Supabase Auth) + perfil do usuário (GET /me). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [initializing, setInitializing] = useState(true)
  // Enquanto o papel escolhido no login é conferido, mantemos "não autenticado"
  // para a tela de login não redirecionar antes da validação terminar.
  const [validating, setValidating] = useState(false)

  const perfilQuery = useMeuPerfil(Boolean(session))

  useEffect(() => {
    // Obs.: dentro deste callback não chamamos outras funções do supabase.auth (risco de deadlock).
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next)
      setInitializing(false)
      if (event === 'SIGNED_OUT') queryClient.clear()
    })
    return () => data.subscription.unsubscribe()
  }, [queryClient])

  const signIn = useCallback(
    async ({ role, email, password, remember }: LoginCredentials) => {
      setValidating(true)
      try {
        setRememberSession(remember)
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw new Error(traduzirErroAuth(error.message))

        const perfil = await queryClient.fetchQuery({
          queryKey: perfilKeys.me,
          queryFn: obterMeuPerfil,
          staleTime: 0,
        })

        if (papelParaRole(perfil.papel) !== role) {
          await supabase.auth.signOut()
          const real = perfil.papel === 'ALUNO' ? 'estudante' : 'coordenador'
          throw new Error(`Esta conta é de ${real}. Selecione o perfil correto e tente novamente.`)
        }
      } catch (err) {
        await supabase.auth.signOut()
        throw new Error(getErrorMessage(err), { cause: err })
      } finally {
        setValidating(false)
      }
    },
    [queryClient],
  )

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    const perfil = session ? (perfilQuery.data ?? null) : null

    let status: AuthStatus
    if (initializing) status = 'loading'
    else if (!session || validating) status = 'unauthenticated'
    else if (perfilQuery.isPending) status = 'loading'
    else status = perfil ? 'authenticated' : 'unauthenticated'

    return {
      status,
      session,
      perfil,
      erroPerfil: session && perfilQuery.error ? getErrorMessage(perfilQuery.error) : null,
      signIn,
      signOut,
    }
  }, [initializing, session, validating, perfilQuery.data, perfilQuery.isPending, perfilQuery.error, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
