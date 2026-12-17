import { supabase } from './supabase'

const BASE_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(status: number, message: string, data: unknown = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, string | string[] | undefined>
}

const FALLBACK_MESSAGES: Record<number, string> = {
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para esta operação.',
  404: 'Recurso não encontrado.',
  409: 'A operação conflita com o estado atual dos dados.',
  422: 'Dados inválidos. Revise os campos informados.',
}

/** FastAPI devolve `detail` como string, lista (422) ou objeto estruturado (ex.: 409 de pré-requisitos). */
function formatDetail(detail: unknown): string | null {
  if (typeof detail === 'string') return detail
  if (detail && typeof detail === 'object' && !Array.isArray(detail)) {
    const obj = detail as Record<string, unknown>
    if (typeof obj.mensagem === 'string' && obj.mensagem) return obj.mensagem
    if (typeof obj.message === 'string' && obj.message) return obj.message
  }
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) =>
        item && typeof item === 'object' && 'msg' in item ? String((item as { msg: unknown }).msg) : null,
      )
      .filter((msg): msg is string => Boolean(msg))
    return messages.length ? messages.join(' · ') : null
  }
  return null
}

/**
 * Cliente da API: injeta o JWT do Supabase e normaliza erros 401/403/409/422.
 * Nenhuma página/componente deve chamar `fetch` diretamente.
 */
export async function api<T>(path: string, { method = 'GET', body, query }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }

  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
<<<<<<< HEAD
    if (value !== undefined && value !== '') params.set(key, value)
=======
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== '') params.append(key, item)
      }
    } else if (value !== undefined && value !== '') {
      params.set(key, value)
    }
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  }
  const qs = params.toString()
  const url = `${BASE_URL}${path}${qs ? `?${qs}` : ''}`

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Verifique se o backend está no ar.')
  }

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null)
    const rawDetail =
      payload && typeof payload === 'object' && 'detail' in payload
        ? (payload as { detail: unknown }).detail
        : null
    const detail = formatDetail(rawDetail)

<<<<<<< HEAD
    if (response.status === 401 && token) await supabase.auth.signOut()
=======
    if (response.status === 401 && token) {
      const current = await supabase.auth.getSession()
      if (current.data.session?.access_token === token) await supabase.auth.signOut({ scope: 'local' })
    }
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316

    throw new ApiError(
      response.status,
      detail ?? FALLBACK_MESSAGES[response.status] ?? `Erro ${response.status}`,
      rawDetail,
    )
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
