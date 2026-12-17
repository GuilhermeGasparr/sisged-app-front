import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  aprovarCoordenador,
  excluirPerfil,
  listarCoordenadoresPendentes,
  obterMeuPerfil,
  registrarUsuario,
} from './perfil.service'

export const perfilKeys = {
<<<<<<< HEAD
  me: ['perfil', 'me'] as const,
=======
  me: (id?: string) => ['perfil', 'me', id] as const,
>>>>>>> 6a8c3dade94243b0ec6f4de3b6544726f1827316
  coordenadoresPendentes: ['perfil', 'coordenadores-pendentes'] as const,
}

export function useMeuPerfil(userId?: string) {
  return useQuery({
    queryKey: perfilKeys.me(userId),
    queryFn: obterMeuPerfil,
    enabled: Boolean(userId),
    staleTime: 5 * 60 * 1000,
  })
}

export function useRegistrarUsuario() {
  return useMutation({ mutationFn: registrarUsuario })
}

export function useCoordenadoresPendentes(enabled: boolean) {
  return useQuery({
    queryKey: perfilKeys.coordenadoresPendentes,
    queryFn: listarCoordenadoresPendentes,
    enabled,
  })
}

export function useAprovarCoordenador() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: aprovarCoordenador,
    onSuccess: () => qc.invalidateQueries({ queryKey: perfilKeys.coordenadoresPendentes }),
  })
}

export function useRecusarCoordenador() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: excluirPerfil,
    onSuccess: () => qc.invalidateQueries({ queryKey: perfilKeys.coordenadoresPendentes }),
  })
}
