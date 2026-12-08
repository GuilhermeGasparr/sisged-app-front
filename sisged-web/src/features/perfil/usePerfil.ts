import { useMutation, useQuery } from '@tanstack/react-query'
import { obterMeuPerfil, registrarUsuario } from './perfil.service'

export const perfilKeys = { me: ['perfil', 'me'] as const }

export function useMeuPerfil(enabled: boolean) {
  return useQuery({
    queryKey: perfilKeys.me,
    queryFn: obterMeuPerfil,
    enabled,
    staleTime: 5 * 60 * 1000,
  })
}

export function useRegistrarUsuario() {
  return useMutation({ mutationFn: registrarUsuario })
}
