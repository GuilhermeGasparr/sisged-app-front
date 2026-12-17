import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  aprovarCoordenador,
  excluirPerfil,
  listarCoordenadoresPendentes,
  obterMeuPerfil,
  registrarUsuario,
} from './perfil.service'

export const perfilKeys = {
  me: ['perfil', 'me'] as const,
  coordenadoresPendentes: ['perfil', 'coordenadores-pendentes'] as const,
}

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
