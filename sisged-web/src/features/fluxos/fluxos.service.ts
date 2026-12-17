import { api } from '../../lib/apiClient'
import type { Area, DadosDisciplina, Disciplina } from '../../types/disciplina'
import type {
  AtualizacaoDisciplinaDoFluxo,
  AtualizacaoFluxo,
  Fluxo,
  FluxoResumo,
  ModeloBaseResumo,
  NovaDisciplinaDoFluxo,
  NovoFluxo,
  NovoFluxoAPartirDeModelo,
} from '../../types/fluxo'

const base = '/fluxos'
const disciplinaPath = (fluxoId: string, fluxoDisciplinaId: string) =>
  `${base}/${fluxoId}/disciplinas/${fluxoDisciplinaId}`

// Coordenador: fluxos do próprio curso (já com disciplinas, pré-requisitos e áreas).
export const listarFluxos = () => api<Fluxo[]>(base)
export const criarFluxo = (dados: NovoFluxo) => api<Fluxo>(base, { method: 'POST', body: dados })
export const atualizarFluxo = (id: string, dados: AtualizacaoFluxo) =>
  api<Fluxo>(`${base}/${id}`, { method: 'PATCH', body: dados })
export const publicarFluxo = (id: string) => api<Fluxo>(`${base}/${id}/publicar`, { method: 'POST' })
export const arquivarFluxo = (id: string) => api<Fluxo>(`${base}/${id}/arquivar`, { method: 'POST' })
export const desarquivarFluxo = (id: string) => api<Fluxo>(`${base}/${id}/desarquivar`, { method: 'POST' })
export const duplicarFluxo = (id: string, dados: { nome: string; ingresso: string }) =>
  api<Fluxo>(`${base}/${id}/duplicar`, { method: 'POST', body: dados })
export const excluirFluxo = (id: string) => api<void>(`${base}/${id}`, { method: 'DELETE' })

export const adicionarDisciplina = (id: string, dados: NovaDisciplinaDoFluxo) =>
  api<Fluxo>(`${base}/${id}/disciplinas`, { method: 'POST', body: dados })
export const atualizarDisciplina = (id: string, fluxoDisciplinaId: string, dados: AtualizacaoDisciplinaDoFluxo) =>
  api<Fluxo>(disciplinaPath(id, fluxoDisciplinaId), { method: 'PATCH', body: dados })
export const removerDisciplina = (id: string, fluxoDisciplinaId: string) =>
  api<Fluxo>(disciplinaPath(id, fluxoDisciplinaId), { method: 'DELETE' })

export const adicionarPreRequisito = (id: string, fluxoDisciplinaId: string, requisitoId: string) =>
  api<Fluxo>(`${disciplinaPath(id, fluxoDisciplinaId)}/pre-requisitos`, {
    method: 'POST',
    body: { requisito_id: requisitoId },
  })
export const removerPreRequisito = (id: string, fluxoDisciplinaId: string, requisitoId: string) =>
  api<Fluxo>(`${disciplinaPath(id, fluxoDisciplinaId)}/pre-requisitos/${requisitoId}`, { method: 'DELETE' })

export const adicionarAreaDaDisciplina = (id: string, fluxoDisciplinaId: string, areaId: string) =>
  api<Fluxo>(`${disciplinaPath(id, fluxoDisciplinaId)}/areas`, { method: 'POST', body: { area_id: areaId } })
export const removerAreaDaDisciplina = (id: string, fluxoDisciplinaId: string, areaId: string) =>
  api<Fluxo>(`${disciplinaPath(id, fluxoDisciplinaId)}/areas/${areaId}`, { method: 'DELETE' })

// Modelos Base compartilhados entre cursos (US03 / RF02).
export const listarModelosBase = () => api<ModeloBaseResumo[]>('/fluxos-base')
export const criarFluxoAPartirDeModelo = (modeloId: string, dados: NovoFluxoAPartirDeModelo) =>
  api<Fluxo>(`${base}/a-partir-de-modelo/${modeloId}`, { method: 'POST', body: dados })

// Catálogos do curso (só coordenador).
export const listarCatalogoDisciplinas = () => api<Disciplina[]>(`${base}/catalogo/disciplinas`)
export const criarDisciplina = (dados: DadosDisciplina) =>
  api<Disciplina>(`${base}/catalogo/disciplinas`, { method: 'POST', body: dados })
export const editarDisciplina = (id: string, dados: DadosDisciplina) =>
  api<Disciplina>(`${base}/catalogo/disciplinas/${id}`, { method: 'PATCH', body: dados })
export const excluirDisciplina = (id: string) =>
  api<void>(`${base}/catalogo/disciplinas/${id}`, { method: 'DELETE' })

export const listarCatalogoAreas = () => api<Area[]>(`${base}/catalogo/areas`)
export const criarArea = (nome: string) =>
  api<Area>(`${base}/catalogo/areas`, { method: 'POST', body: { nome } })
export const editarArea = (id: string, nome: string) =>
  api<Area>(`${base}/catalogo/areas/${id}`, { method: 'PATCH', body: { nome } })
export const excluirArea = (id: string) =>
  api<void>(`${base}/catalogo/areas/${id}`, { method: 'DELETE' })

// Cadastro do aluno: consulta pública dos fluxos publicados do curso selecionado.
export const listarFluxosPublicados = (cursoId: string) => api<FluxoResumo[]>(`/cursos/${cursoId}/fluxos`)
