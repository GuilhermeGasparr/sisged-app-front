import { AuthClient } from '@supabase/supabase-js'

const url = ((import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '').trim()
const anonKey = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '').trim()

// URL ausente/malformada não pode derrubar o app (tela branca): a tela de login avisa.
export const supabaseConfigured = /^https?:\/\/\S+$/.test(url) && anonKey.length > 0

const REMEMBER_KEY = 'sisged:remember'

/** Define se a sessão deve sobreviver ao fechamento do navegador ("Me lembre"). */
export function setRememberSession(remember: boolean) {
  if (remember) localStorage.setItem(REMEMBER_KEY, '1')
  else localStorage.removeItem(REMEMBER_KEY)
}

const isRemembered = () => localStorage.getItem(REMEMBER_KEY) === '1'

const sessionStorageAdapter = {
  getItem: (key: string) => sessionStorage.getItem(key) ?? localStorage.getItem(key),
  setItem: (key: string, value: string) => {
    const remember = isRemembered()
    const target = remember ? localStorage : sessionStorage
    const previous = remember ? sessionStorage : localStorage
    previous.removeItem(key)
    target.setItem(key, value)
  },
  removeItem: (key: string) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  },
}

// Apenas a autenticação é acessada pelo navegador. Os dados passam pela API.
const key = supabaseConfigured ? anonKey : 'missing-key'
export const supabase = {
  auth: new AuthClient({
    url: supabaseConfigured ? `${url.replace(/\/+$/, '')}/auth/v1` : 'http://localhost/auth/v1',
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    storage: sessionStorageAdapter,
    storageKey: 'sisged-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }),
}
