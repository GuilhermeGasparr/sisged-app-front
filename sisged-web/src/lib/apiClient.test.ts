import { afterEach, expect, it, vi } from 'vitest'
import { api } from './apiClient'

const auth = vi.hoisted(() => ({ getSession: vi.fn(), signOut: vi.fn() }))
vi.mock('./supabase', () => ({ supabase: { auth } }))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

it.each(['mesma', 'outra'])('só encerra a sessão que recebeu 401 (%s conta)', async (conta) => {
  const session = (token: string) => ({ data: { session: { access_token: token } } })
  auth.getSession.mockResolvedValueOnce(session('original'))
    .mockResolvedValueOnce(session(conta === 'mesma' ? 'original' : 'renovado'))
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 401 })))
  await expect(api('/me')).rejects.toMatchObject({ status: 401 })
  if (conta === 'mesma') expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
  else expect(auth.signOut).not.toHaveBeenCalled()
})
