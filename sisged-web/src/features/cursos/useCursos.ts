import { useQuery } from '@tanstack/react-query'
import { listarCursos, obterMeuCurso } from './cursos.service'

export const cursosKeys = {
  lista: ['cursos', 'lista'] as const,
  meu: ['cursos', 'meu'] as const,
}

/** Lista pública: usada no cadastro, antes de existir sessão. */
export function useCursos() {
  return useQuery({ queryKey: cursosKeys.lista, queryFn: () => listarCursos() })
}

export function useMeuCurso(enabled = true) {
  return useQuery({ queryKey: cursosKeys.meu, queryFn: obterMeuCurso, enabled })
}
