import { ApiError } from './apiClient'

/** Rota inexistente no backend (FastAPI responde 404 com detail "Not Found"). */
export function isRouteMissing(err: unknown): boolean {
  return err instanceof ApiError && err.status === 404 && err.message === 'Not Found'
}

export function getErrorMessage(err: unknown, fallback = 'Não foi possível concluir. Tente novamente.'): string {
  if (isRouteMissing(err)) return 'Este recurso ainda não está disponível no servidor.'
  return err instanceof Error && err.message ? err.message : fallback
}

export function errorOrNull(err: unknown): string | null {
  return err ? getErrorMessage(err) : null
}
