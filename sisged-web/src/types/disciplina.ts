export type Disciplina = {
  id: string
  nome: string
  creditos?: number
  codigo?: string
  [campo: string]: unknown
}

export type Area = {
  id: string
  curso_id: string
  nome: string
}

export type DadosDisciplina = {
  codigo: string
  nome: string
  creditos: number
}